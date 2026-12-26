"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { Textarea } from "@/components/ui/textarea";
import type { Prompt } from "@/lib/prompts";
import { REPO_URL, text } from "@/lib/site";
import { segments } from "@/lib/template";
import { CopyButton } from "./copy-button";
import { showsBothPanes, useLibrary } from "./library-provider";

export function PromptView({ prompt }: { prompt: Prompt }) {
  const { typed, type, valuesOf, filter } = useLibrary();
  const router = useRouter();
  const id = useId();
  return (
    <article className="flex w-full max-w-4xl flex-col gap-8 px-5 pt-5 pb-28 md:px-10 md:pt-10 md:pb-16 lg:px-16">
      <Link
        href="/"
        className="-ml-1 flex h-11 w-fit items-center gap-1.5 rounded-lg px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
      >
        <ArrowLeftIcon aria-hidden className="size-4" />
        {text.back}
      </Link>

      <header className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance break-words md:text-3xl">
            {prompt.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">{prompt.summary}</p>
        </div>
        <CopyButton prompt={prompt} className="hidden px-4 md:inline-flex" />
      </header>

      {prompt.variables.length > 0 && (
        <section aria-labelledby={`${id}-variables`} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id={`${id}-variables`} className="text-sm font-medium">
              {text.variables}
            </h2>
            <p className="text-sm text-muted-foreground">{text.variablesHint}</p>
          </div>
          {prompt.variables.map((variable) => (
            <div key={variable.name} className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-${variable.name}`} className="text-sm text-muted-foreground">
                {variable.name.replaceAll("_", " ")}
              </label>
              <Textarea
                id={`${id}-${variable.name}`}
                rows={1}
                value={typed[prompt.slug]?.[variable.name] ?? ""}
                placeholder={variable.default}
                onChange={(event) => type(prompt.slug, variable.name, event.target.value)}
                className="max-h-60 min-h-10"
              />
            </div>
          ))}
        </section>
      )}

      <section aria-label={text.promptText} className="rounded-xl border bg-card p-5 md:p-6">
        <p className="text-[0.95rem] leading-7 break-words whitespace-pre-wrap">
          {segments(prompt.body, valuesOf(prompt)).map((segment, index) =>
            segment.name ? (
              <mark key={index} className="rounded-sm bg-mark box-decoration-clone px-1 text-mark-foreground">
                {segment.text}
              </mark>
            ) : (
              segment.text
            ),
          )}
        </p>
      </section>

      <footer className="flex flex-col gap-4 text-sm text-muted-foreground">
        <ul className="flex flex-wrap gap-1.5">
          {prompt.tags.map((name) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => {
                  filter({ query: "", tag: name });
                  if (!showsBothPanes()) router.push("/");
                }}
                className="inline-flex h-7 items-center rounded-full border px-3 text-xs outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-9"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
        <dl className="flex flex-wrap gap-x-6 gap-y-2">
          <div className="flex gap-2">
            <dt>{text.author}</dt>
            <dd className="text-foreground">
              {prompt.author === "unknown" ? text.unknownAuthor : prompt.author}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt>{text.license}</dt>
            <dd>
              <ExternalLink href={prompt.license_url}>{prompt.license}</ExternalLink>
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <ExternalLink href={prompt.source_url}>{text.source}</ExternalLink>
          <ExternalLink href={`${REPO_URL}/edit/main/prompts/${prompt.slug}.md`}>{text.edit}</ExternalLink>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <CopyButton prompt={prompt} className="h-12 w-full text-base" />
      </div>
    </article>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="rounded-sm text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </a>
  );
}
