/** @type {import('stylelint').Config} */
export default {
  plugins: ["stylelint-no-unsupported-browser-features", "./src/scripts/stylelint/typographyScale.mjs"],
  extends: ["stylelint-config-standard-scss"],
  rules: {
    "plugin/no-unsupported-browser-features": [
      true,
      {
        severity: "error",
        ignorePartialSupport: true,
        ignore: ["css-when-else", "css-scrollbar", "css3-cursors", "css-resize"],
      },
    ],
    "selector-class-pattern": null,
    "rule-empty-line-before": null,
    "at-rule-empty-line-before": null,
    "declaration-empty-line-before": null,
    "value-keyword-case": null,
    "scss/dollar-variable-empty-line-before": null,
    "color-hex-length": "long",
    "custom-property-empty-line-before": null,
    // Fixed sizing ignores the seeds: spacing must use the spacing scale (the 1px hairline, sizing-0/1, has no spacing step),
    // and border lines must use sizing-border. Focus rings (outline 2px), arrows (border-width) and outer rings stay fixed
    "declaration-property-value-disallowed-list": [
      {
        "/^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-padding|scroll-margin)/": [
          "/^(?!max\\(var\\(--mtf-sizing-space-\\d+\\), var\\(--mtf-sizing-\\d+\\)\\)$).*--mtf-sizing-(?!(0|1)\\b)\\d/",
        ],
        "/^border(-(top|right|bottom|left))?$/": ["/--mtf-sizing-(1|2)\\)/"],
        "/^border(-(top|right|bottom|left))?-width$/": ["/^var\\(--mtf-sizing-(1|2)\\)$/"],
        outline: ["/--mtf-sizing-1\\)/"],
        "box-shadow": ["/inset 0 0 0 var\\(--mtf-sizing-(1|2)\\)/"],
      },
      {
        message: property =>
          /^(border|outline|box-shadow)/.test(property)
            ? "Use --mtf-sizing-border (or --mtf-sizing-border-strong) for border lines: fixed --mtf-sizing-N does not follow the border seed"
            : "Use --mtf-sizing-space-N for spacing (N = px in the default theme): fixed --mtf-sizing-N does not follow the space seed",
      },
    ],
    "selector-max-id": 0,
  },
  // CSS rules (docs/review/css.md) for the components
  overrides: [
    {
      files: ["src/lib/components/**/*.scss"],
      rules: {
        "declaration-no-important": true,
        "selector-no-qualifying-type": true,
        "selector-max-specificity": "0,3,0",
        "selector-max-compound-selectors": 3,
        // Size tables take their text from the text scale, not from a role with a size step (design-tokens.md §4)
        "motif/typography-scale": true,
      },
    },
  ],
};
