import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import {
  DEFAULT_ORG_STRUCTURE_IMAGE,
  getOrgStructureSetting,
} from "@/lib/queries";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { resolveSafeUploadPath, saveSecureUpload } from "@/lib/uploads";

function deleteLocalImageIfExists(imageUrl: string | null | undefined): void {
  if (!imageUrl || !imageUrl.startsWith("/api/uploads/")) return;
  const filename = imageUrl.slice("/api/uploads/".length);
  const fullPath = resolveSafeUploadPath(filename);
  if (!fullPath) return;
  try {
    fs.unlinkSync(fullPath);
  } catch {
    // Ignore if already deleted
  }
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const setting = getOrgStructureSetting();
  return NextResponse.json({
    image_url: setting.imageUrl,
    is_custom: setting.isCustom,
    updated_at: setting.updatedAt,
  });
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

  let file: File | null = null;
  try {
    const form = await req.formData();
    const rawFile = form.get("file");
    if (rawFile instanceof File && rawFile.size > 0) {
      file = rawFile;
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membaca file gambar yang diunggah.",
      },
      { status: 400 }
    );
  }

  if (!file) {
    return NextResponse.json(
      { error: "Pilih file gambar Struktur Organisasi (PNG / JPG / WebP) terlebih dahulu." },
      { status: 400 }
    );
  }

  let uploadedUrl: string;
  try {
    const uploaded = await saveSecureUpload(file, "image");
    uploadedUrl = uploaded.url;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengunggah gambar Struktur Organisasi.",
      },
      { status: 400 }
    );
  }

  const db = getDb();
  const prev = getOrgStructureSetting();

  db.prepare(
    `INSERT INTO site_settings (setting_key, setting_value, updated_at)
     VALUES ('org_structure_image', ?, datetime('now'))
     ON CONFLICT(setting_key) DO UPDATE SET
       setting_value = excluded.setting_value,
       updated_at = datetime('now')`
  ).run(uploadedUrl);

  if (prev.isCustom && prev.imageUrl !== uploadedUrl) {
    deleteLocalImageIfExists(prev.imageUrl);
  }

  logAdminAction(admin.email, "UPDATE_ORG_STRUCTURE", uploadedUrl, getClientIp(req));
  revalidatePath("/struktur-organisasi");

  const updated = getOrgStructureSetting();
  return NextResponse.json({
    ok: true,
    image_url: updated.imageUrl,
    is_custom: updated.isCustom,
    updated_at: updated.updatedAt,
  });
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

  const db = getDb();
  const prev = getOrgStructureSetting();

  db.prepare("DELETE FROM site_settings WHERE setting_key = 'org_structure_image'").run();

  if (prev.isCustom) {
    deleteLocalImageIfExists(prev.imageUrl);
  }

  logAdminAction(admin.email, "RESET_ORG_STRUCTURE", DEFAULT_ORG_STRUCTURE_IMAGE, getClientIp(req));
  revalidatePath("/struktur-organisasi");

  return NextResponse.json({
    ok: true,
    image_url: DEFAULT_ORG_STRUCTURE_IMAGE,
    is_custom: false,
    updated_at: null,
  });
}
