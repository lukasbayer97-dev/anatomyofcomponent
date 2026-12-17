"use client";

import { useGame } from "./store";

/**
 * One polite live region for the whole story: challenge results and System Health changes are read out
 * here, so success and failure never depend on color or motion alone.
 */
export function Announcer() {
  const announcement = useGame((s) => s.announcement);
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement ? <span key={announcement.id}>{announcement.message}</span> : null}
    </div>
  );
}
