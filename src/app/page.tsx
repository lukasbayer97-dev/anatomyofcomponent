import { content } from "@/content";
import { Chapters } from "@/chapters";
import { StoryShell } from "@/components/shell/StoryShell";
import { Splash } from "@/components/splash/Splash";
import { EntrySplash } from "@/components/splash/EntrySplash";
import { SectionBackdrop } from "@/components/shell/SectionBackdrop";
import { OverviewSection } from "@/components/shell/OverviewSection";
import { Traveller } from "@/components/traveller/Traveller";
import { Announcer } from "@/game/Announcer";
import { GameProvider } from "@/game/GameProvider";
import { MotionRoot } from "@/motion/MotionRoot";
import { CubeStage } from "@/components/cube/CubeStage";
import { AstryxRoot } from "@/components/astryx/AstryxRoot";

export default function Home() {
  return (
    <AstryxRoot>
      <GameProvider>
        <MotionRoot>
          <a
            href="#story"
            className="sr-only z-50 rounded-control bg-surface-inverse px-4 py-2 text-text-inverse focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            {content.ui.skipToContent}
          </a>
          <SectionBackdrop />
          <CubeStage />
          <Splash />
          <OverviewSection />
          <StoryShell>
            <Chapters />
          </StoryShell>
          <Traveller />
          <EntrySplash />
          <Announcer />
        </MotionRoot>
      </GameProvider>
    </AstryxRoot>
  );
}
