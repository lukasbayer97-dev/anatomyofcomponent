import type { ReactNode } from "react";
import { content, type ChapterId } from "@/content";
import { chapterStyle } from "../shell/accent";

/**
 * The button at one stage of its growth, drawn on a fixed 320 × 220 canvas (scaled by its container).
 * Everything is the real .ds-button and the chapter's tokens, so the drawing takes the chapter's colours.
 * Decorative: the labelled, playable specimens are in the chapters.
 */
export function TravellerStage({ id }: { id: ChapterId }) {
  return (
    <div
      style={chapterStyle(id)}
      className="traveller-stage relative grid h-55 w-80 place-items-center text-text-default"
    >
      {STAGES[id]()}
    </div>
  );
}

const t = content.copy.traveller;

const Button = ({
  children,
  className = "",
  force,
}: {
  children: ReactNode;
  className?: string;
  force?: string;
}) => (
  <span data-force={force} className={`ds-button !min-h-0 !px-4 !py-2 text-label ${className}`}>
    {children}
  </span>
);

/** A frame drawn like the page's panels: outlined in the foreground, on the section's base. */
const Frame = ({ className = "", children }: { className?: string; children?: ReactNode }) => (
  <div className={`border-2 border-current bg-surface-canvas ${className}`}>{children}</div>
);

const Field = () => (
  <div className="grid gap-1 text-left">
    <span className="text-caption font-semibold">{t.fieldLabel}</span>
    <span className="block rounded-control border-2 border-current px-3 py-1.5 text-label">
      {t.fieldValue}
    </span>
  </div>
);

const Dialog = ({ className = "" }: { className?: string }) => (
  <Frame className={`grid w-56 gap-2 p-3.5 text-left ${className}`}>
    <span className="display-type text-label">{t.dialogTitle}</span>
    <Field />
    <span className="flex gap-1.5">
      {t.chips.map((c) => (
        <span key={c} className="rounded-pill border-2 border-current px-2 text-caption">
          {c}
        </span>
      ))}
    </span>
    <span className="flex justify-end gap-2">
      <Button className="ds-button--secondary">{t.cancel}</Button>
      <Button>{t.apply}</Button>
    </span>
  </Frame>
);

/** A page: a header bar, a sidebar of lines, and the dialog in the content area. */
const Page = ({ className = "" }: { className?: string }) => (
  <Frame className={`grid h-52 w-76 grid-rows-[auto_minmax(0,1fr)] ${className}`}>
    <span className="flex items-center justify-between border-b-2 border-current px-3 py-1.5">
      <span className="h-1.5 w-12 rounded-pill bg-current" />
      <span className="h-1.5 w-6 rounded-pill bg-current" />
    </span>
    {/* min-h-0 + overflow: the scaled dialog keeps its full layout height, which must not stretch the page. */}
    <span className="grid min-h-0 grid-cols-[--spacing(12)_1fr] overflow-hidden">
      <span className="grid content-start gap-2 border-r-2 border-current p-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-1 rounded-pill bg-current" />
        ))}
      </span>
      <span className="grid place-items-center">
        <Dialog className="origin-center scale-[0.72]" />
      </span>
    </span>
  </Frame>
);

const STAGES: Record<ChapterId, () => ReactNode> = {
  intro: () => <Button className="!px-6 !py-3 text-body">{t.button}</Button>,
  audit: () => (
    <span className="relative grid place-items-center">
      <Button className="ds-button--secondary absolute -translate-x-14 -translate-y-9 -rotate-6 !rounded-control">
        {t.mess[0]}
      </Button>
      <Button className="ds-button--tertiary absolute translate-x-16 translate-y-10 rotate-3 underline">
        {t.mess[1]}
      </Button>
      <Button className="!px-6 !py-3 text-body">{t.mess[2]}</Button>
    </span>
  ),
  foundations: () => (
    <span className="relative grid h-full w-full place-items-center">
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 320 220">
        <defs>
          <pattern id="traveller-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="320" height="220" fill="url(#traveller-grid)" />
      </svg>
      <Button className="relative !px-6 !py-3 text-body">{t.button}</Button>
    </span>
  ),
  tokens: () => (
    <span className="grid justify-items-center gap-0">
      <span className="rounded-pill border-2 border-current bg-surface-canvas px-3 py-1 font-mono text-caption">
        {t.token}
      </span>
      <span className="h-8 w-0.5 bg-current" />
      <Button className="!px-6 !py-3 text-body">{t.button}</Button>
    </span>
  ),
  atoms: () => (
    <span className="grid grid-cols-2 gap-x-4 gap-y-5">
      <Button>{t.states[0]}</Button>
      <Button force="hover">{t.states[1]}</Button>
      <Button force="focus">{t.states[2]}</Button>
      <Button className="opacity-40">{t.states[3]}</Button>
    </span>
  ),
  molecules: () => (
    <Frame className="grid w-60 gap-3 p-4">
      <Field />
      <Button className="justify-self-end">{t.apply}</Button>
    </Frame>
  ),
  organisms: () => <Dialog />,
  templates: () => <Page />,
  living: () => (
    <span className="relative grid place-items-center">
      <Frame className="absolute h-52 w-76 translate-x-3 -translate-y-3" />
      <Frame className="absolute h-52 w-76 translate-x-1.5 -translate-y-1.5" />
      <Page className="relative scale-[0.96]" />
      <span className="absolute -top-4 -right-3 rounded-pill bg-surface-inverse px-2.5 py-0.5 font-mono text-caption text-text-inverse">
        {t.version}
      </span>
    </span>
  ),
  outro: () => <Button className="!px-8 !py-4 text-heading">{t.shipped}</Button>,
};
