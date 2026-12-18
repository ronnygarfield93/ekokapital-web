import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ekokapital.com"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = {
  url: "/images/logo-ekokapital.png",
  width: 510,
  height: 120,
  alt: "PT Ekokapital Sekuritas",
};

interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
}: PageMetaOptions): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: "PT Ekokapital Sekuritas",
      title: `${title} | PT Ekokapital Sekuritas`,
      description,
      url: path,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary",
      title: `${title} | PT Ekokapital Sekuritas`,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}
