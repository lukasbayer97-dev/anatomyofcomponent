import type { ChapterId } from "@/content";
import { TravellerStage } from "./TravellerStage";

/**
 * Where the travelling button lands in a chapter opener. It draws its own still copy of the stage, so the
 * page reads the same without JavaScript or with reduced motion; while the Traveller runs, that copy is
 * hidden and the one flying copy sits exactly here (like Stride's live shop card).
 */
export function TravellerAnchor({ id, className = "" }: { id: ChapterId; className?: string }) {
  return (
    <div aria-hidden data-traveller-anchor={id} className={`traveller-anchor ${className}`}>
      <div className="traveller-anchor__still">
        <TravellerStage id={id} />
      </div>
    </div>
  );
}
