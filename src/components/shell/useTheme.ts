"use client";

import { useCallback, useSyncExternalStore } from "react";
import { safeStorage, THEME_STORAGE_KEY } from "@/lib/safe-storage";
import type { Theme } from "@/tokens";

const listeners = new Set<() => void>();
const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Site theme. The initial value is set before paint by the inline script in app/layout.tsx. */
export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "light" as Theme,
  );
  const setTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    safeStorage.setItem(THEME_STORAGE_KEY, next);
    listeners.forEach((l) => l());
  }, []);
  return [theme, setTheme] as const;
}
