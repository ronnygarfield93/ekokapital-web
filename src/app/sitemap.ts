import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/queries";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1.0 },
  { path: "/company-profile", changeFrequency: "monthly", priority: 0.9 },
  { path: "/visi-misi", changeFrequency: "yearly", priority: 0.7 },
  { path: "/manajemen", changeFrequency: "monthly", priority: 0.8 },
  { path: "/struktur-kepemilikan", changeFrequency: "yearly", priority: 0.7 },
  { path: "/struktur-organisasi", changeFrequency: "monthly", priority: 0.8 },
  { path: "/karyawan-wppe", changeFrequency: "monthly", priority: 0.8 },
  { path: "/layanan/online-trading", changeFrequency: "monthly", priority: 0.9 },
  { path: "/layanan/buka-rekening", changeFrequency: "monthly", priority: 0.9 },
  { path: "/layanan/penarikan-dana", changeFrequency: "monthly", priority: 0.8 },
  { path: "/layanan/remote-trading", changeFrequency: "monthly", priority: 0.8 },
  { path: "/layanan/kalender-bursa", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tata-kelola/laporan-perusahaan", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tata-kelola/gcg", changeFrequency: "yearly", priority: 0.7 },
  { path: "/tata-kelola/rups", changeFrequency: "yearly", priority: 0.7 },
  { path: "/tata-kelola/pengaduan-nasabah", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tata-kelola/whistleblowing", changeFrequency: "monthly", priority: 0.7 },
  { path: "/berita", changeFrequency: "daily", priority: 0.9 },
  { path: "/kontak", changeFrequency: "monthly", priority: 0.8 },
  { path: "/legal/kebijakan-privasi", changeFrequency: "yearly", priority: 0.5 },
  { path: "/legal/disclaimer-website", changeFrequency: "yearly", priority: 0.5 },
  { path: "/legal/disclaimer-etop", changeFrequency: "yearly", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  let postEntries: MetadataRoute.Sitemap = [];
  try {
    const posts = getPublishedPosts({ limit: 500 });
    postEntries = posts.map((post) => ({
      url: `${SITE_URL}/berita/${post.slug}`,
      lastModified: post.updated_at
        ? new Date(post.updated_at)
        : post.published_at
          ? new Date(post.published_at)
          : now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    postEntries = [];
  }

  return [...staticEntries, ...postEntries];
}
