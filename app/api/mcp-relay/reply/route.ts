import { allowed, answer, deviceId, hasPending, readBody } from "@/lib/mcp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST /api/mcp-relay/reply - Gratux sends the answer to one request. */
export async function POST(req: Request) {
  const id = deviceId(req.headers.get("authorization"));
  if (!id) return new Response(null, { status: 401 });
  if (!allowed(req)) return new Response(null, { status: 429 });
  if (!hasPending(id)) return new Response(null, { status: 404 });
  const read = await readBody(req);
  if (!read) return new Response(null, { status: 413 });
  let data: { rid?: unknown; status?: unknown; body?: unknown } | null = null;
  try {
    data = JSON.parse(read.text);
  } catch {
    // Rejected below.
  }
  read.release();
  const status = Number(data?.status);
  const body = typeof data?.body === "string" ? data.body : "";
  if (typeof data?.rid !== "string" || !Number.isInteger(status) || status < 200 || status > 599) {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: answer(id, data.rid, { status, body }) ? 204 : 404 });
}
