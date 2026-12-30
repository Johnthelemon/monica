import { useSyncExternalStore } from 'react';

/** Tiny observable value with optional localStorage persistence. */
export function createStore<T>(initial: T, storageKey?: string) {
  let value = initial;
  if (storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) value = JSON.parse(raw) as T;
    } catch {
      // Unavailable or corrupt storage: start from the initial value.
    }
  }
  const listeners = new Set<() => void>();

  return {
    get: () => value,
    set(next: T) {
      value = next;
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Storage full or blocked: keep the in-memory value.
        }
      }
      listeners.forEach((l) => l());
    },
    use(): T {
      return useSyncExternalStore(
        (l) => {
          listeners.add(l);
          return () => listeners.delete(l);
        },
        () => value,
      );
    },
  };
}
