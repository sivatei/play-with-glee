"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getStorageKey(slug: string): string {
  return `pwg-saved-${slug}`;
}

export function saveGameDraft<T>(slug: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(slug), JSON.stringify(data));
    listeners.forEach((notify) => notify());
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGameDraft(slug: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getStorageKey(slug));
    listeners.forEach((notify) => notify());
  } catch {
    // Ignore storage errors
  }
}

export function useSavedGameDraft<T>(slug: string): {
  saved: T | null;
  save: (data: T) => void;
  clear: () => void;
} {
  const key = getStorageKey(slug);

  const raw = useSyncExternalStore(
    subscribe,
    () => (typeof window === "undefined" ? null : window.localStorage.getItem(key)),
    () => null,
  );

  const saved = useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }, [raw]);

  const save = useCallback(
    (data: T) => {
      saveGameDraft(slug, data);
    },
    [slug],
  );

  const clear = useCallback(() => {
    clearGameDraft(slug);
  }, [slug]);

  return { saved, save, clear };
}
