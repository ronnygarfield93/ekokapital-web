import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { DM_Sans, Outfit } from "next/font/google";
import { COMPANY_INFO } from "@/lib/company-data";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const DEFAULT_DESCRIPTION =
  "PT Ekokapital Sekuritas adalah Perusahaan Efek Anggota Bursa Efek Indonesia (Kode AB: ES) yang berizin dan diawasi oleh OJK sejak tahun 2000. Layanan Online Trading e-TOP, Pembukaan Rekening Efek, dan Tata Kelola Perusahaan.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PT Ekokapital Sekuritas",
    template: "%s | PT Ekokapital Sekuritas",
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PT Ekokapital Sekuritas",
    title: "PT Ekokapital Sekuritas — Anggota Bursa Efek Indonesia (Kode AB: ES)",
    description: DEFAULT_DESCRIPTION,
    url: "/",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary",
    title: "PT Ekokapital Sekuritas",
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  icons: {
    icon: "/images/favicon-ekokapital.jpeg",
    shortcut: "/images/favicon-ekokapital.jpeg",
    apple: "/images/favicon-ekokapital.jpeg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "FinancialService",
  name: COMPANY_INFO.name,
  alternateName: "Ekokapital Sekuritas (ES)",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-ekokapital.png`,
  description: DEFAULT_DESCRIPTION,
  telephone: COMPANY_INFO.mainPhone,
  email: COMPANY_INFO.csEmail,
  foundingDate: "2000-07-12",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Graha FamilyMart Lantai 6, Jl. Setiabudi Selatan Kav. 10",
    addressLocality: "Jakarta Selatan",
    addressRegion: "DKI Jakarta",
    postalCode: "12920",
    addressCountry: "ID",
  },
  areaServed: "ID",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Opt root layout into dynamic rendering so Next.js injects the per-request CSP nonce
  const headerList = await headers();
  const nonce = headerList.get("x-nonce") ?? undefined;
  return (
    <html lang="id" className={`${dmSans.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
