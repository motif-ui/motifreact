import ts from "typescript";
import { join, resolve, sep } from "node:path";

// The props of every exported component, read from the library's own types: the component's props, its static
// sub-components (Stepper.Item) and the fields of object props declared in this repo (Card action.items[].label).
// checkFigma.ts compares the props a PR adds and removes with the component's Figma page, and checks that every drawn
// component has a page.

const DEPTH = 2;

export const collectProps = (root = process.cwd()) => {
  const src = join(resolve(root), "src");
  const entry = join(src, "lib/index.ts");

  // Declared in this repo (not React, the DOM or a library), so its fields are the component's own API. TypeScript writes
  // file names with "/", resolve() turns them into this platform's separator
  const ownType = (type: ts.Type): boolean =>
    (type.getSymbol() ?? type.aliasSymbol)?.declarations?.some(d => resolve(d.getSourceFile().fileName).startsWith(src)) ??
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
    return [
      ...returned.map(member => member.getName()),
      ...(method?.getParameters().flatMap(p => fieldOf(checker, p, "", DEPTH - 1)) ?? []),
    ];
  };

  const program = ts.createProgram([entry], {
    strict: true,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
    baseUrl: root,
    paths: { "@/*": ["src/lib/*"], "@styles": ["src/lib/styles"] },
  });
  const checker = program.getTypeChecker();
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)!)!);
  // a component is a callable export named in PascalCase
  const components = exports
    .map(symbol => {
      const aliased = checker.getAliasedSymbol(symbol);
      const file = aliased.declarations?.[0]?.getSourceFile().fileName ?? "";
      return [symbol.getName(), checker.getTypeOfSymbol(aliased), resolve(file)] as const;
    })
    .filter(([name, type]) => /^[A-Z]/.test(name) && type.getCallSignatures().length);
  // Every component in src/lib/components, except the internal ones in its Motif folder, has a Figma page
  const componentsDir = join(src, "lib/components") + sep;
  const drawn = components
    .filter(([, , file]) => file.startsWith(componentsDir) && !file.startsWith(join(componentsDir, "Motif") + sep))
    .map(([name]) => name);
  const props = Object.fromEntries(
    components
      .flatMap(([name, type]) => {
        const subComponents = checker
          .getPropertiesOfType(type)
          .filter(member => /^[A-Z]/.test(member.getName()))
          .map(member => [`${name}.${member.getName()}`, checker.getTypeOfSymbol(member)] as const);
        return [[name, type] as const, ...subComponents].map(([componentName, componentType]) => [
          componentName,
          propsOf(checker, componentType).toSorted(),
        ]);
      })
      // a sub-component without props of its own is left out
      .filter(([name, props]) => props.length || !String(name).includes("."))
      .toSorted(([a], [b]) => String(a).localeCompare(String(b))),
  ) as Record<string, string[]>;
  return { props, drawn };
};
