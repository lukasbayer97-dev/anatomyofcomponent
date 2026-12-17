import type { StateStorage } from "zustand/middleware";

/**
 * localStorage that never throws. Private browsing, blocked storage or a full quota fall back to an
 * in-memory map, so the story keeps working; progress just won't survive a reload.
 */
const memory = new Map<string, string>();

function attempt<T>(fn: () => T, fallback: () => T): T {
  try {
    return fn();
  } catch {
    return fallback();
  }
}

export const safeStorage: StateStorage = {
  getItem: (key) =>
    attempt(
      () => window.localStorage.getItem(key),
      () => memory.get(key) ?? null,
    ),
  setItem: (key, value) =>
    attempt(
      () => window.localStorage.setItem(key, value),
      () => void memory.set(key, value),
    ),
  removeItem: (key) =>
    attempt(
      () => window.localStorage.removeItem(key),
      () => void memory.delete(key),
    ),
};

export const THEME_STORAGE_KEY = "aoc-theme";
