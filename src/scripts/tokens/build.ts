#!/usr/bin/env node

import process from "node:process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { colorPrint, isMainModule } from "../utils.js";
import { buildTokens } from "./buildTokens.ts";
import { toCss, toDtcg, toFigma, toTokenNames } from "./formats.ts";
import { validateFigma, validateTheme, validateTokens } from "./validate.ts";
import type { Theme } from "./types.ts";

const THEMES_DIR = resolve("src/lib/styles/tokens/themes");
export const THEME_CSS = "src/lib/styles/themes";
export const OUTPUT_DIR = "src/lib/styles/tokens/generated";
export const TOKEN_NAMES = "src/lib/motif/types/tokenNames.ts";

// The deprecated default-theme.css also keeps the old theme variables for existing users. That part is hand-owned:
// the generator rewrites only what comes before this line.
export const COMPAT_MARKER = "/* Deprecated: old theme variables, kept for existing users. Edit by hand, do not add to it. */";

// Every seed file in tokens/themes is a theme and gets its own CSS and W3C DTCG JSON (themes/<name>.css, .tokens.json),
// which the package ships. Figma and the token names follow FIGMA_THEME.
export const THEMES = readdirSync(THEMES_DIR)
  .filter(file => file.endsWith(".json"))
  .map(file => file.replace(/\.json$/, ""))
  .sort();
export const FIGMA_THEME = "basic";

export const loadTheme = (name: string = FIGMA_THEME) => JSON.parse(readFileSync(join(THEMES_DIR, `${name}.json`), "utf8")) as Theme;

type Generated = { files: Record<string, string>; errors: string[]; warnings: string[]; count: number };

const compatPart = (file: string) => {
  const css = existsSync(file) ? readFileSync(file, "utf8") : "";
  const start = css.indexOf(COMPAT_MARKER);
  return start < 0 ? "" : `\n${css.slice(start)}`;
};

const buildFiles = (name: string, theme: Theme): Generated => {
  const { tokens, warnings } = buildTokens(theme);
  const figma = toFigma(tokens);
  const css = `${THEME_CSS}/${name}.css`;
  const figmaFiles: Record<string, string> =
    name === FIGMA_THEME
      ? { [`${OUTPUT_DIR}/${name}.figma.json`]: `${JSON.stringify(figma, null, 2)}\n`, [TOKEN_NAMES]: toTokenNames(tokens) }
      : {};
  return {
    files: {
      [css]: `${toCss(tokens)}${compatPart(css)}`,
      [`${THEME_CSS}/${name}.tokens.json`]: `${JSON.stringify(toDtcg(tokens), null, 2)}\n`,
      ...figmaFiles,
    },
    errors: [...validateTokens(tokens), ...(name === FIGMA_THEME ? validateFigma(figma) : [])].map(error => `${name}: ${error}`),
    warnings: warnings.map(warning => `${name}: ${warning}`),
    count: tokens.length,
  };
};

const generateTheme = (name: string, theme: Theme): Generated => {
  const themeErrors = validateTheme(theme);
  return themeErrors.length
    ? { files: {}, errors: themeErrors.map(error => `${name}: ${error}`), warnings: [], count: 0 }
    : buildFiles(name, theme);
};

/** Everything the generator produces for every theme, keyed by file name, plus validation results. A broken seed file stops before generation. */
export const generate = (themes: Record<string, Theme> = Object.fromEntries(THEMES.map(name => [name, loadTheme(name)]))) =>
  Object.entries(themes)
    .map(([name, theme]) => generateTheme(name, theme))
    .reduce<Generated>(
      (all, one) => ({
        files: { ...all.files, ...one.files },
        errors: [...all.errors, ...one.errors],
        warnings: [...all.warnings, ...one.warnings],
        count: Math.max(all.count, one.count),
      }),
      { files: {}, errors: [], warnings: [], count: 0 },
    );

/** Files whose committed content differs from a fresh generation. */
export const staleFiles = (files: Record<string, string>) =>
  Object.entries(files)
    .filter(([name, content]) => !existsSync(name) || readFileSync(name, "utf8") !== content)
    .map(([name]) => name);

const checkFiles = ({ files, count }: Generated) => {
  const stale = staleFiles(files);
  stale.forEach(name => console.error(colorPrint.red(` ❌ ${name} is out of date, run npm run build:mtf-tokens`)));
  stale.length && process.exit(1);
  console.log(colorPrint.green(` ✅ ${count} tokens per theme (${THEMES.join(", ")}) valid, generated files up to date`));
};

const writeFiles = ({ files, count }: Generated) => {
  Object.entries(files).forEach(([name, content]) => {
    mkdirSync(dirname(name), { recursive: true });
    writeFileSync(name, content, "utf8");
  });
  console.log(colorPrint.green(` ✅ ${count} tokens per theme (${THEMES.join(", ")}) valid, written to ${THEME_CSS} and ${OUTPUT_DIR}`));
};

const runCLI = () => {
  const generated = generate();
  const { errors, warnings } = generated;

  warnings.forEach(warning => console.log(colorPrint.yellow(` ⚠️  ${warning}`)));
  errors.forEach(error => console.error(colorPrint.red(` ❌ ${error}`)));
  errors.length && process.exit(1);

  process.argv.includes("--check") ? checkFiles(generated) : writeFiles(generated);
};

isMainModule(import.meta.url) && runCLI();
