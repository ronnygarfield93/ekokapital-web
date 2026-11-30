import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import { getClientIp, isSafeUrl, verifySameOrigin } from "@/lib/security";
import { resolveSafeUploadPath, saveSecureUpload } from "@/lib/uploads";

const noticeSchema = z.object({
  id: z.number().int().optional(),
  type: z.enum(["fraud_alert", "announcement"]),
  title_id: z.string().trim().min(3).max(200),
  title_en: z.string().trim().min(3).max(200),
  body_id: z.string().trim().min(3).max(4000),
  body_en: z.string().trim().min(3).max(4000),
  cta_label_id: z.string().trim().max(80).optional().nullable(),
  cta_label_en: z.string().trim().max(80).optional().nullable(),
  cta_url: z.string().trim().max(300).optional().nullable(),
  image_url: z.string().trim().max(500).optional().nullable(),
  show_as_modal: z.boolean().default(true),
  active: z.boolean().default(true),
});

function deleteLocalImageIfExists(imageUrl: string | null | undefined): void {
  if (!imageUrl || !imageUrl.startsWith("/api/uploads/")) return;
  const filename = imageUrl.slice("/api/uploads/".length);
  const fullPath = resolveSafeUploadPath(filename);
  if (!fullPath) return;
  try {
    fs.unlinkSync(fullPath);
  } catch {
    // Ignore if already removed
  }
}

async function parseNoticeRequest(req: NextRequest): Promise<{
  fields: Record<string, unknown>;
  imageFile: File | null;
  removeImage: boolean;
}> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const idRaw = String(form.get("id") || "").trim();
    const file = form.get("file");
    return {
      fields: {
        ...(idRaw ? { id: Number(idRaw) } : {}),
        type: String(form.get("type") || "fraud_alert"),
        title_id: String(form.get("title_id") || ""),
        title_en: String(form.get("title_en") || ""),
        body_id: String(form.get("body_id") || ""),
        body_en: String(form.get("body_en") || ""),
        cta_label_id: String(form.get("cta_label_id") || "").trim() || null,
        cta_label_en: String(form.get("cta_label_en") || "").trim() || null,
        cta_url: String(form.get("cta_url") || "").trim() || null,
        image_url: String(form.get("image_url") || "").trim() || null,
        show_as_modal: String(form.get("show_as_modal") ?? "true") === "true",
        active: String(form.get("active") ?? "true") === "true",
      },
      imageFile: file instanceof File && file.size > 0 ? file : null,
      removeImage: String(form.get("remove_image") || "") === "true",
    };
  }

  const raw = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  return {
    fields: raw || {},
    imageFile: null,
    removeImage: Boolean(raw?.remove_image),
  };
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const notices = db.prepare("SELECT * FROM notices ORDER BY id DESC").all();
  return NextResponse.json({ notices });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (isPasswordChangeRequired(admin)) {
    return NextResponse.json(
      { error: "Wajib mengganti kata sandi awal di tab Keamanan & Audit Log terlebih dahulu." },
      { status: 403 }
    );
  }

  let parsedReq: Awaited<ReturnType<typeof parseNoticeRequest>>;
  try {
    parsedReq = await parseNoticeRequest(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses data pengumuman." },
      { status: 400 }
    );
  }

  const parsed = noticeSchema.safeParse(parsedReq.fields);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data pengumuman tidak valid." }, { status: 400 });
  }
  const d = parsed.data;
  if (d.cta_url && !isSafeUrl(d.cta_url)) {
    return NextResponse.json({ error: "URL CTA harus menggunakan HTTPS." }, { status: 400 });
  }

  let finalImageUrl: string | null = null;
  try {
    if (parsedReq.imageFile) {
      const uploaded = await saveSecureUpload(parsedReq.imageFile, "image");
      finalImageUrl = uploaded.url;
    } else if (d.image_url) {
      if (!isSafeUrl(d.image_url)) {
        return NextResponse.json(
          { error: "URL gambar harus menggunakan HTTPS atau path lokal yang aman." },
          { status: 400 }
        );
      }
      finalImageUrl = d.image_url;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah gambar banner." },
      { status: 400 }
    );
  }

  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO notices (
        type, title_id, title_en, body_id, body_en,
        cta_label_id, cta_label_en, cta_url, image_url, show_as_modal, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.type,
      d.title_id,
      d.title_en,
      d.body_id,
      d.body_en,
      d.cta_label_id || null,
      d.cta_label_en || null,
      d.cta_url || null,
      finalImageUrl,
      d.show_as_modal ? 1 : 0,
      d.active ? 1 : 0
    );

  logAdminAction(admin.email, "CREATE_NOTICE", d.title_id, getClientIp(req));
  return NextResponse.json(
    { ok: true, id: Number(res.lastInsertRowid), image_url: finalImageUrl },
    { status: 201 }
  );
}

