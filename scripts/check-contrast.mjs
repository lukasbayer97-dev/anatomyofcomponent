// Verifies every pairing in tokens/contrast-pairs.json in every mode. Exits non-zero on any failure.
import { readFile } from "node:fs/promises";

const MIN = { text: 4.5, large: 3, ui: 3 };
const tokens = JSON.parse(await readFile("src/tokens/generated/tokens.json", "utf8"));
const { pairs } = JSON.parse(await readFile("tokens/contrast-pairs.json", "utf8"));

const lum = (hex) => {
  const h = hex.replace("#", "").slice(0, 6);
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const expanded = pairs.flatMap((p) => {
  if (!p.each) return [p];
  const [pre, post] = p.each.split("*");
  return Object.keys(tokens)
    .filter((n) => n.startsWith(pre) && n.endsWith(post) && !n.slice(pre.length, -post.length).includes("-"))
    .map((fg) => {
      const key = fg.slice(pre.length, -post.length);
      return { fg, bg: p.bg.replace("*", key), kind: p.kind };
    });
});

const modes = Object.keys(tokens["color-text-default"].values);
let failures = 0,
  checks = 0;
for (const mode of modes) {
  for (const { fg, bg, kind } of expanded) {
    const f = tokens[fg]?.values[mode],
      b = tokens[bg]?.values[mode];
    if (!f || !b) {
      console.error(`✗ missing token ${!f ? fg : bg}`);
      failures++;
      continue;
    }
    const r = ratio(f, b);
    checks++;
    if (r < MIN[kind]) {
      failures++;
      console.error(`✗ ${mode.padEnd(13)} ${fg} on ${bg}: ${r.toFixed(2)}:1 (needs ${MIN[kind]}:1)`);
    }
  }
}
console.log(
  `contrast: ${checks - failures}/${checks} pairings pass WCAG 2.2 AA across ${modes.length} modes`,
);
process.exit(failures ? 1 : 0);
