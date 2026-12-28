import { relay } from "@/lib/mcp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST /mcp/<device> - MCP endpoint of one phone; the key is a Bearer header. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const key = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  return relay(req, id, key);
}
