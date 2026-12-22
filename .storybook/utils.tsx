import { JSX, FC, useEffect, useInsertionEffect } from "react";
import MotifProvider, { useMotifContext } from "../src/lib/motif/context/MotifProvider";
import { ColorMode, Locale } from "../src/lib/motif/types/contextProps";
import { DEFAULT_LOCALE } from "../src/lib/constants";
import { RESET_THEME_BUTTON_VAL } from "./constants";

export const DEFAULT_THEME = "basic";

// The color-scheme of a mode, for the docs previews
const SCHEMES: Record<ColorMode, string> = { light: "light", dark: "dark", system: "light dark" };

const LocaleSync = ({ locale }: { locale: Locale }) => {
  const { setLocale } = useMotifContext();
  useEffect(() => setLocale(locale), [locale, setLocale]);
  return null;
};

const ThemeWrapper: FC<{ story: FC; theme: string; colorMode: ColorMode; locale: Locale; storyView: boolean }> = ({
  story: Story,
  theme,
  colorMode,
  locale,
  storyView,
}) => {
  useInsertionEffect(() => {
    document.querySelectorAll("link[data-theme-css]").forEach(link => link.remove());

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.setAttribute("data-theme-css", "true");
    link.href = `/themes/${theme}.css`;
    document.head.appendChild(link);

    return () => link.remove();
  }, [theme]);

  // The selected mode shows behind the components: a story on the page background, a docs preview on the component surface
  // (white in light). A docs page keeps its own light scheme, so Storybook's own controls (the args table's radios) stay
  // light; only the previews take the mode. Here and not in preview-head.html, which uses only the docs' --mtfdocs-* properties
  useInsertionEffect(() => {
    const style = document.createElement("style");
    style.textContent = storyView
      ? "body { background-color: var(--mtf-color-surface-canvas); }"
      : `.sbdocs.sbdocs-wrapper { color-scheme: light; }
         .sbdocs.sbdocs-preview .docs-story { color-scheme: ${SCHEMES[colorMode]}; background-color: var(--mtf-color-surface-default); }`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [storyView, colorMode]);

  return (
    <MotifProvider colorMode={colorMode} locale={locale}>
      <LocaleSync locale={locale} />
      <Story />
    </MotifProvider>
  );
};

export const themeChangeDecorator = (
  Story: FC,
  context: {
    globals: { theme?: string; colorMode?: ColorMode; locale?: Locale };
    viewMode?: string;
    parameters: Record<string, unknown>;
  },
): JSX.Element => {
  const themeProp = context.globals.theme as string;
  const theme = !themeProp || themeProp === RESET_THEME_BUTTON_VAL ? DEFAULT_THEME : themeProp;
  // A story that brings its own theme and mode (the Theme Builder app) skips the toolbar's
  return context.parameters.ownTheme ? (
    <Story />
  ) : (
    <ThemeWrapper
      story={Story}
      theme={theme}
      colorMode={context.globals.colorMode ?? "light"}
      locale={context.globals.locale ?? DEFAULT_LOCALE}
      storyView={context.viewMode === "story"}
    />
  );
};

export const iconObjects = {
  string: "folder",
  "<i>": <i className="bi bi-airplane" />,
  "<span>": <span className="material-symbols">mood</span>,
  "<svg>": (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 1.5 3 4v4c0 3 2 5 5 6 3-1 5-3 5-6V4z" />
    </svg>
  ),
};

export const iconOptions = {
  undefined: undefined,
  ...iconObjects,
} as const;

export const iconDecorator = (StoryComponent: FC): JSX.Element => (
  <>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols" />
    <StoryComponent />
  </>
);
