export interface JakartaClock {
  dateIso: string; // YYYY-MM-DD
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  minutesOfDay: number; // 0..1439 in Asia/Jakarta (WIB)
}

export function getJakartaClock(date: Date = new Date()): JakartaClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const y = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
  const m = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const d = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  const hr = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const min = Number(parts.find((p) => p.type === "minute")?.value ?? "0");

  const pad = (n: number) => String(n).padStart(2, "0");
  const dateIso = `${y}-${pad(m)}-${pad(d)}`;
  const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const minutesOfDay = hr * 60 + min;

  return { dateIso, dayOfWeek, minutesOfDay };
}

/**
 * Checks if IDX Regular Market is currently open (Asia/Jakarta / WIB):
 * - Excludes weekends (Sat/Sun) and dates listed in `holidayDates`
 * - Mon–Thu: 08:45–12:00 (Pre-Opening + Session I) and 13:30–16:15 (Session II + Pre-Closing/Closing)
 * - Friday : 08:45–11:30 (Pre-Opening + Session I) and 14:00–16:15 (Session II + Pre-Closing/Closing)
 */
export function isIdxMarketOpen(
  holidayDates: Iterable<string>,
  date: Date = new Date()
): boolean {
  const { dateIso, dayOfWeek, minutesOfDay } = getJakartaClock(date);
  if (dayOfWeek === 0 || dayOfWeek === 6) return false;

  for (const h of holidayDates) {
    if (h === dateIso) return false;
  }

  const openStart = 8 * 60 + 45; // 08:45
  const closeEnd = 16 * 60 + 15; // 16:15

  if (dayOfWeek === 5) {
    // Friday
    const friBreakStart = 11 * 60 + 30; // 11:30
    const friSession2Start = 14 * 60; // 14:00
    return (
      (minutesOfDay >= openStart && minutesOfDay < friBreakStart) ||
      (minutesOfDay >= friSession2Start && minutesOfDay <= closeEnd)
    );
  }

  // Monday – Thursday
  const breakStart = 12 * 60; // 12:00
  const session2Start = 13 * 60 + 30; // 13:30
  return (
    (minutesOfDay >= openStart && minutesOfDay < breakStart) ||
    (minutesOfDay >= session2Start && minutesOfDay <= closeEnd)
  );
}
