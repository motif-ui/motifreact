import { MouseEvent, useState } from "react";
import styles from "./ThemeBuilderApp.module.scss";
import { PANEL, PREVIEW, fromPreset, randomTheme } from "./builder";
import useThemeBuilder from "./useThemeBuilder";
import {
  ErrorNotice,
  GenerateModal,
  ImportModal,
  IssuesButton,
  ModeToggle,
  NameInput,
  PaletteStrip,
  PresetList,
  SeedEditor,
  SpecList,
} from "./ThemeControls";
import ComponentGallery from "./examples/ComponentGallery";
import TypographySample from "./examples/TypographySample";
import ThemeShowcase from "../ThemeShowcase/ThemeShowcase";
import MotifProvider from "../../../lib/motif/context/MotifProvider";
import { LOGO_MARK_URL } from "../../../utils/constants";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import Link from "@/components/Link";
import Tab from "@/components/Tab";
import Text from "@/components/Text";

const EXAMPLES = [
  { id: "dashboard", title: "Dashboard" },
  { id: "components", title: "Components" },
  { id: "typography", title: "Typography" },
];

const DOCS_URL = "./?path=/docs/customization-theming--docs";
// The builder runs inside the /theme-builder frame
const openDocs = (event: MouseEvent) => {
  event.preventDefault();
  (window.top ?? window).location.assign(new URL(DOCS_URL, window.location.href).href);
};
// The builder's own parts keep the basic light theme; only the preview takes the theme being built
const panel = { [PANEL]: "" };

/** The Theme Builder on a page of its own: the seeds on the left, the preview in the middle, the theme on the right. */
const ThemeBuilderApp = () => {
  const builder = useThemeBuilder();
  const { draft, setDraft, errors, theme, dark } = builder;
  const [example, setExample] = useState("dashboard");
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);

  return (
    <MotifProvider colorMode={dark ? "dark" : "light"}>
      <div className={previewOnly ? `${styles.app} ${styles.previewOnly}` : styles.app}>
        <aside className={`${styles.side} ${styles.seeds}`} {...panel}>
          <div className={styles.brandRow}>
            <div className={styles.brand}>
              <img src={LOGO_MARK_URL} alt="" />
              <div>
                <Text weight="bold" marginless text="Theme Builder" />
                <Text size="xs" tone="soft" marginless text="Motif UI" />
              </div>
            </div>
            <Link label="Docs" url={DOCS_URL} onClick={openDocs} icon="arrow_back" iconPosition="left" size="sm" />
          </div>
          <ErrorNotice builder={builder} />
          <SeedEditor builder={builder} />
        </aside>

        <main className={styles.canvas} {...panel}>
          <header className={styles.header} {...panel}>
            <div className={styles.bar}>
              <div className={styles.status}>
                <IssuesButton builder={builder} />
                <ModeToggle builder={builder} />
                <button
                  type="button"
                  className={styles.expand}
                  aria-label={previewOnly ? "Show the editor" : "Expand the preview"}
                  onClick={() => setPreviewOnly(on => !on)}
                >
                  <Icon name={previewOnly ? "collapse_content" : "expand_content"} />
                </button>
              </div>
            </div>
            <Tab tabs={EXAMPLES} defaultTabId="dashboard" onTabChange={setExample} />
          </header>
          <div className={styles.window}>
            <div className={styles.stage} {...{ [PREVIEW]: "" }} style={{ colorScheme: dark ? "dark" : "light" }}>
              {example === "dashboard" && <ThemeShowcase seeds={theme} name={draft.name} hideHero />}
              {example === "components" && <ComponentGallery />}
              {example === "typography" && <TypographySample />}
            </div>
          </div>
          <div className={styles.toolbar} {...panel}>
            <Button label="Randomize" icon="autorenew" variant="accent" onClick={() => setDraft(randomTheme(draft))} />
            <Button label="Import" icon="upload" variant="neutral" shape="outline" onClick={() => setImportOpen(true)} />
            <Button label="Reset" icon="undo" variant="neutral" shape="textonly" onClick={() => setDraft(fromPreset("basic"))} />
          </div>
        </main>

        <aside className={`${styles.side} ${styles.themePanel}`} {...panel}>
          <div className={styles.card}>
            <NameInput builder={builder} />
            <PaletteStrip builder={builder} />
            <SpecList builder={builder} />
            <Button label="Get the theme" icon="download" fluid disabled={!!errors.length} onClick={() => setExportOpen(true)} />
          </div>
          <Text type="heading" size="xs" marginless text="Start from" />
          <PresetList builder={builder} />
        </aside>

        <ImportModal builder={builder} open={importOpen} onClose={() => setImportOpen(false)} />
        <GenerateModal builder={builder} open={exportOpen} onClose={() => setExportOpen(false)} />
      </div>
    </MotifProvider>
  );
};

export default ThemeBuilderApp;
