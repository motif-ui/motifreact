---
name: figma-new-component
description: Build a new Motif UI component page in Figma from a developer's free-text description, before or while the code is written, for design review. Use when a new component is planned or a component has no Figma page yet. Argument - the component name.
---

# figma-new-component <Component>

The developer describes the component; you design the Figma page. The developer never needs to know Figma.

## Hard rules

Same as [figma-sync](../figma-sync/SKILL.md#hard-rules): the only writable file is "Motif UI Components", follow
[docs/review/figma.md](../../../docs/review/figma.md), get approval before writing, record decisions on the page (the
set description, the doc notes), never in a file in the repository.

## Steps

1. **Collect the spec:** the developer describes, in their own words, the props and values, defaults, sizes, states
   and behavior. If code already exists, read all of it instead of asking: the component, its sub-components
   (`<Name>.Item`, private parts) and the SCSS. Ask only for what decides a visual property; never ask Figma
   questions. List every visual case (content combinations, disabled × appearance, an image in an avatar…) and the
   axes that change each other (size × content, not size × color); each one gets a place on the page.
2. **Restate** it as a prop table (prop, type, default, visual effect) and get confirmation.
3. **Propose the Figma structure** and get approval:
   - style-changing props become variants, show/hide props become booleans, icons become instance swaps;
   - Figma-only states (`state: default/hover/focus/…`);
   - private parts (`_<Component>/*`);
   - the set's table: the column property (usually `size`, default first), the blocks and the rows;
   - the spec tables: Size spec (sizes × content variations, metrics from the SCSS size table) and Color spec
     (variants × states per shape; without states, variants as columns × Light · Dark rows), each only when the
     axis exists;
   - the Scenarios tables for real prop interactions (columns = moments or values, cells = instances with content);
   - whether Examples are needed (only for unusual scenarios).
4. **Build**, in order:
   1. parts, then the set (sparse; default variant top-left);
   2. the doc page from the `_Doc/*` blocks: Header, Design properties, Variants, Light & Dark, Anatomy, "Not shown in
      Figma" (it names every behavior-only prop, docs/review/figma.md section 0);
   3. the Playground (and Examples under it);
   4. the Component section table ([../figma-sync/scripts/component-table.js](../figma-sync/scripts/component-table.js)),
      then the spec tables and the Scenarios tables;
   5. Internal parts.
   6. Put the page in its alphabetical place in the Components group: run
      [../figma-sync/scripts/sort-pages.js](../figma-sync/scripts/sort-pages.js).
   7. Run [../figma-sync/scripts/audit-page.js](../figma-sync/scripts/audit-page.js) and fix what it returns.

   Use existing library components (Button, Icon, …) as nested instances.

5. **Hand off** a short summary for the design review: what to look at, open questions.
6. **Apply design feedback** in the same flow, and record each decision in the set description.
7. **After the code exists**, run `/figma-sync <Component>` to close any drift.
