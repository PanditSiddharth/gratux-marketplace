#!/usr/bin/env node
// Relay: keeps each room's document in memory and forwards updates. Nothing is written to disk.
import { WebSocketServer } from "ws";
import * as Y from "yjs";
import { createHash, randomUUID } from "node:crypto";
import { networkInterfaces } from "node:os";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";

const MB = 1024 * 1024;
export const LIMITS = {
  rooms: 100, // open rooms on the whole relay
  peers: 3, // people in one room
  doc: 10 * MB, // updates received by one room
  total: 200 * MB, // updates held by all rooms
  emptyTtl: 15 * 60 * 1000, // empty room is deleted after this
  roomAge: 12 * 60 * 60 * 1000, // longest session
  ipSockets: 10, // connections per IP at once
  ipRooms: 10, // new rooms per IP per hour
  minuteBytes: 15 * MB, // per connection
  minuteMessages: 3000, // per connection
  helloMs: 10_000,
};
const hash = (value) => createHash("sha256").update(value).digest("hex");

export function startRelay({ port = 8787, host = "0.0.0.0", secret = "", preview = true, limits = {} } = {}) {
  const max = { ...LIMITS, ...limits };
  const rooms = new Map();
  const sockets = new Map(); // ip -> open connections
  const created = new Map(); // ip -> { count, reset }
  let total = 0;
  const drop = (name) => {
    const room = rooms.get(name);
    if (!room) return;
    rooms.delete(name);
    total -= room.size;
    clearTimeout(room.expiry);
    clearTimeout(room.end);
    room.doc.destroy();
  };
  const previews = new Map(); // token -> host socket
  const pending = new Map(); // request id -> { socket, res, timer }
  const web = createServer((req, res) => {
    const end = (status, text) => { res.writeHead(status, { "content-type": "text/plain" }); res.end(text); };
    if (!preview) return end(/^\/(relay\/?)?$/.test(req.url) ? 200 : 404, /^\/(relay\/?)?$/.test(req.url) ? "Gratux collab relay is running" : "Preview is turned off on this relay");
    const first = /^\/p\/([0-9a-f]{32})(\/.*)?$/.exec(req.url);
    if (first) {
      if (!previews.has(first[1])) return end(404, "Preview is not running");
      res.writeHead(302, { "set-cookie": `gx_preview=${first[1]}; Path=/; HttpOnly; SameSite=Lax`, location: "/" + (first[2] ?? "/").replace(/^\/+/, "") });
      return res.end();
    }
    const socket = previews.get(/(?:^|;\s*)gx_preview=([0-9a-f]{32})/.exec(req.headers.cookie ?? "")?.[1]);
    if (!socket) return end(404, "Open the preview link from the host first");
    const chunks = [];
    let size = 0;
    req.on("data", (c) => { size += c.length; if (size > 2_000_000) req.destroy(); else chunks.push(c); });
    req.on("end", () => {
      if (pending.size >= 200) return end(503, "Busy");
      const rid = randomUUID();
      const headers = {};
      for (const key of ["accept", "content-type", "accept-language", "user-agent"]) if (req.headers[key]) headers[key] = req.headers[key];
      pending.set(rid, { socket, res, timer: setTimeout(() => (pending.delete(rid), end(504, "Host did not answer")), 30_000) });
      send(socket, { t: "http", rid, method: req.method, path: req.url, headers, body: Buffer.concat(chunks).toString("base64") });
    });
  });
  web.listen(port, host);
  const server = new WebSocketServer({ server: web, maxPayload: 8 * 1024 * 1024, verifyClient: ({ req }) => !secret || req.url.replace(/\/+$/, "") === `/${secret}` });
  const send = (socket, message) => socket.readyState === 1 && socket.send(JSON.stringify(message));

  server.on("connection", (socket, req) => {
    let room = null;
    // Behind a proxy every connection comes from localhost, so use the forwarded address.
    const local = /^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress ?? "");
    const ip = (local && (req.headers["cf-connecting-ip"] || req.headers["x-real-ip"])) || req.socket.remoteAddress;
    const open = (sockets.get(ip) ?? 0) + 1;
    sockets.set(ip, open);
    const meter = { bytes: 0, messages: 0, reset: Date.now() + 60_000 };
    const hello = setTimeout(() => socket.terminate(), max.helloMs);
    const id = randomUUID();
    const refuse = (message) => (send(socket, { t: "error", message }), socket.close());
    const others = (message) => room.peers.forEach((peer, key) => key !== id && send(peer.socket, message));
    socket.alive = true;
    socket.on("pong", () => (socket.alive = true));
    socket.on("error", () => {});
    socket.on("close", () => {
      clearTimeout(hello);
      const left = sockets.get(ip) - 1;
      left ? sockets.set(ip, left) : sockets.delete(ip);
    });
    if (open > max.ipSockets) return refuse("Too many connections from your network");
    socket.on("message", (data) => {
      if (socket.readyState !== 1) return;
      if (Date.now() > meter.reset) Object.assign(meter, { bytes: 0, messages: 0, reset: Date.now() + 60_000 });
      meter.bytes += data.length;
      if (meter.bytes > max.minuteBytes || ++meter.messages > max.minuteMessages) return refuse("Sending too fast. Try again in a minute.");
      try {
        const message = JSON.parse(data.toString());
        if (!room) {
          if (message.t !== "hello" || !/^[0-9a-f]{16}$/.test(message.room)) return refuse("Bad request");
          let found = rooms.get(message.room);
          if (!found) {
            if (!message.create) return refuse("Room not found. Ask the host for a new invite.");
            if (rooms.size >= max.rooms || total >= max.total) return refuse("Relay is full. Try again later.");
            let quota = created.get(ip);
            if (!quota || Date.now() > quota.reset) created.set(ip, (quota = { count: 0, reset: Date.now() + 3_600_000 }));
            if (++quota.count > max.ipRooms) return refuse("Too many new shares. Try again in an hour.");
            found = { key: hash(message.key), doc: new Y.Doc(), peers: new Map(), size: 0 };
            rooms.set(message.room, found);
            found.end = setTimeout(() => {
              found.peers.forEach((peer) => (send(peer.socket, { t: "error", message: "Session time limit reached. Start a new share." }), peer.socket.close()));
              drop(message.room);
            }, max.roomAge);
            found.end.unref?.();
          }
          if (found.key !== hash(message.key)) return refuse("Wrong key");
          if (found.peers.size >= max.peers) return refuse("Room is full");
          clearTimeout(found.expiry);
          clearTimeout(hello);
          room = found;
          room.peers.set(id, { socket, state: null });
          const sv = Buffer.from(message.sv, "base64");
          send(socket, {
            t: "welcome",
            u: Buffer.from(Y.encodeStateAsUpdate(room.doc, sv)).toString("base64"),
            sv: Buffer.from(Y.encodeStateVector(room.doc)).toString("base64"),
          });
          room.peers.forEach((peer, key) => peer.state && key !== id && send(socket, { t: "aw", id: key, state: peer.state }));
        } else if (message.t === "u") {
          if (room.size + message.u.length > max.doc || total + message.u.length > max.total) return refuse("Room is too large. Start a new share.");
          room.size += message.u.length;
          total += message.u.length;
          Y.applyUpdate(room.doc, Buffer.from(message.u, "base64"));
          others({ t: "u", u: message.u });
        } else if (message.t === "preview" && preview) {
          for (const [token, owner] of previews) if (owner === socket) previews.delete(token);
          if (/^[0-9a-f]{32}$/.test(message.token) && !previews.has(message.token) && previews.size < 200) previews.set(message.token, socket);
        } else if (message.t === "httpr") {
          const wait = pending.get(message.rid);
          if (!wait || wait.socket !== socket) return;
          pending.delete(message.rid);
          clearTimeout(wait.timer);
          try {
            const { "set-cookie": _, ...headers } = message.headers ?? {};
            wait.res.writeHead(message.status, headers);
            wait.res.end(Buffer.from(message.body, "base64"));
          } catch { wait.res.destroy(); }
        } else if (message.t === "d") {
          if (data.length > 200_000) return;
          const target = room.peers.get(message.to);
          if (target) send(target.socket, { t: "d", from: id, data: message.data });
        } else if (message.t === "aw") {
          if (data.length > 20_000) return;
          room.peers.get(id).state = message.state;
          others({ t: "aw", id, state: message.state });
        }
      } catch {
        refuse("Bad message");
      }
    });
    socket.on("close", () => {
      for (const [token, owner] of previews) if (owner === socket) previews.delete(token);
      if (!room) return;
      room.peers.delete(id);
      others({ t: "leave", id });
      if (!room.peers.size) {
        const name = [...rooms].find(([, value]) => value === room)?.[0];
        // The age limit may already have removed this room.
        if (!name) return;
        room.expiry = setTimeout(() => drop(name), max.emptyTtl);
        room.expiry.unref?.();
      }
    });
  });

  const heartbeat = setInterval(() => {
    for (const socket of server.clients) {
      if (!socket.alive) socket.terminate();
      else (socket.alive = false), socket.ping();
    }
  }, 20_000);
  server.on("close", () => {
    clearInterval(heartbeat);
    for (const name of [...rooms.keys()]) drop(name);
    web.close();
  });
  return server;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 8787;
  startRelay({ port, host: process.env.HOST || "0.0.0.0", secret: process.env.RELAY_SECRET || "", preview: process.env.PREVIEW !== "0" }).on("listening", () => {
    console.log("Collab relay is running. Use one of these as the relay address:");
    const addresses = Object.values(networkInterfaces()).flat().filter((a) => a.family === "IPv4" && !a.internal);
    for (const { address } of [...addresses, { address: "127.0.0.1" }]) console.log(`  ws://${address}:${port}`);
  });
}
