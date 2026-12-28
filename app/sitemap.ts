import type { MetadataRoute } from "next";
import { DOCS } from "@/app/docs/docs-map";
import { getPlayReleases } from "@/lib/play-releases";
import { COMPARISONS, FEATURES, SITE } from "@/lib/site-content";
import { listExtensions } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const records = await listExtensions().catch(() => []);
  const [latest] = await getPlayReleases();
  const paths = [
    "/features", "/apps", "/extensions", "/faq", "/pricing", "/privacy", "/terms",
    ...DOCS.map((d) => d.href),
    ...FEATURES.map((f) => `/features/${f.slug}`),
    ...COMPARISONS.map((c) => `/compare/${c.slug}`),
    ...records.filter((r) => r.published).map((r) => `/extensions/${encodeURIComponent(r.id)}`),
  ];
  return [
    { url: `${SITE}/updates`, lastModified: latest.date },
    { url: SITE, lastModified: latest.date },
    ...paths.map((p) => ({ url: SITE + p })),
  ];
}
