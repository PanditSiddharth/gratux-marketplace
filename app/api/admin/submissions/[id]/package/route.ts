import { NextResponse } from "next/server";
import { readStoredPackage } from "@/lib/blob";
import { errorMessage, fail } from "@/lib/http";
import { getSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";

/** Admin-only download of the pending .gxpkg, for code review before approval. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const submission = await getSubmission(decodeURIComponent(id));
    if (!submission) return fail(404, "Submission not found");

    const bytes = await readStoredPackage(submission.packageRef);
    if (!bytes) return fail(410, "The submitted package file is no longer available");

    const filename = `${submission.packageId}-${submission.packageVersion}.gxpkg`;
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return fail(500, errorMessage(e));
  }
}
