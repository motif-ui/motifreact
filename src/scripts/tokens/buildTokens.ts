import { aliasPath } from "./formats.ts";
import { ALPHA_LADDER, BLACK, STEPS, WHITE, alphaSuffix, blend, buildRamp, contrast, lightnessOf, mix, withAlpha } from "./palette.ts";
import type { Dimension, Theme, Token } from "./types.ts";

export const INTENTS = ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "danger"];
const WEIGHTS: [string, number][] = [
  ["lightest", 100],
  ["lighter", 200],
  ["light", 300],
  ["regular", 400],
  ["strong", 500],
  ["stronger", 600],
  ["strongest", 700],
];
// The text scale: [step, font size px, line height px]. Components with a size prop take their text from these steps plus
// a weight; the roles below are named presets on top of them.
const TEXT_SCALE: [string, number, number][] = [
  ["text-3xs", 10, 14],
  ["text-xxs", 11, 16],
  ["text-xs", 12, 16],
  ["text-sm", 14, 20],
  ["text-md", 16, 24],
  ["text-lg", 18, 28],
  ["text-xl", 20, 28],
  ["text-xxl", 24, 32],
  ["text-3xl", 28, 36],
  ["text-4xl", 32, 40],
  ["text-5xl", 40, 48],
  ["text-6xl", 48, 56],
  ["text-7xl", 56, 64],
  ["text-8xl", 72, 80],
];
// The roles: [role, text step, weight], for fixed-size text (content, headings, Figma text styles). Weights follow
// today's theme: display/body 400, heading 700, label 500.
const TYPE_ROLES: [string, string, string][] = [
  ["display-lg", "text-7xl", "regular"],
  ["display-md", "text-6xl", "regular"],
  ["display-sm", "text-5xl", "regular"],
  ["heading-h1", "text-5xl", "strongest"],
  ["heading-h2", "text-4xl", "strongest"],
  ["heading-h3", "text-3xl", "strongest"],
  ["heading-h4", "text-xxl", "strongest"],
  ["heading-h5", "text-xl", "strongest"],
  ["heading-h6", "text-md", "strongest"],
  ["body-lg", "text-lg", "regular"],
  ["body-md", "text-md", "regular"],
  ["body-sm", "text-sm", "regular"],
  ["body-xs", "text-xs", "regular"],
  ["body-xxs", "text-xxs", "regular"],
  ["label-xl", "text-lg", "strong"],
  ["label-lg", "text-md", "strong"],
  ["label-md", "text-sm", "strong"],
  ["label-sm", "text-xs", "strong"],
  ["label-xs", "text-xxs", "strong"],
];
const SIZES = [
  0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 52, 56, 64, 72, 80, 96, 116, 120, 128, 160, 190, 194, 256,
  272, 320, 400, 480, 512, 600, 720, 760, 960,
];
// Spacing is named by its px at the default space seed, so Figma values read 1:1 (space-8 = 8px);
// the value still follows the seed (space-8 = 10px at space 5). Half-unit steps keep today's 2px, 6px and 10px paddings
const DEFAULT_SPACE = 4;
const SPACING = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 40, 48, 64, 128];
// The padding of boxes that hold content (alert, panel, drop zone, list row, bar): it grows half as fast as the space seed
const LAYOUT = [2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32];
// The space between boxes and around the page (grid gutters, page margins): fixed, it does not follow the space seed
const GUTTER = [4, 8, 12, 16, 20, 24, 32, 64, 128];
// Icons next to text of the same size (Icon, IconButton, fields, Button): [size, text step]. See iconSize
const ICON_STEPS: [string, string][] = [
  ["xxs", "text-xxs"],
  ["xs", "text-xs"],
  ["sm", "text-sm"],
  ["md", "text-md"],
  ["lg", "text-lg"],
  ["xl", "text-xl"],
  ["xxl", "text-xxl"],
];
const CONTAINERS: [string, number][] = [
  ["xs", 360],
  ["sm", 540],
  ["md", 720],
  ["lg", 960],
  ["xl", 1140],
  ["xxl", 1320],
];
// [level, [x, y, blur, spread] px, light alpha, dark alpha, usage]
const ELEVATION: [number, [number, number, number, number], number, number, string][] = [
  [1, [0, 2, 4, 1], 0.08, 0.32, "card"],
  [2, [0, 4, 6, 2], 0.08, 0.32, "dropdown, popover"],
  [3, [0, 6, 12, 4], 0.16, 0.64, "toast, drawer"],
  [4, [0, 8, 20, 6], 0.16, 0.64, "modal"],
];
// The elevation seed moves every shadow along the alpha ladder and scales its geometry: 0 flatter, 1 today, 2 deeper
const ELEVATION_SCALE = [0.5, 1, 1.5];
const DEFAULT_FONT_FAMILY = '"Inter", system-ui, sans-serif';
const ROUND_PX = 999;
// Default border: the step closest to surface-default that still reaches BORDER_CONTRAST. Design chose a softer border
// than WCAG 1.4.11's 3:1 (today's input border is 2.09:1); raising the constant to 3 restores the strict rule.
const BORDER_CONTRAST = 2.4;
// Step indexes, lightest first and darkest first
const ASCENDING = [...STEPS.keys()];
const DESCENDING = [...ASCENDING].reverse();
// Alpha primitives exist only when a token references them; Figma can't put alpha on an alias, so each one is its own variable.
// The a80 steps have no semantic consumer yet; black/white keep them available (backdrop, on-media).
const ALPHA_REF = /^\{color\.palette\.(.+)-a(\d\d)\}$/;
const ALPHA_EXTRAS = ["{color.palette.black-a80}", "{color.palette.white-a80}"];
const LITERALS: Record<string, string> = { black: BLACK, white: WHITE };

