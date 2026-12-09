import type { MetadataRoute } from "next";
import { api } from "@convex/_generated/api";
import { getConvexClient } from "@/lib/convexServer";
import { SITE_URL } from "@/lib/publicConfig";
import type { PublicCase } from "@/lib/cases";

// /sitemap.xml: every public page plus each published case from the CMS.
// Rebuilt at most once an hour, so new cases show up without a deploy.
export const revalidate = 3600;

const PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/leistungen", priority: 0.8 },
  { path: "/cases", priority: 0.9 },
  { path: "/records", priority: 0.7 },
  { path: "/jobs", priority: 0.5 },
  { path: "/impressum", priority: 0.1 },
  { path: "/datenschutz", priority: 0.1 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: p.priority,
  }));

  let cases: MetadataRoute.Sitemap = [];
  try {
    const list = (await getConvexClient().query(api.cases.listPublished, {})) as PublicCase[];
    cases = list.map((c) => ({
      url: `${SITE_URL}/cases/${c.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    }));
  } catch {
    // CMS unreachable: the sitemap still lists the fixed pages
  }
  return [...pages, ...cases];
}
