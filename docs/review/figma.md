# Figma rules

The Figma library "Motif UI Components" mirrors the code. Code is the source of truth for tokens and behavior; Figma is the
visual specification of the components. These rules keep the two from drifting apart.

## 0. Code and Figma stay in sync (blocking)

Every component has a Figma page with its name. Every prop of the component, of its sub-components (`Stepper.Item`) and
of its object props (`action.items[].label`) is named on that page: a prop that changes the look as a component property
and a Design properties row, any other prop in the doc page's "Not shown in Figma" note. `className`, `style`, `ref`
and `on*` callbacks are not named.

The Figma Sync Check in CI (`npm run check:figma`) reads the pages through the Figma API. Every component in
`src/lib/components` (except the internal `Motif` folder) has a page. For the props the PR adds and removes, an added
prop is named on the page and a removed one is no longer a component property. When it fails, the developer runs
`/figma-sync <Name>` (or `/figma-new-component <Name>` for a component without a page) in Claude Code and re-runs the
check. Nothing is written in the repository.

- Flag as blocking: a description that says "Figma later"; a change to how a component looks (SCSS, a new value of an
  existing prop) that the check cannot see, with no Figma sync mentioned in the PR.

## 1. Tokens

- Figma uses the **basic** theme (`src/lib/styles/tokens/themes/basic.json`); the other themes exist only in code for now.
- Tokens reach Figma only through the generator. When `src/lib/styles/tokens/themes/basic.json` or `src/scripts/tokens` changes
  the generated files, run `npm run figma:mtf-tokens` and import the bundled scripts into the library
  (`src/scripts/tokens/figma/importTokens.figma.js` explains how). The import is idempotent: it updates by name.
- Never edit variables or text/effect styles by hand in Figma; the next import overwrites them. A change starts in the seeds.
- Flag a PR that changes generated token files without mentioning the Figma import.

- The doc page template (`_Doc/*` blocks, page backgrounds, cards, captions) uses the hidden "Docs" collection: Motif brand
  colors from the Storybook theme (`.storybook/motifTheme.ts`, `manager-head.html`) and the `_Doc/Logo` component. It is not
  a product token set and the token import does not touch it. Component examples and Light/Dark panels keep product tokens.

## 2. Components

- When a change alters what a component looks like (a token, size, spacing, state or a new prop value), the Figma
  component is updated in the same piece of work. Flag a visual change to a component whose PR does not mention it.
- Figma names follow the code exactly, in English: the component set is named like the code export (`ProgressCircle`),
  properties and values are the code props (`size: xs/sm/md/lg`, `variant: neutral/primary/…`), layer names follow the SCSS
  classes (`input`, `dropdown`, `option`).
- Style-changing props are true/false variant properties; props that only show or hide a part are boolean properties; icons
  are instance-swap properties. Interaction states that are not props use `state: default/hover/focus` and say so in the
  description.
  - Keep the variant axes to the props that define the look together. A prop that changes one thing on its own is not a
    variant axis, or the set repeats the same component along it:
    - a single on/off layer (`bordered`, `elevated`): a boolean showing a `border` or `shadow` layer;
    - only the width (AlertModal `size`): the instance width bound to the size tokens;
    - a position of a part (`iconPosition`): two slots with booleans;
    - a radius or width option (`pill`, `fluid`): an instance override;
    - interaction states: Scenarios or Color spec cells with fills bound to the state tokens.
  - Write each mapping in the set description and the Design properties table (Button, AlertModal).
  - A prop that changes the padding, or hides one layer and shows another, is a variant, not a boolean: a boolean only
    shows or hides a layer (Chip `showIcon` and `closable`, Popover `elevated`).
  - Keep a set fully crossed when a sparse one would make Figma jump to the nearest variant as a property changes
    (PinCode, Stepper).
- What a component's instance needs beyond its properties (copy a fill after swapping an icon, set the mode for an
  opposite surface) and where Figma draws it differently from the code go into the set description, so Dev Mode shows
  them with the instance.