export async function PUT(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (isPasswordChangeRequired(admin)) {
    return NextResponse.json(
      { error: "Wajib mengganti kata sandi awal di tab Keamanan & Audit Log terlebih dahulu." },
      { status: 403 }
    );
  }

  let parsedReq: Awaited<ReturnType<typeof parseNoticeRequest>>;
  try {
    parsedReq = await parseNoticeRequest(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses pembaruan pengumuman." },
      { status: 400 }
    );
  }

  const parsed = noticeSchema.extend({ id: z.number().int().positive() }).safeParse(parsedReq.fields);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data pengumuman tidak valid." }, { status: 400 });
  }
  const d = parsed.data;
  if (d.cta_url && !isSafeUrl(d.cta_url)) {
    return NextResponse.json({ error: "URL CTA harus menggunakan HTTPS." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id, image_url FROM notices WHERE id = ?")
    .get(d.id) as { id: number; image_url: string | null } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Pengumuman tidak ditemukan." }, { status: 404 });
  }

  let nextImageUrl: string | null = existing.image_url;
  let shouldDeleteOld = false;

  try {
    if (parsedReq.imageFile) {
      const uploaded = await saveSecureUpload(parsedReq.imageFile, "image");
      nextImageUrl = uploaded.url;
      shouldDeleteOld = existing.image_url !== nextImageUrl;
    } else if (parsedReq.removeImage) {
      nextImageUrl = null;
      shouldDeleteOld = Boolean(existing.image_url);
    } else if (d.image_url !== undefined) {
      if (d.image_url) {
        if (!isSafeUrl(d.image_url)) {
          return NextResponse.json(
            { error: "URL gambar harus menggunakan HTTPS atau path lokal yang aman." },
            { status: 400 }
          );
        }
        nextImageUrl = d.image_url;
        shouldDeleteOld = Boolean(existing.image_url && existing.image_url !== nextImageUrl);
      }
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah gambar banner." },
      { status: 400 }
    );
  }

  db.prepare(
    `UPDATE notices SET
      type = ?, title_id = ?, title_en = ?, body_id = ?, body_en = ?,
      cta_label_id = ?, cta_label_en = ?, cta_url = ?, image_url = ?, show_as_modal = ?, active = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    d.type,
    d.title_id,
    d.title_en,
    d.body_id,
    d.body_en,
    d.cta_label_id || null,
    d.cta_label_en || null,
    d.cta_url || null,
    nextImageUrl,
    d.show_as_modal ? 1 : 0,
    d.active ? 1 : 0,
    d.id
  );

  if (shouldDeleteOld) {
    deleteLocalImageIfExists(existing.image_url);
  }

  logAdminAction(admin.email, "UPDATE_NOTICE", `notice:${d.id}`, getClientIp(req));
  return NextResponse.json({ ok: true, image_url: nextImageUrl });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (isPasswordChangeRequired(admin)) {
    return NextResponse.json(
      { error: "Wajib mengganti kata sandi awal di tab Keamanan & Audit Log terlebih dahulu." },
      { status: 403 }
    );
  }

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }
  const db = getDb();
  const existing = db
    .prepare("SELECT image_url FROM notices WHERE id = ?")
    .get(id) as { image_url: string | null } | undefined;

  db.prepare("DELETE FROM notices WHERE id = ?").run(id);
  deleteLocalImageIfExists(existing?.image_url);
  logAdminAction(admin.email, "DELETE_NOTICE", `notice:${id}`, getClientIp(req));
  return NextResponse.json({ ok: true });
}
