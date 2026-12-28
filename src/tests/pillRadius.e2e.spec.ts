import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { buildTokens } from "../scripts/tokens/buildTokens.ts";
import { toCss } from "../scripts/tokens/formats.ts";
import type { Theme } from "../scripts/tokens/types.ts";
import { storyUrl, waitForFrames } from "../utils/e2eUtils";

// Renders every component story at radius seed 0, where radius-pill turns square: a rounded element that is not a
// square is a pill on radius-round (docs/review/design-tokens.md)

const basic = JSON.parse(readFileSync("src/lib/styles/tokens/themes/basic.json", "utf8")) as Theme;

// The doubled :root outranks the theme the story loads; no transition may show a value halfway
const themeCss = (seeds: Partial<Theme>) =>
  toCss(buildTokens({ ...basic, ...seeds }).tokens).replace(":root {", ":root:root {") +
  "*, *::before, *::after { transition: none !important; animation: none !important; }";

const componentStories = async (page: Page) => {
  const { entries } = (await (await page.request.get("/index.json")).json()) as { entries: Record<string, { id: string; type: string }> };
  return Object.values(entries)
    .filter(({ id, type }) => type === "story" && id.startsWith("components-") && !/e2e|server-side|interactive|real-example/.test(id))
    .map(({ id }) => id);
};

const openWithSeeds = async (page: Page, id: string, seeds: Partial<Theme>) => {
  await page.goto(storyUrl(id));
  // Some stories show only an overlay, outside the story root
  const rendered = await page
    .locator("body.sb-show-main [class*='mtf-']")
    .first()
    .waitFor({ state: "attached", timeout: 15_000 })
    .then(
      () => true,
      () => false,
    );
  rendered && (await page.addStyleTag({ content: themeCss(seeds) }));
  rendered && (await waitForFrames(page));
  return rendered;
};

// The library's elements and their ::before/::after with rounded corners whose box is not a square
const roundedNonSquares = () =>
  [...document.querySelectorAll("body [class*='mtf-']")].flatMap(el =>
    [undefined, "::before", "::after"].flatMap(pseudo => {
      const style = getComputedStyle(el, pseudo);
      if (pseudo && (style.content === "none" || style.display === "none")) return [];
      const radius = Math.max(
        ...[style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(
          value => parseFloat(value) || 0,
        ),
      );
      const { width, height } = pseudo ? { width: parseFloat(style.width), height: parseFloat(style.height) } : el.getBoundingClientRect();
      if (!radius || !width || !height || Math.abs(width - height) <= 1) return [];
      const name = [...el.classList].filter(className => className.startsWith("mtf-")).join(".");
      return [`.${name}${pseudo ?? ""}: ${style.borderRadius} on ${Math.round(width)}×${Math.round(height)}`];
    }),
  );

test.use({ viewport: { width: 1200, height: 900 } });

test("at radius 0 no pill keeps round corners: a pill takes radius-pill, not radius-round", async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const failures: string[] = [];
  for (const id of await componentStories(page)) {
    const rendered = await openWithSeeds(page, id, { radius: 0 });
    failures.push(
      ...(rendered
        ? [...new Set(await page.evaluate(roundedNonSquares))].map(failure => `${id} ${failure}`)
        : [`${id}: renders no library element`]),
    );
  }
  expect(failures).toEqual([]);
});
