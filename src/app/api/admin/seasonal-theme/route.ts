import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin, isPasswordChangeRequired } from "@/lib/auth";
import { getDb, logAdminAction } from "@/lib/db";
import {
  getActiveSeasonalTheme,
  getSeasonalThemeSetting,
} from "@/lib/queries";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import type { SeasonalThemeKey, SeasonalThemeScope } from "@/lib/types";

const ALLOWED_THEMES = new Set<SeasonalThemeKey>([
  "none",
  "christmas",
  "independence",
]);
const ALLOWED_SCOPES = new Set<SeasonalThemeScope>(["all", "home"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeDateOrNull(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const trimmed = v.trim();
  if (!trimmed) return null;
  return ISO_DATE_RE.test(trimmed) ? trimmed : null;
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { activeTheme, setting } = getActiveSeasonalTheme();
  return NextResponse.json({
    setting,
    active_theme: activeTheme,
  });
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

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const rawTheme = typeof body.theme === "string" ? body.theme.trim() : "none";
  if (!ALLOWED_THEMES.has(rawTheme as SeasonalThemeKey)) {
    return NextResponse.json({ error: "Pilihan tema tidak dikenali." }, { status: 400 });
  }

  const rawScope = typeof body.scope === "string" ? body.scope.trim() : "all";
  if (!ALLOWED_SCOPES.has(rawScope as SeasonalThemeScope)) {
    return NextResponse.json({ error: "Cakupan halaman tidak valid." }, { status: 400 });
  }

  const greetingId =
    typeof body.greeting_id === "string" ? body.greeting_id.trim().slice(0, 180) : "";
  const greetingEn =
    typeof body.greeting_en === "string" ? body.greeting_en.trim().slice(0, 180) : "";

  const startDate = sanitizeDateOrNull(body.start_date);
  const endDate = sanitizeDateOrNull(body.end_date);

  if (
    typeof body.start_date === "string" &&
    body.start_date.trim() !== "" &&
    !startDate
  ) {
    return NextResponse.json(
      { error: "Format tanggal mulai harus YYYY-MM-DD." },
      { status: 400 }
    );
  }
  if (
    typeof body.end_date === "string" &&
    body.end_date.trim() !== "" &&
    !endDate
  ) {
    return NextResponse.json(
      { error: "Format tanggal selesai harus YYYY-MM-DD." },
      { status: 400 }
    );
  }
  if (startDate && endDate && endDate < startDate) {
    return NextResponse.json(
      { error: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai." },
      { status: 400 }
    );
  }

  const payload = {
    theme: rawTheme as SeasonalThemeKey,
    scope: rawScope as SeasonalThemeScope,
    greeting_id: greetingId,
    greeting_en: greetingEn,
    start_date: startDate,
    end_date: endDate,
  };

  const db = getDb();
  db.prepare(
    `INSERT INTO site_settings (setting_key, setting_value, updated_at)
     VALUES ('seasonal_theme', ?, datetime('now'))
     ON CONFLICT(setting_key) DO UPDATE SET
       setting_value = excluded.setting_value,
       updated_at = datetime('now')`
  ).run(JSON.stringify(payload));

  logAdminAction(
    admin.email,
    "UPDATE_SEASONAL_THEME",
    `theme=${payload.theme} scope=${payload.scope} schedule=${startDate || "-"}..${endDate || "-"}`,
    getClientIp(req)
  );
  revalidatePath("/", "layout");

  const updatedSetting = getSeasonalThemeSetting();
  const { activeTheme } = getActiveSeasonalTheme();
  return NextResponse.json({
    ok: true,
    setting: updatedSetting,
    active_theme: activeTheme,
  });
}
