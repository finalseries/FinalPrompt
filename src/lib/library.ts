import "server-only";
import { loadLibrary } from "../../scripts/validate.mjs";
import { modelsAt, type LabModels } from "./models";

export type Person = {
  handle: string;
  name: string;
  ground: string;
  ink: string;
  accent: string;
  focus: [number, number];
  strength: number;
};

export type Prompt = {
  slug: string;
  /** The id of the post on X. */
  id: string;
  handle: string;
  name: string;
  title: string;
  body: string;
  url: string;
  published: string;
  license?: string;
  license_url?: string;
  labs: LabModels[];
};

function load() {
  const { people, prompts, labs, problems } = loadLibrary(process.cwd());
  if (problems.length) throw new Error(`Invalid library:\n${problems.join("\n")}`);
  const names = new Map<string, string>(people.map((person: Person) => [person.handle, person.name]));
  const newestFirst: Prompt[] = prompts
    .map((prompt: Omit<Prompt, "name" | "labs">) => ({
      ...prompt,
      name: names.get(prompt.handle)!,
      labs: modelsAt(labs, prompt.published),
    }))
    .sort((a: Prompt, b: Prompt) => b.published.localeCompare(a.published));
  // People with the newest prompt come first. Someone without prompts has no page.
  const handles = [...new Set(newestFirst.map((prompt) => prompt.handle))];
  return {
    prompts: newestFirst,
    people: handles.map((handle) => people.find((person: Person) => person.handle === handle)!) as Person[],
  };
}

let cache: ReturnType<typeof load> | undefined;

export function getLibrary() {
  if (process.env.NODE_ENV === "development") return load();
  return (cache ??= load());
}
