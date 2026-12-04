# Slider: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                     | ID                                     |
| -------------------------------------------------------- | -------------------------------------- |
| Page                                                     | `590:22`                               |
| Component set `Slider` (38 variants)                     | `590:188`                              |
| Part `_Slider/Thumb` (4 variants)                        | `590:31`                               |
| Part `_Slider/Tooltip`                                   | `590:32`                               |
| Doc frame / Playground frame                             | `592:140` / `592:196`                  |
| Sections: Documentation, Playground, Component, Internal | `590:23`, `590:24`, `590:25`, `590:26` |

## Properties

- Variants: `size` (md first) × `variant` (VariantV2: neutral, primary, secondary, accent, info, success, warning,
  danger) at fill=left; `disabled=true` at primary for every size; `fill` right and none at md primary.
- 240 wide (the code takes its container's width), as high as the hovered thumb (16 · 20 · 22 · 28). Track and fill
  `sizing/2 · 4 · 6 · 8`, radius round; the thumb sits at 40%.
- `_Slider/Thumb`: `sizing/12 · 16 · 18 · 24`, `color/surface/raised`, a `sizing/2 · 2 · 3 · 4` inside ring
  (`color/primary/solid`, overridden per variant), effect `elevation/1`.
- `_Slider/Tooltip`: `color/surface/contrast` bubble, `color/text/on-contrast` label-md stronger (text-sm 600), padding
  4 / 8, radius md, a 12 × 6 pointer; text property `value`.
- Colors: track `color/neutral/soft`, fill and ring `{variant}/solid`. Disabled (and readOnly, the same look): track
  `color/surface/disabled`, fill and ring `color/text/disabled-soft`.
- Spec: Size spec, Color spec · thumb (default, hover grown to the hover size, focus 2px `color/focus-ring` 2px
  outside). Scenarios: value tooltip on hover, disabled and readOnly.
- Dark: every color follows its token.