export const ref = (path: string[]) => `{${path.join(".")}}`;
export const rem = (px: number): Dimension => ({ value: +(px / 16).toFixed(4), unit: "rem" });
const px = (value: number): Dimension => ({ value, unit: "px" });

/** md is the seed, sm half of it (whole px, at least 1 unless the seed is 0), lg double. */
export const radiusScale = (seed: number) => ({ sm: seed && Math.max(1, Math.round(seed / 2)), md: seed, lg: seed * 2 });

/** Type roles scale with the font size seed (16 = today's sizes); line heights stay on the 4px grid. */
// Line heights stay on the 4px grid; a step defined off it (text-3xs, 14px) keeps a 2px grid
export const typeSize = (fontSize: number, size: number, lineHeight: number) => {
  const grid = lineHeight % 4 === 0 ? 4 : 2;
  return {
    size: Math.round((size * fontSize) / 16),
    lineHeight: Math.max(grid, Math.round((lineHeight * fontSize) / 16 / grid) * grid),
  };
};

/** An icon beside text: font × 4/3 on the 2px grid, never taller than the line, so it never makes a row taller. */
export const iconSize = (fontSize: number, lineHeight: number) => Math.min(lineHeight, Math.round((fontSize * 4) / 3 / 2) * 2);

/** A shadow alpha moved `shift` steps along the ladder, clamped to its ends. */
export const shiftAlpha = (alpha: number, shift: number) => {
  const index = ALPHA_LADDER.indexOf(alpha);
  if (index < 0) throw new Error(`Alpha ${alpha} is not on the ladder (${ALPHA_LADDER.join(", ")})`);
  return ALPHA_LADDER[Math.max(0, Math.min(ALPHA_LADDER.length - 1, index + shift))];
};

/**
 * Theme seeds (src/lib/styles/tokens/themes/*.json) → flat token list. A token is `{ path, type, value, dark?, description? }`; `value` is either a literal or a DTCG alias
 * (`{color.palette.neutral.50}`), `dark` is only present when the dark mode value differs.
 */