- Every fill, stroke, radius, spacing and text style is bound to a variable or style; no hard-coded values. A size with
  no token (a picker width) or the sum of two variables (Form's submit offset: a label line plus a gap) is the one
  exception: a number, named in the set description.
- Spacing binds the variable of the same family as the code (design-tokens.md section 3): `sizing/space/N` inside a
  component, `sizing/layout/N` for a content box's inner padding, `sizing/gutter/N` for Grid gaps. A figure that grows
  with its room inside (`figure-size()`) binds its basic `sizing/N` size, since Figma shows the basic theme.
- Every text uses a text style, or binds all four font properties to variables: font size and line height (the
  `typography/text-*` step the SCSS uses for a size prop, the role for fixed text), weight (`typography/weight/*`) and
  family. A raw size or a weight picked from the font menu is a hard-coded value. Check every component set before
  closing a Figma change.
- Figma takes the left-most variant of a set as its default. Put the column of the code's default value first in the set
  (Select: md, xs, sm, lg; ProgressCircle: sm, xs, md, lg, xl); doc page matrices keep the natural order. Figma picks
  the default row by row (a variant must sit clearly above the others to win), so there is no way to keep the natural
  order in the set. Lay the set out as a table so it scales to components with many properties:
  - one column property (usually `size`); each variant centered in its column; every column is as wide as the widest
    (its value label or variant plus the cell padding), so the variants sit at an even pitch;
  - the column band has exactly the set's x and width; the column property is a chip (same as the block chips) inside
    it at its far left (8px in), at least 8px from the first column's value (widen the set's left padding if not);
    the band shows only the values, the default one as `md (default)`, in the same style as the row values
    (`typography/label-sm`, `docs/text-strong`);
  - a column band above the set and a row rail on its left, both `docs/background` with a `docs/border` stroke and
    radius 8; the rail stays narrow;
  - properties that group rows into blocks (`multiple`, `filterable`, …) are a block chip in the rail
    (`docs/brand-soft` fill, `docs/brand-strong` text, radius 6), one `prop=value` per line, centered in the rail
    above the block's first row, with a `docs/border` divider across the table between blocks; more block
    properties make the chip taller, never the table wider;
  - rows show only the value (`default`, `focus`, `open`), right-aligned in the rail next to the set, without the
    property name; rows of boolean modifiers show the property name (`error`, `disabled`), since `true` alone says
    nothing;
  - rows align to the center (ProgressCircle) or, when variants open downwards, to the top (Select);
  - the labels are a group named `table labels` inside the Component section (a frame would show its name), the
    bands at the bottom of the group; the set sits 12px from both the column band and the row rail.
- What Figma cannot show (behavior, animation timing, computed geometry) goes into the component description and the doc
  page, never into a hard-coded approximation.
- Figma comes before the code: a developer builds the component from its page. Reading the page row by row, they must
  find every visual case the component has, including its sub-components (`ListView.Item`, `DataView.Item`, items of
  Timeline): content combinations (title only, no description, with or without an icon), disabled and outlined
  together, an image filling the avatar. Read the whole component before building the page and map each prop and
  each visual case to a variant, a spec table cell or a scenario.
- Every Figma property, column band and row rail uses the code's prop names and values (`disableAvatars=true`,
  `selectable=true`, `icon`, `image`, `abbr`). Never invented words.
- Show the intersections that matter, not every combination: pair two axes only when one changes what the other
  shows. Size × content (icon, image, letters change size with the size) is needed; size × color is not, since a size
  does not change the colors.
- The doc page's **Design properties** table lists only the props that change how the component looks. Callbacks,
  data and other behavior-only props (`onChange`, `total`, `href`) are not listed; behavior that changes the look
  (which pages Pagination shows for `current`) is shown in Scenarios.
- Every prop and prop combination that changes how a component looks is visible: in **Variants** (the property matrix
  on the doc page and the set's own table) or in **Scenarios**. Examples never replace them.
- **Scenarios** live in the Component section, under the set's table (a `docs/border` divider and a "Scenarios"
  heading in between), in the `spec tables` group. Each scenario is a small table in the same design as the
  set's table: a title, a column band with the moments or values (`empty · value · open · open · typing`,
  `0 · 25 · 50 · 75 · 100`, …), a rail with the block chip (`multiple=true` / `filterable=true`), a
  `color/surface/default` panel holding instances of the set with their content (value, typed query, filtered list,
  arc length), and a muted note under it wrapped to the panel width. Instances only, never detached copies, so Dev
  Mode shows their tokens. The doc page has no Scenarios section.
