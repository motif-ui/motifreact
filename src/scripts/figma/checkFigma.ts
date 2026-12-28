#!/usr/bin/env node

import process from "node:process";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { colorPrint } from "../utils.js";
import { collectProps } from "./componentProps.ts";

// npm run check:figma [base]: every component has a page in the "Motif UI Components" Figma file, and the props this
// branch adds to or removes from a component match its page (docs/review/figma.md, section 0). Reads Figma with FIGMA_TOKEN.

const FILE_KEY = "tc4bv51WElCIfZD6WjHqWL";
// Named nowhere in Figma: every component has them
const UNLISTED = /^(className|style|ref|key|on[A-Z]\w*)$/;

type FigmaNode = {
  id: string;
  name: string;
  type: string;
  characters?: string;
  componentPropertyDefinitions?: object;
  children?: FigmaNode[];
};
type FigmaPage = {
  document: FigmaNode;
  components?: Record<string, { description?: string }>;
  componentSets?: Record<string, { description?: string }>;
};

const token = process.env.FIGMA_TOKEN;
// A pull request from a fork gets no secrets, so the check is skipped there; anywhere else in CI a missing token fails
if (!token && process.env.CI && process.env.FIGMA_FORK !== "true") {
  console.log(colorPrint.red("❌ FIGMA_TOKEN is not set: add it as a repository secret (a read token for the Figma file)."));
  process.exit(1);
}
if (!token) {
  console.log("FIGMA_TOKEN is not set: the Figma check is skipped.");
  process.exit(0);
}

const figma = async <T>(path: string) => {
  const response = await fetch(`https://api.figma.com/v1/files/${FILE_KEY}${path}`, { headers: { "X-Figma-Token": token } });
  if (!response.ok) throw new Error(`Figma API ${response.status} ${response.statusText} for ${path}`);
  return (await response.json()) as T;
};

// The props at the base: its src, read with this checkout's node_modules
const propsAt = (ref: string) => {
  const dir = mkdtempSync(join(tmpdir(), "figma-base-"));
  try {
    execSync(`git archive ${ref} src | tar -x -C ${dir}`);
    symlinkSync(resolve("node_modules"), join(dir, "node_modules"));
    return collectProps(dir).props;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const base = process.argv[2] ?? execSync("git merge-base origin/main HEAD").toString().trim();
// A component may exist on one side only
const before: Partial<Record<string, string[]>> = propsAt(base);
const { props: after, drawn }: { props: Partial<Record<string, string[]>>; drawn: string[] } = collectProps();

// The last name of a prop or field (action.items[].label: label), as the Figma page writes it
const leaf = (prop: string) => prop.split(".").at(-1)!.replace("[]", "");
const listed = (prop: string) => !UNLISTED.test(leaf(prop));
const componentOf = (name: string) => name.split(".")[0];

const changes = [...new Set([...Object.keys(before), ...Object.keys(after)])]
  .map(name => ({
    name,
    added: (after[name] ?? []).filter(prop => listed(prop) && !before[name]?.includes(prop)),
    removed: (before[name] ?? []).filter(prop => listed(prop) && !after[name]?.includes(prop)),
  }))
  .filter(({ added, removed }) => added.length || removed.length);

const { document } = await figma<{ document: FigmaNode }>("?depth=1");
const pages = new Map(document.children!.map(page => [page.name.trim(), page.id]));
// A sub-component with a page of its own (Form.Field: FormField) is drawn there, any other on its component's page
const pageOf = (name: string) => [name.replace(".", ""), componentOf(name)].find(pageName => pages.has(pageName));

const withoutPage = drawn.filter(name => !pages.has(name));

const ids = [...new Set(changes.map(({ name }) => pageOf(name)).filter(Boolean))].map(pageName => pages.get(pageName!)!);
const { nodes } = ids.length ? await figma<{ nodes: Record<string, FigmaPage> }>(`/nodes?ids=${ids.join(",")}`) : { nodes: {} };

const walk = (node: FigmaNode): FigmaNode[] => [node, ...(node.children ?? []).flatMap(walk)];

// Everything a page names: its texts, the set and component descriptions and the component properties
const pageNames = new Map(
  Object.entries(nodes).map(([id, { document: page, components = {}, componentSets = {} }]) => {
    const all = walk(page);
    const properties = all.flatMap(node => Object.keys(node.componentPropertyDefinitions ?? {}).map(key => key.split("#")[0].trim()));
    const descriptions = [...Object.values(components), ...Object.values(componentSets)].map(({ description = "" }) => description);
    return [id, { properties, text: [...all.map(node => node.characters ?? ""), ...descriptions, ...properties].join("\n") }];
  }),
);

const problems = changes.flatMap(({ name, added, removed }) => {
  const pageName = pageOf(name);
  if (!pageName) return [];
  const { properties, text } = pageNames.get(pages.get(pageName)!)!;
  const named = (prop: string) => new RegExp(`(^|[^A-Za-z0-9])${leaf(prop)}($|[^A-Za-z0-9])`).test(text);
  // A removed prop may still be the name of another prop drawn on the same page
  const stillInCode = new Set(
    Object.entries(after)
      .filter(([other]) => pageOf(other) === pageName)
      .flatMap(([, props = []]) => props.map(leaf)),
  );
  return [
    ...added.filter(prop => !named(prop)).map(prop => `${pageName}: \`${prop}\` is new in code but not on its Figma page.`),
    ...removed
      .filter(prop => properties.includes(leaf(prop)) && !stillInCode.has(leaf(prop)))
      .map(prop => `${pageName}: \`${prop}\` is gone from the code but still a property in Figma.`),
  ];
});

if (!problems.length && !withoutPage.length) {
  console.log(
    colorPrint.green(
      changes.length
        ? `✅ Figma shows the prop changes of ${changes.map(({ name }) => name).join(", ")}.`
        : "✅ No component props changed and every component has a Figma page.",
    ),
  );
  process.exit(0);
}
const missing = withoutPage.map(name => `${name} has no Figma page.`);
console.log([...missing, ...problems].map(problem => colorPrint.red(`❌ ${problem}`)).join("\n"));
const toSync = [...new Set(problems.map(problem => problem.split(":")[0]))];
console.log("");
withoutPage.length && console.log(`Run \`/figma-new-component ${withoutPage.join("`, `/figma-new-component ")}\` in Claude Code.`);
toSync.length && console.log(`Run \`/figma-sync ${toSync.join("`, `/figma-sync ")}\` in Claude Code.`);
console.log("Nothing changes in the repository: once Figma is updated, re-run this check.");
process.exit(1);