export const buildTokens = ({
  colors,
  background,
  text: textSeed,
  radius: radiusSeed,
  space,
  fontSize,
  fontFamily = DEFAULT_FONT_FAMILY,
  borderWidth = 1,
  elevation: elevationSeed = 1,
}: Theme) => {
  const ramps = Object.fromEntries(Object.entries(colors).map(([key, seed]) => [key, buildRamp(seed)]));
  const hexOf = (key: string, step: number) => ramps[key].steps[STEPS.indexOf(step)];
  const anchorOf = (key: string) => ramps[key].anchor;
  const stepAt = (index: number) => STEPS[Math.max(0, Math.min(STEPS.length - 1, index))];
  const neutral = (step: number) => hexOf("neutral", step);

  const pal = (key: string, step: number) => ref(["color", "palette", key, String(step)]);
  // The opaque step of a key that looks like its tint over a surface: the tint mixed over the surface, then the step with the
  // nearest lightness. A soft fill keeps its color on any surface (a neutral button on a colored bar), unlike the tint
  const tintStep = (key: string, step: number, alpha: number, surface: string) => {
    const mixed = mix(hexOf(key, step), surface, alpha);
    const target = lightnessOf(mixed);
    return STEPS.reduce((best, s) =>
      Math.abs(lightnessOf(hexOf(key, s)) - target) < Math.abs(lightnessOf(hexOf(key, best)) - target) ? s : best,
    );
  };
  const palAlpha = (key: string, step: number, alpha: number) => ref(["color", "palette", key, `${step}-${alphaSuffix(alpha)}`]);
  const literalAlpha = (name: string, alpha: number) => ref(["color", "palette", `${name}-${alphaSuffix(alpha)}`]);
  const white = ref(["color", "palette", "white"]);
  const color = (path: string[], light: string, dark?: string, description?: string): Token => ({
    path: ["color", ...path],
    type: "color",
    value: light,
    ...(dark && dark !== light && { dark }),
    ...(description && { description }),
  });

  // Optional overrides: used as given, warned about rather than corrected
  const overrides = (
    [
      ["background", background],
      ["text", textSeed],
    ] as const
  ).flatMap(([name, hex]): Token[] =>
    hex ? [{ path: ["color", "palette", name], type: "color", value: hex.toLowerCase(), description: "theme seed" }] : [],
  );
  const canvas = background ? ref(["color", "palette", "background"]) : pal("neutral", 50);
  const textDefault = textSeed ? ref(["color", "palette", "text"]) : pal("neutral", 800);

  const surface = [
    color(
      ["surface", "canvas"],
      canvas,
      pal("neutral", 900),
      "page background; in dark it equals the card, border or elevation separates them",
    ),
    color(["surface", "default"], white, pal("neutral", 900), "card, panel"),
    // In dark a raised surface is one step lighter than the page, or it disappears into it (shadows barely show on dark)
    color(["surface", "raised"], white, pal("neutral", 800), "popover, dropdown, modal · dark one step above the page"),
    color(["surface", "sunken"], pal("neutral", 100), pal("neutral", 950), "well, inset area"),
    color(["surface", "subtle"], palAlpha("neutral", 950, 0.04), palAlpha("neutral", 50, 0.04), "zebra, readonly"),
    color(["surface", "field"], white, pal("neutral", 950), "input background; lighter than the page in light, darker in dark"),
    color(["surface", "disabled"], palAlpha("neutral", 950, 0.08), palAlpha("neutral", 50, 0.08), "disabled background, no intent"),
    color(["surface", "opposite"], pal("neutral", 800), pal("neutral", 100), "the other mode, one step softer: an opposite area"),
    // Dark in both modes; in dark one step lighter than raised, so it stands out from the page
    color(["surface", "contrast"], pal("neutral", 800), pal("neutral", 700), "tooltip · dark in both modes"),
  ];

  const textLevels: [string, number, number][] = [
    ["stronger", 950, 50],
    ["strong", 900, 100],
    ["default", 800, 200],
    ["soft", 700, 300],
    ["softer", 600, 400],
  ];
  const text = [
    ...textLevels.map(([level, light, dark]) =>
      color(
        ["text", level],
        level === "default" ? textDefault : pal("neutral", light),
        pal("neutral", dark),
        `${contrast(level === "default" && textSeed ? textSeed : neutral(light), WHITE)}:1 · ${contrast(neutral(dark), neutral(900))}:1`,
      ),
    ),
    color(["text", "disabled"], palAlpha("neutral", 950, 0.32), palAlpha("neutral", 50, 0.32), "a state, not a level"),
    color(
      ["text", "disabled-soft"],
      palAlpha("neutral", 950, 0.16),
      palAlpha("neutral", 50, 0.16),
      "disabled placeholder, under the disabled value",
    ),
    color(["text", "on-media"], white, undefined, "on images"),
    color(["text", "on-media-soft"], literalAlpha("white", 0.64)),
    color(["text", "on-contrast"], white, undefined, "on surface-contrast"),
    color(["text", "on-contrast-soft"], pal("neutral", 200), undefined, "on surface-contrast, secondary text"),
  ];

  const boundary = (order: number[], surface: string) => order.find(step => contrast(neutral(step), surface) >= BORDER_CONTRAST);
  // No step reaching the contrast falls back to the far end of the ramp
  const defaultLight = boundary(STEPS, WHITE) ?? 950;
  const defaultDark = boundary([...STEPS].reverse(), neutral(900)) ?? 50;
  const strongerStep = (step: number, direction: number) => stepAt(STEPS.indexOf(step) + direction);
  const border = [
    color(["border", "soft"], palAlpha("neutral", 950, 0.16), palAlpha("neutral", 50, 0.16), "divider, table row"),
    color(
      ["border", "default"],
      pal("neutral", defaultLight),
      pal("neutral", defaultDark),
      `input and control border · ${contrast(neutral(defaultLight), WHITE)}:1 · ${contrast(neutral(defaultDark), neutral(900))}:1`,
    ),
    color(
      ["border", "strong"],
      pal("neutral", strongerStep(defaultLight, 1)),
      pal("neutral", strongerStep(defaultDark, -1)),
      "hover, emphasis",
    ),
    color(["border", "disabled"], palAlpha("neutral", 950, 0.08), palAlpha("neutral", 50, 0.08), "disabled border, not a divider"),
    color(
      ["focus-ring"],
      pal("primary", STEPS[anchorOf("primary")]),
      pal("primary", stepAt(anchorOf("primary") - 1)),
      "global, single ring",
    ),
  ];

  // Field role: input, textarea, select, date picker… share one look. Aliases of the shared tokens, so modes follow them.
  // Disabled and validation states stay on the global tokens (border-disabled, danger-border…); surface-field is the background.
  const semantic = (...path: string[]) => ref(["color", ...path]);
  const field = [
    color(["text", "field"], semantic("text", "strong"), undefined, "input value"),
    color(["text", "field-placeholder"], semantic("text", "softer"), undefined, "input placeholder"),
    color(["border", "field"], semantic("border", "default"), undefined, "input border"),
    color(["border", "field-hover"], semantic("border", "strong"), undefined, "input hover"),
    color(["border", "field-focus"], semantic("primary", "border"), undefined, "input focus"),
  ];

  // Every step choice of an intent, computed once; tokens and warnings are both read from it
  const scales = INTENTS.map(key => {
    const anchor = anchorOf(key);
    const passes = (index: number, background: string, ratio: number) => contrast(hexOf(key, STEPS[index]), background) >= ratio;
    // Dark mode moves the solid and the border to the nearest lighter step with 3:1 against the dark surface (WCAG 1.4.11), so
    // every variant stays visible there (neutral, accent, danger). Light keeps the anchor: a light seed such as warning stays
    // bright instead of turning mustard; only its border darkens.
    const darkStep = DESCENDING.find(i => i <= anchor && passes(i, neutral(900), 3)) ?? 0;
    // neutral's anchor (700) is near black, so a neutral fill (progress bar, alert icon) read as dark; its light solid is
    // 500, still 3:1 against white. Its soft tints, text and border keep the anchor.
    const solidLight = key === "neutral" ? STEPS.indexOf(500) : anchor;
    const solidLightHex = hexOf(key, STEPS[solidLight]);
    const solidDarkHex = hexOf(key, STEPS[darkStep]);
    // A moved solid (neutral's light 500, a lighter dark step) takes whichever of white / neutral-950 reads better on it
    const betterOn = (hex: string) => (contrast(WHITE, hex) >= contrast(neutral(950), hex) ? WHITE : neutral(950));
    const onAnchor = lightnessOf(hexOf(key, STEPS[anchor])) < 0.7 ? WHITE : neutral(950);
    const onLight = solidLight === anchor ? onAnchor : betterOn(solidLightHex);
    const onDark = darkStep === anchor ? onAnchor : betterOn(solidDarkHex);
    return {
      key,
      anchor,
      solidLight,
      darkStep,
      textLight: ASCENDING.find(i => i >= Math.max(anchor, 6) && passes(i, WHITE, 4.5)) ?? STEPS.length - 1,
      // neutral carries no color, so in dark its text reads like body text (text-default's step) instead of the first passing
      // step, which sat next to the disabled text and made neutral buttons look disabled
      textDark:
        key === "neutral" ? STEPS.indexOf(200) : (DESCENDING.find(i => i <= Math.min(anchor, 4) && passes(i, neutral(900), 4.5)) ?? 2),
      borderLight: ASCENDING.find(i => i >= anchor && passes(i, WHITE, 3)) ?? STEPS.length - 1,
      onLight,
      onDark,
      onRatioLight: contrast(onLight, solidLightHex),
      onRatioDark: contrast(onDark, solidDarkHex),
    };
  });

  const softPrimitives = new Map<string, Token>();
  const softSteps = (key: string, anchor: number, darkStep: number) => {
    const lightBase = STEPS[anchor],
      darkBase = STEPS[darkStep];
    const ALPHAS: [string, number, number, string][] = [
      ["soft", 0.08, 0.16, "light fill: neutral button, chip, alert"],
      ["soft-hover", 0.16, 0.32, ""],
      ["soft-active", 0.32, 0.64, "pressed fill"],
    ];
    const lights: number[] = [],
      darks: number[] = [];
    // neutral's steps are the surfaces themselves: its fill stays off canvas (neutral-50) and the dark raised surface (neutral-800)
    const [lightMin, darkMax] = key === "neutral" ? [STEPS.indexOf(100), STEPS.indexOf(700)] : [0, STEPS.length - 1];
    ALPHAS.forEach(([, la, da], i) => {
      const l = Math.max(lightMin, STEPS.indexOf(tintStep(key, lightBase, la, WHITE)));
      const d = Math.min(darkMax, STEPS.indexOf(tintStep(key, darkBase, da, neutral(900))));
      lights.push(i === 0 ? l : Math.max(l, lights[i - 1] + 1));
      darks.push(i === 0 ? d : Math.min(d, darks[i - 1] - 1));
    });
    // A palette step is more saturated than the tint it replaces: each fill sits part of the way back towards the tint as it
    // looked on the surface (user, 2026-12-09: half way in light and for neutral, a little in dark)
    const darkShare = key === "neutral" ? 0.5 : 0.3;
    const fill = (step: number, base: number, alpha: number, surface: string, share: number) => {
      const path = ["color", "palette", key, `${step}-soft`];
      const value = blend(hexOf(key, step), mix(hexOf(key, base), surface, alpha), share);
      const known = softPrimitives.get(ref(path));
      if (known && known.value !== value) throw new Error(`${ref(path)} is both ${JSON.stringify(known.value)} and ${value}`);
      softPrimitives.set(ref(path), { path, type: "color", value, description: "soft fill primitive" });
      return ref(path);
    };
    return ALPHAS.map(
      ([name, la, da, note], i) =>
        [
          name,
          fill(stepAt(lights[i]), lightBase, la, WHITE, 0.5),
          fill(stepAt(darks[i]), darkBase, da, neutral(900), darkShare),
          note || undefined,
        ] as const,
    );
  };

  const intents = scales.flatMap(
    ({ key, anchor, solidLight, darkStep, textLight, textDark, borderLight, onLight, onDark, onRatioLight, onRatioDark }) => {
      const onRef = (hex: string) => (hex === WHITE ? white : pal("neutral", 950));
      const onSoftRef = (hex: string) => (hex === WHITE ? literalAlpha("white", 0.64) : palAlpha("neutral", 950, 0.64));
      const onDisabledRef = (hex: string) => (hex === WHITE ? literalAlpha("white", 0.32) : palAlpha("neutral", 950, 0.32));
      const borderNote = (index: number, background: string) =>
        `${index === anchor ? "= solid" : `solid ${STEPS[anchor]} → ${STEPS[index]}`} · ${contrast(hexOf(key, STEPS[index]), background)}:1`;
      return [
        color(
          [key, "solid"],
          pal(key, STEPS[solidLight]),
          pal(key, STEPS[darkStep]),
          darkStep === anchor ? "filled button, selected" : `filled button, selected · dark ${STEPS[anchor]} → ${STEPS[darkStep]}`,
        ),
        color([key, "solid-hover"], pal(key, stepAt(solidLight + 1)), pal(key, stepAt(darkStep - 1))),
        color([key, "solid-active"], pal(key, stepAt(solidLight + 2)), pal(key, stepAt(darkStep - 2))),
        // Opaque fills (a neutral button, a chip, an alert background): the overlay steps below as they look on surface-default,
        // so they read the same on any surface. Each state is at least one step further from the surface
        ...softSteps(key, anchor, darkStep).map(([name, light, dark, note]) => color([key, name], light, dark, note)),
        // Translucent layers over whatever is below (hover, pressed, a selected row, a range band)
        color(
          [key, "overlay"],
          palAlpha(key, STEPS[anchor], 0.08),
          palAlpha(key, STEPS[darkStep], 0.16),
          darkStep === anchor ? "hover layer, selected row" : `hover layer · dark base ${STEPS[darkStep]}`,
        ),
        color([key, "overlay-hover"], palAlpha(key, STEPS[anchor], 0.16), palAlpha(key, STEPS[darkStep], 0.32)),
        color([key, "overlay-active"], palAlpha(key, STEPS[anchor], 0.32), palAlpha(key, STEPS[darkStep], 0.64), "pressed layer"),
        color(
          [key, "text"],
          pal(key, STEPS[textLight]),
          pal(key, STEPS[textDark]),
          `${contrast(hexOf(key, STEPS[textLight]), WHITE)}:1 · ${contrast(hexOf(key, STEPS[textDark]), neutral(900))}:1`,
        ),
        // One step further from the surface: a link's hover in both modes (darker in light, lighter in dark)
        color([key, "text-hover"], pal(key, stepAt(textLight + 1)), pal(key, stepAt(textDark - 1)), "link hover"),
        color(
          [key, "border"],
          pal(key, STEPS[borderLight]),
          pal(key, STEPS[darkStep]),
          `outline button, invalid input · light ${borderNote(borderLight, WHITE)} · dark ${borderNote(darkStep, neutral(900))}`,
        ),
        color(
          [key, "border-soft"],
          // Fixed steps, not relative to the seed: a light seed (warning) would otherwise land on 50 and a dark one on 900,
          // both invisible against their surface
          pal(key, 300),
          pal(key, 700),
          "decorative: alert edge, soft badge",
        ),
        color([`on-${key}`], onRef(onLight), onRef(onDark), `on solid ${onRatioLight}:1 · dark ${onRatioDark}:1`),
        // The on-color one step softer: the hover of an icon button that keeps the fill's text color (Card header)
        color([`on-${key}-soft`], onSoftRef(onLight), onSoftRef(onDark), "on solid, softer: hover"),
        // A disabled item on the fill (a filled MenuList): the generic text-disabled is a dark tint that muddies the color
        color([`on-${key}-disabled`], onDisabledRef(onLight), onDisabledRef(onDark), "on solid, disabled"),
      ];
    },
  );

  const overlay = [
    color(["backdrop"], literalAlpha("black", 0.64), undefined, "behind modal, drawer"),
    color(["surface", "on-media"], literalAlpha("black", 0.32), undefined, "carousel arrow, indicator"),
    color(["surface", "on-media-strong"], literalAlpha("black", 0.64), undefined, "navbar on images"),
  ];

  const shift = elevationSeed - 1;
  const scaled = (value: number) => Math.round(value * ELEVATION_SCALE[elevationSeed]);
  const elevation = ELEVATION.flatMap(([level, [x, y, blur, spread], light, dark, description]): Token[] => [
    {
      path: ["elevation", `${level}-color`],
      type: "color",
      value: literalAlpha("black", shiftAlpha(light, shift)),
      dark: literalAlpha("black", shiftAlpha(dark, shift)),
    },
    {
      path: ["elevation", `${level}`],
      type: "shadow",
      value: {
        color: ref(["elevation", `${level}-color`]),
        offsetX: px(scaled(x)),
        offsetY: px(scaled(y)),
        blur: px(scaled(blur)),
        spread: px(scaled(spread)),
      },
      description,
    },
  ]);

  const typography: Token[] = [
    { path: ["typography", "font-family"], type: "fontFamily", value: fontFamily },
    ...WEIGHTS.map(([name, weight]): Token => ({ path: ["typography", "weight", name], type: "fontWeight", value: weight })),
    ...TEXT_SCALE.flatMap(([step, baseSize, baseLineHeight]): Token[] => {
      const { size, lineHeight } = typeSize(fontSize, baseSize, baseLineHeight);
      return [
        { path: ["typography", step, "font-size"], type: "dimension", value: rem(size), description: `${size}px` },
        { path: ["typography", step, "line-height"], type: "dimension", value: rem(lineHeight), description: `${lineHeight}px` },
      ];
    }),
    ...TYPE_ROLES.flatMap(([role, step, weight]): Token[] => [
      { path: ["typography", role, "font-size"], type: "dimension", value: ref(["typography", step, "font-size"]) },
      { path: ["typography", role, "line-height"], type: "dimension", value: ref(["typography", step, "line-height"]) },
      { path: ["typography", role, "font-weight"], type: "fontWeight", value: ref(["typography", "weight", weight]) },
    ]),
  ];

  const sizing: Token[] = [
    ...SIZES.map((size): Token => ({ path: ["sizing", `${size}`], type: "dimension", value: rem(size), description: `${size}px` })),
    ...Object.entries(radiusScale(radiusSeed)).map(([name, size]): Token => ({
      path: ["sizing", "radius", name],
      type: "dimension",
      value: rem(size),
      description: `${size}px`,
    })),
    {
      path: ["sizing", "border"],
      type: "dimension",
      value: rem(borderWidth),
      description: `${borderWidth}px · borders, dividers, outlines`,
    },
    {
      path: ["sizing", "border-strong"],
      type: "dimension",
      value: rem(borderWidth + 1),
      description: `${borderWidth + 1}px · thick dividers, active lines`,
    },
    {
      path: ["sizing", "radius", "round"],
      type: "dimension",
      value: rem(ROUND_PX),
      description: `${ROUND_PX}px · independent of the seed`,
    },
    // A pill follows the theme's corners: round when the theme has corners, square when its radius seed is 0
    {
      path: ["sizing", "radius", "pill"],
      type: "dimension",
      value: radiusSeed ? ref(["sizing", "radius", "round"]) : rem(0),
      description: radiusSeed ? "round · pill shapes" : "0px · the theme has square corners",
    },
    ...SPACING.map((size): Token => ({
      path: ["sizing", "space", `${size}`],
      type: "dimension",
      value: rem((size * space) / DEFAULT_SPACE),
      description: `${(size * space) / DEFAULT_SPACE}px · padding, margin, gap`,
    })),
    ...LAYOUT.map((size): Token => {
      const px = (size * (space + DEFAULT_SPACE)) / (2 * DEFAULT_SPACE);
      return {
        path: ["sizing", "layout", `${size}`],
        type: "dimension",
        value: rem(px),
        description: `${px}px · inner padding of content boxes`,
      };
    }),
    ...GUTTER.map((size): Token => ({
      path: ["sizing", "gutter", `${size}`],
      type: "dimension",
      value: rem(size),
      description: `${size}px · space between boxes and around the page, independent of the seed`,
    })),
    ...ICON_STEPS.map(([name, step]): Token => {
      const [, base, line] = TEXT_SCALE.find(([key]) => key === step)!;
      const { size, lineHeight } = typeSize(fontSize, base, line);
      const icon = iconSize(size, lineHeight);
      return { path: ["sizing", "icon", name], type: "dimension", value: rem(icon), description: `${icon}px · icon beside ${step}` };
    }),
    ...CONTAINERS.map(([name, size]): Token => ({
      path: ["sizing", "container", name],
      type: "dimension",
      value: rem(size),
      description: `${size}px`,
    })),
  ];

  const semanticTokens = [...surface, ...text, ...border, ...intents, ...field, ...overlay];
  // Each referenced alpha step becomes a primitive: "{color.palette.neutral.950-a08}" or "{color.palette.black-a64}"
  const alphaRefs = [
    ...new Set([
      ...ALPHA_EXTRAS,
      ...[...semanticTokens, ...elevation].flatMap(({ type, value, dark }) => (type === "color" ? [value, dark ?? ""] : [])),
    ]),
  ].filter(value => ALPHA_REF.test(value));
  const alphaPrimitive = (alias: string): Token => {
    const [, base, percent] = alias.match(ALPHA_REF) ?? [];
    const [key, step] = base.split(".");
    const alpha = Number(percent) / 100;
    return {
      path: aliasPath(alias),
      type: "color",
      value: withAlpha(step ? hexOf(key, Number(step)) : LITERALS[key], alpha),
      description: "alpha primitive",
    };
  };

  const palette: Token[] = [
    ...Object.entries(ramps).flatMap(([key, { anchor, steps }]) =>
      steps.map((hex, i): Token => ({
        path: ["color", "palette", key, String(STEPS[i])],
        type: "color",
        value: hex,
        ...(i === anchor && { description: "seed" }),
      })),
    ),
    ...[...softPrimitives.values()].toSorted((a, b) => a.path.join(".").localeCompare(b.path.join("."))),
    { path: ["color", "palette", "white"], type: "color", value: WHITE },
    { path: ["color", "palette", "black"], type: "color", value: BLACK },
    ...overrides,
    ...alphaRefs.toSorted().map(alphaPrimitive),
  ];

  const warnings = [
    ...(background && contrast(background, WHITE) < 1.1
      ? [`background ${background} is nearly surface-default (white): cards only separate from the page by border/elevation`]
      : []),
    ...(textSeed
      ? [WHITE, background]
          .filter((surface): surface is string => !!surface && contrast(textSeed, surface) < 4.5)
          .map(surface => `text ${textSeed} on ${surface}: ${contrast(textSeed, surface)}:1 (below AA 4.5)`)
      : []),
    // The override must still sit between text-strong and text-soft, or the ladder reads out of order
    ...(textSeed && !(lightnessOf(neutral(900)) < lightnessOf(textSeed) && lightnessOf(textSeed) < lightnessOf(neutral(700)))
      ? [`text ${textSeed} falls outside text-strong…text-soft (neutral-900…700), the text ladder is out of order`]
      : []),
    ...scales.flatMap(({ key, anchor, darkStep, onRatioLight, onRatioDark }) => [
      ...(onRatioLight < 4.5 ? [`on-${key} / ${key}-solid: ${onRatioLight}:1 (below AA 4.5)`] : []),
      ...(darkStep !== anchor && onRatioDark < 4.5 ? [`on-${key} / ${key}-solid (dark): ${onRatioDark}:1 (below AA 4.5)`] : []),
    ]),
  ];

  return {
    tokens: [...palette, ...semanticTokens, ...typography, ...sizing, ...elevation],
    warnings,
  };
};
