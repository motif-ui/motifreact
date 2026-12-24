import { MouseEvent as ReactMouseEvent, useEffect, useMemo, useState } from "react";
import styles from "./TokenInspectorApp.module.scss";
import {
  CHROME,
  isInspectable,
  chainOf,
  collectRules,
  componentOf,
  contrastOf,
  declarationsOf,
  dependentsOf,
  resolveOn,
  styledElementOf,
  usesOf,
  type Declaration,
} from "./inspect";
import { PANEL, PRESETS, PREVIEW, fromPreset, picked as pickedValue, text } from "../ThemeBuilder/builder";
import useThemeBuilder from "../ThemeBuilder/useThemeBuilder";
import { ModeToggle } from "../ThemeBuilder/ThemeControls";
import ComponentGallery from "../ThemeBuilder/examples/ComponentGallery";
import ThemeShowcase from "../ThemeShowcase/ThemeShowcase";
import MotifProvider from "../../../lib/motif/context/MotifProvider";
import { LOGO_MARK_URL } from "../../../utils/constants";
import { buildTokens } from "../../../scripts/tokens/buildTokens.ts";
import { cssName } from "../../../scripts/tokens/formats.ts";
import type { Token } from "../../../scripts/tokens/types.ts";
import Button from "@/components/Button";
import InputText from "@/components/InputText";
import Link from "@/components/Link";
import Select from "@/components/Select";
import Tab from "@/components/Tab";
import Text from "@/components/Text";

const EXAMPLES = [
  { id: "dashboard", title: "Dashboard" },
  { id: "components", title: "Components" },
];

const DOCS_URL = "./?path=/docs/design-design-tokens--docs";
// The inspector runs inside the /token-inspector frame
const openDocs = (event: ReactMouseEvent) => {
  event.preventDefault();
  (window.top ?? window).location.assign(new URL(DOCS_URL, window.location.href).href);
};
// The inspector's own parts keep the basic light theme and are never inspected
const chrome = { [PANEL]: "", [CHROME]: "" };

const PRESS_EVENTS = ["pointerdown", "mousedown", "pointerup", "mouseup"];

const inspectable = (target: EventTarget | null) => (target instanceof Element && isInspectable(target) ? target : null);
// The theme list opens in the page body: it belongs to the inspector too
const markChrome = (element: HTMLElement | null) => {
  element && Object.keys(chrome).forEach(name => element.setAttribute(name, ""));
};

const Box = ({ element, tone }: { element: Element; tone: "hover" | "picked" | "usage" }) => {
  const { top, left, width, height } = element.getBoundingClientRect();
  if (!width && !height) return null;
  return <div className={`${styles.box} ${styles[tone]}`} style={{ top, left, width, height }} {...chrome} />;
};

type OutlinesProps = { inspecting: boolean; picked: Element | null; uses: Element[] };

// The outlines follow the mouse, scrolling and resizing on their own, so the rest of the inspector does not redraw
const Outlines = ({ inspecting, picked, uses }: OutlinesProps) => {
  const [hovered, setHovered] = useState<Element | null>(null);
  const [, setFrame] = useState(0);

  useEffect(() => {
    if (!inspecting) return;
    const move = (event: MouseEvent) => setHovered(inspectable(event.target));
    document.addEventListener("mousemove", move, true);
    return () => {
      document.removeEventListener("mousemove", move, true);
      setHovered(null);
    };
  }, [inspecting]);

  useEffect(() => {
    const frame = { id: 0 };
    const update = () => {
      cancelAnimationFrame(frame.id);
      frame.id = requestAnimationFrame(() => setFrame(count => count + 1));
    };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame.id);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      {inspecting && hovered && <Box element={hovered} tone="hover" />}
      {picked && <Box element={picked} tone="picked" />}
      {uses.slice(0, 300).map((element, index) => (
        <Box key={index} element={element} tone="usage" />
      ))}
    </>
  );
};

const Swatch = ({ name, on, type }: { name: string; on: Element; type?: Token["type"] }) => {
  const value = resolveOn(name, on, type);
  return (
    <span className={styles.resolved}>
      {type === "color" && <span className={styles.swatch} style={{ background: value }} />}
      {value}
    </span>
  );
};

type PanelProps = { tokens: Map<string, Token>; onToken: (name: string) => void };

const TokenChips = ({ declaration: { tokens: used }, tokens, on, onToken }: PanelProps & { declaration: Declaration; on: Element }) => (
  <span className={styles.chips}>
    {used.map(name => (
      <button key={name} type="button" className={styles.chip} onClick={() => onToken(name)}>
        {tokens.get(name)?.type === "color" && <span className={styles.swatch} style={{ background: resolveOn(name, on, "color") }} />}
        {name.replace(/^--mtf-/, "")}
      </button>
    ))}
  </span>
);

