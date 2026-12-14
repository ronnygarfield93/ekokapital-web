import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import {
  countActiveChunkUploads,
  finalizeChunkedUpload,
  getChunkTempPath,
  getUploadLimits,
  pruneStaleChunkUploads,
  resolveSafeUploadPath,
} from "@/lib/uploads";

const MAX_CHUNK_BYTES = 6 * 1024 * 1024; // 6 MB safety ceiling for 5 MB chunks
const MAX_CONCURRENT_CHUNK_UPLOADS = 5;

const categoryEnum = z.enum([
  "financial_report",
  "rups",
  "gcg",
  "form",
  "etop_manual",
  "etop_desktop",
]);

const completeSchema = z.object({
  action: z.literal("complete"),
  uploadId: z.string().uuid(),
  fileName: z.string().trim().min(1).max(260),
  id: z.number().int().positive().nullable().optional(),
  category: categoryEnum,
  year: z.number().int().min(2000).max(2100).nullable().optional(),
  title_id: z.string().trim().min(3).max(240),
  title_en: z.string().trim().min(3).max(240),
  description_id: z.string().trim().max(500).optional().default(""),
  description_en: z.string().trim().max(500).optional().default(""),
});

function formatUploadedFileSize(sizeBytes: number, ext: string): string {
  const label = ext.replace(/^\./, "").toUpperCase() || "FILE";
  const kb = Math.round(sizeBytes / 1024);
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB ${label}` : `${kb} KB ${label}`;
}

function deleteLocalUploadIfExists(fileUrl: string | null | undefined): void {
  if (!fileUrl || !fileUrl.startsWith("/api/uploads/")) return;
  const filename = fileUrl.slice("/api/uploads/".length);
  const fullPath = resolveSafeUploadPath(filename);
  if (!fullPath) return;
  try {
    fs.unlinkSync(fullPath);
  } catch {
    // Ignore if already removed
  }
}

function safeUnlink(targetPath: string | null): void {
  if (!targetPath) return;
  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

// VAPT-NEW-05: Return 401 for unauthenticated GET instead of leaking 405 Method Not Allowed
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isPasswordChangeRequired(admin)) {
    return NextResponse.json(
      { error: "Wajib mengganti kata sandi awal di tab Keamanan & Audit Log terlebih dahulu." },
      { status: 403 }
    );
  }

  const contentType = req.headers.get("content-type") || "";

  // Phase 2: Finalize chunked upload & save/update DB document record
  if (contentType.includes("application/json")) {
    const raw = await req.json().catch(() => null);
    const parsed = completeSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data dokumen tidak lengkap atau tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const tmpPath = getChunkTempPath(d.uploadId);
    if (!tmpPath) {
      return NextResponse.json({ error: "Upload ID tidak valid." }, { status: 400 });
    }

    const uploadKind = d.category === "etop_desktop" ? "installer" : "pdf";
    let uploaded: ReturnType<typeof finalizeChunkedUpload>;
    try {
      uploaded = finalizeChunkedUpload(tmpPath, d.fileName, uploadKind);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Gagal memvalidasi file unggahan." },
        { status: 400 }
      );
    }

    const fileSizeLabel = formatUploadedFileSize(uploaded.sizeBytes, uploaded.ext);
    const db = getDb();
    const yearVal = d.year ?? null;

    if (d.id) {
      const existing = db
        .prepare("SELECT id, file_url FROM documents WHERE id = ?")
        .get(d.id) as { id: number; file_url: string } | undefined;

      if (!existing) {
        deleteLocalUploadIfExists(uploaded.url);
        return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
      }

      db.prepare(
        `UPDATE documents
         SET category = ?, year = ?, title_id = ?, title_en = ?,
             description_id = ?, description_en = ?, file_url = ?, file_size = ?,
             original_filename = ?
         WHERE id = ?`
      ).run(
        d.category,
        yearVal,
        d.title_id,
        d.title_en,
        d.description_id,
        d.description_en,
        uploaded.url,
        fileSizeLabel,
        uploaded.originalFilename,
        d.id
      );

      if (existing.file_url !== uploaded.url) {
        deleteLocalUploadIfExists(existing.file_url);
      }

      logAdminAction(
        admin.email,
        "UPDATE_DOCUMENT",
        `doc:${d.id} (${d.category}, file_replaced_chunked)`,
        getClientIp(req)
      );
      return NextResponse.json({
        ok: true,
        id: d.id,
        file_url: uploaded.url,
        file_size: fileSizeLabel,
      });
    }

    const res = db
      .prepare(
        `INSERT INTO documents (
          category, year, title_id, title_en, description_id, description_en,
          file_url, file_size, original_filename, published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        d.category,
        yearVal,
        d.title_id,
        d.title_en,
        d.description_id,
        d.description_en,
        uploaded.url,
        fileSizeLabel,
        uploaded.originalFilename
      );

    const newId = Number(res.lastInsertRowid);
    logAdminAction(
      admin.email,
      "CREATE_DOCUMENT",
      `${d.category}:${d.title_id} (chunked)`,
      getClientIp(req)
    );
    return NextResponse.json(
      { ok: true, id: newId, file_url: uploaded.url, file_size: fileSizeLabel },
      { status: 201 }
    );
  }

  // Phase 1: Receive a single binary chunk (<= 6 MB) and append to disk
  const sp = req.nextUrl.searchParams;
  const uploadId = sp.get("uploadId") || "";
  const index = Number(sp.get("index"));
  const total = Number(sp.get("total"));
  const kind = sp.get("kind") === "installer" ? "installer" : "pdf";

  const tmpPath = getChunkTempPath(uploadId);
  if (!tmpPath) {
    return NextResponse.json({ error: "Upload ID tidak valid." }, { status: 400 });
  }
  if (!Number.isInteger(index) || index < 0 || !Number.isInteger(total) || total < 1 || index >= total) {
    return NextResponse.json({ error: "Parameter bagian unggahan tidak valid." }, { status: 400 });
  }

  const limits = getUploadLimits();
  const maxBytes = kind === "installer" ? limits.maxInstallerBytes : limits.maxPdfBytes;
  const maxMb = kind === "installer" ? limits.maxInstallerMb : limits.maxPdfMb;
  const maxAllowedChunks = Math.ceil(maxBytes / (4 * 1024 * 1024)) + 4;
  if (total > maxAllowedChunks) {
    return NextResponse.json(
      { error: "Jumlah bagian unggahan melebihi batas yang diizinkan." },
      { status: 400 }
    );
  }

  let chunkBuf: Buffer;
  try {
    const ab = await req.arrayBuffer();
    if (ab.byteLength <= 0 || ab.byteLength > MAX_CHUNK_BYTES) {
      return NextResponse.json(
        { error: "Ukuran potongan file tidak valid (maks 6 MB per bagian)." },
        { status: 400 }
      );
    }
    chunkBuf = Buffer.from(ab);
  } catch {
    return NextResponse.json(
      { error: "Gagal membaca potongan file yang dikirim." },
      { status: 400 }
    );
  }

  try {
    if (index === 0) {
      pruneStaleChunkUploads();
      if (!fs.existsSync(tmpPath) && countActiveChunkUploads() >= MAX_CONCURRENT_CHUNK_UPLOADS) {
        return NextResponse.json(
          {
            error:
              "Terlalu banyak proses unggahan bersamaan. Tunggu beberapa saat atau selesaikan unggahan sebelumnya.",
          },
          { status: 429 }
        );
      }
      if (chunkBuf.length > maxBytes) {
        return NextResponse.json(
          { error: `Ukuran file melebihi batas maksimal ${maxMb} MB.` },
          { status: 400 }
        );
      }
      fs.writeFileSync(tmpPath, chunkBuf);
      return NextResponse.json({ ok: true, index, receivedBytes: chunkBuf.length });
    }

    if (!fs.existsSync(tmpPath)) {
      return NextResponse.json(
        { error: "Sesi unggahan terputus di server. Silakan ulangi unggah file." },
        { status: 409 }
      );
    }

    const currentSize = fs.statSync(tmpPath).size;
    if (currentSize + chunkBuf.length > maxBytes) {
      safeUnlink(tmpPath);
      return NextResponse.json(
        { error: `Ukuran file melebihi batas maksimal ${maxMb} MB.` },
        { status: 400 }
      );
    }

    fs.appendFileSync(tmpPath, chunkBuf);
    return NextResponse.json({
      ok: true,
      index,
      receivedBytes: currentSize + chunkBuf.length,
    });
  } catch (err) {
    safeUnlink(tmpPath);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Gagal menulis file di server: ${err.message}`
            : "Gagal menulis file sementara di server.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isPasswordChangeRequired(admin)) {
    return NextResponse.json(
      { error: "Wajib mengganti kata sandi awal di tab Keamanan & Audit Log terlebih dahulu." },
      { status: 403 }
    );
  }
  const uploadId = req.nextUrl.searchParams.get("uploadId") || "";
  const tmpPath = getChunkTempPath(uploadId);
  safeUnlink(tmpPath);
  return NextResponse.json({ ok: true });
}
