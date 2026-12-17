"use client";

import { content } from "@/content";
import { HealthMeter } from "@/components/shell/HealthMeter";
import { Icon } from "@/components/Icon";
import { useGame, type Pace } from "@/game/store";
import { useHydrated } from "@/game/GameProvider";

/** Introduces System Health at 0% and lets the visitor choose how to read: play or skim. */
export function HealthIntro() {
  const t = content.copy.intro;
  const { ui } = content;
  const hydrated = useHydrated();
  const pace = useGame((s) => (hydrated ? s.pace : "play"));
  const setPace = useGame((s) => s.setPace);

  return (
    <div className="tile grid gap-10 bg-surface-default lg:grid-cols-2">
      <div className="grid content-start gap-4">
        <h3 className="display-type text-title">{t.healthHeading}</h3>
        <HealthMeter size="large" />
        <p className="text-pretty text-text-muted">{t.healthBody}</p>
        <p className="text-pretty text-text-muted">{t.cardsBody}</p>
      </div>
      <fieldset className="grid content-start gap-3">
        <legend className="mb-3 font-semibold">{ui.pace.label}</legend>
        {(
          [
            ["play", ui.pace.play, ui.pace.playHint],
            ["skim", ui.pace.skim, ui.pace.skimHint],
          ] as [Pace, string, string][]
        ).map(([value, label, hint]) => (
          <label
            key={value}
            className="group flex cursor-pointer items-start gap-3 rounded-card border-2 border-border-default bg-surface-default p-4 has-checked:border-text-default has-checked:bg-(--field) has-checked:text-(--on-field) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring"
          >
            <input
              type="radio"
              name="pace"
              value={value}
              checked={pace === value}
              onChange={() => setPace(value)}
              className="mt-1 size-4 accent-(--ds-color-text-default)"
            />
            <span className="grid gap-1">
              <span className="font-medium">{label}</span>
              <span className="text-label text-text-muted group-has-checked:text-current">{hint}</span>
            </span>
          </label>
        ))}
        <a href="#audit" className="pill-primary mt-3 justify-self-start no-underline">
          {t.start}
          <Icon name="arrowDown" />
        </a>
      </fieldset>
    </div>
  );
}
