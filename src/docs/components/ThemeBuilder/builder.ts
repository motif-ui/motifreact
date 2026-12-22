import { THEMES } from "../ThemeCards/ThemeCards";
import { buildTokens } from "../../../scripts/tokens/buildTokens.ts";
import { toCss } from "../../../scripts/tokens/formats.ts";
import type { Theme } from "../../../scripts/tokens/types.ts";
import type { InputValue } from "@/components/Form/types";

export type Draft = Theme & { name: string };

export const HEX = /^#[0-9a-f]{6}$/i;
export const PRESETS = THEMES.filter(({ tag }) => tag !== "Deprecated").map(({ file, look, seeds }) => ({
  name: file.replace(".css", ""),
  look,
  seeds,
}));

// Any Google Font works; these are offered in the list. Inter is the generator's default, so it leaves fontFamily out
export const GOOGLE_FONTS: { name: string; serif?: boolean }[] = [
  { name: "Inter" },
  { name: "Atkinson Hyperlegible Next" },
  { name: "DM Sans" },
  { name: "IBM Plex Sans" },
  { name: "Lato" },
  { name: "Manrope" },
  { name: "Montserrat" },
  { name: "Noto Sans" },
  { name: "Nunito" },
  { name: "Open Sans" },
  { name: "Plus Jakarta Sans" },
  { name: "Poppins" },
  { name: "Roboto" },
  { name: "Rubik" },
  { name: "Sora" },
  { name: "Space Grotesk" },
  { name: "Work Sans" },
  { name: "Lora", serif: true },
  { name: "Merriweather", serif: true },
  { name: "Playfair Display", serif: true },
];
const SYSTEM_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// The first family of a font-family list, without quotes; the generator's default when there is none
export const fontNameOf = (fontFamily?: string) => (fontFamily ? fontFamily.split(",")[0].replace(/"/g, "").trim() : "Inter");
export const isSystemFont = (fontFamily?: string) => !!fontFamily?.startsWith("system-ui");

// The seed for a font name: Inter is left out, a known serif falls back to serif fonts
export const fontFamilyFor = (name: string) =>
  !name || name === "Inter"
    ? undefined
    : name === "System font"
      ? SYSTEM_FONT
      : GOOGLE_FONTS.find(font => font.name === name)?.serif
        ? `"${name}", Georgia, serif`
        : `"${name}", system-ui, sans-serif`;

export const googleFontUrl = (name: string) =>
  `https://fonts.googleapis.com/css2?family=${name.trim().replace(/ +/g, "+")}:wght@400;500;600;700&display=swap`;

export const fromPreset = (name: string): Draft => {
  const { seeds } = PRESETS.find(preset => preset.name === name) ?? PRESETS[0];
  return { ...structuredClone(seeds), name: name === "basic" ? "my-theme" : `my-${name}` };
};

// The seed file: only what differs from the generator's defaults (JSON leaves out the unset ones)
const DEFAULTS: Record<string, unknown> = { borderWidth: 1, elevation: 1 };
export const toSeedFile = (draft: Draft) =>
  JSON.stringify(Object.fromEntries(Object.entries(draft).filter(([key, value]) => key !== "name" && DEFAULTS[key] !== value)), null, 2);

// Inputs hand back an InputValue; these fields hold text
export const text = (value?: InputValue) => (typeof value === "string" ? value : "");
// Select hands back the picked item ({ label, value }), or nothing when the picked item is clicked again
export const picked = (value?: InputValue) => (value && typeof value === "object" && "value" in value ? String(value.value) : "");

export const fileName = (name: string) =>
  `${
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-") || "my-theme"
  }.css`;

export const download = (name: string, content: string) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/css" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};

// The builder's own parts keep the basic light theme, so they stay put while the preview changes. In the page they take
// the attribute; a popup that opens on the body (Popover, Modal) takes the class. The font is set again because an
// inherited font-family arrives already resolved from the page's theme
export const PANEL = "data-theme-builder-panel";
export const PANEL_CLASS = "theme-builder-panel";
// The preview inside a panel takes the theme being built again, without its fixed light scheme (the mode is set on it)
export const PREVIEW = "data-theme-builder-preview";
export const previewCss = (css: string) =>
  css
    .slice(0, css.indexOf("\n}\n") + 3)
    .replace(":root {", `[${PREVIEW}] {\n  font-family: var(--mtf-typography-font-family);`)
    .replace("\n  color-scheme: light;", "");
export const panelCss = () => {
  const css = toCss(buildTokens(PRESETS[0].seeds).tokens);
  return css
    .slice(0, css.indexOf("\n}\n") + 3)
    .replace(":root {", `[${PANEL}], .${PANEL_CLASS} {\n  font-family: var(--mtf-typography-font-family);`);
};

const randomHex = (hue: number, saturation: number, lightness: number) => {
  const s = saturation / 100;
  const l = lightness / 100;
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    const value = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];

// Three brand hues spread around the wheel; status colors keep their meaning
export const randomTheme = (current: Draft): Draft => {
  const hue = Math.floor(Math.random() * 360);
  return {
    ...current,
    colors: {
      ...current.colors,
      primary: randomHex(hue, 70, 40),
      secondary: randomHex((hue + 150 + Math.floor(Math.random() * 60)) % 360, 65, 45),
      accent: randomHex((hue + 60 + Math.floor(Math.random() * 60)) % 360, 70, 45),
      neutral: randomHex(hue, 12, 40),
    },
    radius: pick([0, 2, 4, 6, 8, 12]),
    space: pick([3, 4, 5]),
    fontSize: pick([14, 15, 16]),
    fontFamily: fontFamilyFor(pick(GOOGLE_FONTS).name),
    borderWidth: pick([1, 1, 2]),
    elevation: pick([0, 1, 2]),
  };
};
