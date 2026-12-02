import { handleError, HttpError, json } from "@/lib/http";
import { submitPackage } from "@/lib/submissions";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Vercel serverless functions accept request bodies up to 4.5 MB. */
const MAX_UPLOAD_BYTES = 4_400_000;

/**
 * POST /api/v1/submissions (multipart): file=<.gxpkg|.gxp>, submittedBy?, contact?, notes?
 *
 * Public submission endpoint. The package is validated and stored as pending;
 * it does not appear in the registry until an admin approves it.
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData().catch(() => null);
    if (!form) throw new HttpError(400, "Expected a multipart form upload");
    const file = form.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "Choose a .gxpkg file to upload");
    if (!/\.(gxpkg|gxp)$/i.test(file.name)) {
      throw new HttpError(400, "The package must be a .gxpkg file (legacy .gxp also works)");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new HttpError(413, `File is ${(file.size / 1024 / 1024).toFixed(1)} MB; submissions are limited to 4.4 MB`);
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "";

    const submission = await submitPackage(new Uint8Array(await file.arrayBuffer()), {
      submittedBy: form.get("submittedBy"),
      contact: form.get("contact"),
      notes: form.get("notes"),
      ip,
    });

    return json(
      {
        ok: true,
        id: submission.id,
        status: submission.status,
        packageId: submission.packageId,
        version: submission.packageVersion,
        hash: submission.hash,
        warnings: submission.warnings,
      },
      201,
    );
  } catch (e) {
    return handleError(e);
  }
}
