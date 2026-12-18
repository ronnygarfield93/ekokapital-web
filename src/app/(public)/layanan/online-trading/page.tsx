import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  Apple,
  CheckCircle2,
  Download,
  FileText,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { dictionary, pickLang } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { COMPANY_INFO } from "@/lib/company-data";
import { getPublishedDocuments } from "@/lib/queries";

export const metadata = buildPageMetadata({
  title: "Online & Mobile Trading (e-TOP)",
  description: "Unduh aplikasi Ekokapital Online Trading (e-TOP) untuk Windows, macOS, Android, dan iOS dengan data pasar real-time Bursa Efek Indonesia.",
  path: "/layanan/online-trading",
});

export default async function OnlineTradingPage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const desktopApps = getPublishedDocuments("etop_desktop");
  const manuals = getPublishedDocuments("etop_manual");

  return (
    <>
      <PageHero
        eyebrow={t.nav.services}
        title={t.nav.onlineTrading}
        subtitle={
          isEn
            ? "Ekokapital e-TOP delivers real-time IDX market quotes, rapid order execution, and portfolio monitoring across desktop and mobile."
            : "Aplikasi trading Ekokapital e-TOP menghadirkan data pasar BEI real-time, eksekusi order cepat, dan pemantauan portofolio di desktop maupun smartphone."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.services },
          { label: "e-TOP Trading" },
        ]}
      />

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Desktop Downloads */}
          <div className="eko-liquid-card rounded-3xl p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-gold-300">
                <Laptop className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-600">
                  Desktop Application
                </p>
                <h2 className="font-serif text-2xl font-bold text-navy-900">
                  e-TOP Desktop
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {isEn
                ? "Full-featured workstation for active equity traders with multi-window order books, charting, and real-time trade confirmations."
                : "Aplikasi desktop berkinerja tinggi untuk investor aktif dengan tampilan order book multi-jendela, grafik, dan konfirmasi transaksi real-time."}
            </p>

            <div className="mt-6 space-y-3">
              {desktopApps.map((app) => {
                const label = pickLang(lang, app.title_id, app.title_en);
                const isMac = /mac|apple|osx/i.test(`${app.title_id} ${app.title_en}`);
                const isLegacy = /legacy|32-bit/i.test(`${app.title_id} ${app.title_en}`);
                const isLocal = app.file_url.startsWith("/api/uploads/");
                return (
                  <a
                    key={app.id}
                    href={app.file_url}
                    target={isLocal ? undefined : "_blank"}
                    rel={isLocal ? undefined : "noopener noreferrer"}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-navy-900 transition hover:border-navy-400 hover:bg-navy-50"
                  >
                    <span className="inline-flex items-center gap-3">
                      {isMac ? (
                        <Apple className="h-5 w-5 shrink-0 text-navy-700" />
                      ) : (
                        <Monitor
                          className={`h-5 w-5 shrink-0 ${
                            isLegacy ? "text-slate-500" : "text-navy-700"
                          }`}
                        />
                      )}
                      <span>{label}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2">
                      {app.file_size && (
                        <span className="hidden rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200 sm:inline-block">
                          {app.file_size}
                        </span>
                      )}
                      <Download className="h-4 w-4 text-gold-600" />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Mobile Apps */}
          <div className="bg-eko-hero rounded-3xl p-7 text-white shadow-xl sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-500/20 text-gold-300">
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-300">
                  Mobile Application
                </p>
                <h2 className="font-serif text-2xl font-bold text-white">
                  e-TOP Mobile
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-navy-100">
              {isEn
                ? "Trade anywhere with real-time market signals, watchlist monitoring, and instant order status on Android and iOS."
                : "Bertransaksi saham di mana saja dengan sinyal real-time, pantauan watchlist, dan status order instan di perangkat Android maupun iOS."}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={COMPANY_INFO.playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get it on Google Play"
                className="eko-btn-shine group flex items-center gap-3.5 rounded-xl border border-white/25 bg-black/90 px-4 py-3 text-white shadow-lg transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-black"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-8 w-8 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M3.61 1.814L13.793 12 3.61 22.186a1.52 1.52 0 0 1-.46-1.106V2.92c0-.43.175-.82.46-1.106z"
                  />
                  <path
                    fill="#34A853"
                    d="M17.27 8.523L13.793 12 3.61 1.814c.385-.38.983-.48 1.503-.183l12.157 6.892z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M20.365 10.278c1.047.594 1.047 2.85 0 3.444l-3.095 1.755L13.793 12l3.477-3.477 3.095 1.755z"
                  />
                  <path
                    fill="#EA4335"
                    d="M13.793 12l3.477 3.477-12.157 6.892c-.52.297-1.118.197-1.503-.183L13.793 12z"
                  />
                </svg>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-300">
                    Get it on
                  </span>
                  <span className="block text-base font-semibold tracking-tight text-white">
                    Google Play
                  </span>
                </div>
              </a>

              <a
                href={COMPANY_INFO.appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download on the App Store"
                className="eko-btn-shine group flex items-center gap-3.5 rounded-xl border border-white/25 bg-black/90 px-4 py-3 text-white shadow-lg transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-black"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-8 w-8 shrink-0 fill-white"
                  aria-hidden="true"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.17-.54 2.83-1.34" />
                </svg>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-medium tracking-wide text-slate-300">
                    Download on the
                  </span>
                  <span className="block text-base font-semibold tracking-tight text-white">
                    App Store
                  </span>
                </div>
              </a>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-navy-950/60 p-4 text-xs text-navy-100">
              <div className="flex items-center gap-2 font-semibold text-gold-300">
                <ShieldCheck className="h-4 w-4" />
                <span>{isEn ? "Account Security Reminder" : "Imbauan Keamanan Akun"}</span>
              </div>
              <ul className="mt-2 space-y-1.5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                  <span>
                    {isEn
                      ? "Never share your User ID, Password, or Trading PIN with anyone."
                      : "Jangan pernah membagikan User ID, Password, atau PIN transaksi kepada siapapun."}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                  <span>
                    {isEn
                      ? "Download e-TOP only from official stores or ekokapital.com."
                      : "Unduh e-TOP hanya melalui toko aplikasi resmi atau situs ekokapital.com."}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* User Manuals from DB */}
        <div className="eko-liquid-card rounded-3xl p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-navy-900">
                {isEn ? "e-TOP User Manuals & Documentation" : "Buku Panduan Aplikasi e-TOP"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isEn
                  ? "Step-by-step operating instructions for desktop and mobile trading."
                  : "Panduan lengkap operasional aplikasi e-TOP versi desktop dan mobile."}
              </p>
            </div>
            <Link
              href="/legal/disclaimer-etop"
              className="text-xs font-bold text-navy-700 underline hover:text-gold-600"
            >
              {t.footer.etopDisclaimer}
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {manuals.map((doc) => (
              <a
                key={doc.id}
                href={doc.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-navy-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-100 text-navy-700">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">
                      {pickLang(lang, doc.title_id, doc.title_en)}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {pickLang(lang, doc.description_id, doc.description_en)}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white">
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
