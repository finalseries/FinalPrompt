import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { parsePrompt, validateAll, validatePrompt } from "../scripts/validate.mjs";
import { render } from "../src/lib/template.js";

const good = `---
title: Translator
summary: Translates text.
tags: [translation]
source_url: https://example.com/p
author: someone
license: CC0-1.0
license_url: https://example.com/license
variables:
  - name: text
    default: hello
---

Translate "{{text}}"
`;

test("accepts a valid prompt and restores the original from defaults", () => {
  assert.deepEqual(validatePrompt("translator.md", good), []);
  assert.equal(render(parsePrompt(good).body, { text: "hello" }), 'Translate "hello"');
});

for (const [name, file, text, expected] of [
  ["bad file name", "Bad Name.md", good, /kebab-case/],
  ["no frontmatter", "a.md", "hi", /frontmatter/],
  ["missing author", "a.md", good.replace("author: someone\n", ""), /author/],
  ["http source", "a.md", good.replace("https://example.com/p", "http://example.com/p"), /source_url must be an https/],
  ["unknown license", "a.md", good.replace("CC0-1.0", "unknown"), /license must be one of/],
  ["missing license link", "a.md", good.replace(/license_url.*\n/, ""), /license_url/],
  [
    "unknown author on a licence that needs credit",
    "a.md",
    good.replace("someone", "unknown").replace("CC0-1.0", "MIT"),
    /author can be unknown/,
  ],
  ["unknown field", "a.md", good.replace("title:", "status: x\ntitle:"), /unknown field/],
  ["undeclared variable", "a.md", good.replace("{{text}}", "{{text}} {{other}}"), /not declared/],
  ["unused variable", "a.md", good.replace("{{text}}", "x"), /never used/],
])
  test(`rejects ${name}`, () => assert.match(validatePrompt(file, text).join("\n"), expected));

test("rejects the same prompt under another name", () => {
  const directory = mkdtempSync(join(tmpdir(), "finalprompt-"));
  try {
    writeFileSync(join(directory, "a.md"), good);
    writeFileSync(join(directory, "b.md"), good);
    assert.deepEqual(validateAll(directory), ["b.md: same prompt as a.md"]);
  } finally {
    rmSync(directory, { recursive: true });
  }
});
