import ts from "typescript";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

// The props of every component that has a Figma page (docs/figma/<Name>.md), read from the library's own types: the
// component's props, its static sub-components (Stepper.Item) and the fields of object props declared in this repo
// (Card action.items[].label). docs/figma/props.json keeps the list as of the last Figma sync; src/tests/figmaProps.test.ts
// fails when the code and the list differ, so a prop is never added, removed or renamed without its Figma page.

// npm scripts and jest run from the repo root
const ROOT = resolve(process.cwd());
const ENTRY = join(ROOT, "src/lib/index.ts");
const DOCS = join(ROOT, "docs/figma");
const DEPTH = 2;

// Declared in this repo (not React, the DOM or a library), so its fields are the component's own API. TypeScript writes
// file names with "/", resolve() turns them into this platform's separator
const ownType = (type: ts.Type): boolean =>
  (type.getSymbol() ?? type.aliasSymbol)?.declarations?.some(d => resolve(d.getSourceFile().fileName).startsWith(join(ROOT, "src"))) ??
  (type.isIntersection() && type.types.some(ownType));

// A property or parameter, and the fields of its object type (an intersection too: `A & { active }`)
const fieldOf = (checker: ts.TypeChecker, property: ts.Symbol, prefix: string, depth: number): string[] => {
  const name = `${prefix}${property.getName()}`;
  const declaration = property.valueDeclaration ?? property.declarations?.[0];
  if (!declaration) return [name];
  const propertyType = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(property, declaration));
  const element = checker.isArrayType(propertyType) ? checker.getTypeArguments(propertyType as ts.TypeReference)[0] : undefined;
  const inner = element ?? propertyType;
  const nested =
    depth > 0 && inner.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection) && !inner.getCallSignatures().length && ownType(inner)
      ? fieldsOf(checker, inner, `${name}${element ? "[]" : ""}.`, depth - 1)
      : [];
  return [name, ...nested];
};

const fieldsOf = (checker: ts.TypeChecker, type: ts.Type, prefix: string, depth: number): string[] =>
  checker.getPropertiesOfType(type).flatMap(property => fieldOf(checker, property, prefix, depth));

// A component reads its props parameter. A hook (Toast is `useToast`) has none: its API is what it returns, and the
// parameters of the first function it returns (toast.neutral(content, options))
const propsOf = (checker: ts.TypeChecker, type: ts.Type) => {
  const signature = type.getCallSignatures().at(0);
  const props = signature?.getParameters().at(0);
  if (props?.valueDeclaration) return fieldsOf(checker, checker.getTypeOfSymbolAtLocation(props, props.valueDeclaration), "", DEPTH);
  const returned = signature ? checker.getPropertiesOfType(signature.getReturnType()) : [];
  const method = returned.map(member => checker.getTypeOfSymbol(member).getCallSignatures().at(0)).find(Boolean);
  return [...returned.map(member => member.getName()), ...(method?.getParameters().flatMap(p => fieldOf(checker, p, "", DEPTH - 1)) ?? [])];
};

export const collectProps = () => {
  const program = ts.createProgram([ENTRY], {
    strict: true,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
    baseUrl: ROOT,
    paths: { "@/*": ["src/lib/*"], "@styles": ["src/lib/styles"] },
  });
  const checker = program.getTypeChecker();
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(ENTRY)!)!);
  return Object.fromEntries(
    exports
      .filter(symbol => existsSync(join(DOCS, `${symbol.getName()}.md`)))
      .flatMap(symbol => {
        const type = checker.getTypeOfSymbol(checker.getAliasedSymbol(symbol));
        const subComponents = checker
          .getPropertiesOfType(type)
          .filter(member => /^[A-Z]/.test(member.getName()))
          .map(member => [`${symbol.getName()}.${member.getName()}`, checker.getTypeOfSymbol(member)] as const);
        return [[symbol.getName(), type] as const, ...subComponents].map(([name, componentType]) => [
          name,
          propsOf(checker, componentType).toSorted(),
        ]);
      })
      // a sub-component without props of its own is left out; a component with a Figma page never is (the test fails)
      .filter(([name, props]) => props.length || !String(name).includes("."))
      .toSorted(([a], [b]) => String(a).localeCompare(String(b))),
  ) as Record<string, string[]>;
};

export const PROPS_FILE = join(DOCS, "props.json");
