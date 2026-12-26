import assert from "node:assert/strict";
import test from "node:test";
import { modelsAt } from "../src/lib/models.js";
import { elapsed, parsePostUrl } from "../src/lib/post.js";
import { searchPrompts } from "../src/lib/search.js";

test("reads the author and the time from a post address", () => {
  assert.deepEqual(parsePostUrl("https://x.com/Theo/status/2136193762397438207"), {
    handle: "theo",
    id: "2136193762397438207",
    published: "2026-12-24T20:14:16.173Z",
  });
  assert.equal(parsePostUrl("https://x.com/theo"), null);
  assert.equal(parsePostUrl(undefined), null);
});

test("says how long ago a post was made", () => {
  const start = "2026-01-01T00:00:00.000Z";
  const after = (days) => elapsed(start, Date.parse(start) + days * 86_400_000);
  assert.equal(after(-1), "剛剛");
  assert.equal(after(0.5 / 24), "30 分鐘前");
  assert.equal(after(0.99), "23 小時前");
  assert.equal(after(1), "1 天前");
  assert.equal(after(59), "59 天前");
  assert.equal(after(61), "2 個月前");
  assert.equal(after(800), "2 年前");
});

test("finds the models of the day and their successors", () => {
  const labs = [
    {
      lab: "Claude",
      source: "https://example.com",
      lines: [
        [
          { date: "2026-09-22", name: "Opus 5.5" },
          { date: "2026-12-21", name: "Opus 5.6" },
        ],
        [{ date: "2026-11-09", name: "Fable 5.2" }],
      ],
    },
  ];
  const on = (day) => modelsAt(labs, `${day}T12:00:00.000Z`)[0].models;
  assert.deepEqual(on("2026-09-21"), []);
  assert.deepEqual(on("2026-10-16"), [{ then: "Opus 5.5", now: "Opus 5.6" }]);
  assert.deepEqual(on("2026-12-21"), [
    { then: "Opus 5.6", now: "Opus 5.6" },
    { then: "Fable 5.2", now: "Fable 5.2" },
  ]);
});

test("searches authors first, then titles, then text", () => {
  const prompt = (handle, title, body) => ({ handle, name: handle, title, body });
  const library = [prompt("a", "x", "about theo"), prompt("b", "theo said", ""), prompt("theo", "CI", "fast")];
  const handles = (query) => searchPrompts(library, query).map((result) => result.handle);
  assert.deepEqual(handles("THEO"), ["theo", "b", "a"]);
  assert.deepEqual(handles("theo fast"), ["theo"]);
  assert.deepEqual(handles("nothing"), []);
  assert.deepEqual(handles(""), ["a", "b", "theo"]);
});
