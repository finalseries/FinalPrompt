"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { useCopies } from "@/lib/copies";
import type { Person, Prompt } from "@/lib/library";
import { avatarUrl, REPO_URL, text } from "@/lib/site";
import { Age, PublishedDay } from "./age";
import { ModelLine } from "./model-line";
import { Portrait } from "./portrait";
import { PromptItem } from "./prompt-item";
import { RollingNumber } from "./rolling-number";
import { SearchDialog } from "./search-dialog";

const flow = (body: string) => `${body.replace(/\s+/g, " ")} `;

/** One person fills the screen: their face, made of their words, beside everything they said. */
export function Stage({ person, people, prompts }: { person: Person; people: Person[]; prompts: Prompt[] }) {
  const router = useRouter();
  const { handle } = person;
  const own = useMemo(() => prompts.filter((prompt) => prompt.handle === handle), [prompts, handle]);
  // The models of the day are the same for everything posted that day, so they are shown once.
  const days = useMemo(
    () => [...Map.groupBy(own, (prompt) => prompt.published.slice(0, 10)).values()],
    [own],
  );
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const [pointed, setPointed] = useState<string | null>(null);
  const { counts, latest } = useCopies();
  const copied = prompts.find((prompt) => prompt.id === latest);
  const total = prompts.reduce((sum, prompt) => sum + (counts[prompt.id] ?? 0), 0);
  // A prompt someone just copied lights up the portrait, whatever the pointer is on.
  const lit = copied?.handle === handle ? copied.slug : null;
  const spokenSlug = lit ?? pointed;
  const words = useMemo(() => {
    const spoken = own.filter((prompt) => prompt.slug === spokenSlug);
    return (spoken.length ? spoken : own).map((prompt) => flow(prompt.body)).join("");
  }, [own, spokenSlug]);

  const open = (slug: string) => setOpened((all) => new Set(all).add(slug));
  const toggle = (slug: string) =>
    setOpened((all) => {
      const next = new Set(all);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  // A shared link such as /theo/#kill-slop-in-your-codebase opens that prompt.
  useEffect(() => {
    const openLinked = () => {
      const slug = location.hash.slice(1);
      if (own.some((prompt) => prompt.slug === slug)) open(slug);
    };
    openLinked();
    addEventListener("hashchange", openLinked);
    return () => removeEventListener("hashchange", openLinked);
  }, [own]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      const busy = event.target instanceof HTMLElement && event.target.closest("input, textarea, [role=dialog]");
      if (!step || busy || event.ctrlKey || event.metaKey || event.altKey) return;
      const index = people.findIndex((other) => other.handle === handle);
      router.push(`/${people[(index + step + people.length) % people.length].handle}/`);
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [people, handle, router]);

  const current = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [handle]);

  return (
    <>
      <style>{`:root{--ground:${person.ground};--ink:${person.ink};--hot:${person.accent}}`}</style>
      <Portrait
        person={person}
        words={words}
        lit={lit !== null}
        className="absolute inset-x-0 top-0 h-[36dvh] [mask-image:linear-gradient(#000_62%,transparent)] md:fixed md:inset-y-0 md:right-auto md:h-dvh md:w-[42vw] md:[mask-image:linear-gradient(90deg,#000_78%,transparent)]"
      />
      <div className="relative flex min-h-dvh flex-col px-4.5 pb-10 md:ml-[42vw] md:pr-[4vw] md:pl-[3vw]">
        <header className="z-10 flex items-center gap-2 py-3 md:sticky md:top-0 md:bg-background md:py-5 md:transition-colors md:duration-500">
          <div className="mr-auto flex items-baseline gap-3 rounded-full bg-background/80 px-3 py-1 whitespace-nowrap md:bg-transparent md:px-0">
            <Link
              href="/"
              className="rounded-sm text-[1.05rem] font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              FinalPrompt
            </Link>
            {total > 0 && (
              <span
                className={cn(
                  "text-sm transition-colors duration-700 md:text-base",
                  copied ? "text-accent" : "text-muted-foreground",
                )}
              >
                <span className="max-md:sr-only">{text.copiedInAll} </span>
                <RollingNumber value={total} /> {text.times}
              </span>
            )}
          </div>
          <SearchDialog prompts={prompts} onPick={(prompt) => open(prompt.slug)} />
          <nav aria-label={text.people} className="flex min-w-0 gap-3 overflow-x-auto scroll-px-2 p-2 [scrollbar-width:none]">
            {people.map((other) => (
              <Link
                key={other.handle}
                ref={other.handle === handle ? current : undefined}
                href={`/${other.handle}/`}
                aria-current={other.handle === handle ? "page" : undefined}
                title={`@${other.handle}`}
                data-lit={copied?.handle === other.handle || undefined}
                className="size-11 shrink-0 rounded-full outline-none transition duration-500 not-aria-[current]:opacity-60 hover:opacity-100 data-lit:scale-115 data-lit:opacity-100 motion-reduce:data-lit:scale-100 focus-visible:ring-3 focus-visible:ring-ring aria-[current]:ring-3 aria-[current]:ring-accent aria-[current]:ring-offset-3 aria-[current]:ring-offset-background"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                <img src={avatarUrl(other.handle)} alt={`@${other.handle}`} className="size-full rounded-full" />
              </Link>
            ))}
          </nav>
        </header>
        <main className="flex-1">
          <div className="pt-[calc(36dvh-9rem)] pb-5 md:pt-[1vh] md:pb-6">
            {/* Long handles get smaller letters, so that they stay on one line. */}
            <h1
              style={{ "--letters": handle.length } as CSSProperties}
              className="text-[min(20vw,6rem,200vw/var(--letters))] leading-[0.86] font-bold tracking-[-0.03em] break-words [font-stretch:75%] md:text-[min(clamp(4rem,8vw,9.5rem),100vw/var(--letters))]"
            >
              {handle}
            </h1>
            <p className="mt-5 text-muted-foreground md:mt-7">
              <a href={`https://x.com/${handle}`} target="_blank" rel="noreferrer" className="link">
                {person.name}
              </a>
              <span className="ml-4">{text.promptCount(own.length)}</span>
            </p>
          </div>
          <div onMouseLeave={() => setPointed(null)}>
            {days.map(([first, ...rest]) => (
              <section key={first.slug} className="border-t-2 border-foreground pt-3 pb-4">
                <h2 className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm">
                  <span>
                    <PublishedDay published={first.published} />
                    <strong className="ml-3">
                      <Age published={first.published} />
                    </strong>
                  </span>
                  <ModelLine labs={first.labs} />
                </h2>
                <ul>
                  {[first, ...rest].map((prompt) => (
                    <PromptItem
                      key={prompt.slug}
                      prompt={prompt}
                      copies={counts[prompt.id] ?? 0}
                      lit={lit === prompt.slug}
                      open={opened.has(prompt.slug)}
                      onToggle={() => toggle(prompt.slug)}
                      onPoint={() => setPointed(prompt.slug)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </main>
        <footer className="flex gap-6 pt-8 text-sm text-muted-foreground">
          <a href={`${REPO_URL}/blob/main/AGENTS.md`} target="_blank" rel="noreferrer" className="link">
            {text.add}
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="link">
            GitHub
          </a>
        </footer>
      </div>
    </>
  );
}
