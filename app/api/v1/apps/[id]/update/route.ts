import { NextResponse } from "next/server";
import { requiredVersionCode } from "@/lib/edition";
import { errorMessage } from "@/lib/http";
import { activeAppReleases, appDownloadUrl, siteUrl } from "@/lib/registry";
import { getApp } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const noStore = { "Cache-Control": "no-store, max-age=0" };

/**
 * GET /api/v1/apps/<id>/update?versionCode=<installed>[&version=<name>]
 *
 * Called by an installed app (Gratux Pro) when it starts and is online.
 *
 *  - updateAvailable: a live release with a higher versionCode exists.
 *  - required: the installed build is older than the newest release the admin
 *    marked "Required". The app must not run until it has updated.
 *  - notes: release notes of every newer release (newest first, max 8) so the
 *    prompt can say what the fixes are.
 */
export async function GET(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const record = await getApp(decodeURIComponent(id));
    if (!record || !record.published) {
      return NextResponse.json({ error: "App not found" }, { status: 404, headers: noStore });
    }
    const url = new URL(req.url);
    const installed = Math.max(0, Math.floor(Number(url.searchParams.get("versionCode") || 0)) || 0);
    const base = siteUrl(req);

    const play = record.playUpdate;
    if (play) {
      const updateAvailable = play.versionCode > installed;
      return NextResponse.json(
        {
          id: record.id,
          packageId: record.packageId,
          installedVersionCode: installed,
          updateAvailable,
          required: play.minVersionCode > installed,
          minVersionCode: play.minVersionCode,
          latest: { version: play.version, versionCode: play.versionCode },
          notes: updateAvailable ? [{ version: play.version, notes: play.notes }] : [],
        },
        { headers: noStore },
      );
    }

    const releases = activeAppReleases(record);
    const latest = releases[0];
    if (!latest) {
      return NextResponse.json(
        { id: record.id, packageId: record.packageId, installedVersionCode: installed, updateAvailable: false, required: false, latest: null },
        { headers: noStore },
      );
    }

    const requiredCode = requiredVersionCode(record);
    const newer = releases.filter((r) => r.versionCode > installed);
    const updateAvailable = latest.versionCode > installed;
    const required = requiredCode > installed;

    return NextResponse.json(
      {
        id: record.id,
        packageId: record.packageId,
        installedVersionCode: installed,
        updateAvailable,
        required,
        minVersionCode: requiredCode,
        latest: {
          version: latest.version,
          versionCode: latest.versionCode,
          size: latest.size,
          hash: latest.hash,
          date: latest.date,
          notes: latest.notes,
          minSdk: latest.minSdk,
          required: Boolean(latest.required),
          download: appDownloadUrl(base, record.id, latest.version),
        },
        notes: newer.slice(0, 8).map((r) => ({
          version: r.version,
          versionCode: r.versionCode,
          date: r.date,
          required: Boolean(r.required),
          notes: r.notes,
        })),
        checkedAt: new Date().toISOString(),
      },
      { headers: noStore },
    );
  } catch (e) {
    return NextResponse.json({ error: errorMessage(e) }, { status: 500, headers: noStore });
  }
}
