import { StandardProps } from "../../types";
import type { ComponentDefaultableProps } from "./componentDefaultableProps";
import type { TokenName } from "./tokenNames";
import type { Locale } from "../../../i18n/locales";
import { LibraryTranslateFn, LocaleConfig } from "../../../i18n/types";

export type MotifProviderProps = {
  /**
   * Active locale. Accepts a plain locale string or an object that pairs the
   * locale with optional text overrides — keeping them co-located and in sync.
   *
   * @example
   * // Built-in locale, no overrides
   * <MotifProvider locale="tr" />
   *
   * @example
   * // Partial override of built-in strings
   * <MotifProvider locale={{ locale: "tr", texts: { upload: { browse: "Gözat..." } } }} />
   *
   * @example
   * // Fully custom locale for an unsupported language
   * <MotifProvider locale={{ texts: frenchTexts }} />
   */
  locale?: LocaleConfig;
  baseIconClass?: string;
  componentDefaults?: ComponentDefaults;
  /** Font family for the whole page, e.g. `"Roboto", sans-serif`. */
  font?: string;
  /**
   * Light or dark mode for the whole page; system follows the operating system. Sets `data-mtf-color-mode` on `<html>`. Without
   * it the page keeps the mode set in HTML or CSS (light by default).
   *
   * @example
   * <MotifProvider colorMode="dark" />
   */
  colorMode?: ColorMode;
  /**
   * Overrides design tokens on the whole page, on top of the theme file.
   *
   * @example
   * <MotifProvider theme={{ tokens: { "color-primary-solid": "#7a2e8e", "sizing-radius-md": "2px" } }} />
   *
   * @example
   * // Different values in light and dark mode
   * <MotifProvider theme={{ tokens: { "color-surface-canvas": { light: "#f4f1ea", dark: "#1c1b19" } } }} />
   */
  theme?: Theme;
  /**
   * Optional external translation function. When provided, the library will
   * use it instead of its built-in JSON-based translations. This allows
   * seamless integration with i18next or any other i18n library in the
   * consuming project without conflicts or a shared global instance.
   *
   * @example
   * // With react-i18next:
   * const { t } = useTranslation();
   * <MotifProvider t={t}>...</MotifProvider>
   */
  t?: LibraryTranslateFn;
};

export type MotifContextProps = {
  locale: Locale;
  baseIconClass: string;
  componentDefaults: ComponentDefaults;
  theme?: Theme;
  t: LibraryTranslateFn;
  setComponentDefaults: (defaults: ComponentDefaults) => void;
  setLocale: (locale: Locale) => void;
  setBaseIconClass: (iconClass: string) => void;
  colorMode?: ColorMode;
  setFont: (font: string) => void;
  setTheme: (theme: Theme) => void;
  setColorMode: (colorMode: ColorMode) => void;
};

export type ColorMode = "light" | "dark" | "system";

export type { Locale };

/** A token value; `{ light, dark }` when the two modes differ. */
export type TokenValue = string | { light: string; dark: string };

export type Theme = {
  /** Token name (the CSS variable without `--mtf-`) → value. */
  tokens?: Partial<Record<TokenName, TokenValue>>;
};

export type ComponentDefaults = ComponentDefaultsWithStandardProps<ComponentDefaultableProps, StandardProps>;

type ComponentDefaultsWithStandardProps<T, TCommon> = {
  [K in keyof T]: T[K] extends infer U ? U & TCommon : never;
};
