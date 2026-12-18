import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { WppeCardsClient } from "@/components/WppeCardsClient";
import { dictionary } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import { getActiveWppeStaff } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Karyawan WPPE Berizin OJK",
  description: "Daftar tenaga profesional Wakil Perantara Pedagang Efek (WPPE) berizin resmi OJK di PT Ekokapital Sekuritas.",
  path: "/karyawan-wppe",
});

export default async function KaryawanWppePage() {
  const lang = await getServerLang();
  const t = dictionary[lang];
  const isEn = lang === "en";
  const staff = getActiveWppeStaff();

  return (
    <>
      <PageHero
        eyebrow={t.nav.about}
        title={t.nav.wppe}
        subtitle={
          isEn
            ? "Official directory of PT Ekokapital Sekuritas personnel holding OJK Securities Broker Representative (WPPE) licenses."
            : "Daftar resmi karyawan PT Ekokapital Sekuritas yang memiliki izin Wakil Perantara Pedagang Efek (WPPE) dari OJK."
        }
        breadcrumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.wppe },
        ]}
      />

      <section className="relative overflow-hidden py-14 sm:py-16">
        <div className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WppeCardsClient staff={staff} lang={lang} />
        </div>
      </section>
    </>
  );
}
