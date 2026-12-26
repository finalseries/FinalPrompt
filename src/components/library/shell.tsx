"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { REPO_URL, text } from "@/lib/site";
import { CopyStatus } from "./copy-button";
import { useLibrary } from "./library-provider";
import { PromptList } from "./prompt-list";

/** Two panes from the md breakpoint up. Below it, the list and an open prompt are separate screens. */
export function Shell({ children }: { children: ReactNode }) {
  const { current } = useLibrary();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b pr-2 pl-4 md:pr-3">
        <Link
          href="/"
          className="mr-auto rounded-sm text-[0.95rem] font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          FinalPrompt
        </Link>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="flex h-8 items-center rounded-lg px-2.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11"
        >
          {text.github}
        </a>
        <Button
          variant="ghost"
          size="icon"
          aria-label={text.theme}
          className="text-muted-foreground pointer-coarse:size-11"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <SunIcon aria-hidden className="dark:hidden" />
          <MoonIcon aria-hidden className="hidden dark:block" />
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            "min-h-0 w-full flex-col md:flex md:w-88 md:shrink-0 md:border-r lg:w-100",
            current ? "hidden" : "flex",
          )}
        >
          <PromptList />
        </aside>
        <main
          key={current}
          className={cn("min-h-0 min-w-0 flex-1 overflow-y-auto", current ? "block" : "hidden md:block")}
        >
          {children}
        </main>
      </div>
      <CopyStatus />
    </div>
  );
}
