import { createHash, randomUUID } from "node:crypto";

/**
 * Relay between AI clients and Gratux on a phone (MCP over HTTPS).
 *
 * The phone long-polls with its device secret; its public id is a hash of that secret, so no
 * registration or database is needed. AI requests are queued for the phone, which checks the
 * MCP key itself and posts the answer back. The relay never stores keys or contents.
 *
 * State is in memory: run ONE Node process (no serverless, no multiple instances).
 */

export interface Job {
  rid: string;
  key: string;
  body: string;
}

export interface Reply {
  status: number;
  body: string;
}

interface Device {
  queue: Job[];
  waiter: ((job: Job | null) => void) | null;
  pending: Map<string, (reply: Reply) => void>;
  lastSeen: number;
}

export const MAX_BODY = 1024 * 1024;
/** All bodies held in memory at once, over all phones. */
const MAX_HELD = 48 * 1024 * 1024;
/** Per address and minute. High, because mobile networks put many users behind one address. */
const MAX_REQUESTS = 1200;
/** New device ids per address and hour. */
const MAX_NEW_DEVICES = 100;
const MAX_DEVICES = 2000;
const MAX_PENDING = 8;
const ONLINE_MS = 45_000;
const POLL_MS = 25_000;
const REPLY_MS = 12 * 60_000;

const store = globalThis as typeof globalThis & { __mcpDevices?: Map<string, Device> };
const devices = (store.__mcpDevices ??= new Map<string, Device>());

let held = 0;
const counters = new Map<string, { count: number; until: number }>();

function count(name: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (counters.size > 20_000) {
    for (const [key, value] of counters) if (value.until < now) counters.delete(key);
    if (counters.size > 20_000) counters.clear();
  }
  const found = counters.get(name);
  if (!found || found.until < now) {
    counters.set(name, { count: 1, until: now + windowMs });
    return true;
  }
  return ++found.count <= max;
}

const address = (req: Request) =>
  req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

export function allowed(req: Request): boolean {
  return count(`r ${address(req)}`, MAX_REQUESTS, 60_000);
}

export function mayPoll(req: Request, id: string): boolean {
  return allowed(req) && (devices.has(id) || count(`d ${address(req)}`, MAX_NEW_DEVICES, 3_600_000));
}

export const hasPending = (id: string) => Boolean(devices.get(id)?.pending.size);

/**
 * Reads a body and stops as soon as it is too large, whatever the headers say. The caller must
 * run `release` when it no longer holds the text. Null: too large, or the server is full.
 */
export async function readBody(req: Request): Promise<{ text: string; release: () => void } | null> {
  let size = 0;
  const release = () => {
    held -= size;
    size = 0;
  };
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return null;
  const chunks: Uint8Array[] = [];
  const reader = req.body?.getReader();
  try {
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      held += value.length;
      if (size > MAX_BODY || held > MAX_HELD) {
        await reader.cancel().catch(() => undefined);
        release();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    release();
    return null;
  }
  return { text: Buffer.concat(chunks).toString("utf8"), release };
}

/** The device id for the phone's secret, or null when the header is not a usable secret. */
export function deviceId(authorization: string | null): string | null {
  const secret = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (secret.length < 40 || secret.length > 100) return null;
  return createHash("sha256").update(secret).digest("hex").slice(0, 32);
}

function device(id: string): Device | null {
  let found = devices.get(id);
  if (found) return found;
  if (devices.size >= MAX_DEVICES) {
    for (const [key, value] of devices) {
      if (!value.pending.size && Date.now() - value.lastSeen > ONLINE_MS) devices.delete(key);
    }
    if (devices.size >= MAX_DEVICES) return null;
  }
  found = { queue: [], waiter: null, pending: new Map(), lastSeen: 0 };
  devices.set(id, found);
  return found;
}

/** The phone waits here for the next request. */
export function poll(id: string, wait: boolean, signal: AbortSignal): Promise<Job | null> {
  const target = device(id);
  if (!target) return Promise.resolve(null);
  target.lastSeen = Date.now();
  target.waiter?.(null);
  const next = target.queue.shift();
  if (next || !wait) return Promise.resolve(next ?? null);
  return new Promise((resolve) => {
    const finish = (job: Job | null) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      if (target.waiter === finish) target.waiter = null;
      target.lastSeen = Date.now();
      resolve(job);
    };
    const abort = () => finish(null);
    const timer = setTimeout(abort, POLL_MS);
    signal.addEventListener("abort", abort);
    target.waiter = finish;
  });
}

