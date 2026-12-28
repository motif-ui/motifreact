import { locales } from "../src/i18n/locales";

export const RESET_THEME_BUTTON_VAL = "_reset";
export const THEME_BUILDER_URL = "theme-builder.html";

export const LOCALE_TOOLBAR_ITEMS = Object.keys(locales).map(locale => ({
  value: locale,
  title: locale.toUpperCase(),
  right: new Intl.DisplayNames([locale], { type: "language" }).of(locale) ?? locale,
}));
export const TOKEN_INSPECTOR_URL = "token-inspector.html";
