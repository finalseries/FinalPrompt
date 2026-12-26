"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { countCopy } from "@/lib/copies";
import type { Prompt } from "@/lib/library";
import { text } from "@/lib/site";
import { ModelTable } from "./model-line";
import { RollingNumber } from "./rolling-number";

/** Up to this many characters, the whole prompt is on the page without opening it. */
const SHORT = 280;

type Props = { prompt: Prompt; copies: number; lit: boolean; open: boolean; onToggle: () => void; onPoint: () => void };

export function PromptItem({ prompt, copies, lit, open, onToggle, onPoint }: Props) {
  const { slug, title, body, handle, url, labs } = prompt;
  const short = body.length <= SHORT;
  const titleClass =
    "text-[clamp(1.45rem,2.15vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-balance [font-stretch:84%]";
  return (
    <li id={slug} onMouseEnter={onPoint} className="scroll-mt-24 py-4 not-first:border-t">
      <div className="flex items-start justify-between gap-4 md:gap-8">
        <h3 className={cn(titleClass, open && "text-accent")}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${slug}-more`}
            onClick={onToggle}
            className="cursor-pointer rounded-sm text-start outline-none transition-colors hover:text-accent focus-visible:ring-3 focus-visible:ring-ring"
          >
            {title}
          </button>
        </h3>
        <CopyButton prompt={prompt} copies={copies} lit={lit} />
      </div>
      {short && body !== title && (
        <p className="mt-3 max-w-[66ch] text-[1.05rem] whitespace-pre-wrap">{body}</p>
      )}
      <div id={`${slug}-more`} hidden={!open} className="flex-col gap-7 pt-6 pb-3 [&:not([hidden])]:flex">
        {!short && <p className="max-w-[66ch] text-[1.05rem] break-words whitespace-pre-wrap">{body}</p>}
        <div className="text-sm">
          <ModelTable labs={labs} />
          <p className="mt-6 flex flex-wrap gap-x-5 text-muted-foreground">
            {prompt.license ? (
              <a href={prompt.license_url} target="_blank" rel="noreferrer" className="link">
                {prompt.license}
              </a>
            ) : (
              <span>{text.rights(handle)}</span>
            )}
            <a href={url} target="_blank" rel="noreferrer" className="link">
              {text.openPost}
            </a>
          </p>
        </div>
      </div>
    </li>
  );
}

/** When someone else copies this prompt, the button is pressed here too. */
function CopyButton({ prompt, copies, lit }: Pick<Props, "prompt" | "copies" | "lit">) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const next = await navigator.clipboard.writeText(prompt.body).then(
      () => "copied" as const,
      () => "failed" as const,
    );
    setState(next);
    if (next === "copied") countCopy(prompt.id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), next === "copied" ? 1600 : 4000);
  };
  const label = { idle: text.copy, copied: text.copied, failed: text.copyFailed }[state];
  return (
    <>
      <Button
        onClick={copy}
        aria-label={text.copyNamed(prompt.title, copies)}
        className={cn(
          "h-11 w-28 gap-2 rounded-full px-2 text-[0.95rem] font-semibold transition duration-500 hover:bg-accent md:w-32",
          (lit || state === "copied") && "scale-95 bg-accent motion-reduce:scale-100",
        )}
      >
        {label}
        {copies > 0 && state !== "failed" && <RollingNumber value={copies} short className="font-medium opacity-70" />}
      </Button>
      <span role="status" className="sr-only">
        {state !== "idle" && label}
      </span>
    </>
  );
}
