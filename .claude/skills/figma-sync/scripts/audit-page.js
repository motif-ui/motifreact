/* global figma */
// use_figma script: audits a component page against docs/review/figma.md before handoff. Set PAGE_ID, run it, fix
// every issue it returns and run it again until it returns an empty list.

const PAGE_ID = "<page id>";
const CANVAS = { r: 0xec / 255, g: 0xea / 255, b: 0xf1 / 255 };

const page = await figma.getNodeByIdAsync(PAGE_ID);
await figma.setCurrentPageAsync(page);
const issues = [];
const near = (a, b) => Math.abs(a - b) < 0.5;

// Page canvas
const [bg] = page.backgrounds;
const sameColor = bg && ["r", "g", "b"].every(k => Math.abs(bg.color[k] - CANVAS[k]) < 0.01);
!sameColor && issues.push("page: the canvas is not #ECEAF1");

// Sections: no fill or stroke, 160 apart, content 72 from the top and flush with the edges
const sections = page.children.filter(n => n.type === "SECTION").sort((a, b) => a.x - b.x);
sections.forEach((s, i) => {
  s.fills.length && issues.push(`${s.name}: section has a fill`);
  s.strokes.length && issues.push(`${s.name}: section has a stroke`);
  !near(s.y, 0) && issues.push(`${s.name}: section is not at y 0`);
  i > 0 && !near(s.x - (sections[i - 1].x + sections[i - 1].width), 160) && issues.push(`${s.name}: not 160 from the previous section`);
  if (s.children.length) {
    const left = Math.min(...s.children.map(c => c.x)),
      top = Math.min(...s.children.map(c => c.y));
    const right = Math.max(...s.children.map(c => c.x + c.width)),
      bottom = Math.max(...s.children.map(c => c.y + c.height));
    !near(left, 0) && issues.push(`${s.name}: content does not start at the left edge`);
    !near(top, 72) && issues.push(`${s.name}: content does not start 72 from the top`);
    (!near(right, s.width) || !near(bottom, s.height)) && issues.push(`${s.name}: section does not fit its content`);
  }
});

// Component sets: docs/border stroke and a fill
page
  .findAll(n => n.type === "COMPONENT_SET")
  .forEach(set => {
    !set.strokes.length && issues.push(`${set.name}: set has no docs/border stroke`);
    !set.fills.length && issues.push(`${set.name}: set has no color/surface/default fill`);
  });

// Text that wraps in an instance while its main component keeps it on one line (a single-line field clips instead).
// The doc frames' rows wrap on purpose, so they are skipped
const lines = t => {
  const lh = t.lineHeight !== figma.mixed && t.lineHeight.unit === "PIXELS" ? t.lineHeight.value : t.fontSize * 1.4;
  return Math.round(t.height / lh);
};
const inDoc = n => (n.parent.type === "PAGE" ? false : / · (Doc|Playground)$/.test(n.parent.name) || inDoc(n.parent));
for (const t of page.findAll(n => n.type === "TEXT" && n.id.startsWith("I") && !inDoc(n))) {
  const main = await figma.getNodeByIdAsync(t.id.split(";").at(-1));
  main && main.type === "TEXT" && lines(main) === 1 && lines(t) > 1 && issues.push(`${t.name} (${t.id}): wraps in an instance`);
}

// Content that overflows its Spec or Scenarios panel (a cell grew after the panel was sized)
for (const group of page.findAll(n => n.type === "GROUP" && n.name === "spec tables")) {
  const panels = group.children.filter(n => n.name === "panel");
  for (const node of group.children.filter(n => n.type === "FRAME" || n.type === "INSTANCE")) {
    const panel = panels.find(p => node.x >= p.x && node.x < p.x + p.width && node.y >= p.y && node.y < p.y + p.height);
    const out = !panel || node.y + node.height > panel.y + panel.height + 0.5 || node.x + node.width > panel.x + panel.width + 0.5;
    out && issues.push(`${node.name}: overflows its panel`);
  }
}

return issues;