- **Spec tables** come first under the set (heading "Spec"), before Scenarios. The set's table is laid out for Figma
  (every variant once); developers read the spec tables. A table only pairs axes that affect each other, so every cell
  shows something its row and column change together; independent axes get separate tables:
  - **Size spec**: columns are the sizes in natural order, each column header lists the size's metrics taken from the
    component's SCSS size table (height, padding, gap, icon, text style); rows are content variations that size
    changes (label only, icon left, icon right, icon only; chips; long text…).
  - **Color spec**: rows are the color variants, columns the states (default, hover, active, focus, disabled), one
    block per shape, at the default size. A component without interaction states uses the axis that does change its
    color, the mode, and is transposed: the variants are the columns and Light · Dark the two rows, so the table is
    wide and short like a one-row Component table (ProgressCircle, AlertModal); keep the variants as rows when the
    transposed table would be too wide to read (Alert, Toast). A component without color variants
    uses its states as columns and its content as rows (Select). States that are not variants of the set are
    instance fills bound to the state tokens; focus is a ring frame with the focus-ring token.
  - Bind each fill to the role the code uses (docs/review/design-tokens.md, Color): the fill of an object (a neutral
    button, a chip, an avatar, an alert, a track, a row color) is `color/{intent}/soft*`, opaque; a hover, pressed,
    selected or drag layer over something (a hovered option or row, a selected row, a range strip, a drop zone) is
    `color/{intent}/overlay*`, translucent. Flag a layer bound to a soft token and a fill bound to an overlay token.
  - Columns are as wide as their widest cell plus the cell padding, so small instances sit close together. A table
    should not run past the set's table unless its columns need the room.
  - A panel's gap under its last row equals its side gap (24px): the last row (Dark in a transposed Color spec) never
    touches the panel's bottom edge.
  - Instances with a shadow sit 40px apart, 48px from elevation 4 up, so the shadows never overlap (Toast, Modal).
  - Scenarios then hold only real prop interactions (Select's `multiple` × `filterable`, Button's pill and fluid).
  - Skip a spec table whose axis does not exist (no sizes, no color variants). One group `spec tables` holds the spec
    and Scenarios tables.
- Every component has a **Playground**: its own frame with one live instance of the default variant on an empty stage
  (tall enough for open states) for trying the properties.
- **Examples** only where a component needs it: unusual scenarios a developer must see that Variants and Scenarios
  do not cover. Simple components have none.
- Pages: inside each group of the page list (the pages after a `————` divider: Foundations, Components, Internal, and
  the ones before the first divider) the pages are in alphabetical order. A new or renamed page
  goes to its alphabetical place; [sort-pages.js](../../.claude/skills/figma-sync/scripts/sort-pages.js) re-sorts the
  whole list. Flag a page out of order.
- Component pages, from left to right: the **Documentation** section (the doc frame), the **Playground** section (the
  Playground frame, with the Examples frame under it when the component has examples), the **Component** section (the
  set's table, then the Scenarios tables), then **Internal parts** (private `_Name/*` components, not repeated in the
  doc).
  - Each is a labelled Section with no fill (a fill never matches the page canvas exactly; `figma.createSection()` adds
    a white one) and no stroke (Figma adds a 10% one by default; clear both).
  - A section fits its content with no side or bottom margin: content starts at its left edge, 72px from its top,
    which leaves room for the section and frame name labels. Sections sit 160px apart.
  - The page canvas is light lavender `#ECEAF1`. Doc frames, component sets and parts get a 1px `docs/border` stroke
    (Playground and Examples frames have none); component sets also get a `color/surface/default` fill so translucent
    tokens read correctly.
- Single-line fields (input values and placeholders) never wrap: the text sits in a clipping `inputArea` and clips at
  the field's padding, as the code's input does. A value that does not fit shows cut off in Figma too.
- Every row of a spec or Scenarios table has a rail label, a single row too: the props its cells share, in code names
  (`variant=neutral`, `size=md`), so a developer knows which variant the columns show.
- Design properties list only props with a Figma counterpart or a visible effect; data props (value, min, max, step,
  data, columns) stay out and are named in the "Not shown in Figma" note (section 0).
- The Design properties DEFAULT column shows the code's default value; a prop without one (a falsy default such as
  `false` is not written in code) shows `-`.
- Before handoff, run [audit-page.js](../../.claude/skills/figma-sync/scripts/audit-page.js) on the page and fix
  everything it returns: canvas color, section fill, stroke, spacing and fit, set stroke and fill, text that wraps in
  an instance, content that overflows its panel. Size panels after their content is final; re-run after any change.
- Surface colors: every surface that holds a component instance or the component set (doc Variants card, Light &
  Dark panels, Anatomy preview, Playground stage, Examples cards, the set and its parts, Scenarios panels) is
  `color/surface/default`, the product's own surface token, so it follows the mode (white in Light) and matches the
  white doc cards. Surfaces that hold only text and tables (Design properties, Anatomy without a preview) are `docs/surface`;
  the column bands and row rails of the Component and Scenarios tables are `docs/background`. Never
  `color/surface/canvas` or a raw color for these.
- A variable-bound fill on a Section or an instance needs the variable's resolved color as its base color, or it renders
  black in exports.
