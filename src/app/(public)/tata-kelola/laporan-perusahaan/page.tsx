import { PageHero } from "@/components/PageHero";
import { CorporateReportsClient } from "@/components/CorporateReportsClient";
import { dictionary } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { getPublishedDocuments } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Laporan Perusahaan",
  description:
    "Publikasi laporan perusahaan, laporan keuangan auditan, laporan tahunan, dan dokumen keterbukaan informasi PT Ekokapital Sekuritas.",
  path: "/tata-kelola/laporan-perusahaan",
});

export default async function LaporanPerusahaanPage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const docs = getPublishedDocuments("financial_report");

  return (
    <>
      <PageHero
        eyebrow={t.nav.governance}
        title={t.nav.financialReports}
        subtitle={
          isEn
            ? "Official corporate reports of PT Ekokapital Sekuritas — including audited financial statements, annual disclosures, and regulatory publications in compliance with OJK standards."
            : "Publikasi resmi laporan perusahaan PT Ekokapital Sekuritas — mencakup laporan keuangan auditan, laporan tahunan, serta laporan keterbukaan informasi lainnya sesuai ketentuan OJK."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.governance },
          { label: t.nav.financialReports },
        ]}
      />

      <section className="relative overflow-hidden py-14 sm:py-16">
        <div className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CorporateReportsClient docs={docs} lang={lang} />
        </div>
      </section>
    </>
  );
}
