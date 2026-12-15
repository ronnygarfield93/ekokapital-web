import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import { getClientIp, verifySameOrigin } from "@/lib/security";

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split("-").map(Number);
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const holidaySchema = z.object({
  id: z.number().int().positive().optional(),
  holiday_date: z
    .string()
    .trim()
    .refine(isValidIsoDate, { message: "Format tanggal tidak valid (YYYY-MM-DD)." }),
  title_id: z.string().trim().min(2).max(160),
  title_en: z.string().trim().max(160).optional(),
  category: z.enum(["national", "joint"]).default("national"),
});

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const holidays = db
    .prepare("SELECT * FROM exchange_holidays ORDER BY holiday_date ASC")
    .all();
  return NextResponse.json({ holidays });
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
  const parsed = holidaySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data hari libur bursa tidak valid. Pastikan tanggal dan keterangan terisi." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const titleEn = d.title_en && d.title_en.length >= 2 ? d.title_en : d.title_id;
  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM exchange_holidays WHERE holiday_date = ?")
    .get(d.holiday_date) as { id: number } | undefined;
  if (existing) {
    return NextResponse.json(
      { error: `Tanggal ${d.holiday_date} sudah terdaftar. Gunakan tombol Edit untuk memperbarui.` },
      { status: 409 }
    );
  }

  const res = db
    .prepare(
      `INSERT INTO exchange_holidays (holiday_date, title_id, title_en, category)
       VALUES (?, ?, ?, ?)`
    )
    .run(d.holiday_date, d.title_id, titleEn, d.category);

  logAdminAction(
    admin.email,
    "CREATE_HOLIDAY",
    `${d.holiday_date} - ${d.title_id}`,
    getClientIp(req)
  );
  revalidatePath("/");
  revalidatePath("/layanan/kalender-bursa");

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
  const parsed = holidaySchema.extend({ id: z.number().int().positive() }).safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pembaruan hari libur bursa tidak valid." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const titleEn = d.title_en && d.title_en.length >= 2 ? d.title_en : d.title_id;
  const db = getDb();

  const conflict = db
    .prepare("SELECT id FROM exchange_holidays WHERE holiday_date = ? AND id != ?")
    .get(d.holiday_date, d.id) as { id: number } | undefined;
  if (conflict) {
    return NextResponse.json(
      { error: `Tanggal ${d.holiday_date} sudah digunakan oleh jadwal libur lain.` },
      { status: 409 }
    );
  }

  db.prepare(
    `UPDATE exchange_holidays
     SET holiday_date = ?, title_id = ?, title_en = ?, category = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(d.holiday_date, d.title_id, titleEn, d.category, d.id);

  logAdminAction(
    admin.email,
    "UPDATE_HOLIDAY",
    `holiday:${d.id} (${d.holiday_date})`,
    getClientIp(req)
  );
  revalidatePath("/");
  revalidatePath("/layanan/kalender-bursa");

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
  db.prepare("DELETE FROM exchange_holidays WHERE id = ?").run(id);
  logAdminAction(admin.email, "DELETE_HOLIDAY", `holiday:${id}`, getClientIp(req));
  revalidatePath("/");
  revalidatePath("/layanan/kalender-bursa");

  return NextResponse.json({ ok: true });
}
