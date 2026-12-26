import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePrompt, validateAll } from "../../scripts/validate.mjs";

export type Prompt = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  source_url: string;
  author: string;
  license: string;
  license_url: string;
  variables: { name: string; default: string }[];
  body: string;
};

const directory = join(process.cwd(), "prompts");

function load(): Prompt[] {
  const problems = validateAll(directory);
  if (problems.length) throw new Error(`Invalid prompts:\n${problems.join("\n")}`);
  return readdirSync(directory)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const { meta, body } = parsePrompt(readFileSync(join(directory, name), "utf8"));
      return { variables: [], ...meta, slug: name.slice(0, -3), body };
    })
    .sort((a, b) => a.title.localeCompare(b.title, "zh-Hant"));
}

let cache: Prompt[] | undefined;

export function getPrompts(): Prompt[] {
  if (process.env.NODE_ENV === "development") return load();
  return (cache ??= load());
}
