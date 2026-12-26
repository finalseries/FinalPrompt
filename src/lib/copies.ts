import { useSyncExternalStore } from "react";
import { COUNTER_URL } from "./site";

/** `latest` is the post that someone, anywhere, copied a moment ago. */
type Copies = { counts: Readonly<Record<string, number>>; latest: string | null };

const LIT = 2600;
const RETRY = 30_000;
const NONE: Copies = { counts: {}, latest: null };

let copies = NONE;
let started = false;
let dim: ReturnType<typeof setTimeout>;
const watchers = new Set<() => void>();

function update(change: Partial<Copies>) {
  copies = { ...copies, ...change };
  for (const watcher of watchers) watcher();
}

function connect() {
  const source = new EventSource(`${COUNTER_URL}/events`);
  source.addEventListener("counts", (event) => update({ counts: JSON.parse(event.data) }));
  source.addEventListener("copy", (event) => {
    const { id, count } = JSON.parse(event.data);
    update({ counts: { ...copies.counts, [id]: count }, latest: id });
    clearTimeout(dim);
    dim = setTimeout(() => update({ latest: null }), LIT);
  });
  source.onerror = () => {
    // The browser reconnects by itself, except after an error page.
    if (source.readyState === EventSource.CLOSED) setTimeout(connect, RETRY);
  };
}

function subscribe(watcher: () => void) {
  watchers.add(watcher);
  if (COUNTER_URL && !started) {
    started = true;
    connect();
  }
  return () => {
    watchers.delete(watcher);
  };
}

export const useCopies = () => useSyncExternalStore(subscribe, () => copies, () => NONE);

/** The new number comes back through the open connection, to this page and everyone else's. */
export function countCopy(id: string) {
  if (COUNTER_URL) fetch(`${COUNTER_URL}/copies/${id}`, { method: "POST", keepalive: true }).catch(() => {});
}
