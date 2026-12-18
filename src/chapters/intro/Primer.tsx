import { content } from "@/content";
import { ReadRow } from "@/components/shell/ReadRow";

/**
 * Design systems in plain words, for anyone who lands here without the vocabulary: what one is,
 * what is in it, why teams bother, and how this story builds one. Three parts, one tile each.
 */
export function Primer() {
  const t = content.copy.intro.primer;
  return (
    <ReadRow label={t.label} wide>
      <p className="type-lead max-w-[40ch]">{t.lead}</p>
      <dl className="grid gap-6 md:grid-cols-3 md:gap-(--ds-space-gutter) lg:w-[calc((100%-3*var(--ds-space-gutter))*0.75+2*var(--ds-space-gutter))]">
        {t.parts.map((part, i) => (
          <div
            key={part.title}
            className="grid content-start gap-2 border-t-(length:--ds-border-width-thick) border-current pt-3"
          >
            <dt className="font-semibold">
              <span className="tabular-nums">{i + 1}. </span>
              {part.title}
            </dt>
            <dd className="text-pretty">{part.text}</dd>
          </div>
        ))}
      </dl>
      <p className="max-w-[62ch] text-pretty">{t.why}</p>
      <p className="max-w-[62ch] font-semibold text-pretty">{t.path}</p>
    </ReadRow>
  );
}
