import { editionOf, visibleIn } from "@/lib/edition";
import { errorMessage, fail, json } from "@/lib/http";
import { siteUrl, toRegistryEntry } from "@/lib/registry";
import { getDownloads, getExtension } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/extensions/<id>[?edition=pro] - a single registry entry.
 * Pro-only extensions (any pro.* permission) answer 404 unless the caller is Gratux Pro.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const edition = editionOf(req);
    const record = await getExtension(decodeURIComponent(id));
    if (!record) return fail(404, "Extension not found");
    const downloads = (await getDownloads([record.id]))[record.id] ?? 0;
    const entry = toRegistryEntry(record, downloads, siteUrl(req), edition);
    if (!entry || !visibleIn(edition, entry)) return fail(404, "Extension not found");
    return json(entry, 200, {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      Vary: "X-Gratux-Edition",
    });
  } catch (e) {
    return fail(500, errorMessage(e));
  }
}
