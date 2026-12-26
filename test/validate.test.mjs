import assert from "node:assert/strict";
import test from "node:test";
import { loadLibrary, validateModels, validatePerson, validatePrompt } from "../scripts/validate.mjs";

const prompt = `---
title: Kill slop
url: https://x.com/theo/status/2136193762397438207
---

Find it.
`;
const promptErrors = (text, file = "kill-slop.md") => validatePrompt(file, text, ["theo"]).join("\n");

test("the library in this repository is valid", () => {
  assert.deepEqual(loadLibrary(process.cwd()).problems, []);
});

test("accepts a prompt with and without a license", () => {
  assert.equal(promptErrors(prompt), "");
  assert.equal(promptErrors(prompt.replace("\n---\n\n", "\nlicense: MIT\nlicense_url: https://example.com/l\n---\n\n")), "");
});

for (const [name, text, expected, file] of [
  ["a bad file name", prompt, /kebab-case/, "Kill Slop.md"],
  ["missing frontmatter", "hi", /frontmatter/],
  ["a missing title", prompt.replace("title: Kill slop\n", ""), /title/],
  ["another site", prompt.replace("x.com", "example.com"), /url must look like/],
  ["an unknown person", prompt.replace("/theo/", "/nobody/"), /people\/nobody\.yml is missing/],
  ["an unknown field", prompt.replace("title:", "tags: x\ntitle:"), /unknown field: tags/],
  ["a license without a link", prompt.replace("title:", "license: MIT\ntitle:"), /license needs/],
  ["an empty prompt", prompt.replace("Find it.", ""), /empty/],
])
  test(`rejects ${name}`, () => assert.match(promptErrors(text, file), expected));

const person = { name: "Theo", ground: "#0d0f12", ink: "#f3ece4", accent: "#f2a65a", focus: [50, 40], strength: 0.4 };

test("checks that a person's colours can be read", () => {
  assert.deepEqual(validatePerson("theo.yml", person, true), []);
  assert.match(validatePerson("theo.yml", { ...person, accent: "#333333" }, true).join(), /accent needs a contrast/);
  assert.match(validatePerson("theo.yml", { ...person, ground: "red;}" }, true).join(), /ground must be a colour/);
  assert.match(validatePerson("theo.yml", person, false).join(), /avatar/);
});

test("model releases must be in order", () => {
  const line = [
    { date: "2026-09-22", name: "Opus 5.5" },
    { date: "2026-12-21", name: "Opus 5.6" },
  ];
  const lab = { lab: "Claude", source: "https://example.com", lines: [line] };
  assert.deepEqual(validateModels([lab]), []);
  assert.match(validateModels([{ ...lab, lines: [line.toReversed()] }]).join(), /oldest to newest/);
});