const ElementPanel = ({ element, onPick, ...props }: PanelProps & { element: Element; onPick: (element: Element) => void }) => {
  const { name, part } = componentOf(element);
  const declarations = useMemo(() => declarationsOf(element, collectRules()), [element]);
  const groups = Object.entries(
    Object.groupBy(declarations, ({ state, inheritedFrom }) => (inheritedFrom ? "Inherited" : state || "Default")),
  ) as [string, Declaration[]][];
  const parent = inspectable(element.parentElement);
  const hasText = [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
  return (
    <div className={styles.panelBody}>
      <div className={styles.title}>
        <Text type="heading" size="xs" marginless text={part ? `${name} · ${part}` : name} />
        {parent && (
          <Button label="Parent" icon="arrow_upward" size="sm" variant="neutral" shape="textonly" onClick={() => onPick(parent)} />
        )}
      </div>
      {hasText && <Text size="sm" tone="soft" marginless text={`Text contrast ${contrastOf(element).toFixed(2)}:1`} />}
      {groups.length ? (
        groups.map(([state, rows]) => (
          <section key={state} className={styles.group}>
            <Text size="xs" weight="bold" tone="soft" marginless text={state} />
            {rows.map(declaration => (
              <div key={`${declaration.selector}-${declaration.property}`} className={styles.row} title={declaration.selector}>
                <code>{declaration.property}</code>
                <TokenChips declaration={declaration} on={element} {...props} />
                {declaration.inheritedFrom && <span className={styles.from}>from {declaration.inheritedFrom}</span>}
              </div>
            ))}
          </section>
        ))
      ) : (
        <Text size="sm" tone="soft" marginless text="No token styles this element. Pick its parent or a part inside it." />
      )}
    </div>
  );
};

const TokenPanel = ({
  name,
  on,
  tokens,
  dark,
  onPick,
  onToken,
}: PanelProps & { name: string; on: Element; dark: boolean; onPick: (element: Element) => void }) => {
  const token = tokens.get(name);
  const uses = useMemo(() => usesOf(dependentsOf(name, tokens), collectRules(), document), [name, tokens]);
  const components = Object.entries(Object.groupBy(uses, ({ element }) => componentOf(element).name)) as [string, typeof uses][];
  return (
    <div className={styles.panelBody}>
      <Text type="heading" size="xs" marginless text={name} />
      {token?.description && <Text size="sm" tone="soft" marginless text={token.description} />}
      <section className={styles.group}>
        <Text size="xs" weight="bold" tone="soft" marginless text={`Resolves to (${dark ? "dark" : "light"})`} />
        <ol className={styles.chain}>
          {chainOf(name, tokens, dark).map(step => (
            <li key={step.name}>
              <button type="button" className={styles.chip} onClick={() => onToken(step.name)}>
                {step.name.replace(/^--mtf-/, "")}
              </button>
              {step.token?.dark && <span className={styles.from}>light · dark</span>}
            </li>
          ))}
        </ol>
        <Swatch name={name} on={on} type={token?.type} />
      </section>
      <section className={styles.group}>
        <Text
          size="xs"
          weight="bold"
          tone="soft"
          marginless
          text={`Used on this page (${new Set(uses.map(({ element }) => element)).size})`}
        />
        {components.map(([component, list]) => (
          <button
            key={component}
            type="button"
            className={styles.use}
            onClick={() => {
              list[0].element.scrollIntoView({ block: "center" });
              onPick(list[0].element);
            }}
          >
            <span>{component}</span>
            <span className={styles.from}>{[...new Set(list.map(({ property, state }) => `${property}${state}`))].join(", ")}</span>
          </button>
        ))}
      </section>
    </div>
  );
};

/** The Token Inspector on a page of its own: pick any part of a real component and see the tokens that style it. */
const TokenInspectorApp = () => {
  const builder = useThemeBuilder();
  const { theme, dark, css, setDraft } = builder;
  const [themeName, setThemeName] = useState("basic");
  const [example, setExample] = useState("dashboard");
  const [inspecting, setInspecting] = useState(true);
  const [picked, setPicked] = useState<Element | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  // On narrow screens the token panel is a drawer: it opens with every new part or token
  const [panelOpen, setPanelOpen] = useState(false);

  const tokens = useMemo(() => new Map(buildTokens(theme).tokens.map(item => [cssName(item.path), item])), [theme]);
  // The page shows a new mode, theme or example only after the render that asks for it, so read it again then
  const [page, setPage] = useState(0);
  useEffect(() => {
    setPage(count => count + 1);
    setPicked(current => (current?.isConnected ? current : null));
  }, [dark, css, example]);

  const found = useMemo(() => [...tokens.keys()].filter(name => query && name.includes(query.trim())).slice(0, 80), [tokens, query]);
  const uses = useMemo(
    () => (token ? [...new Set(usesOf(dependentsOf(token, tokens), collectRules(), document).map(({ element }) => element))] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new page shows other elements
    [token, tokens, page],
  );

  useEffect(() => {
    if (!inspecting) return;
    const click = (event: MouseEvent) => {
      const element = inspectable(event.target);
      if (!element) return;
      event.preventDefault();
      event.stopPropagation();
      setPicked(styledElementOf(element, collectRules()));
      setToken(null);
    };
    // A press must not reach the component either: it would take focus or look pressed
    const press = (event: Event) => {
      if (!inspectable(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener("click", click, true);
    PRESS_EVENTS.forEach(name => document.addEventListener(name, press, true));
    return () => {
      document.removeEventListener("click", click, true);
      PRESS_EVENTS.forEach(name => document.removeEventListener(name, press, true));
    };
  }, [inspecting]);

  useEffect(() => void ((picked || token) && setPanelOpen(true)), [picked, token]);

  const pick = (element: Element) => {
    setPicked(element);
    setToken(null);
  };
  const stage = document.querySelector(`[${PREVIEW}]`) ?? document.body;

  return (
    <MotifProvider colorMode={dark ? "dark" : "light"}>
      <div className={styles.app}>
        <aside className={`${styles.side} ${styles.controls}`} {...chrome}>
          <div className={styles.brandRow}>
            <div className={styles.brand}>
              <img src={LOGO_MARK_URL} alt="" />
              <div>
                <Text weight="bold" marginless text="Token Inspector" />
                <Text size="xs" tone="soft" marginless text="Motif UI" />
              </div>
            </div>
            <Link label="Docs" url={DOCS_URL} onClick={openDocs} icon="arrow_back" iconPosition="left" size="sm" />
          </div>
          <Select
            overlayRef={markChrome}
            data={PRESETS.map(({ name }) => ({ label: name, value: name }))}
            value={themeName}
            onChange={value => {
              const name = pickedValue(value);
              if (!name) return;
              setThemeName(name);
              setDraft(fromPreset(name));
            }}
          />
          <div className={styles.mode}>
            <ModeToggle builder={builder} />
          </div>
          <div className={styles.picking}>
            <Button
              label={inspecting ? "Deactivate" : "Activate"}
              icon="touch_app"
              variant={inspecting ? "primary" : "neutral"}
              shape={inspecting ? "solid" : "outline"}
              fluid
              onClick={() => setInspecting(on => !on)}
            />
            <Text
              size="xs"
              tone="soft"
              marginless
              text={inspecting ? "Picking is on: click a part in the preview." : "Activate picking to inspect a part of the preview."}
            />
          </div>
          <InputText placeholder="Find a token" value={query} onChange={value => setQuery(text(value))} />
          <div className={styles.results}>
            {found.map(name => (
              <button
                key={name}
                type="button"
                className={name === token ? `${styles.result} ${styles.active}` : styles.result}
                onClick={() => setToken(name)}
              >
                {tokens.get(name)?.type === "color" && (
                  <span className={styles.swatch} style={{ background: resolveOn(name, stage, "color") }} />
                )}
                {name.replace(/^--mtf-/, "")}
              </button>
            ))}
          </div>
        </aside>

        <main className={styles.canvas} {...chrome}>
          <header className={styles.header} {...chrome}>
            <Tab tabs={EXAMPLES} defaultTabId="dashboard" onTabChange={setExample} />
          </header>
          <div className={styles.window}>
            <div className={styles.stage} {...{ [PREVIEW]: "" }} style={{ colorScheme: dark ? "dark" : "light" }}>
              {example === "dashboard" && <ThemeShowcase seeds={theme} name={themeName} hideHero />}
              {example === "components" && <ComponentGallery />}
            </div>
          </div>
        </main>

        <aside className={`${styles.side} ${styles.tokens} ${panelOpen ? styles.open : ""}`} {...chrome}>
          <div className={styles.tokenCard}>
            <div className={styles.close}>
              <Button label="Close" icon="close" size="sm" variant="neutral" shape="textonly" onClick={() => setPanelOpen(false)} />
            </div>
            {token ? (
              <>
                {picked && (
                  <Button
                    label="Back to the part"
                    icon="arrow_back"
                    size="sm"
                    variant="neutral"
                    shape="textonly"
                    onClick={() => setToken(null)}
                  />
                )}
                <TokenPanel key={page} name={token} on={picked ?? stage} tokens={tokens} dark={dark} onPick={pick} onToken={setToken} />
              </>
            ) : picked ? (
              <ElementPanel element={picked} tokens={tokens} onPick={pick} onToken={setToken} />
            ) : (
              <Text
                size="sm"
                tone="soft"
                marginless
                text="Click any part of a component to see the tokens that style it, or find a token to see where it is used."
              />
            )}
          </div>
        </aside>

        {!panelOpen && (picked || token) && (
          <div className={styles.reopen} {...chrome}>
            <Button label="Tokens" icon="palette" onClick={() => setPanelOpen(true)} />
          </div>
        )}

        <Outlines inspecting={inspecting} picked={inspecting && !token ? picked : null} uses={uses} />
      </div>
    </MotifProvider>
  );
};

export default TokenInspectorApp;
