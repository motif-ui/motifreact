import { locales } from "../src/i18n/locales";

export const RESET_THEME_BUTTON_VAL = "_reset";

export const LOCALE_TOOLBAR_ITEMS = Object.keys(locales).map(locale => ({
  value: locale,
  title: locale.toUpperCase(),
  right: new Intl.DisplayNames([locale], { type: "language" }).of(locale) ?? locale,
}));
