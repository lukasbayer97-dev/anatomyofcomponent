import { content } from "@/content";

/** "A hundred decisions", counted: a spec table, not a decoration. */
export function DecisionTally() {
  const t = content.copy.intro;
  const total = t.tally.reduce((n, row) => n + row.count, 0);
  const withModes = total * 4;
  return (
    <div className="tile grid content-start gap-4 bg-surface-default">
      <div className="grid gap-2">
        <h3 className="display-type text-title">{t.tallyHeading}</h3>
        <p className="text-text-muted">{t.tallyIntro}</p>
      </div>
      <table className="w-full max-w-3xl border-collapse text-left text-label">
        <tbody>
          {t.tally.map((row) => (
            <tr key={row.part} className="border-t border-border-subtle align-baseline">
              <th scope="row" className="w-32 py-2 pr-4 font-medium">
                {row.part}
              </th>
              <td className="py-2 pr-4 text-text-muted">{row.items.join(", ")}</td>
              <td className="py-2 text-right font-mono tabular-nums">{row.count}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-text-default align-baseline">
            <th scope="row" className="py-2 pr-4 font-semibold">
              {t.tallyTotal(total)}
            </th>
            <td className="py-2 pr-4 text-text-muted">{t.tallyModes}</td>
            <td className="py-2 text-right font-mono text-heading font-semibold text-(--accent) tabular-nums">
              {withModes}
            </td>
          </tr>
        </tfoot>
      </table>
      <p className="max-w-2xl text-pretty">
        <strong className="font-semibold">{t.tallyResult(withModes)}</strong> {t.tallyAfter}
      </p>
    </div>
  );
}
