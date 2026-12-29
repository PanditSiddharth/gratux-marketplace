import type { MetadataRoute } from "next";
import { DOCS } from "@/app/docs/docs-map";
import { getPlayReleases } from "@/lib/play-releases";
import { RELEASES } from "@/lib/releases";
import { COMPARISONS, FEATURES, SITE } from "@/lib/site-content";
import { listExtensions } from "@/lib/store";

// Keep this route on the Node.js server: the optional dynamic entries use Mongoose.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const siteUrl = SITE.replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages must remain available to crawlers even if MongoDB is offline.
  const staticPaths = [
    "/",
    "/updates",
    "/features",
    "/apps",
    "/extensions",
    "/faq",
    "/pricing",
    "/privacy",
    "/terms",
    ...DOCS.map((doc) => doc.href),
    ...FEATURES.map((feature) => `/features/${feature.slug}`),
    ...COMPARISONS.map((comparison) => `/compare/${comparison.slug}`),
  ];

  // Both data sources are optional. A database outage must not turn the sitemap
  // into a 500 response or prevent Google from discovering the static pages.
  const [extensions, releases] = await Promise.all([
    listExtensions().catch(() => []),
    getPlayReleases().catch(() => []),
  ]);

  const latestRelease = releases[0] ?? RELEASES[0];
  const lastModified = latestRelease?.date
    ? new Date(`${latestRelease.date}T00:00:00.000Z`)
    : undefined;

  const dynamicPaths = extensions
    .filter((extension) => extension.published)
    .map((extension) => `/extensions/${encodeURIComponent(extension.id)}`);

  const uniquePaths = [...new Set([...staticPaths, ...dynamicPaths])];

  return uniquePaths.map((pathname) => ({
    url: new URL(pathname, `${siteUrl}/`).toString(),
    ...(lastModified ? { lastModified } : {}),
  }));
}