export function answer(id: string, rid: string, reply: Reply): boolean {
  const resolve = devices.get(id)?.pending.get(rid);
  resolve?.(reply);
  return Boolean(resolve);
}

function ask(target: Device, key: string, body: string): Promise<Reply> {
  const rid = randomUUID();
  return new Promise((resolve) => {
    const done = (reply: Reply) => {
      clearTimeout(timer);
      target.pending.delete(rid);
      target.queue = target.queue.filter((job) => job.rid !== rid);
      resolve(reply);
    };
    const timer = setTimeout(() => done({ status: 504, body: "" }), REPLY_MS);
    target.pending.set(rid, done);
    const job = { rid, key, body };
    if (target.waiter) target.waiter(job);
    else target.queue.push(job);
  });
}

const JSON_HEADERS = { "Content-Type": "application/json", "Cache-Control": "no-store" };

function rpcError(id: unknown, message: string, status: number): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32000, message } }), {
    status,
    headers: JSON_HEADERS,
  });
}

/** One MCP POST from an AI client. */
export async function relay(req: Request, id: string, key: string): Promise<Response> {
  if (!allowed(req)) return new Response(null, { status: 429 });
  if (!key) return new Response(null, { status: 401 });
  // Checked before the body is read: nothing is buffered for a phone that is not there.
  const target = devices.get(id);
  if (!target || (!target.waiter && Date.now() - target.lastSeen > ONLINE_MS)) {
    return rpcError(null, "The phone is offline: open Gratux and turn the MCP server on.", 503);
  }
  if (target.pending.size >= MAX_PENDING) return rpcError(null, "The phone is busy, try again.", 429);

  const read = await readBody(req);
  if (!read) return new Response(null, { status: 413 });
  const body = read.text;
  let message: { id?: unknown; method?: string } | null = null;
  try {
    message = JSON.parse(body);
  } catch {
    // Answered below.
  }
  // Newer clients probe with server/discover; an empty 400 makes them use "initialize".
  if (!message || message.method === "server/discover") {
    read.release();
    return new Response(null, { status: 400 });
  }
  if (message.id === undefined || !message.method) {
    read.release();
    return new Response(null, { status: 202 });
  }

  const reply = ask(target, key, body);
  void reply.then(read.release);
  const quick = await Promise.race([reply, new Promise<null>((r) => setTimeout(() => r(null), 5_000))]);
  if (quick) {
    return new Response(quick.body || null, { status: quick.status, headers: JSON_HEADERS });
  }

  // Long commands and approvals: stream, so that proxies do not cut a silent connection.
  const encoder = new TextEncoder();
  let ping: ReturnType<typeof setInterval>;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => {
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          clearInterval(ping);
        }
      };
      send(": waiting\n\n");
      ping = setInterval(() => send(": ping\n\n"), 15_000);
      void reply.then((result) => {
        clearInterval(ping);
        const data =
          result.status === 200
            ? result.body
            : JSON.stringify({ jsonrpc: "2.0", id: message.id, error: { code: -32000, message: `Failed (${result.status})` } });
        send(`event: message\ndata: ${data.replace(/\r?\n/g, "")}\n\n`);
        try {
          controller.close();
        } catch {
          // The client has gone.
        }
      });
    },
    cancel() {
      clearInterval(ping);
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
