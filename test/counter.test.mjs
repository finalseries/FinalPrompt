import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createCounter, readIds } from "../counter/server.mjs";
import { openStore, visitorFrom } from "../counter/store.mjs";

const SITE = "https://site.example";

test("a visitor counts once per prompt per day", () => {
  let today = "2026-12-26T10:00:00Z";
  const store = openStore(":memory:", () => new Date(today));
  assert.equal(store.add("1", "a"), 1);
  assert.equal(store.add("1", "a"), null);
  assert.equal(store.add("1", "b"), 2);
  assert.equal(store.add("2", "a"), 1);
  today = "2026-12-27T00:00:00Z";
  assert.equal(store.add("1", "a"), 3);
  assert.deepEqual(store.counts(), { 1: 3, 2: 1 });
  store.close();
});

test("one IPv6 network is one visitor", () => {
  assert.equal(visitorFrom("203.0.113.9"), "203.0.113.9");
  assert.equal(visitorFrom("2001:db8:1:2:3:4:5:6"), visitorFrom("2001:DB8:1:2::9"));
  assert.equal(visitorFrom("2001:db8::1"), "2001:0db8:0000:0000");
  assert.notEqual(visitorFrom("2001:db8:1:2::1"), visitorFrom("2001:db8:1:3::1"));
});

test("every prompt in this repository can be counted", () => {
  assert.ok(readIds("prompts").has("2136193762397438207"));
});

test("sends all counts first, then each new copy", async () => {
  const store = openStore(":memory:");
  store.add("7", "earlier");
  const server = createCounter({ store, ids: new Set(["7"]), origins: [SITE] }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = async (id, origin = SITE, ip = "203.0.113.9") =>
    (await fetch(`${base}/copies/${id}`, { method: "POST", headers: { origin, "cf-connecting-ip": ip } })).status;

  const events = await fetch(`${base}/events`, { headers: { origin: SITE } });
  assert.equal(events.headers.get("access-control-allow-origin"), SITE);
  const reader = events.body.pipeThrough(new TextDecoderStream()).getReader();
  assert.equal((await reader.read()).value, 'event: counts\ndata: {"7":1}\n\n');

  assert.equal(await post("8"), 404);
  assert.equal(await post("7", "https://other.example"), 403);
  assert.equal(await post("7"), 204);
  assert.equal(await post("7"), 204);
  assert.equal(await post("7", SITE, "203.0.113.10"), 204);
  let received = "";
  while (!received.includes('"count":3')) received += (await reader.read()).value;
  assert.equal(received, 'event: copy\ndata: {"id":"7","count":2}\n\nevent: copy\ndata: {"id":"7","count":3}\n\n');

  await reader.cancel();
  server.closeAllConnections();
  server.close();
  await once(server, "close");
  store.close();
});
