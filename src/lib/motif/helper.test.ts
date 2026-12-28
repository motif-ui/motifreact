import { themeToCssVariables } from "./helper";

describe("themeToCssVariables", () => {
  test("maps token names to --mtf- variables, light/dark pairs to light-dark()", () => {
    expect(
      themeToCssVariables({ tokens: { "color-primary-solid": "#7a2e8e", "color-surface-canvas": { light: "#ffffff", dark: "#000000" } } }),
    ).toEqual({ "--mtf-color-primary-solid": "#7a2e8e", "--mtf-color-surface-canvas": "light-dark(#ffffff, #000000)" });
  });

  test("an empty theme sets nothing", () => {
    expect(themeToCssVariables({})).toEqual({});
  });
});
