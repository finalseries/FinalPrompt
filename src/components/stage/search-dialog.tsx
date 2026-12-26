"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import type { Prompt } from "@/lib/library";
import { searchPrompts } from "@/lib/search";
import { avatarUrl, text } from "@/lib/site";

const LIMIT = 30;

export function SearchDialog({ prompts, onPick }: { prompts: Prompt[]; onPick: (prompt: Prompt) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchPrompts(prompts, query).slice(0, LIMIT), [prompts, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea");
      const modified = event.ctrlKey || event.metaKey || event.altKey;
      if ((event.key === "/" && !typing && !modified) || (event.key === "k" && (event.ctrlKey || event.metaKey))) {
        event.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);

  const pick = (prompt: Prompt) => {
    setOpen(false);
    setQuery("");
    onPick(prompt);
    router.push(`/${prompt.handle}/#${prompt.slug}`);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={text.search}
        title={`${text.search} (/)`}
        onClick={() => setOpen(true)}
        className="size-11 rounded-full bg-background/70 hover:bg-foreground/10 md:bg-transparent"
      >
        <SearchIcon aria-hidden className="size-5" />
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={text.searchTitle}
        description={text.searchHint}
        className="top-[12dvh] sm:max-w-2xl"
      >
        <Command shouldFilter={false} label={text.searchTitle}>
          <CommandInput value={query} onValueChange={setQuery} placeholder={text.searchHint} className="text-base" />
          <CommandList className="max-h-[60dvh] pt-1">
            {!results.length && <p className="py-10 text-center text-muted-foreground">{text.noResults}</p>}
            {results.map((prompt) => (
              <CommandItem key={prompt.slug} value={prompt.slug} onSelect={() => pick(prompt)} className="gap-3 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                <img src={avatarUrl(prompt.handle)} alt="" className="size-9 rounded-full" />
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold">{prompt.title}</span>
                  <span className="block text-muted-foreground">@{prompt.handle}</span>
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
