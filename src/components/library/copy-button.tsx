"use client";

import { CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Prompt } from "@/lib/prompts";
import { text } from "@/lib/site";
import { useLibrary } from "./library-provider";

export function CopyButton({
  prompt,
  compact = false,
  className,
}: {
  prompt: Prompt;
  compact?: boolean;
  className?: string;
}) {
  const { copy, copyState } = useLibrary();
  const state = copyState?.slug === prompt.slug ? copyState : null;
  const Icon = !state ? CopyIcon : state.ok ? CheckIcon : TriangleAlertIcon;
  return (
    <Button
      variant={compact ? "ghost" : "default"}
      size={compact ? "icon" : "lg"}
      className={className}
      aria-label={compact ? text.copyNamed(prompt.title) : undefined}
      onClick={() => copy(prompt)}
    >
      <Icon aria-hidden />
      {!compact && (state?.ok ? text.copied : text.copy)}
    </Button>
  );
}

export function CopyStatus() {
  const { copyState } = useLibrary();
  return (
    <div role="status" className={copyState?.ok === false ? "copy-error" : "sr-only"}>
      {copyState && (copyState.ok ? text.copied : text.copyFailed)}
    </div>
  );
}
