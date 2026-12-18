import { getDb } from "./db";
import type {
  DocumentCategory,
  DocumentItem,
  ExchangeHolidayItem,
  NoticeItem,
  PostCategory,
  PostItem,
  SeasonalThemeKey,
  SeasonalThemeScope,
  SeasonalThemeSetting,
  WppeStaffItem,
} from "./types";

function toPlain<T>(row: unknown): T {
  return { ...(row as Record<string, unknown>) } as T;
}

function toPlainList<T>(rows: unknown[]): T[] {
  return rows.map((r) => toPlain<T>(r));
}

export function getPublishedPosts(options?: {
  category?: PostCategory;
  search?: string;
  limit?: number;
}): PostItem[] {
  const db = getDb();
  const clauses: string[] = ["published = 1"];
  const params: Array<string | number> = [];

  if (options?.category) {
    clauses.push("category = ?");
    params.push(options.category);
  }
  if (options?.search && options.search.trim()) {
    const like = `%${options.search.trim()}%`;
    clauses.push(
      "(title_id LIKE ? OR title_en LIKE ? OR excerpt_id LIKE ? OR excerpt_en LIKE ? OR content_id LIKE ? OR content_en LIKE ?)"
    );
    params.push(like, like, like, like, like, like);
  }

  let sql = `SELECT * FROM posts WHERE ${clauses.join(" AND ")} ORDER BY published_at DESC, id DESC`;
  if (options?.limit) {
    sql += " LIMIT ?";
    params.push(options.limit);
  }
  return toPlainList<PostItem>(db.prepare(sql).all(...params));
}

export function getPostBySlug(slug: string): PostItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM posts WHERE slug = ? AND published = 1")
    .get(slug);
  return row ? toPlain<PostItem>(row) : null;
}

export function getPublishedDocuments(category?: DocumentCategory): DocumentItem[] {
  const db = getDb();
  if (category) {
    const orderBy =
      category === "etop_desktop" ? "id ASC" : "year DESC, id DESC";
    return toPlainList<DocumentItem>(
      db
        .prepare(
          `SELECT * FROM documents WHERE published = 1 AND TRIM(file_url) != '' AND category = ? ORDER BY ${orderBy}`
        )
        .all(category)
    );
  }
  return toPlainList<DocumentItem>(
    db
      .prepare(
        "SELECT * FROM documents WHERE published = 1 AND TRIM(file_url) != '' ORDER BY category ASC, year DESC, id DESC"
      )
      .all()
  );
}

export function getActiveWppeStaff(): WppeStaffItem[] {
  const db = getDb();
  return toPlainList<WppeStaffItem>(
    db
      .prepare(
        "SELECT * FROM wppe_staff WHERE active = 1 ORDER BY sort_order ASC, id ASC"
      )
      .all()
  );
}

export function getActiveNotices(): NoticeItem[] {
  const db = getDb();
  return toPlainList<NoticeItem>(
    db.prepare("SELECT * FROM notices WHERE active = 1 ORDER BY id DESC").all()
  );
}

export function getJakartaTodayIso(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function getExchangeHolidays(year?: number): ExchangeHolidayItem[] {
  const db = getDb();
  if (year && Number.isInteger(year)) {
    return toPlainList<ExchangeHolidayItem>(
      db
        .prepare(
          "SELECT * FROM exchange_holidays WHERE substr(holiday_date, 1, 4) = ? ORDER BY holiday_date ASC"
        )
        .all(String(year))
    );
  }
  return toPlainList<ExchangeHolidayItem>(
    db
      .prepare("SELECT * FROM exchange_holidays ORDER BY holiday_date ASC")
      .all()
  );
}

export function getUpcomingExchangeHolidays(
  fromDateIso?: string,
  limit = 3
): ExchangeHolidayItem[] {
  const db = getDb();
  const baseDate = fromDateIso || getJakartaTodayIso();
  return toPlainList<ExchangeHolidayItem>(
    db
      .prepare(
        "SELECT * FROM exchange_holidays WHERE holiday_date >= ? ORDER BY holiday_date ASC LIMIT ?"
      )
      .all(baseDate, limit)
  );
}

export const DEFAULT_ORG_STRUCTURE_IMAGE = "/images/struktur-organisasi.jpg";

export function getOrgStructureSetting(): {
  imageUrl: string;
  isCustom: boolean;
  updatedAt: string | null;
} {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT setting_value, updated_at FROM site_settings WHERE setting_key = 'org_structure_image'"
    )
    .get() as { setting_value: string; updated_at: string } | undefined;

  if (row?.setting_value && row.setting_value.trim()) {
    return {
      imageUrl: row.setting_value.trim(),
      isCustom: true,
      updatedAt: row.updated_at ?? null,
    };
  }
  return {
    imageUrl: DEFAULT_ORG_STRUCTURE_IMAGE,
    isCustom: false,
    updatedAt: null,
  };
}

export const DEFAULT_SEASONAL_THEME: SeasonalThemeSetting = {
  theme: "christmas",
  scope: "all",
  greeting_id:
    "Selamat Hari Natal 2026 & Menyongsong Tahun Baru 2027 — PT Ekokapital Sekuritas",
  greeting_en:
    "Merry Christmas 2026 & Happy New Year 2027 — PT Ekokapital Sekuritas",
  start_date: null,
  end_date: null,
  updated_at: null,
};

export function getSeasonalThemeSetting(): SeasonalThemeSetting {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT setting_value, updated_at FROM site_settings WHERE setting_key = 'seasonal_theme'"
    )
    .get() as { setting_value: string; updated_at: string } | undefined;

  if (!row?.setting_value) {
    return { ...DEFAULT_SEASONAL_THEME };
  }

  try {
    const parsed = JSON.parse(row.setting_value) as Partial<SeasonalThemeSetting>;
    const theme: SeasonalThemeKey =
      parsed.theme === "christmas" ||
      parsed.theme === "independence" ||
      parsed.theme === "none"
        ? parsed.theme
        : DEFAULT_SEASONAL_THEME.theme;
    const scope: SeasonalThemeScope =
      parsed.scope === "home" || parsed.scope === "all" ? parsed.scope : "all";
    return {
      theme,
      scope,
      greeting_id:
        typeof parsed.greeting_id === "string"
          ? parsed.greeting_id
          : DEFAULT_SEASONAL_THEME.greeting_id,
      greeting_en:
        typeof parsed.greeting_en === "string"
          ? parsed.greeting_en
          : DEFAULT_SEASONAL_THEME.greeting_en,
      start_date:
        typeof parsed.start_date === "string" && parsed.start_date.trim()
          ? parsed.start_date.trim()
          : null,
      end_date:
        typeof parsed.end_date === "string" && parsed.end_date.trim()
          ? parsed.end_date.trim()
          : null,
      updated_at: row.updated_at ?? null,
    };
  } catch {
    return { ...DEFAULT_SEASONAL_THEME };
  }
}

export function getActiveSeasonalTheme(todayIso?: string): {
  activeTheme: SeasonalThemeKey;
  setting: SeasonalThemeSetting;
} {
  const setting = getSeasonalThemeSetting();
  if (setting.theme === "none") {
    return { activeTheme: "none", setting };
  }
  const today = todayIso || getJakartaTodayIso();
  if (setting.start_date && today < setting.start_date) {
    return { activeTheme: "none", setting };
  }
  if (setting.end_date && today > setting.end_date) {
    return { activeTheme: "none", setting };
  }
  return { activeTheme: setting.theme, setting };
}
