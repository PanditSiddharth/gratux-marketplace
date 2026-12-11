import { removePackage } from "@/lib/blob";
import { handleError, HttpError, json } from "@/lib/http";
import { getApp, saveApp } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; version: string }> };

async function load(ctx: Ctx) {
  const { id, version } = await ctx.params;
  const record = await getApp(decodeURIComponent(id));
  const decodedVersion = decodeURIComponent(version);
  const release = record?.releases.find((item) => item.version === decodedVersion);
  if (!record || !release) throw new HttpError(404, "App release not found");
  return { record, release };
}

/**
 * PATCH { yanked?: boolean, notes?: string, required?: boolean }.
 * `required: true` makes this a mandatory update: installed builds with a lower
 * versionCode are blocked by Gratux Pro until they install it.
 */
export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const { record, release } = await load(ctx);
    const body = (await req.json().catch(() => null)) as { yanked?: unknown; notes?: unknown; required?: unknown } | null;
    if (!body) throw new HttpError(400, "Expected a JSON body");
    if (typeof body.yanked === "boolean") release.yanked = body.yanked;
    if (typeof body.notes === "string") release.notes = body.notes.trim().slice(0, 2000);
    if (typeof body.required === "boolean") release.required = body.required;
    record.updatedAt = new Date().toISOString();
    await saveApp(record);
    return json({ ok: true, release });
  } catch (error) {
    return handleError(error);
  }
}

/** DELETE: permanently remove this version from metadata and R2/local storage. */
export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const { record, release } = await load(ctx);
    record.releases = record.releases.filter((item) => item.version !== release.version);
    record.updatedAt = new Date().toISOString();
    await saveApp(record);
    await removePackage(release.blobUrl).catch(() => undefined);
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
