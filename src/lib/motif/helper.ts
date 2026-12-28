import type { Theme, TokenValue } from "./types/contextProps";

const cssValue = (value: TokenValue) => (typeof value === "string" ? value : `light-dark(${value.light}, ${value.dark})`);

/** The CSS variables a theme override sets: `--mtf-<token name>` → value. */
export const themeToCssVariables = ({ tokens = {} }: Theme): Record<string, string> =>
  Object.fromEntries(Object.entries(tokens).map(([name, value]) => [`--mtf-${name}`, cssValue(value)]));
