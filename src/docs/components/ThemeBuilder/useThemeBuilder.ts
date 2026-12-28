import { useDeferredValue, useEffect, useInsertionEffect, useMemo, useState } from "react";
import { Draft, fontNameOf, fromPreset, googleFontUrl, isSystemFont, panelCss, previewCss } from "./builder";
import { buildTokens } from "../../../scripts/tokens/buildTokens.ts";
import { toCss } from "../../../scripts/tokens/formats.ts";
import { validateTheme } from "../../../scripts/tokens/validate.ts";

const insertStyle = (css: string, attribute: string) => {
  const style = document.createElement("style");
  style.setAttribute(attribute, "");
  style.textContent = css;
  document.head.appendChild(style);
  return () => style.remove();
};

/** The builder's state: the seeds being edited, the theme CSS made from them and its checks. */
const useThemeBuilder = () => {
  const [draft, setDraft] = useState<Draft>(() => fromPreset("basic"));
  const [dark, setDark] = useState(false);

  const theme = useDeferredValue(draft);
  const errors = useMemo(() => validateTheme(theme), [theme]);
  const result = useMemo(() => (errors.length ? undefined : buildTokens(theme)), [errors, theme]);
  const [css, setCss] = useState("");
  // An invalid seed (a hex being typed) keeps the last valid theme on screen
  useEffect(() => void (result && setCss(toCss(result.tokens))), [result]);

  // The theme applies to the whole page, so popups that open on the body take it too; it goes away with the builder
  useInsertionEffect(() => insertStyle(`${css}\n${previewCss(css)}`, "data-theme-builder"), [css]);
  useInsertionEffect(() => insertStyle(panelCss(), "data-theme-builder-panel-css"), []);

  // The theme's font comes from Google Fonts, so any family name shows in the preview
  const fontName = fontNameOf(theme.fontFamily);
  const googleFont = !isSystemFont(theme.fontFamily) && fontName;
  useInsertionEffect(() => {
    if (!googleFont) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = googleFontUrl(googleFont);
    document.head.appendChild(link);
    return () => link.remove();
  }, [googleFont]);

  return {
    draft,
    setDraft,
    set: (patch: Partial<Draft>) => setDraft(current => ({ ...current, ...patch })),
    setColor: (key: string, value: string) => setDraft(current => ({ ...current, colors: { ...current.colors, [key]: value } })),
    dark,
    setDark,
    theme,
    errors,
    warnings: result?.warnings ?? [],
    css,
    fontName,
    googleFont,
  };
};

export type ThemeBuilderState = ReturnType<typeof useThemeBuilder>;
export default useThemeBuilder;
