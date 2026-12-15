export type ColorItemType = {
  tone: string;
  cssVar: string;
  token: string;
};

export type ColorSectionProps = {
  title?: string;
  data: ColorItemType[];
};

export const PALETTE_COLORS = ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "danger"] as const;

const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

// Light steps carry dark text
export const DARK_TEXT_STEPS = ["50", "100", "200", "300", "400", "white", "white-a32", "white-a64", "white-a80", "black-a08", "black-a16"];

const BLACK_AND_WHITE = [
  "white",
  "white-a32",
  "white-a64",
  "white-a80",
  "black",
  "black-a08",
  "black-a16",
  "black-a32",
  "black-a64",
  "black-a80",
];

/** The palette ramp of a color, read live from the active theme. */
export const paletteData = (color: string): ColorItemType[] =>
  STEPS.map(step => ({ tone: step, cssVar: `--mtf-color-palette-${color}-${step}`, token: `color/palette/${color}/${step}` }));

/** White, black and their translucent steps. */
export const blackAndWhiteData = (): ColorItemType[] =>
  BLACK_AND_WHITE.map(tone => ({ tone, cssVar: `--mtf-color-palette-${tone}`, token: `color/palette/${tone}` }));
