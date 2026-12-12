import { NextResponse } from "next/server";
import { downloadUrl, readLocalPackage } from "@/lib/blob";
import { errorMessage, fail } from "@/lib/http";
import { getApp, incrementAppDownloads } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/apps/<id>/<version>/download
 *
 * Counts the download, then redirects to a short-lived signed link for the APK in Cloudflare R2
 * (the bucket does not have to be public). Yanked and unpublished releases return 404. The client
 * can verify the sha256 from /api/v1/apps (or the app page) before installing.
 */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string; version: string }> },
) {
  try {
    const { id, version } = await ctx.params;
    const record = await getApp(decodeURIComponent(id));
    const release = record?.releases.find((r) => r.version === decodeURIComponent(version));
    if (!record || !record.published || !release || release.yanked) return fail(404, "App not found");

    await incrementAppDownloads(record.id).catch(() => undefined);

    if (release.blobUrl.startsWith("local:")) {
      const bytes = await readLocalPackage(release.blobUrl);
      if (!bytes) return fail(404, "APK is missing on this server");
      return new NextResponse(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "application/vnd.android.package-archive",
          "Content-Disposition": `attachment; filename="${record.id}-${release.version}.apk"`,
          "Content-Length": String(bytes.byteLength),
        },
      });
    }
    return NextResponse.redirect(await downloadUrl(release.blobUrl), { status: 302, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return fail(500, errorMessage(e));
  }
}
