# Stepper: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                           | ID                                     |
| -------------------------------------------------------------- | -------------------------------------- |
| Page                                                           | `690:22`                               |
| Component set `Stepper` (16 variants)                          | `691:1123`                             |
| Part `_Stepper/Step` (96 variants)                             | `690:1266`                             |
| Part `_Stepper/Indicator` (144 variants)                       | `690:816`                              |
| Part `_Stepper/Connector` (2 variants)                         | `690:1299`                             |
| Doc frame / Playground frame                                   | `692:1158` / `692:1214`                |
| Sections: Documentation, Playground, Component, Internal parts | `690:23`, `690:24`, `690:25`, `690:26` |
| Spec and Scenarios tables (group)                              | in `690:25`: `spec tables` `693:2109`  |

## Properties

- `Stepper`: variants `orientation` (horizontal default, vertical) × `itemOrientation` (vertical default, horizontal)
  × `stepType` (number default, dot, icon, text). Booleans `showCount` (off), `content` and `navigation` (on;
  `hideNavigation=true` is navigation off). Each holds five exposed `_Stepper/Step` instances (completed, completed,
  active, upcoming, upcoming) and four `_Stepper/Connector` instances. Table: column `stepType`, blocks
  `orientation`, rows `itemOrientation`.
- `_Stepper/Step`: variants `itemOrientation` × `status` (active, completed, visited, upcoming, error, disabled) ×
  `variant` (8, primary first). Text `title`, boolean `indicator` (off for stepType=text); the exposed
  `_Stepper/Indicator` instance carries `stepType`, `number` and `icon`.
- `_Stepper/Indicator`: variants `stepType` (number, dot, icon) × `status` × `variant`; text `number`, instance swap
  `icon` (default `Icon/motif_ui`).
- `_Stepper/Connector`: variant `orientation`; sizing/80 × sizing/1, `color/border/soft`.

## Decisions

- `variant` is not an axis of the set (16 → 128 variants): it is set on every step, like Timeline. The
  counter number is drawn in `color/primary/text`; override it for another variant (doc note).
- The step status is a variant of the step (code computes it from the active step); the set and the doc note explain
  the rule.
- Every variant has every status (upcoming, error and disabled look the same in all of them) so any combination can be
  picked.
- `Icon/priority_high` was added from the CDN icon font (code draws it on error steps of number and icon types); the
  region fill of `Icon/motif_ui` was removed so the icon-type indicators can color it.
- Hover (completed and visited steps: `color/{variant}/solid-hover`, title `color/{variant}/text-hover`) and keyboard
  focus (2px `color/focus-ring`, 2px out) are Color spec cells, not variants.
- Spec: Color spec (number type; rows the 8 variants; columns completed, completed hover, visited, active, upcoming,
  error, disabled, focus) and stepType spec (rows the four types with their sizes, columns the six statuses). No Size
  spec: Stepper has no sizes. Scenarios: Navigation (first, middle, last step with Finish), item props and visited
  steps, orientation=vertical with showCount.
- Light & Dark uses vertical steppers without content (the horizontal one is wider than the doc panels).
- No Examples.

## Figma migration

- `_Stepper/Connector` lost its `completed` and `variant` properties (the line is always `color/border/soft`): those
  overrides on Stepper instances are dropped on library update.
