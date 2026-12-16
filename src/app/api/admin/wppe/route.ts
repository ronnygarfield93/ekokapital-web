import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import { getClientIp, verifySameOrigin } from "@/lib/security";

const wppeSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(120),
  license_type: z.string().trim().min(2).max(40).default("WPPE"),
  license_number: z.string().trim().max(120).optional().default(""),
  position_id: z.string().trim().min(2).max(120),
  position_en: z.string().trim().max(120).optional().default(""),
  active: z.boolean().default(true),
});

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

  const raw = await req.json().catch(() => null);
  const parsed = wppeSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data karyawan WPPE tidak valid." }, { status: 400 });
  }

  const d = parsed.data;
  const posEn = d.position_en.length >= 2 ? d.position_en : d.position_id;
  const db = getDb();
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM wppe_staff")
    .get() as { m: number };

  const res = db
    .prepare(
      `INSERT INTO wppe_staff (name, license_type, license_number, position_id, position_en, active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.name,
      d.license_type,
      d.license_number,
      d.position_id,
      posEn,
      d.active ? 1 : 0,
      maxOrder.m + 1
    );

  logAdminAction(admin.email, "CREATE_WPPE", d.name, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/");
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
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

  const raw = await req.json().catch(() => null);
  const parsed = wppeSchema.extend({ id: z.number().int().positive() }).safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pembaruan karyawan WPPE tidak valid." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const posEn = d.position_en.length >= 2 ? d.position_en : d.position_id;
  const db = getDb();

  db.prepare(
    `UPDATE wppe_staff
     SET name = ?, license_type = ?, license_number = ?, position_id = ?, position_en = ?, active = ?
     WHERE id = ?`
  ).run(
    d.name,
    d.license_type,
    d.license_number,
    d.position_id,
    posEn,
    d.active ? 1 : 0,
    d.id
  );

  logAdminAction(admin.email, "UPDATE_WPPE", `wppe:${d.id} (${d.name})`, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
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
  db.prepare("DELETE FROM wppe_staff WHERE id = ?").run(id);
  logAdminAction(admin.email, "DELETE_WPPE", `wppe:${id}`, getClientIp(req));
  revalidatePath("/karyawan-wppe");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
