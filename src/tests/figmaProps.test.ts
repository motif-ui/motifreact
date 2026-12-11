/**
 * @jest-environment node
 */
import { readFileSync } from "fs";
import { PROPS_FILE, collectProps } from "../scripts/figma/componentProps";

// A component with a Figma page keeps its props in docs/figma/props.json. A prop added, removed or renamed in code fails
// here until its Figma page and docs/figma/<Name>.md show it and `npm run figma:props` refreshes the list
// (docs/review/figma.md, Code and Figma stay in sync).
describe("Figma props", () => {
  const recorded = JSON.parse(readFileSync(PROPS_FILE, "utf8")) as Record<string, string[]>;
  const current = collectProps();

  it.each([...new Set([...Object.keys(recorded), ...Object.keys(current)])].toSorted())("%s matches its Figma page", name => {
    const before = recorded[name] ?? [];
    const now = current[name] ?? [];
    const added = now.filter(prop => !before.includes(prop));
    const removed = before.filter(prop => !now.includes(prop));
    const message = now.length
      ? [
          `${name} props changed in code: ${[...added.map(p => `+${p}`), ...removed.map(p => `-${p}`)].join(", ")}.`,
          `Update the ${name.split(".")[0]} Figma page and docs/figma/${name.split(".")[0]}.md, then run \`npm run figma:props\`.`,
        ].join(" ")
      : `${name} has a Figma page but no props were read from its type: teach src/scripts/figma/componentProps.ts its shape.`;
    expect({ name, added, removed, message: added.length || removed.length || !now.length ? message : "" }).toEqual({
      name,
      added: [],
      removed: [],
      message: "",
    });
  });
});
