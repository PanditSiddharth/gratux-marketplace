import { removePackage } from "@/lib/blob";
import { normalizeCategories } from "@/lib/gratux";
import { handleError, HttpError, json } from "@/lib/http";
import { deleteApp, getApp, saveApp } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function load(ctx: Ctx) {
  const { id } = await ctx.params;
  const record = await getApp(decodeURIComponent(id));
  if (!record) throw new HttpError(404, "App not found");
  return record;
}

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

function httpUrl(value: string, label: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new HttpError(422, `${label} must be an http(s) URL`);
  }
}

/** PATCH: public listing fields and visibility. APK identity/signature are immutable. */
export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const record = await load(ctx);
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new HttpError(400, "Expected a JSON body");

    if ("name" in body) {
      const name = text(body.name, 120);
      if (!name) throw new HttpError(422, "Name cannot be empty");
      record.name = name;
    }
    if ("publisher" in body) {
      const publisher = text(body.publisher, 120);
      if (!publisher) throw new HttpError(422, "Publisher cannot be empty");
      record.publisher = publisher;
    }
    if ("description" in body) record.description = text(body.description, 500);
    if ("longDescription" in body) record.longDescription = text(body.longDescription, 20000);
    if ("license" in body) record.license = text(body.license, 120);
    if ("categories" in body) record.categories = normalizeCategories(body.categories);
    if ("sourceUrl" in body) record.sourceUrl = httpUrl(text(body.sourceUrl, 500), "Source URL");
    if ("playStoreUrl" in body) record.playStoreUrl = httpUrl(text(body.playStoreUrl, 500), "Play Store URL");
    if ("icon" in body) {
      const icon = text(body.icon, 2000);
      record.icon = /^data:image\/(?:png|gif|jpeg|webp|svg\+xml);/i.test(icon)
        ? icon
        : httpUrl(icon, "Icon");
    }
    if ("published" in body) record.published = body.published === true;
    if ("playUpdate" in body) {
      const input = (body.playUpdate ?? {}) as Record<string, unknown>;
      const versionCode = Number(input.versionCode);
      const minVersionCode = Number(input.minVersionCode);
      const version = text(input.version, 40);
      const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;
      if (!version || !whole(versionCode) || !whole(minVersionCode) || minVersionCode > versionCode) {
        throw new HttpError(422, "Give a version name and code; the blocked-below code cannot exceed it");
      }
      const notes = text(input.notes, 2000);
      const date = text(input.date, 10) || new Date().toISOString().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
        throw new HttpError(422, "Release date must be YYYY-MM-DD");
      }
      record.playUpdate = { version, versionCode, minVersionCode, notes };
      record.playHistory = [
        { version, versionCode, date, notes },
        ...(record.playHistory ?? []).filter((r) => r.versionCode !== versionCode),
      ];
    }
    record.updatedAt = new Date().toISOString();

    await saveApp(record);
    return json({ ok: true, app: record });
  } catch (error) {
    return handleError(error);
  }
}

/** DELETE: remove the listing and all of its APK objects. */
export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const record = await load(ctx);
    await Promise.all(record.releases.map((release) => removePackage(release.blobUrl).catch(() => undefined)));
    await deleteApp(record.id);
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
