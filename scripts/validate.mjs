import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";
import { parsePostUrl } from "../src/lib/post.js";

const FIELDS = ["title", "url", "license", "license_url"];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HANDLE = /^[a-z0-9_]{1,15}$/;
const COLOUR = /^#[0-9a-f]{6}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_BYTES = 64 * 1024;

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const inRange = (value, max) => typeof value === "number" && value >= 0 && value <= max;

export function parsePrompt(text) {
  const match = /^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/.exec(text.replaceAll("\r\n", "\n"));
  if (!match) throw new Error("must start with YAML frontmatter between --- lines");
  return { meta: parse(match[1]) ?? {}, body: match[2].trimEnd() };
}

export function validatePrompt(fileName, text, handles) {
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
  if (!isRecord(meta)) return [...errors, "frontmatter must be a mapping"];
  for (const key of Object.keys(meta)) if (!FIELDS.includes(key)) errors.push(`unknown field: ${key}`);
  if (!isText(meta.title)) errors.push("title must be a non-empty string");
  const post = parsePostUrl(meta.url);
  if (!post) errors.push("url must look like https://x.com/<handle>/status/<id>");
  else if (!handles.includes(post.handle)) errors.push(`people/${post.handle}.yml is missing`);
  if (("license" in meta || "license_url" in meta) && !(isText(meta.license) && /^https:\/\/\S+$/.test(meta.license_url)))
    errors.push("license needs a name and an https license_url, or leave both out");
  if (!body) errors.push("prompt body is empty");
  return errors;
}

const luminance = (colour) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(colour.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

export function validatePerson(fileName, person, hasAvatar) {
  const errors = [];
  if (!HANDLE.test(fileName.replace(/\.yml$/, ""))) errors.push("file name must be the X handle in lower case");
  if (!isRecord(person)) return [...errors, "must be a mapping"];
  if (!isText(person.name)) errors.push("name must be a non-empty string");
  for (const key of ["ground", "ink", "accent"])
    if (!COLOUR.test(person[key])) errors.push(`${key} must be a colour like "#0d0f12"`);
  if (["ground", "ink", "accent"].every((key) => COLOUR.test(person[key]))) {
    if (contrast(person.ink, person.ground) < 10) errors.push("ink needs a contrast of 10 or more on ground");
    if (contrast(person.accent, person.ground) < 4.5) errors.push("accent needs a contrast of 4.5 or more on ground");
  }
  if (!Array.isArray(person.focus) || person.focus.length !== 2 || !person.focus.every((n) => inRange(n, 100)))
    errors.push("focus must be two numbers from 0 to 100");
  if (!inRange(person.strength, 1)) errors.push("strength must be a number from 0 to 1");
  if (!hasAvatar) errors.push("the avatar in public/avatars is missing");
  return errors;
}

export function validateModels(labs) {
  if (!Array.isArray(labs)) return ["must be a list of labs"];
  return labs.flatMap(({ lab, source, lines }) => {
    const errors = [];
    if (!isText(lab) || !/^https:\/\/\S+$/.test(source)) errors.push("every lab needs a name and an https source");
    for (const line of lines ?? []) {
      if (!line.length || !line.every((release) => DAY.test(release.date) && isText(release.name)))
        errors.push(`${lab}: every release needs a date like "2026-12-21" and a name`);
      if (line.some((release, index) => index > 0 && release.date <= line[index - 1].date))
        errors.push(`${lab}: releases must go from oldest to newest`);
    }
    return errors;
  });
}

/** Reads and checks everything the site shows. */
export function loadLibrary(root) {
  const read = (...path) => readFileSync(join(root, ...path), "utf8");
  const list = (directory, extension) =>
    readdirSync(join(root, directory)).filter((name) => name !== ".gitkeep" && name.endsWith(extension)).sort();
  const problems = [];
  const report = (file, errors) => problems.push(...errors.map((error) => `${file}: ${error}`));

  const people = list("people", ".yml").map((name) => {
    const handle = name.slice(0, -4);
    const person = parse(read("people", name));
    report(`people/${name}`, validatePerson(name, person, existsSync(join(root, "public/avatars", `${handle}.jpg`))));
    return { handle, ...person };
  });
  const handles = people.map((person) => person.handle);

  const seen = new Map();
  const prompts = list("prompts", "").flatMap((name) => {
    const text = read("prompts", name);
    const errors = validatePrompt(name, text, handles);
    if (!errors.length) {
      const { body } = parsePrompt(text);
      const key = body.replace(/\s+/g, " ").toLowerCase();
      if (seen.has(key)) errors.push(`same prompt as ${seen.get(key)}`);
      seen.set(key, name);
    }
    report(`prompts/${name}`, errors);
    if (errors.length) return [];
    const { meta, body } = parsePrompt(text);
    return [{ slug: name.slice(0, -3), ...meta, body, ...parsePostUrl(meta.url) }];
  });

  const labs = parse(read("models.yml"));
  report("models.yml", validateModels(labs));
  return { people, prompts, labs, problems };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { problems, prompts, people } = loadLibrary(process.cwd());
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
  console.log(`${prompts.length} prompts by ${people.length} people are valid.`);
}
