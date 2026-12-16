import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import { getClientIp, isSafeUrl, verifySameOrigin } from "@/lib/security";
import { resolveSafeUploadPath, saveSecureUpload } from "@/lib/uploads";

const wppeSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(120),
  license_type: z.string().trim().min(2).max(40).default("WPPE"),
  license_number: z.string().trim().max(120).optional().default(""),
  position_id: z.string().trim().min(2).max(120),
  position_en: z.string().trim().max(120).optional().default(""),
  photo_url: z.string().trim().max(500).optional().nullable(),
  active: z.boolean().default(true),
});

function deleteLocalPhotoIfExists(photoUrl: string | null | undefined): void {
  if (!photoUrl || !photoUrl.startsWith("/api/uploads/")) return;
  const filename = photoUrl.slice("/api/uploads/".length);
  const fullPath = resolveSafeUploadPath(filename);
  if (!fullPath) return;
  try {
    fs.unlinkSync(fullPath);
  } catch {
    // Ignore if already removed
  }
}

async function parseWppeRequest(req: NextRequest): Promise<{
  fields: Record<string, unknown>;
  photoFile: File | null;
  removePhoto: boolean;
  methodOverride: string | null;
}> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const idRaw = String(form.get("id") || "").trim();
    const file = form.get("file");
    const methodOverride = String(form.get("_method") || "").trim().toUpperCase() || null;
    return {
      fields: {
        ...(idRaw ? { id: Number(idRaw) } : {}),
        name: String(form.get("name") || ""),
        license_type: String(form.get("license_type") || "WPPE"),
        license_number: String(form.get("license_number") || ""),
        position_id: String(form.get("position_id") || ""),
        position_en: String(form.get("position_en") || ""),
        photo_url: String(form.get("photo_url") || "").trim() || null,
        active: String(form.get("active") ?? "true") === "true",
      },
      photoFile: file instanceof File && file.size > 0 ? file : null,
      removePhoto: String(form.get("remove_photo") || "") === "true",
      methodOverride,
    };
  }

  const raw = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  return {
    fields: raw || {},
    photoFile: null,
    removePhoto: Boolean(raw?.remove_photo),
    methodOverride: null,
  };
}

async function handleUpdateWppe(
  req: NextRequest,
  adminEmail: string,
  parsedReq: Awaited<ReturnType<typeof parseWppeRequest>>
) {
  const parsed = wppeSchema
    .extend({ id: z.number().int().positive() })
    .safeParse(parsedReq.fields);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pembaruan karyawan WPPE tidak valid." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const posEn = d.position_en.length >= 2 ? d.position_en : d.position_id;
  const db = getDb();

  const existing = db
    .prepare("SELECT id, photo_url FROM wppe_staff WHERE id = ?")
    .get(d.id) as { id: number; photo_url: string | null } | undefined;

  if (!existing) {
    return NextResponse.json(
      { error: "Data karyawan WPPE tidak ditemukan." },
      { status: 404 }
    );
  }

  let nextPhotoUrl: string | null = existing.photo_url ?? null;
  let shouldDeleteOld = false;

  try {
    if (parsedReq.photoFile) {
      const uploaded = await saveSecureUpload(parsedReq.photoFile, "image");
      nextPhotoUrl = uploaded.url;
      shouldDeleteOld = Boolean(existing.photo_url && existing.photo_url !== nextPhotoUrl);
    } else if (parsedReq.removePhoto) {
      nextPhotoUrl = null;
      shouldDeleteOld = Boolean(existing.photo_url);
    } else if (d.photo_url !== undefined && d.photo_url !== null) {
      if (d.photo_url && !isSafeUrl(d.photo_url)) {
        return NextResponse.json(
          { error: "URL foto profil harus menggunakan path lokal yang aman atau HTTPS." },
          { status: 400 }
        );
      }
      nextPhotoUrl = d.photo_url || null;
      shouldDeleteOld = Boolean(existing.photo_url && existing.photo_url !== nextPhotoUrl);
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengunggah foto profil karyawan.",
      },
      { status: 400 }
    );
  }

  db.prepare(
    `UPDATE wppe_staff
     SET name = ?, license_type = ?, license_number = ?, position_id = ?, position_en = ?, photo_url = ?, active = ?
     WHERE id = ?`
  ).run(
    d.name,
    d.license_type,
    d.license_number,
    d.position_id,
    posEn,
    nextPhotoUrl,
    d.active ? 1 : 0,
    d.id
  );

  if (shouldDeleteOld) {
    deleteLocalPhotoIfExists(existing.photo_url);
  }

  logAdminAction(adminEmail, "UPDATE_WPPE", `wppe:${d.id} (${d.name})`, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/struktur-organisasi");
  revalidatePath("/");
  return NextResponse.json({ ok: true, photo_url: nextPhotoUrl });
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const staff = db
    .prepare("SELECT * FROM wppe_staff ORDER BY sort_order ASC, id ASC")
    .all();
  return NextResponse.json({ staff });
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

  let parsedReq: Awaited<ReturnType<typeof parseWppeRequest>>;
  try {
    parsedReq = await parseWppeRequest(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses data karyawan WPPE." },
      { status: 400 }
    );
  }

  // WAF-friendly PUT override over POST multipart
  if (parsedReq.methodOverride === "PUT") {
    return handleUpdateWppe(req, admin.email, parsedReq);
  }

  const parsed = wppeSchema.safeParse(parsedReq.fields);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data karyawan WPPE tidak valid." }, { status: 400 });
  }

  const d = parsed.data;
  const posEn = d.position_en.length >= 2 ? d.position_en : d.position_id;

  let finalPhotoUrl: string | null = null;
  try {
    if (parsedReq.photoFile) {
      const uploaded = await saveSecureUpload(parsedReq.photoFile, "image");
      finalPhotoUrl = uploaded.url;
    } else if (d.photo_url) {
      if (!isSafeUrl(d.photo_url)) {
        return NextResponse.json(
          { error: "URL foto profil harus menggunakan path lokal yang aman atau HTTPS." },
          { status: 400 }
        );
      }
      finalPhotoUrl = d.photo_url;
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengunggah foto profil karyawan.",
      },
      { status: 400 }
    );
  }

  const db = getDb();
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM wppe_staff")
    .get() as { m: number };

  const res = db
    .prepare(
      `INSERT INTO wppe_staff (name, license_type, license_number, position_id, position_en, photo_url, active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.name,
      d.license_type,
      d.license_number,
      d.position_id,
      posEn,
      finalPhotoUrl,
      d.active ? 1 : 0,
      maxOrder.m + 1
    );

  logAdminAction(admin.email, "CREATE_WPPE", d.name, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/struktur-organisasi");
  revalidatePath("/");
  return NextResponse.json(
    { ok: true, id: Number(res.lastInsertRowid), photo_url: finalPhotoUrl },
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

  let parsedReq: Awaited<ReturnType<typeof parseWppeRequest>>;
  try {
    parsedReq = await parseWppeRequest(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses pembaruan karyawan WPPE." },
      { status: 400 }
    );
  }

  return handleUpdateWppe(req, admin.email, parsedReq);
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
    .prepare("SELECT photo_url FROM wppe_staff WHERE id = ?")
    .get(id) as { photo_url: string | null } | undefined;

  db.prepare("DELETE FROM wppe_staff WHERE id = ?").run(id);
  deleteLocalPhotoIfExists(existing?.photo_url);

  logAdminAction(admin.email, "DELETE_WPPE", `wppe:${id}`, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/struktur-organisasi");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
