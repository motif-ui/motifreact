import basic from "../../../lib/styles/tokens/themes/basic.json";
import civic from "../../../lib/styles/tokens/themes/civic.json";
import enterprise from "../../../lib/styles/tokens/themes/enterprise.json";
import luxe from "../../../lib/styles/tokens/themes/luxe.json";
import motif from "../../../lib/styles/tokens/themes/motif.json";
import neon from "../../../lib/styles/tokens/themes/neon.json";
import papyrus from "../../../lib/styles/tokens/themes/papyrus.json";
import defaultTheme from "../../../lib/styles/tokens/themes/default-theme.json";
import styles from "./ThemeCards.module.scss";

export type Seeds = {
  colors: Record<string, string>;
  radius: number;
  space: number;
  fontSize: number;
  fontFamily?: string;
  borderWidth?: number;
  elevation?: number;
};

export const THEMES: { file: string; look: string; seeds: Seeds; tag?: string }[] = [
  { file: "basic.css", look: "Clear blue, turquoise and purple, soft corners", seeds: basic, tag: "Default" },
  { file: "motif.css", look: "The purple, orange and red of the Motif logo, rounder corners", seeds: motif },
  { file: "enterprise.css", look: "Navy and slate, compact and flat, for data-heavy screens", seeds: enterprise },
  { file: "civic.css", look: "Large text, thick borders and strong contrast, for public services", seeds: civic },
  { file: "luxe.css", look: "Emerald, gold and burgundy with a serif font and airy spacing", seeds: luxe },
  { file: "neon.css", look: "Electric cyan, lime and magenta with deep shadows", seeds: neon },
  { file: "papyrus.css", look: "Warm, muted colors, square corners, tighter spacing", seeds: papyrus },
  { file: "default-theme.css", look: "The previous look, for existing apps", seeds: defaultTheme, tag: "Deprecated" },
];

export const SHADOWS = ["flat", "", "deep"];

// The first family of the list, without quotes: '"Lora", Georgia, serif' => Lora
export const fontName = (fontFamily: string) => fontFamily.split(",")[0].replace(/"/g, "");

const ThemeCards = () => (
  <div className={styles.container}>
    {THEMES.map(({ file, look, seeds, tag }) => (
      <div key={file} className={styles.card}>
        <div className={styles.swatches}>
          {Object.entries(seeds.colors).map(([name, color]) => (
            <span key={name} style={{ background: color }} title={`${name} ${color}`} />
          ))}
        </div>
        <div className={styles.body}>
          <div className={styles.title}>
            <code>{file}</code>
            {tag && <span className={tag === "Deprecated" ? styles.deprecated : styles.tag}>{tag}</span>}
          </div>
          <span className={styles.look}>{look}</span>
          <div className={styles.seeds}>
            <span>radius {seeds.radius}</span>
            <span>space {seeds.space}</span>
            <span>font {seeds.fontSize}</span>
            {seeds.fontFamily && <span>{fontName(seeds.fontFamily)}</span>}
            {seeds.borderWidth && seeds.borderWidth > 1 && <span>border {seeds.borderWidth}</span>}
            {seeds.elevation !== undefined && SHADOWS[seeds.elevation] && <span>{SHADOWS[seeds.elevation]}</span>}
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default ThemeCards;
