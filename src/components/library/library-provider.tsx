"use client";

import { useParams, useRouter } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Prompt } from "@/lib/prompts";
import { searchPrompts } from "@/lib/search";
import { render } from "@/lib/template";

export type CopyState = { slug: string; ok: boolean } | null;

type Library = {
  prompts: Prompt[];
  results: Prompt[];
  current: string | undefined;
  query: string;
  tag: string | null;
  filter: (next: { query?: string; tag?: string | null }) => void;
  move: (step: 1 | -1) => void;
  valuesOf: (prompt: Prompt) => Record<string, string>;
  typed: Record<string, Record<string, string>>;
  type: (slug: string, name: string, value: string) => void;
  copy: (prompt: Prompt) => Promise<void>;
  copyState: CopyState;
};

const LibraryContext = createContext<Library | null>(null);

export function useLibrary() {
  const library = use(LibraryContext);
  if (!library) throw new Error("useLibrary needs a LibraryProvider");
  return library;
}

export const showsBothPanes = () => window.matchMedia("(min-width: 48rem)").matches;

export function LibraryProvider({ prompts, children }: { prompts: Prompt[]; children: ReactNode }) {
  const router = useRouter();
  const current = useParams<{ slug?: string }>().slug;
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [typed, setTyped] = useState<Library["typed"]>({});
  const [copyState, setCopyState] = useState<CopyState>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const results = useMemo(() => searchPrompts(prompts, query, tag), [prompts, query, tag]);

  const filter: Library["filter"] = (next) => {
    const nextQuery = next.query ?? query;
    const nextTag = next.tag === undefined ? tag : next.tag;
    setQuery(nextQuery);
    setTag(nextTag);
    // Keep the open prompt in step with the list, so Enter copies what is on screen.
    if ((!nextQuery.trim() && !nextTag) || !showsBothPanes()) return;
    const [first, ...rest] = searchPrompts(prompts, nextQuery, nextTag);
    if (first && ![first, ...rest].some((prompt) => prompt.slug === current))
      router.replace(`/p/${first.slug}/`, { scroll: false });
  };

  const move: Library["move"] = (step) => {
    if (!results.length) return;
    const index = results.findIndex((prompt) => prompt.slug === current);
    const next =
      index < 0 ? (step > 0 ? 0 : results.length - 1) : (index + step + results.length) % results.length;
    router.replace(`/p/${results[next].slug}/`, { scroll: false });
  };

  const valuesOf = useCallback(
    (prompt: Prompt) =>
      Object.fromEntries(
        prompt.variables.map((variable) => [
          variable.name,
          typed[prompt.slug]?.[variable.name] || variable.default,
        ]),
      ),
    [typed],
  );

  const type: Library["type"] = (slug, name, value) =>
    setTyped((all) => ({ ...all, [slug]: { ...all[slug], [name]: value } }));

  const copy: Library["copy"] = async (prompt) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(render(prompt.body, valuesOf(prompt)));
    } catch {
      ok = false;
    }
    clearTimeout(timer.current);
    setCopyState({ slug: prompt.slug, ok });
    timer.current = setTimeout(() => setCopyState(null), ok ? 1800 : 5000);
  };

  return (
    <LibraryContext
      value={{ prompts, results, current, query, tag, filter, move, valuesOf, typed, type, copy, copyState }}
    >
      {children}
    </LibraryContext>
  );
}
