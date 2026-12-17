"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/safe-storage";
import type { ChallengeRecord } from "./contract";
import { systemHealth } from "./policy";

export type Pace = "play" | "skim";

interface Announcement {
  id: number;
  message: string;
}

interface GameState {
  records: Record<string, ChallengeRecord>;
  pace: Pace;
  /** Not persisted. Bumped for every polite screen-reader announcement. */
  announcement: Announcement | null;
  record: (id: string, record: Omit<ChallengeRecord, "at">) => void;
  clearRecord: (id: string) => void;
  setPace: (pace: Pace) => void;
  announce: (message: string) => void;
  reset: () => void;
}

export const useGame = create<GameState>()(
  persist(
    (set) => ({
      records: {},
      pace: "play",
      announcement: null,
      record: (id, record) =>
        set((s) => {
          const previous = s.records[id];
          // Never downgrade: a completed challenge stays completed if the visitor later peeks at the solution.
          if (previous?.status === "completed" && record.status !== "completed") return s;
          if (previous?.status === "completed" && previous.score > record.score) return s;
          return { records: { ...s.records, [id]: { ...record, at: Date.now() } } };
        }),
      clearRecord: (id) =>
        set((s) => {
          const records = { ...s.records };
          delete records[id];
          return { records };
        }),
      setPace: (pace) => set({ pace }),
      announce: (message) => set((s) => ({ announcement: { id: (s.announcement?.id ?? 0) + 1, message } })),
      reset: () => set({ records: {}, pace: "play" }),
    }),
    {
      name: "aoc-progress",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ records: s.records, pace: s.pace }),
      // Rehydrated on the client after mount (see GameProvider) so server and client render the same HTML.
      skipHydration: true,
    },
  ),
);

export const useHealth = () => useGame((s) => systemHealth(s.records));
