import assert from "node:assert/strict";
import test from "node:test";
import { searchPrompts } from "../src/lib/search.js";
import { render, segments } from "../src/lib/template.js";

test("splits a prompt into text and variables", () => {
  assert.deepEqual(segments("Hi {{name}}, {{name}}!", { name: "Ann" }), [
    { text: "Hi " },
    { text: "Ann", name: "name" },
    { text: ", " },
    { text: "Ann", name: "name" },
    { text: "!" },
  ]);
});

test("does not expand placeholders inside a value", () => {
  assert.equal(render("{{a}} {{b}}", { a: "{{b}} $&", b: "x" }), "{{b}} $& x");
});

const prompt = (title, extra = {}) => ({
  title,
  summary: "",
  tags: ["other"],
  author: "someone",
  body: "",
  ...extra,
});
const library = [
  prompt("Code review", { body: "translate nothing" }),
  prompt("Helper", { tags: ["translate"] }),
  prompt("Translate 翻譯"),
];
const titles = (...args) => searchPrompts(library, ...args).map((result) => result.title);

test("ranks title matches before tags and text", () => {
  assert.deepEqual(titles("TRANSLATE"), ["Translate 翻譯", "Helper", "Code review"]);
});

test("needs every word and keeps the order without a query", () => {
  assert.deepEqual(titles("translate 翻譯"), ["Translate 翻譯"]);
  assert.deepEqual(titles("missing"), []);
  assert.deepEqual(titles(" "), ["Code review", "Helper", "Translate 翻譯"]);
});

test("filters by tag", () => {
  assert.deepEqual(titles("", "translate"), ["Helper"]);
});
