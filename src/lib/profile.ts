import { useSyncExternalStore } from 'react';
import type { Allergen } from '../data/types';

/** Per-device profile; stays on this device (see concept.md § 2). */
export interface Profile {
  allergies: Allergen[];
  /** Food ids the person doesn't like. */
  dislikes: string[];
}

const KEY = 'monica.profile.v1';
const EMPTY: Profile = { allergies: [], dislikes: [] };

function read(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

let current = read();
const listeners = new Set<() => void>();

export function setProfile(next: Profile) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: keep the in-memory value.
  }
  listeners.forEach((l) => l());
}

export function useProfile(): Profile {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}
