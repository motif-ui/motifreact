import { writeFileSync } from "node:fs";
import { PROPS_FILE, collectProps } from "./componentProps.ts";

// npm run figma:props: run it after the Figma page and docs/figma/<Name>.md show a prop change (see docs/review/figma.md)
const props = collectProps();
writeFileSync(PROPS_FILE, `${JSON.stringify(props, null, 2)}\n`);
console.log(`${Object.keys(props).length} components written to ${PROPS_FILE}`);
