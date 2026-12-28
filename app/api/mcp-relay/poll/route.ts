import { deviceId, mayPoll, poll } from "@/lib/mcp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** GET /api/mcp-relay/poll - Gratux on the phone waits for the next MCP request. */
export async function GET(req: Request) {
  const id = deviceId(req.headers.get("authorization"));
  if (!id) return new Response(null, { status: 401 });
  if (!mayPoll(req, id)) return new Response(null, { status: 429 });
  const job = await poll(id, new URL(req.url).searchParams.get("wait") !== "0", req.signal);
  if (!job) return new Response(null, { status: 204 });
  return Response.json(job, { headers: { "Cache-Control": "no-store" } });
}
