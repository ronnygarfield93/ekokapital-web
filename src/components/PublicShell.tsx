import type { ReactNode } from "react";
import { getServerLang } from "@/lib/server-lang";
import {
  getActiveNotices,
  getActiveSeasonalTheme,
  getExchangeHolidays,
  getJakartaTodayIso,
} from "@/lib/queries";
import { isIdxMarketOpen } from "@/lib/idx-market-hours";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FraudNoticeModal } from "./FraudNoticeModal";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { FloatingExchangeCalendar } from "./FloatingExchangeCalendar";
import { SeasonalThemeOverlay } from "./SeasonalThemeOverlay";

export async function PublicShell({ children }: { children: ReactNode }) {
  const lang = await getServerLang();
  const notices = getActiveNotices();
  const serverNow = new Date();
  const serverNowMs = serverNow.getTime();
  const todayIso = getJakartaTodayIso();
  const holidays = getExchangeHolidays();
  const { activeTheme, setting: seasonalSetting } =
    getActiveSeasonalTheme(todayIso);
  const initialMarketOpen = isIdxMarketOpen(
    holidays.map((h) => h.holiday_date),
    serverNow
  );

  return (
    <div className="bg-eko-surface flex min-h-screen flex-col">
      <SmoothScrollProvider />
      <SeasonalThemeOverlay
        activeTheme={activeTheme}
        scope={seasonalSetting.scope}
        greetingId={seasonalSetting.greeting_id}
        greetingEn={seasonalSetting.greeting_en}
        lang={lang}
      />
      <FraudNoticeModal notices={notices} lang={lang} />
      <SiteHeader lang={lang} />
      <main className="flex-1">{children}</main>
      <SiteFooter
        lang={lang}
        activeTheme={activeTheme}
        themeScope={seasonalSetting.scope}
      />
      <FloatingExchangeCalendar
        holidays={holidays}
        todayIso={todayIso}
        serverNowMs={serverNowMs}
        initialMarketOpen={initialMarketOpen}
        lang={lang}
      />
    </div>
  );
}
