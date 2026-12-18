import { buildPageMetadata } from "@/lib/seo";
import { Landmark } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { MorphDownloadButton } from "@/components/MorphDownloadButton";
import { dictionary, pickLang } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { getPublishedDocuments } from "@/lib/queries";

export const metadata = buildPageMetadata({
  title: "Ringkasan Risalah RUPS",
  description: "Publikasi ringkasan risalah Rapat Umum Pemegang Saham (RUPS) PT Ekokapital Sekuritas.",
  path: "/tata-kelola/rups",
});

export default async function RupsPage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const docs = getPublishedDocuments("rups");

  return (
    <>
      <PageHero
        eyebrow={t.nav.governance}
        title={t.nav.rups}
        subtitle={
          isEn
            ? "Official announcements and summaries of General Meeting of Shareholders (GMS) resolutions."
            : "Pengumuman resmi dan ringkasan risalah Rapat Umum Pemegang Saham (RUPS) PT Ekokapital Sekuritas."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.governance },
          { label: t.nav.rups },
        ]}
      />

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                  <Landmark className="h-6 w-6" />
                </div>
                <div>
                  {doc.year && (
                    <span className="rounded-md bg-gold-100 px-2 py-0.5 font-mono text-xs font-bold text-gold-800">
                      {doc.year}
                    </span>
                  )}
                  <h2 className="mt-1.5 text-base font-bold text-navy-900">
                    {pickLang(lang, doc.title_id, doc.title_en)}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {pickLang(lang, doc.description_id, doc.description_en)}
                  </p>
                </div>
              </div>

              <MorphDownloadButton
                href={doc.file_url}
                label={t.common.downloadPdf}
                variant="navy"
                size="sm"
                isEn={isEn}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
