import { NextResponse } from "next/server";
import { downloadUrl, readLocalPackage } from "@/lib/blob";
import { editionOf, visibleIn } from "@/lib/edition";
import { stripPackageExtension } from "@/lib/gratux";
import { errorMessage, fail } from "@/lib/http";
import { getExtension, incrementDownloads } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/packages/<id>/<version>.gxpkg (.gxp is still accepted)
 *
 * Counts the download, then redirects to a short-lived signed link for the package in Cloudflare R2
 * (the bucket does not have to be public). The app verifies the sha256 from the registry, so the
 * storage host does not need to be trusted. Yanked releases and unpublished extensions return 404.
 *
 * Pro-only packages (any pro.* permission) are served only to Gratux Pro: the Pro registry
 * puts `?edition=pro` on its package links, and the Pro app also sends X-Gratux-Edition.
 * Everyone else gets 404, exactly as if the package did not exist.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string; version: string }> }) {
  try {
    const { id, version: rawVersion } = await ctx.params;
    const version = stripPackageExtension(decodeURIComponent(rawVersion));
    const record = await getExtension(decodeURIComponent(id));
    const release = record?.releases.find((r) => r.version === version);
    if (!record || !release || release.yanked) return fail(404, "Package not found");
    if (!visibleIn(editionOf(req), { permissions: release.permissions })) return fail(404, "Package not found");
    if (release.channel === "test") {
      if (!release.expiresAt || Date.parse(release.expiresAt) <= Date.now()) return fail(410, "NOT FOR PUBLIC USE — TEST BUILD EXPIRED");
    } else if (!record.published) {
      return fail(404, "Package not found");
    }

    await incrementDownloads(record.id).catch(() => undefined);

    if (release.blobUrl.startsWith("local:")) {
      const bytes = await readLocalPackage(release.blobUrl);
      if (!bytes) return fail(404, "Package file is missing on this server");
      return new NextResponse(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${record.id}-${release.version}.gxpkg"`,
          "Content-Length": String(bytes.byteLength),
        },
      });
    }
    // The link is signed per request and valid for minutes: it must never be cached or shared.
    return NextResponse.redirect(await downloadUrl(release.blobUrl), { status: 302, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return fail(500, errorMessage(e));
  }
}
