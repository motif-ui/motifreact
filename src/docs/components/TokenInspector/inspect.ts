import { aliasPath, cssName, isAlias } from "../../../scripts/tokens/formats.ts";
import type { Token } from "../../../scripts/tokens/types.ts";
import { PREVIEW } from "../ThemeBuilder/builder";

/** A declaration that uses a token, from a rule that matches the inspected element. */
export type Declaration = {
  property: string;
  value: string;
  tokens: string[];
  state: string;
  selector: string;
  inheritedFrom?: string;
};

type Rule = { selector: string; base: string; state: string; declarations: Omit<Declaration, "state" | "selector">[] };

export const CHROME = "data-token-inspector-chrome";

// The preview and what opens from it (portaled overlays) can be inspected; the inspector's own parts cannot
export const isInspectable = (element: Element) => !!element.closest(`[${PREVIEW}]`) || !element.closest(`[${CHROME}]`);

const STATES = /:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g;
const PSEUDO_ELEMENTS = /::?(before|after|placeholder|marker|selection|-webkit-[\w-]+)(?![\w-])/g;
const VAR = /var\((--mtf-[\w-]+)/g;
const INHERITED = ["color", "font-family", "font-size", "font-weight", "line-height", "letter-spacing"];

export const tokensIn = (value: string) => [...new Set([...value.matchAll(VAR)].map(([, name]) => name))];

// Splits on the commas between selectors, not on those inside :is(…) or :not(…)
const splitTopLevel = (text: string, separator: string) =>
  [...text].reduce<{ parts: string[]; depth: number }>(
    ({ parts, depth }, char) =>
      char === separator && depth === 0
        ? { parts: [...parts, ""], depth }
        : {
            parts: [...parts.slice(0, -1), parts.at(-1) + char],
            depth: depth + (char === "(" ? 1 : char === ")" ? -1 : 0),
          },
    { parts: [""], depth: 0 },
  ).parts;

const styleRules = (rules: CSSRuleList): CSSStyleRule[] =>
  [...rules].flatMap(rule =>
    rule instanceof CSSStyleRule
      ? [rule]
      : rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches
        ? []
        : rule instanceof CSSGroupingRule
          ? styleRules(rule.cssRules)
          : [],
  );

const readRules = (sheet: CSSStyleSheet) => {
  try {
    return styleRules(sheet.cssRules);
  } catch {
    return [];
  }
};

// Theme rules define the tokens; the inspector shows where they are used
const isThemeRule = (selector: string) => /:root|data-theme-builder|data-mtf-surface/.test(selector);

/** Every rule on the page that uses a token, one entry per selector, with its state (:hover, ::before…) split off. */
const readAllRules = (): Rule[] =>
  [...document.styleSheets].flatMap(readRules).flatMap(rule => {
    const declarations = splitTopLevel(rule.style.cssText, ";")
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => {
        const colon = part.indexOf(":");
        const property = part.slice(0, colon).trim();
        const value = part.slice(colon + 1).trim();
        return { property, value, tokens: tokensIn(value) };
      })
      .filter(({ tokens }) => tokens.length);
    return declarations.length
      ? splitTopLevel(rule.selectorText, ",")
          .map(selector => selector.trim())
          .filter(selector => !isThemeRule(selector))
          .map(selector => ({
            selector,
            base: selector.replace(STATES, "").replace(PSEUDO_ELEMENTS, "").trim() || "*",
            state: [...(selector.match(STATES) ?? []), ...(selector.match(PSEUDO_ELEMENTS) ?? [])].join(""),
            declarations,
          }))
      : [];
  });

// Reading every stylesheet is slow; the rules change only when a stylesheet is added (a component's CSS loads)
const rulesCache: { sheets?: number; rules?: Rule[] } = {};
export const collectRules = () => {
  const sheets = document.styleSheets.length;
  rulesCache.sheets !== sheets && Object.assign(rulesCache, { sheets, rules: readAllRules() });
  return rulesCache.rules ?? [];
};

const matches = (element: Element, selector: string) => {
  try {
    return element.matches(selector);
  } catch {
    return false;
  }
};

/** The component an element belongs to, from the nearest `mtf-<Name>` root class, and the part from its own class. */
const rootClassOf = (element: Element) => [...element.classList].find(name => /^mtf-[A-Z]\w*$/.test(name));

export const componentOf = (element: Element) => {
  const owner = (target: Element | null): Element | null => (!target || rootClassOf(target) ? target : owner(target.parentElement));
  const root = owner(element);
  const part = [...element.classList].find(name => /^mtf-[A-Z]\w*--/.test(name))?.split("--")[1];
  return { name: root ? rootClassOf(root)!.slice(4) : element.tagName.toLowerCase(), part, root };
};

