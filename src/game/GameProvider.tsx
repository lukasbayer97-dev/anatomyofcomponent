"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useGame } from "./store";
import { createContext, useContext } from "react";

const HydratedContext = createContext(false);

/** True once saved progress has been read from storage. Before that, the UI shows the empty state. */
export const useHydrated = () => useContext(HydratedContext);

export function GameProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    void Promise.resolve(useGame.persist.rehydrate()).finally(() => setHydrated(true));
  }, []);
  return <HydratedContext.Provider value={hydrated}>{children}</HydratedContext.Provider>;
}
