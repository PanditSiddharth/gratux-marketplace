import { errorMessage, json } from "@/lib/http";
import { activeAppReleases, appDownloadUrl, siteUrl } from "@/lib/registry";
import { getAppDownloads, listApps } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/apps
 *
 * Lists published app editions. APK editions include their newest release and
 * absolute download URL; store-only editions include `playStoreUrl` and no APK
 * release. APK bytes live in Cloudflare R2; the download endpoint only counts
 * and redirects.
 */
export async function GET(req: Request) {
  try {
    const base = siteUrl(req);
    const records = (await listApps()).filter((record) => record.published);
    const downloads = await getAppDownloads(records.map((record) => record.id));

    const apps = records.flatMap((record) => {
      const releases = activeAppReleases(record);
      const latest = releases[0];
      if (!latest && !record.playStoreUrl) return [];
      return [
        {
          id: record.id,
          name: record.name,
          publisher: record.publisher,
          description: record.description,
          packageId: record.packageId,
          license: record.license,
          sourceUrl: record.sourceUrl,
          playStoreUrl: record.playStoreUrl,
          categories: record.categories,
          downloads: downloads[record.id] ?? 0,
          version: latest?.version ?? "",
          versionCode: latest?.versionCode ?? 0,
          size: latest?.size ?? 0,
          hash: latest?.hash ?? "",
          minSdk: latest?.minSdk ?? 0,
          targetSdk: latest?.targetSdk ?? 0,
          abis: latest?.abis ?? [],
          notes: latest?.notes ?? "",
          date: latest?.date ?? "",
          download: latest ? appDownloadUrl(base, record.id, latest.version) : record.playStoreUrl,
          releases: releases.map((r) => ({
            version: r.version,
            versionCode: r.versionCode,
            size: r.size,
            hash: r.hash,
            notes: r.notes,
            date: r.date,
            download: appDownloadUrl(base, record.id, r.version),
          })),
        },
      ];
    });

    return json({ apps });
  } catch (e) {
    return json({ error: errorMessage(e) }, 500);
  }
}