/** The token declarations that style an element: its own rules, then inherited text properties from its ancestors. */
export const declarationsOf = (element: Element, rules: Rule[]): Declaration[] => {
  const own = (target: Element) =>
    rules
      .filter(rule => matches(target, rule.base))
      .flatMap(({ selector, state, declarations }) => declarations.map(declaration => ({ ...declaration, state, selector })));
  const declarations = own(element);
  const set = new Set(declarations.filter(({ state }) => !state).map(({ property }) => property));
  const inherited = INHERITED.filter(property => !set.has(property)).flatMap(property => {
    const ancestors = (target: Element | null): Declaration[] => {
      const found = target && own(target).filter(declaration => declaration.property === property && !declaration.state);
      return !target || !isInspectable(target)
        ? []
        : found?.length
          ? found.slice(-1).map(declaration => ({
              ...declaration,
              inheritedFrom: componentOf(target).root ? componentOf(target).name : "the page",
            }))
          : ancestors(target.parentElement);
    };
    return ancestors(element.parentElement);
  });
  return [...declarations, ...inherited];
};

/** The tokens a token points to, one step at a time, in the given mode, down to its literal value. */
export const chainOf = (name: string, tokens: Map<string, Token>, dark: boolean) => {
  const step = (current: string, depth: number): { name: string; token?: Token; raw?: string }[] => {
    const token = tokens.get(current);
    const raw = token && typeof token.value === "string" ? (dark && token.dark ? token.dark : token.value) : undefined;
    const next = raw && isAlias(raw) ? cssName(aliasPath(raw)) : undefined;
    return [{ name: current, token, raw }, ...(next && depth < 12 ? step(next, depth + 1) : [])];
  };
  return step(name, 0);
};

/** A token and every token that points to it, directly or through others, in either mode. */
export const dependentsOf = (name: string, tokens: Map<string, Token>) => {
  const refs = (token: Token) =>
    [token.value, token.dark]
      .filter((value): value is string => typeof value === "string" && isAlias(value))
      .map(value => cssName(aliasPath(value)));
  const grow = (found: Set<string>): Set<string> => {
    const next = new Set([
      ...found,
      ...[...tokens.values()].filter(token => refs(token).some(ref => found.has(ref))).map(({ path }) => cssName(path)),
    ]);
    return next.size === found.size ? found : grow(next);
  };
  return grow(new Set([name]));
};

/** The elements a token styles on the page, with the property and state of each use. */
export const usesOf = (names: Set<string>, rules: Rule[], scope: ParentNode) =>
  rules.flatMap(({ base, state, declarations }) => {
    const used = declarations.filter(({ tokens }) => tokens.some(token => names.has(token)));
    const elements = (() => {
      try {
        return used.length ? [...scope.querySelectorAll(base)].filter(isInspectable) : [];
      } catch {
        return [];
      }
    })();
    return elements.flatMap(element => used.map(({ property }) => ({ element, property, state })));
  });

/** The value a token resolves to on an element: a color as rgb(), a length in px, anything else as written. */
export const resolveOn = (name: string, element: Element, type?: Token["type"]) => {
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;display:block";
  type === "color" && probe.style.setProperty("color", `var(${name})`);
  type === "dimension" && probe.style.setProperty("width", `var(${name})`);
  const host = ["INPUT", "TEXTAREA", "IMG", "HR", "SELECT"].includes(element.tagName) ? (element.parentElement ?? element) : element;
  host.appendChild(probe);
  const style = getComputedStyle(probe);
  const value = type === "color" ? style.color : type === "dimension" ? style.width : style.getPropertyValue(name).trim();
  probe.remove();
  return value;
};

type Rgba = [number, number, number, number];

const toRgba = (css: string): Rgba => {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (context) {
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
  }
  const data = context?.getImageData(0, 0, 1, 1).data ?? [0, 0, 0, 0];
  return [data[0], data[1], data[2], data[3] / 255];
};

const over = ([r, g, b, a]: Rgba, [br, bg, bb]: Rgba): Rgba => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];

const background = (element: Element | null): Rgba => {
  const layer = element ? toRgba(getComputedStyle(element).backgroundColor) : ([255, 255, 255, 1] as Rgba);
  return !element || layer[3] >= 1 ? layer : over(layer, background(element.parentElement));
};

const luminance = ([r, g, b]: Rgba) => {
  const [lr, lg, lb] = [r, g, b].map(channel => channel / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

/** The contrast ratio of an element's text on the background behind it. */
export const contrastOf = (element: Element) => {
  const back = background(element);
  const [lighter, darker] = [luminance(over(toRgba(getComputedStyle(element).color), back)), luminance(back)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

/** The element itself, or, when no token styles it (a label span), the nearest element of the same component that has some. */
export const styledElementOf = (element: Element, rules: Rule[]): Element => {
  const { root } = componentOf(element);
  const parent = element.parentElement;
  const styled = declarationsOf(element, rules).some(({ inheritedFrom }) => !inheritedFrom);
  return styled || !root || element === root || !parent ? element : styledElementOf(parent, rules);
};
