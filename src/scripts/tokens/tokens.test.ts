import { describe, expect, test } from "@jest/globals";
import { COMPAT_MARKER, FIGMA_THEME, generate, loadTheme, OUTPUT_DIR, staleFiles, THEME_CSS, THEMES, TOKEN_NAMES } from "./build.ts";
import { buildTokens, iconSize, radiusScale, typeSize } from "./buildTokens.ts";
import { toCss, toFigma } from "./formats.ts";
import { alphaSuffix } from "./palette.ts";
import { validateFigma, validateTheme, validateTokens } from "./validate.ts";
import type { FigmaPayload, FigmaVariable, Theme, Token } from "./types.ts";

const color = (path: string[], value: string, dark?: string): Token => ({ path, type: "color", value, ...(dark && { dark }) });
const palette = color(["color", "palette", "neutral", "50"], "#f5f7f9");

const theme = loadTheme();
const cssOf = (overrides: Partial<Theme>) => toCss(buildTokens({ ...theme, ...overrides }).tokens);
const warningsOf = (overrides: Partial<Theme>) => buildTokens({ ...theme, ...overrides }).warnings.join("\n");

describe("token generator", () => {
  const { tokens } = buildTokens(theme);
  const figma = toFigma(tokens);
  const variable = (name: string) => figma.collections.flatMap(({ variables }) => variables).find(v => v.name === name);

  test("generated tokens and Figma payload pass validation", () => {
    expect(validateTokens(tokens)).toEqual([]);
    expect(validateFigma(figma)).toEqual([]);
  });

  test("committed generated files are up to date", () => {
    expect(staleFiles(generate().files)).toEqual([]);
  });

  test("radius derives from the seed", () => {
    expect(radiusScale(4)).toEqual({ sm: 2, md: 4, lg: 8 });
    expect(radiusScale(8)).toEqual({ sm: 4, md: 8, lg: 16 });
    expect(radiusScale(5)).toEqual({ sm: 3, md: 5, lg: 10 });
    expect(radiusScale(1)).toEqual({ sm: 1, md: 1, lg: 2 });
    expect(radiusScale(0)).toEqual({ sm: 0, md: 0, lg: 0 });
  });

  test("a pill is round unless the radius seed is 0", () => {
    const pill = (radius: number) =>
      buildTokens({ ...theme, radius }).tokens.find(({ path }) => path.join("/") === "sizing/radius/pill")?.value;
    expect(pill(4)).toBe("{sizing.radius.round}");
    expect(pill(0)).toEqual({ value: 0, unit: "rem" });
    expect(toCss(buildTokens({ ...theme, radius: 0 }).tokens)).toContain("--mtf-sizing-radius-pill: 0rem;");
  });

  test("font family, border width and elevation follow their optional seeds", () => {
    const css = toCss(tokens);
    expect(css).toContain('--mtf-typography-font-family: "Inter", system-ui, sans-serif;');
    expect(css).toContain("--mtf-sizing-border: 0.0625rem;");
    expect(css).toContain("--mtf-sizing-border-strong: 0.125rem;");
    expect(css).toContain("--mtf-elevation-1: 0rem 0.125rem 0.25rem 0.0625rem var(--mtf-elevation-1-color);");
    expect(cssOf({ fontFamily: '"Lora", serif' })).toContain('--mtf-typography-font-family: "Lora", serif;');
    expect(cssOf({ borderWidth: 2 })).toContain("--mtf-sizing-border-strong: 0.1875rem;");
    const deep = cssOf({ elevation: 2 });
    expect(deep).toContain("--mtf-elevation-1: 0rem 0.1875rem 0.375rem 0.125rem var(--mtf-elevation-1-color);");
    expect(deep).toContain("--mtf-elevation-1-color: light-dark(var(--mtf-color-palette-black-a16), var(--mtf-color-palette-black-a64));");
    expect(cssOf({ elevation: 0 })).toContain(
      "--mtf-elevation-1-color: light-dark(var(--mtf-color-palette-black-a04), var(--mtf-color-palette-black-a16));",
    );
  });

  test("seeds stay out of the output", () => {
    expect(toCss(tokens)).not.toContain("seed-");
  });

  test("spacing is named by its default px and follows the space seed", () => {
    expect(toCss(tokens)).toContain("--mtf-sizing-space-10: 0.625rem;");
    expect(cssOf({ space: 6 })).toContain("--mtf-sizing-space-10: 0.9375rem;");
  });

  test("layout spacing grows half as fast as the space seed", () => {
    expect(toCss(tokens)).toContain("--mtf-sizing-layout-16: 1rem;");
    expect(cssOf({ space: 6 })).toContain("--mtf-sizing-layout-16: 1.25rem;");
    expect(cssOf({ space: 12 })).toContain("--mtf-sizing-layout-16: 2rem;");
  });

  test("gutters stay fixed whatever the space seed", () => {
    expect(toCss(tokens)).toContain("--mtf-sizing-gutter-16: 1rem;");
    expect(cssOf({ space: 12 })).toContain("--mtf-sizing-gutter-16: 1rem;");
  });

  test("layout and gutter tokens are gap variables in Figma", () => {
    expect(variable("sizing/layout/16")?.scopes).toEqual(["GAP"]);
    expect(variable("sizing/gutter/16")?.scopes).toEqual(["GAP"]);
  });

  test("type scale follows the font size seed on a 4px line grid", () => {
    expect(typeSize(16, 16, 24)).toEqual({ size: 16, lineHeight: 24 });
    expect(typeSize(14, 16, 24)).toEqual({ size: 14, lineHeight: 20 });
    expect(typeSize(18, 40, 56)).toEqual({ size: 45, lineHeight: 64 });
    // a step defined off the 4px grid keeps a 2px grid
    expect(typeSize(16, 10, 14)).toEqual({ size: 10, lineHeight: 14 });
  });

  test("an icon is font × 4/3 on the 2px grid, never above the line", () => {
    expect(
      [
        [11, 16],
        [12, 16],
        [14, 20],
        [16, 24],
        [18, 28],
        [20, 28],
        [24, 32],
        [28, 36],
      ].map(([size, line]) => iconSize(size, line)),
    ).toEqual([14, 16, 18, 22, 24, 26, 32, 36]);
    const px = (css: string, name: string) => Number(css.match(new RegExp(`--mtf-sizing-icon-${name}: ([\\d.]+)rem`))![1]) * 16;
    const css = toCss(tokens);
    expect(["xxs", "xs", "sm", "md", "lg", "xl", "xxl"].map(name => px(css, name))).toEqual([14, 16, 18, 22, 24, 26, 32]);
    const larger = toCss(buildTokens({ ...theme, fontSize: 18 }).tokens);
    expect(px(larger, "xxs")).toBeLessThan(px(larger, "xs"));
  });

  test("the roles alias a text step and a weight", () => {
    const css = toCss(tokens);
    expect(css).toContain("--mtf-typography-text-sm-font-size: 0.875rem;");
    expect(css).toContain("--mtf-typography-text-sm-line-height: 1.25rem;");
    expect(css).toContain("--mtf-typography-label-md-font-size: var(--mtf-typography-text-sm-font-size);");
    expect(css).toContain("--mtf-typography-body-sm-line-height: var(--mtf-typography-text-sm-line-height);");
    expect(css).toContain("--mtf-typography-heading-h1-line-height: var(--mtf-typography-text-5xl-line-height);");
  });

  test("background and text overrides are used as given", () => {
    expect(cssOf({ background: "#FFFFFF" })).toContain(
      "--mtf-color-surface-canvas: light-dark(var(--mtf-color-palette-background), var(--mtf-color-palette-neutral-900));",
    );
    expect(cssOf({ text: "#222222" })).toContain("--mtf-color-palette-text: #222222;");
    expect(toCss(tokens)).not.toContain("palette-background");
  });

  test("overrides warn instead of failing", () => {
    expect(warningsOf({ background: "#ffffff" })).toContain("cards only separate from the page");
    expect(warningsOf({ text: "#aaaaaa" })).toContain("below AA 4.5");
    expect(warningsOf({ text: "#000000" })).toContain("out of order");
    expect(warningsOf({ text: "#3a4752" })).toBe(warningsOf({}));
  });

  test("type roles keep today's weights", () => {
    const css = toCss(tokens);
    expect(css).toContain("--mtf-typography-heading-h1-font-weight: var(--mtf-typography-weight-strongest);");
    expect(css).toContain("--mtf-typography-body-md-font-weight: var(--mtf-typography-weight-regular);");
    expect(css).toContain("--mtf-typography-label-md-font-weight: var(--mtf-typography-weight-strong);");
  });

  test("field role aliases the shared text and border tokens", () => {
    const css = toCss(tokens);
    expect(css).toContain("--mtf-color-text-field: var(--mtf-color-text-strong);");
    expect(css).toContain("--mtf-color-border-field-focus: var(--mtf-color-primary-border);");
    expect(variable("color/border/field-focus")).toMatchObject({
      scopes: ["STROKE_COLOR"],
      values: { Light: { alias: "color/primary/border" }, Dark: { alias: "color/primary/border" } },
    });
  });

  test("the mode is set on <html> only; an area of another scheme is a surface", () => {
    const css = toCss(tokens);
    expect(css).toContain(':root[data-mtf-color-mode="dark"] { color-scheme: dark; }');
    expect(css).not.toMatch(/^\[data-mtf-color-mode=/m);
    expect(css).toContain('[data-mtf-surface="opposite"] { color-scheme: dark; }');
    expect(css).toContain('[data-mtf-surface="light"] { color-scheme: light; }');
    // In system mode on a dark OS an opposite area turns light, as it does in dark mode
    expect(css).toContain('@media (prefers-color-scheme: dark) { :root[data-mtf-color-mode="system"] [data-mtf-surface="opposite"]');
  });

  test("default radius seed keeps today's 4px corner", () => {
    expect(toCss(tokens)).toContain("--mtf-sizing-radius-md: 0.25rem;");
  });

  test("alpha outside the ladder is rejected", () => {
    expect(alphaSuffix(0.8)).toBe("a80");
    expect(() => alphaSuffix(0.5)).toThrow("not on the ladder");
  });

  test("CSS uses light-dark only when modes differ", () => {
    const css = toCss(tokens);
    expect(css).toContain(
      "--mtf-color-surface-canvas: light-dark(var(--mtf-color-palette-neutral-50), var(--mtf-color-palette-neutral-900));",
    );
    expect(css).toContain("--mtf-color-backdrop: var(--mtf-color-palette-black-a64);");
  });

  test("Figma gets px numbers, hidden palette and two semantic modes", () => {
    expect(variable("sizing/4")?.values).toEqual({ Value: 4 });
    expect(variable("sizing/radius/round")?.values).toEqual({ Value: 999 });
    expect(variable("color/palette/primary/500")).toMatchObject({ hiddenFromPublishing: true, scopes: [] });
    expect(variable("color/surface/canvas")?.values).toEqual({
      Light: { alias: "color/palette/neutral/50" },
      Dark: { alias: "color/palette/neutral/900" },
    });
    expect(variable("typography/font-family")?.values).toEqual({ Value: "Inter" });
    expect(figma.effectStyles[0].effects[0].color).toEqual({ alias: "elevation/1-color" });
    expect(figma.textStyles.find(({ name }) => name === "typography/heading-h1")).toEqual({
      name: "typography/heading-h1",
      fontFamily: { alias: "typography/font-family" },
      fontSize: { alias: "typography/heading-h1/font-size" },
      lineHeight: { alias: "typography/heading-h1/line-height" },
      fontWeight: { alias: "typography/heading-h1/font-weight" },
    });
    // the text steps are variables only: they carry no weight, so no text style
    expect(figma.textStyles.some(({ name }) => name.startsWith("typography/text-"))).toBe(false);
  });
});

describe("validateTokens", () => {
  test.each<[string, Token[], string]>([
    ["unresolved alias", [color(["color", "text", "default"], "{color.palette.missing.1}")], "unresolved alias"],
    ["alias cycle", [color(["color", "text", "a"], "{color.text.b}"), color(["color", "text", "b"], "{color.text.a}")], "alias cycle"],
    ["alpha off the ladder", [color(["color", "palette", "black-a50"], "#00000080")], "not on the ladder"],
    ["alpha byte mismatch", [color(["color", "palette", "black-a64"], "#00000080")], "does not match"],
    ["raw hex in a semantic token", [color(["color", "text", "default"], "#000000")], "must reference the palette"],
    ["palette with a dark value", [color(["color", "palette", "white"], "#ffffff", "#000000")], "single literal"],
    ["unreserved group", [{ path: ["icon", "size"], type: "dimension", value: { value: 1, unit: "rem" } }], "not a reserved group"],
    ["duplicate name", [palette, palette], "more than once"],
    [
      "alias of another type",
      [palette, { path: ["typography", "body-md", "font-weight"], type: "fontWeight", value: "{color.palette.neutral.50}" }],
      "is not a fontWeight",
    ],
  ])("%s", (_, input, message) => {
    expect(validateTokens(input).join("\n")).toContain(message);
  });
});

describe("themes", () => {
  const { files, errors } = generate();
  // Follows var() references to the hex value; light-dark() resolves to its light side
  const resolve = (css: string, name: string): string => {
    const value = css.match(new RegExp(`${name}: ([^;]+);`))?.[1] ?? "";
    const ref = value.match(/var\((--[\w-]+)\)/)?.[1];
    return ref ? resolve(css, ref) : value;
  };

  test("every theme generates without errors", () => {
    expect(errors).toEqual([]);
  });

  // Palette names follow each theme's anchor steps (e.g. the alpha ladder of secondary-400 vs -500); the rest is shared
  test("every theme has the same names outside the palette", () => {
    const shared = THEMES.map(name =>
      buildTokens(loadTheme(name))
        .tokens.filter(({ path }) => path[1] !== "palette")
        .map(({ path }) => path.join("-")),
    );
    shared.forEach(names => expect(names).toEqual(shared[0]));
  });

  const themeCss = (name: string) => files[`${THEME_CSS}/${name}.css`];

  test("default-theme keeps the old gray secondary", () => {
    expect(resolve(themeCss("default-theme"), "--mtf-color-secondary-solid")).toBe("#aeb4ba");
  });

  // The old variables of the deprecated default-theme.css follow the new tokens in dark mode
  test("only default-theme keeps the old variables, and they point at existing tokens", () => {
    const [tokensPart, compat] = themeCss("default-theme").split(COMPAT_MARKER);
    const missing = [...compat.matchAll(/var\((--mtf-[\w-]+)\)/g)].map(([, name]) => name).filter(name => !tokensPart.includes(`${name}:`));
    expect(missing).toEqual([]);
    expect(THEMES.filter(name => themeCss(name).includes(COMPAT_MARKER))).toEqual(["default-theme"]);
  });

  test("every theme writes CSS and DTCG JSON, only the Figma theme the Figma payload and the token names", () => {
    expect(Object.keys(files).sort()).toEqual(
      [
        ...THEMES.flatMap(name => [`${THEME_CSS}/${name}.css`, `${THEME_CSS}/${name}.tokens.json`]),
        `${OUTPUT_DIR}/${FIGMA_THEME}.figma.json`,
        TOKEN_NAMES,
      ].sort(),
    );
  });

  test("errors and warnings name their theme", () => {
    const broken = generate({ broken: { ...theme, radius: -1 } });
    const overridden = generate({ overridden: { ...theme, text: "#aaaaaa" } });
    expect(broken.errors.length).toBeGreaterThan(0);
    expect(broken.errors.every(error => error.startsWith("broken: "))).toBe(true);
    expect(overridden.warnings.length).toBeGreaterThan(0);
    expect(overridden.warnings.every(warning => warning.startsWith("overridden: "))).toBe(true);
  });
});

describe("validateTheme", () => {
  test("default theme is valid", () => {
    expect(validateTheme(theme)).toEqual([]);
  });

  test("large, zero and fractional sizes are valid", () => {
    expect(validateTheme({ ...theme, radius: 100, space: 0, fontSize: 15.5, borderWidth: 0 })).toEqual([]);
  });

  test.each([
    ["missing intent", { colors: { ...theme.colors, info: undefined } }, "colors.info"],
    ["unknown intent", { colors: { ...theme.colors, brand: "#ffffff" } }, "unknown seed"],
    ["bad override", { background: "white" }, "seed background"],
    ["negative radius", { radius: -1 }, "seed radius"],
    ["negative space", { space: -2 }, "seed space"],
    ["zero font size", { fontSize: 0 }, "seed fontSize"],
    ["negative border width", { borderWidth: -1 }, "seed borderWidth"],
    ["non-number seed", { radius: "4" }, "seed radius"],
    ["infinite seed", { space: Infinity }, "seed space"],
    ["elevation off the ladder", { elevation: 3 }, "seed elevation"],
    ["empty font family", { fontFamily: " " }, "seed fontFamily"],
  ])("%s", (_, overrides, message) => {
    expect(validateTheme({ ...theme, ...overrides }).join("\n")).toContain(message);
  });
});

describe("validateFigma", () => {
  const collection = (variables: FigmaVariable[]): FigmaPayload => ({
    collections: [{ name: "Semantic", modes: ["Light", "Dark"], variables }],
    effectStyles: [],
    textStyles: [],
  });
  const semantic = (overrides: Partial<FigmaVariable>): FigmaVariable => ({
    name: "color/text/default",
    type: "COLOR",
    scopes: ["TEXT_FILL"],
    hiddenFromPublishing: false,
    values: { Light: "#000000", Dark: "#ffffff" },
    ...overrides,
  });

  test.each([
    ["missing mode", semantic({ values: { Light: "#000000" } }), "must cover modes"],
    ["unknown scope", semantic({ scopes: ["TEXT_COLOR"] }), "unknown scope"],
    ["published without scope", semantic({ scopes: [] }), "no scope but is published"],
    ["dangling alias", semantic({ values: { Light: { alias: "color/nope" }, Dark: "#ffffff" } }), "does not exist"],
  ])("%s", (_, input, message) => {
    expect(validateFigma(collection([input])).join("\n")).toContain(message);
  });
});
