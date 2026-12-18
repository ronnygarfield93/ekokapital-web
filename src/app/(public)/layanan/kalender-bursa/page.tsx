import { PageHero } from "@/components/PageHero";
import { ExchangeCalendarClient } from "@/components/ExchangeCalendarClient";
import { dictionary } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { getExchangeHolidays, getJakartaTodayIso } from "@/lib/queries";
import { isIdxMarketOpen } from "@/lib/idx-market-hours";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Kalender Libur Bursa (BEI)",
  description:
    "Jadwal resmi hari libur perdagangan, cuti bersama, dan jam perdagangan Pasar Reguler Bursa Efek Indonesia (BEI).",
  path: "/layanan/kalender-bursa",
});

export default async function KalenderBursaPage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const serverNow = new Date();
  const serverNowMs = serverNow.getTime();
  const holidays = getExchangeHolidays();
  const todayIso = getJakartaTodayIso();
  const initialMarketOpen = isIdxMarketOpen(
    holidays.map((h) => h.holiday_date),
    serverNow
  );

  return (
    <>
      <PageHero
        eyebrow={isEn ? "Trading Schedule & Reference" : "Layanan & Jadwal Perdagangan"}
        title={t.nav.exchangeCalendar}
        subtitle={
          isEn
            ? "Official Indonesia Stock Exchange (IDX) trading holidays, joint leave dates, and regular market operating hours to help plan your transactions and T+2 settlements."
            : "Jadwal resmi hari libur perdagangan dan cuti bersama Bursa Efek Indonesia (BEI) sebagai acuan transaksi saham, penyelesaian (T+2), dan penarikan dana nasabah."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.services },
          { label: t.nav.exchangeCalendar },
        ]}
      />

      <section className="relative overflow-hidden py-14 sm:py-16">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ExchangeCalendarClient
            holidays={holidays}
            todayIso={todayIso}
            serverNowMs={serverNowMs}
            initialMarketOpen={initialMarketOpen}
            lang={lang}
          />
        </div>
      </section>
    </>
  );
}
