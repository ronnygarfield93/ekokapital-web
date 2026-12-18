import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { DM_Sans, Outfit } from "next/font/google";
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

export const metadata: Metadata = {
  title: {
    default: "PT Ekokapital Sekuritas",
    template: "%s | PT Ekokapital Sekuritas",
  },
  description:
    "PT Ekokapital Sekuritas adalah Perusahaan Efek Anggota Bursa Efek Indonesia (Kode AB: ES) yang berizin dan diawasi oleh OJK sejak tahun 2000. Layanan Online Trading e-TOP, Pembukaan Rekening Efek, dan Tata Kelola Perusahaan.",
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Opt root layout into dynamic rendering so Next.js injects the per-request CSP nonce
  await headers();
  return (
    <html lang="id" className={`${dmSans.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
