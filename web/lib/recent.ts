import { useSyncExternalStore } from "react";

const KEY = "wonderly:recent";
const MAX = 4;
const listeners = new Set<() => void>();

// Storage can be blocked, for example in private windows. Then this feature simply stays off.
function read() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
  listeners.forEach((l) => l());
}

function parse(text: string): string[] {
  try {
    const ids: unknown = JSON.parse(text);
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

// Only ids are saved, never prices or titles, so what we show is always up to date.
export function addRecent(id: string) {
  write([id, ...parse(read()).filter((other) => other !== id)].slice(0, MAX));
}

export function clearRecent() {
  write([]);
}

export function useRecentIds() {
  const text = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    read,
    () => "[]", // the server cannot see the browser's storage
  );
  return parse(text);
}
