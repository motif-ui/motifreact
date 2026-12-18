# Divider: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                                   |
| ---------------------------------------------- | ---------------------------------------------------- |
| Page                                           | `169:22`                                             |
| Component set `Divider` (18 variants)          | `169:64`                                             |
| Sections: Documentation, Playground, Component | `170:245`, `170:255`, `169:65`                       |
| Component table labels / spec tables (groups)  | in `169:65`: `table labels`, `spec tables` `169:130` |

## Properties

- Variants: `size` (md default, sm, lg), `orientation` (horizontal default, vertical), `shape` (solid default, dashed, dotted).
  Table: column `size`, blocks `orientation`, rows `shape`.
- `size` is a variant although it only changes the thickness: the line is a stroke, so its weight and the component's
  height (width when vertical) would be two separate bindings to change. As a variant it is one choice. The user approved it as a variant (2026-11-11).
- `gap` is not in Figma: it is the outer margin (layout); the Size spec header lists it.
- A horizontal instance is resized to its container's width, a vertical one to its height.

## Decisions

- The line is the `line` rectangle's inside stroke on one side (top or left), color `color/border/soft`. The
  component's height (width) is bound to the same value as the stroke weight.
- The thickness is a multiple of the border seed: sm `sizing/border`, md 2×, lg 3× and at least 4px. Figma cannot
  multiply a variable, so sm is bound to `sizing/border` and md, lg keep the basic theme values (`sizing/2`, `sizing/4`);
  the doc rows, Size spec header and set description state the rule.
- Dash patterns approximate the browser: dashed 3× the width, dotted 1× (not bindable).
- No Color spec (one color, shown in Light & Dark), no Scenarios, no Examples.
