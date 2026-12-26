"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import type { Prompt } from "@/lib/prompts";
import { text } from "@/lib/site";
import { CopyButton } from "./copy-button";
import { useLibrary } from "./library-provider";

export function PromptList() {
  const { prompts, results, current, query, tag, filter, move, copy } = useLibrary();
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]");
      const shortcut =
        (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) ||
        (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey));
      if (!shortcut || !search.current?.offsetParent) return;
      event.preventDefault();
      search.current.focus();
      search.current.select();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter and the arrows belong to the input method while it is composing.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target =
        results.find((prompt) => prompt.slug === current) ?? (query.trim() || tag ? results[0] : undefined);
      if (target) copy(target);
    } else if (event.key === "Escape" && query) {
      event.preventDefault();
      filter({ query: "" });
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative shrink-0 border-b">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={search}
          type="search"
          value={query}
          onChange={(event) => filter({ query: event.target.value })}
          onKeyDown={onSearchKeyDown}
          aria-label={text.searchLabel}
          placeholder={text.searchPlaceholder}
          autoComplete="off"
          spellCheck={false}
          className="h-14 w-full bg-transparent pr-4 pl-12 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-[inset_0_-2px_0_var(--ring)] [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
      <Tags prompts={prompts} tag={tag} onChange={(next) => filter({ tag: next })} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
        {results.length ? (
          <ul aria-label={text.listLabel} className="flex flex-col gap-0.5">
            {results.map((prompt) => (
              <Row key={prompt.slug} prompt={prompt} selected={prompt.slug === current} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center text-sm text-muted-foreground">
            <p>{prompts.length ? text.noResults : text.empty}</p>
            {prompts.length > 0 && (
              <Button variant="outline" onClick={() => filter({ query: "", tag: null })}>
                {text.clearFilters}
              </Button>
            )}
          </div>
        )}
      </div>
      <div className="hidden shrink-0 items-center gap-4 border-t px-4 py-2.5 text-xs text-muted-foreground md:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>/</Kbd> {text.keySearch}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> {text.keyMove}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Enter</Kbd> {text.keyCopy}
        </span>
      </div>
    </div>
  );
}

function Tags({
  prompts,
  tag,
  onChange,
}: {
  prompts: Prompt[];
  tag: string | null;
  onChange: (tag: string | null) => void;
}) {
  const counts = new Map<string, number>();
  for (const name of prompts.flatMap((prompt) => prompt.tags)) counts.set(name, (counts.get(name) ?? 0) + 1);
  const names = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name);
  if (!names.length) return null;
  return (
    <div
      role="group"
      aria-label={text.filterLabel}
      className="flex shrink-0 gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none]"
    >
      {names.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === tag}
          onClick={() => onChange(name === tag ? null : name)}
          className="h-7 shrink-0 rounded-full border px-3 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-transparent aria-pressed:bg-foreground aria-pressed:text-background pointer-coarse:h-9"
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Row({ prompt, selected }: { prompt: Prompt; selected: boolean }) {
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (selected) row.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <li ref={row} className="group/row relative">
      <Link
        href={`/p/${prompt.slug}/`}
        aria-current={selected ? "page" : undefined}
        className={cn(
          "block rounded-lg py-2.5 pr-12 pl-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          selected ? "pill" : "hover:bg-muted",
        )}
      >
        <span className="block truncate text-sm font-medium">{prompt.title}</span>
        <span className={cn("mt-0.5 block truncate text-[0.8rem]", !selected && "text-muted-foreground")}>
          {prompt.summary}
        </span>
      </Link>
      <CopyButton
        prompt={prompt}
        compact
        className={cn(
          "absolute top-1/2 right-2 -translate-y-1/2 transition-opacity active:not-aria-[haspopup]:-translate-y-1/2 pointer-coarse:size-11 pointer-coarse:right-0.5",
          selected
            ? "text-pill-foreground hover:bg-black/10 hover:text-pill-foreground dark:hover:bg-black/10"
            : "pointer-fine:opacity-0 pointer-fine:group-hover/row:opacity-100 pointer-fine:focus-visible:opacity-100",
        )}
      />
    </li>
  );
}
