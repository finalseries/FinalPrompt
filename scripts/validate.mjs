import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";

const REQUIRED = ["title", "summary", "tags", "source_url", "author", "license", "license_url"];
const ALLOWED = new Set([...REQUIRED, "variables"]);
const LICENSES = new Set(["CC0-1.0", "CC-BY-4.0", "CC-BY-SA-4.0", "MIT", "Apache-2.0"]);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PLACEHOLDER = /\{\{([a-z][a-z0-9_]*)\}\}/g;
const MAX_BYTES = 64 * 1024;

export function parsePrompt(text) {
  const match = /^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/.exec(text.replaceAll("\r\n", "\n"));
  if (!match) throw new Error("must start with YAML frontmatter between --- lines");
  return { meta: parse(match[1]) ?? {}, body: match[2].replace(/\n$/, "") };
}

export function render(body, values) {
  return body.replace(PLACEHOLDER, (whole, name) => values[name] ?? whole);
}

export function validatePrompt(fileName, text) {
  const errors = [];
  if (!fileName.endsWith(".md") || !SLUG.test(fileName.slice(0, -3)))
    errors.push("file name must be kebab-case and end in .md");
  if (Buffer.byteLength(text) > MAX_BYTES) errors.push("file is larger than 64 KiB");

  let prompt;
  try {
    prompt = parsePrompt(text);
  } catch (error) {
    return [...errors, error.message];
  }
  const { meta, body } = prompt;
  if (typeof meta !== "object" || Array.isArray(meta))
    return [...errors, "frontmatter must be a mapping"];

  for (const key of Object.keys(meta)) if (!ALLOWED.has(key)) errors.push(`unknown field: ${key}`);
  for (const key of REQUIRED.filter((key) => key !== "tags"))
    if (typeof meta[key] !== "string" || !meta[key].trim())
      errors.push(`${key} must be a non-empty string`);
  if (
    !Array.isArray(meta.tags) ||
    meta.tags.length < 1 ||
    meta.tags.length > 5 ||
    !meta.tags.every((tag) => typeof tag === "string" && SLUG.test(tag))
  )
    errors.push("tags must be 1 to 5 kebab-case strings");
  for (const key of ["source_url", "license_url"])
    if (typeof meta[key] === "string" && !/^https:\/\/\S+$/.test(meta[key]))
      errors.push(`${key} must be an https URL`);
  if (typeof meta.license === "string" && !LICENSES.has(meta.license))
    errors.push(`license must be one of: ${[...LICENSES].join(", ")}`);
  if (meta.author === "unknown" && meta.license !== "CC0-1.0")
    errors.push("author can be unknown only for CC0-1.0 prompts");
  if (!body.trim()) errors.push("prompt body is empty");

  const variables = meta.variables ?? [];
  if (!Array.isArray(variables)) return [...errors, "variables must be a list"];
  const names = new Set();
  for (const variable of variables) {
    if (typeof variable?.name !== "string" || typeof variable?.default !== "string") {
      errors.push("each variable needs a string name and a string default");
      continue;
    }
    if (names.has(variable.name)) errors.push(`duplicate variable: ${variable.name}`);
    names.add(variable.name);
  }
  const used = new Set([...body.matchAll(PLACEHOLDER)].map((match) => match[1]));
  for (const name of used) if (!names.has(name)) errors.push(`{{${name}}} is not declared`);
  for (const name of names) if (!used.has(name)) errors.push(`variable is never used: ${name}`);
  return errors;
}

export function validateAll(directory) {
  const problems = [];
  const seen = new Map();
  for (const name of readdirSync(directory).sort()) {
    if (name === ".gitkeep") continue;
    const text = readFileSync(join(directory, name), "utf8");
    const errors = validatePrompt(name, text);
    if (!errors.length) {
      const { meta, body } = parsePrompt(text);
      const values = Object.fromEntries((meta.variables ?? []).map((v) => [v.name, v.default]));
      const key = render(body, values).replace(/\s+/g, " ").trim().toLowerCase();
      if (seen.has(key)) errors.push(`same prompt as ${seen.get(key)}`);
      else seen.set(key, name);
    }
    problems.push(...errors.map((error) => `${name}: ${error}`));
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateAll("prompts");
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
  console.log("All prompts are valid.");
}
