import type { Preview } from "@storybook/nextjs";
import type { ArgTypesEnhancer } from "storybook/internal/types";
import { mswLoader } from "msw-storybook-addon/csf3";
import { MotifDocContainer } from "./MotifDoc/MotifDocContainer";
import { iconOptions, iconDecorator, themeChangeDecorator } from "./utils.tsx";
import { LOCALE_TOOLBAR_ITEMS, RESET_THEME_BUTTON_VAL } from "./constants";
import { DEFAULT_LOCALE } from "../src/lib/constants";
import motifTheme from "./motifTheme";

const preview: Preview = {
  loaders: [mswLoader()],
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Global theme for components",
      defaultValue: RESET_THEME_BUTTON_VAL,
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: RESET_THEME_BUTTON_VAL, title: "Basic", right: "🔵" },
          { value: "motif", title: "Motif", right: "💜" },
          { value: "enterprise", title: "Enterprise", right: "🏢" },
          { value: "civic", title: "Civic", right: "🏛️" },
          { value: "luxe", title: "Luxe", right: "✨" },
          { value: "neon", title: "Neon", right: "⚡" },
          { value: "papyrus", title: "Papyrus", right: "📜" },
        ],
        dynamicTitle: true,
      },
    },
    colorMode: {
      name: "Color mode",
      description: "Light or dark mode, set with MotifProvider's colorMode prop",
      defaultValue: "light",
      toolbar: {
        icon: "contrast",
        items: [
          { value: "light", title: "Light", right: "☀️" },
          { value: "dark", title: "Dark", right: "🌙" },
          { value: "system", title: "System", right: "💻" },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      name: "Locale",
      description: "Global locale for components",
      defaultValue: DEFAULT_LOCALE,
      toolbar: {
        icon: "globe",
        items: LOCALE_TOOLBAR_ITEMS,
        dynamicTitle: true,
      },
    },
  },
  decorators: [iconDecorator, themeChangeDecorator],
  parameters: {
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Getting Started",
          ["Overview", "Installation", "Element Access", "MotifProvider", "Localization", "Accessibility", "Browser Support"],
          "Integrations",
          "Customization",
          ["Guide", "Theming", "Theme Builder"],
          "Design",
          ["Themes", "Figma", "Design Tokens", "Token Inspector", "Color Palette"],
          "Blocks",
          ["Blocks"],
          "Components",
          "Icons",
          "Form",
          "Releases",
          ["Going Stable: v1", "Roadmap"],
          "Support",
        ],
        locales: "en-US",
      },
    },
    controls: {
      expanded: true,
      sort: "requiredFirst",
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    docs: {
      container: MotifDocContainer,
      theme: motifTheme,
      codePanel: true,
      controls: {
        sort: "requiredFirst",
      },
      toc: {
        title: "On this page",
        headingSelector: "h2, h3",
        // Headings inside rendered components (the theme showcase) are not part of the page outline
        ignoreSelector: ".sb-unstyled h2, .sb-unstyled h3",
      },
    },
    layout: "centered",
  },
  tags: ["autodocs"],
};

/**
 * Storybook reads this named export automatically at boot — do not remove or rename it.
 *
 * For every story, this runs after docgen collects argTypes. Any prop whose type is
 * `IconGlobalType` automatically gets the icon selector control (options + mapping),
 * so individual story files don't need to configure it themselves.
 */
export const argTypesEnhancers: ArgTypesEnhancer[] = [
  context =>
    Object.fromEntries(
      Object.entries(context.argTypes).map(([key, argType]) => {
        if ((argType as { table?: { type?: { summary?: string } } }).table?.type?.summary === "IconGlobalType") {
          return [key, { ...argType, options: Object.keys(iconOptions), mapping: iconOptions, control: { type: "select" } }];
        }
        return [key, argType];
      }),
    ) as ReturnType<ArgTypesEnhancer>,
];

export default preview;
