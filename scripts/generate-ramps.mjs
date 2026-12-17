// One-off helper: generates perceptually even OKLCH color ramps as DTCG primitives.
// Run `node scripts/generate-ramps.mjs` to regenerate tokens/primitive/color.json.
// The output is committed and hand-tunable; this script documents where the values came from.
import { writeFileSync } from "node:fs";

const STEPS = {
  50: 0.975,
  100: 0.94,
  200: 0.875,
  300: 0.79,
  400: 0.7,
  500: 0.61,
  600: 0.53,
  700: 0.46,
  800: 0.39,
  900: 0.32,
  950: 0.24,
};
// chroma multiplier per step: less saturated at the extremes
const CHROMA_CURVE = {
  50: 0.18,
  100: 0.35,
  200: 0.6,
  300: 0.85,
  400: 1,
  500: 1,
  600: 0.95,
  700: 0.85,
  800: 0.75,
  900: 0.62,
  950: 0.5,
};

const HUES = {
  neutral: {
    h: 260,
    c: 0.008,
    desc: "Cool off-white to near-black. Borders, muted text, dark mode surfaces.",
  },
  blue: { h: 262, c: 0.19, desc: "Cobalt. The default brand palette." },
  ember: { h: 38, c: 0.19, desc: "Ember. The alternate brand palette, used in the rebrand challenge." },
  teal: { h: 185, c: 0.12, desc: "Wayfinding: the semantic token tier." },
  ochre: { h: 72, c: 0.14, desc: "Wayfinding: the primitive token tier." },
  magenta: { h: 352, c: 0.18, desc: "Wayfinding: the component token tier." },
  violet: { h: 295, c: 0.18, desc: "Wayfinding: atoms." },
  green: { h: 145, c: 0.16, desc: "Wayfinding: molecules. Also success feedback." },
  sky: { h: 238, c: 0.13, desc: "Info feedback." },
  plum: { h: 325, c: 0.15, desc: "Wayfinding: organisms." },
  slate: { h: 255, c: 0.035, desc: "Wayfinding: templates and pages." },
  red: { h: 25, c: 0.2, desc: "Annotation red-lines. Also danger feedback." },
  amber: { h: 85, c: 0.16, desc: "Warning feedback." },
};

function oklchToSrgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180),
    b = C * Math.sin((h * Math.PI) / 180);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3,
    m = m_ ** 3,
    s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
}
const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
const toHex = (rgb) =>
  "#" +
  rgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();

const out = { color: { $type: "color" } };
for (const [name, { h, c, desc }] of Object.entries(HUES)) {
  out.color[name] = { $description: desc };
  for (const [step, L] of Object.entries(STEPS)) {
    let C = c * CHROMA_CURVE[step];
    let rgb = oklchToSrgb(L, C, h);
    while (!inGamut(rgb) && C > 0) {
      C -= 0.002;
      rgb = oklchToSrgb(L, C, h);
    }
    out.color[name][step] = { $value: toHex(rgb) };
  }
}
out.color.white = { $value: "#FFFFFF" };
out.color.black = { $value: "#000000" };
writeFileSync(
  new URL("../tokens/primitive/color.json", import.meta.url),
  JSON.stringify(out, null, 2) + "\n",
);
console.log("wrote tokens/primitive/color.json");
