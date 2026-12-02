import { handleError, HttpError, json } from "@/lib/http";
import { approveSubmission, rejectSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * PATCH /api/admin/submissions/<id>
 * body: { action: "approve" | "reject", reviewNote?, notes? }
 *
 * Approve re-validates the stored package, publishes it to the registry and
 * removes the pending copy. Reject only removes the pending copy.
 */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      reviewNote?: unknown;
      notes?: unknown;
    };

    if (body.action === "approve") {
      const result = await approveSubmission(decodeURIComponent(id), {
        reviewNote: body.reviewNote,
        notes: body.notes,
      });
      return json({ ok: true, action: "approve", ...result });
    }

    if (body.action === "reject") {
      const result = await rejectSubmission(decodeURIComponent(id), body.reviewNote);
      return json({ action: "reject", ...result });
    }

    throw new HttpError(400, "action must be 'approve' or 'reject'");
  } catch (e) {
    return handleError(e);
  }
}
