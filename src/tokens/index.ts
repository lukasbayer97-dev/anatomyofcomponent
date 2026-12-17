import { BRANDS, DEFAULT_MODE, THEMES, tokenData } from "./generated/tokens";

export type Theme = (typeof THEMES)[number];
export type Brand = (typeof BRANDS)[number];
export type ModeKey = `${Theme}-${Brand}`;
export type TokenName = keyof typeof tokenData;
export type Tier = "primitive" | "semantic" | "component";

export interface Token {
  name: TokenName;
  cssVar: string;
  path: readonly string[];
  tier: Tier;
  type: string;
  description?: string;
  refs: Record<ModeKey, string | null>;
  values: Record<ModeKey, unknown>;
}

export { BRANDS, DEFAULT_MODE, THEMES };

const all = tokenData as unknown as Record<TokenName, Token>;

export const modeKey = (theme: Theme, brand: Brand): ModeKey => `${theme}-${brand}`;

export function getToken(name: TokenName): Token {
  return all[name];
}

export function isTokenName(name: string): name is TokenName {
  return name in all;
}

/** `var(--ds-…)` for a token. The only way components should reach a value. */
export const cssVar = (name: TokenName) => `var(${all[name].cssVar})`;

/** The reference chain from a token down to its raw value: component → semantic → primitive (→ brand ramp). */
export function chainOf(name: TokenName, mode: ModeKey): Token[] {
  const chain: Token[] = [];
  let current: string | null = name;
  while (current && isTokenName(current) && chain.length < 8) {
    const token: Token = all[current];
    chain.push(token);
    current = token.refs[mode];
  }
  return chain;
}

/** Every token that (directly or transitively) depends on `name` in a mode: the blast radius of a change. */
export function dependentsOf(name: TokenName, mode: ModeKey): Token[] {
  const result = new Map<string, Token>();
  const queue: string[] = [name];
  while (queue.length) {
    const target = queue.shift()!;
    for (const token of Object.values(all)) {
      if (token.refs[mode] === target && !result.has(token.name)) {
        result.set(token.name, token);
        queue.push(token.name);
      }
    }
  }
  return [...result.values()];
}

/** Resolved value of a token in a mode, as a string (colors are hex). */
export const valueOf = (name: TokenName, mode: ModeKey) => String(all[name].values[mode]);
