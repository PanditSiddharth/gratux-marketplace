import { createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { cookies } from "next/headers";
import { inspectAndroidApk } from "@/lib/apk-inspect";
import { MAX_APK_BYTES, publishAppApk } from "@/lib/app-publish";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { handleError, HttpError, json } from "@/lib/http";
import { getApp } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Admin APK upload: the browser sends the raw .apk as the request body (so it
 * can show real upload progress). The server streams it to a temp file, runs
 * the same aapt/apksigner checks as `npm run publish:app`, then publishes.
 *
 * This route lives outside /api/admin on purpose: proxy.ts buffers request
 * bodies for matched paths (small default limit). Session + CSRF checks are
 * therefore done here.
 *
 * POST /api/app-upload/<id>?notes=...&required=1
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  let dir = "";
  try {
    // CSRF: same-origin only.
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) {
      throw new HttpError(403, "Cross-site request blocked");
    }
    if (!(await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value))) {
      throw new HttpError(401, "Not signed in");
    }

    const { id: rawId } = await ctx.params;
    const id = decodeURIComponent(rawId);
    const existing = await getApp(id);
    if (!existing) {
      throw new HttpError(404, "App listing nahi mili. Pehli publish terminal se karo (npm run publish:app), phir yahan se updates.");
    }

    const url = new URL(req.url);
    const notes = (url.searchParams.get("notes") || "").slice(0, 2000);
    const requiredUpdate = url.searchParams.get("required") === "1";

    const declared = Number(req.headers.get("content-length") || 0);
    if (declared > MAX_APK_BYTES) throw new HttpError(413, `APK ${MAX_APK_BYTES / 1024 / 1024} MB se badi hai`);
    if (!req.body) throw new HttpError(400, "APK file body missing");

    dir = await mkdtemp(join(tmpdir(), "gratux-apk-"));
    const file = join(dir, "upload.apk");
    let received = 0;
    const limiter = new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        received += chunk.length;
        if (received > MAX_APK_BYTES) callback(new HttpError(413, `APK ${MAX_APK_BYTES / 1024 / 1024} MB se badi hai`));
        else callback(null, chunk);
      },
    });
    await pipeline(Readable.fromWeb(req.body as never), limiter, createWriteStream(file));
    if (received === 0) throw new HttpError(400, "Empty file");

    const bytes = new Uint8Array(await readFile(file));
    let details;
    try {
      details = await inspectAndroidApk(file, bytes);
    } catch (error) {
      throw new HttpError(422, error instanceof Error ? error.message : String(error));
    }

    const result = await publishAppApk(bytes, details, {
      id,
      notes,
      required: requiredUpdate,
      publish: true,
    });
    return json({
      ok: true,
      version: result.release.version,
      versionCode: result.release.versionCode,
      unchanged: result.unchanged,
      required: result.release.required === true,
    });
  } catch (error) {
    return handleError(error);
  } finally {
    if (dir) await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
