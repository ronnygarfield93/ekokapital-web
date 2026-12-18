import { buildPageMetadata } from "@/lib/seo";
import { ExternalLink, ZoomIn } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import {
  WppeCompositionDiagram,
  type WppeFunctionStat,
} from "@/components/WppeCompositionDiagram";
import { dictionary, pickLang } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { getActiveWppeStaff, getOrgStructureSetting } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Struktur Organisasi",
  description: "Bagan struktur organisasi perusahaan dan komposisi pemegang lisensi WPPE PT Ekokapital Sekuritas.",
  path: "/struktur-organisasi",
});

export default async function StrukturOrganisasiPage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const { imageUrl } = getOrgStructureSetting();
  const wppeStaff = getActiveWppeStaff();

  // Aggregate counts server-side so only diagram statistics (no individual names) are sent
  const statMap = new Map<string, WppeFunctionStat>();
  for (const person of wppeStaff) {
    const label =
      pickLang(lang, person.position_id, person.position_en).trim() ||
      (isEn ? "Other" : "Lainnya");
    const key = label.toLowerCase();
    const existing = statMap.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      statMap.set(key, { label, count: 1 });
    }
  }
  const wppeFunctionStats = Array.from(statMap.values()).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );

  return (
    <>
      <PageHero
        eyebrow={t.nav.about}
        title={t.nav.orgStructure}
        subtitle={
          isEn
            ? "Official organizational structure of PT Ekokapital Sekuritas ensuring clear segregation of duties and governance."
            : "Bagan struktur organisasi resmi PT Ekokapital Sekuritas yang memastikan pemisahan fungsi dan tata kelola yang jelas."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.orgStructure },
        ]}
      />

      <section className="relative overflow-hidden py-14">
        <div className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute right-0 bottom-8 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="eko-liquid-card overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 bg-white/60 px-6 py-4 backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-800">
                {isEn
                  ? "PT Ekokapital Sekuritas — Organization Chart"
                  : "Bagan Struktur Organisasi — PT Ekokapital Sekuritas"}
              </p>
              <a
                href={imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:border-navy-400 hover:bg-navy-50"
              >
                <ZoomIn className="h-3.5 w-3.5 text-gold-600" />
                <span>{isEn ? "Open Full Size" : "Buka Ukuran Penuh"}</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </div>

            <div className="p-4 sm:p-8 lg:p-10">
              <a
                href={imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-2xl border border-slate-200/70 bg-white transition hover:opacity-95"
                title={isEn ? "Click to open full size" : "Klik untuk memperbesar gambar"}
              >
                <img
                  src={imageUrl}
                  alt={
                    isEn
                      ? "Organization Structure of PT Ekokapital Sekuritas"
                      : "Struktur Organisasi PT Ekokapital Sekuritas"
                  }
                  width={1024}
                  height={475}
                  decoding="async"
                  className="mx-auto h-auto w-full object-contain"
                />
              </a>
            </div>
          </div>

          <WppeCompositionDiagram
            items={wppeFunctionStats}
            total={wppeStaff.length}
            lang={lang}
          />
        </div>
      </section>
    </>
  );
}
