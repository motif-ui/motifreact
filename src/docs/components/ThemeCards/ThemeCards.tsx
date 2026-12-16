import basic from "../../../lib/styles/tokens/themes/basic.json";
import papyrus from "../../../lib/styles/tokens/themes/papyrus.json";
import defaultTheme from "../../../lib/styles/tokens/themes/default-theme.json";
import styles from "./ThemeCards.module.scss";

type Seeds = { colors: Record<string, string>; radius: number; space: number; fontSize: number };

const THEMES: { file: string; look: string; seeds: Seeds; tag?: string }[] = [
  { file: "basic.css", look: "Clear blue, turquoise and purple, soft corners", seeds: basic, tag: "Default" },
  { file: "papyrus.css", look: "Warm, muted colors, square corners, tighter spacing", seeds: papyrus },
  { file: "default-theme.css", look: "The previous look, for existing apps", seeds: defaultTheme, tag: "Deprecated" },
];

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
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default ThemeCards;
