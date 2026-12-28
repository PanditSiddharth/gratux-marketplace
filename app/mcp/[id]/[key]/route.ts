import { relay } from "@/lib/mcp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST /mcp/<device>/<key> - for AI apps that accept only an address. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await ctx.params;
  return relay(req, id, key);
}
