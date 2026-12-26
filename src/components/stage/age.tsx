"use client";

import { useSyncExternalStore } from "react";
import { elapsed } from "@/lib/post";

const MINUTE = 60_000;

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, MINUTE);
  return () => clearInterval(timer);
};
const minuteNow = () => Math.floor(Date.now() / MINUTE) * MINUTE;

/** The page is built once and read later, so only the reader's clock can say how old a prompt is. */
export function Age({ published }: { published: string }) {
  const now = useSyncExternalStore(subscribe, minuteNow, () => null);
  return <>{now === null ? "" : elapsed(published, now)}</>;
}

const dayFormat = new Intl.DateTimeFormat("zh-Hant", { dateStyle: "long", timeZone: "UTC" });

export function PublishedDay({ published }: { published: string }) {
  return <time dateTime={published}>{dayFormat.format(new Date(published))}</time>;
}
