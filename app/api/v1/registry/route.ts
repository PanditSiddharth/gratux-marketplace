import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { editionOf, visibleIn } from "@/lib/edition";
import { MANIFEST_SCHEMA_VERSION } from "@/lib/gratux";
import { errorMessage, fail } from "@/lib/http";
import { siteUrl, toRegistryEntry } from "@/lib/registry";
import { getDownloads, listExtensions } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/registry[?q=text&category=Name&edition=pro]
 *
 * Same JSON as the app's bundled assets/extensions/registry.json, so the app
 * parses it with LocalAssetRegistryProvider.parse unchanged. Package links are
 * absolute https URLs; hashes are sha256 of the .gxpkg bytes.
 *
 * Edition: Gratux Pro sends `?edition=pro` and receives every extension, with package
 * links that carry `?edition=pro` (the package route refuses Pro-only packages without it).
 * Plain Gratux (no parameter) never receives extensions that declare pro.*
 * permissions, so Pro-only extensions are not even listed there.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const category = (url.searchParams.get("category") || "").trim();
    const edition = editionOf(req);
    const base = siteUrl(req);

    const records = (await listExtensions()).filter((r) => r.published);
    const downloads = await getDownloads(records.map((r) => r.id));

    const extensions = records
      .map((r) => toRegistryEntry(r, downloads[r.id] ?? 0, base, edition))
      .filter((e): e is NonNullable<typeof e> => e !== null)
      .filter((e) => visibleIn(edition, e))
      .filter((e) => !category || e.categories.includes(category))
      .filter((e) => !q || [e.name, e.id, e.description, e.publisher].some((s) => s.toLowerCase().includes(q)));

    const body = JSON.stringify({
      schemaVersion: MANIFEST_SCHEMA_VERSION,
      generatedAt: new Date().toISOString(),
      edition,
      extensions,
    });

    // The ETag ignores generatedAt and the download counter, so unchanged catalogues return 304.
    const etag =
      '"' +
      createHash("sha1")
        .update(edition + JSON.stringify(extensions.map((e) => ({ ...e, downloads: 0 }))))
        .digest("hex") +
      '"';
    const headers = {
      ETag: etag,
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      // The edition may also come from a header, so caches must keep both variants apart.
      Vary: "X-Gratux-Edition",
    };
    if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });
    return new NextResponse(body, { status: 200, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
  } catch (e) {
    return fail(500, errorMessage(e));
  }
}
