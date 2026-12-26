import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { parsePostUrl } from "../src/lib/post.js";
import { openStore, visitorFrom } from "./store.mjs";

// Cloudflare closes a connection that has been silent for 100 seconds.
const HEARTBEAT = 25_000;
const MAX_LISTENERS = 2000;
const MAX_LISTENERS_PER_VISITOR = 30;
const MAX_UNREAD_BYTES = 64 * 1024;

const event = (name, data) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

/** The ids of the posts in prompts/. Nothing else can be counted. */
export function readIds(directory) {
  const urls = readdirSync(directory)
    .filter((name) => name.endsWith(".md"))
    .map((name) => /^url: (\S+)$/m.exec(readFileSync(`${directory}/${name}`, "utf8"))?.[1]);
  return new Set(urls.map((url) => parsePostUrl(url)?.id).filter(Boolean));
}

/**
 * GET /events sends every count, then each new copy as it happens.
 * POST /copies/<post id> counts one copy.
 */
export function createCounter({ store, ids, origins }) {
  const listeners = new Map();
  const send = (message) => {
    for (const response of listeners.keys()) {
      if (response.writableLength > MAX_UNREAD_BYTES) response.destroy();
      else response.write(message);
    }
  };

  const listen = (response, visitor) => {
    const own = [...listeners.values()].filter((other) => other === visitor).length;
    if (listeners.size >= MAX_LISTENERS || own >= MAX_LISTENERS_PER_VISITOR) return response.writeHead(503).end();
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store, no-transform" });
    response.write(event("counts", store.counts()));
    listeners.set(response, visitor);
    response.on("close", () => listeners.delete(response));
  };

  const server = createServer((request, response) => {
    request.resume();
    const { method, headers } = request;
    const { pathname } = new URL(request.url, "http://counter");
    const visitor = visitorFrom(headers["cf-connecting-ip"] ?? request.socket.remoteAddress ?? "");
    const allowed = origins.includes(headers.origin);
    response.setHeader("vary", "origin");
    if (allowed) response.setHeader("access-control-allow-origin", headers.origin);

    if (method === "GET" && pathname === "/health") return response.end("ok");
    if (method === "GET" && pathname === "/events") return listen(response, visitor);
    const id = /^\/copies\/(\d+)$/.exec(pathname)?.[1];
    if (method !== "POST" || !ids.has(id)) return response.writeHead(404).end();
    if (!allowed) return response.writeHead(403).end();
    try {
      const count = store.add(id, visitor);
      if (count) send(event("copy", { id, count }));
      response.writeHead(204).end();
    } catch (error) {
      console.error(error);
      response.writeHead(500).end();
    }
  });

  const heartbeat = setInterval(() => send(":\n\n"), HEARTBEAT);
  server.on("close", () => clearInterval(heartbeat));
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PORT = "3000", DATA = "/data/copies.db", ORIGINS = "" } = process.env;
  const store = openStore(DATA);
  const ids = readIds("prompts");
  const server = createCounter({ store, ids, origins: ORIGINS.split(",") });
  server.listen(Number(PORT), () => console.log(`Counting copies of ${ids.size} prompts on port ${PORT}.`));
  for (const signal of ["SIGTERM", "SIGINT"])
    process.once(signal, () => {
      server.close(() => {
        store.close();
        process.exit();
      });
      server.closeAllConnections();
    });
}
