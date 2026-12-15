import styles from "./TokenFlow.module.scss";

const STEPS = [
  {
    icon: "🌱",
    title: "Seeds",
    text: "A small JSON file per theme: 8 colors, radius, spacing unit, font size.",
    items: ["themes/basic.json"],
  },
  {
    icon: "⚙️",
    title: "Generate",
    text: "Builds every token, light and dark, and checks the contrast.",
    items: ["npm run build:mtf-tokens"],
  },
  {
    icon: "📦",
    title: "Outputs",
    text: "One token set, in a format for each consumer.",
    items: ["<name>.css", "<name>.tokens.json (DTCG)", "Figma variables", "TokenName type"],
  },
  { icon: "🚀", title: "Use", text: "Import the theme, use the tokens in your CSS.", items: ['import ".../themes/basic.css"'] },
];

const TokenFlow = () => (
  <div className={styles.container}>
    {STEPS.map(({ icon, title, text, items }, index) => (
      <div key={title} className={styles.step}>
        <div className={styles.card}>
          <span className={styles.number}>{index + 1}</span>
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
          <strong>{title}</strong>
          <span className={styles.text}>{text}</span>
          <div className={styles.items}>
            {items.map(item => (
              <code key={item}>{item}</code>
            ))}
          </div>
        </div>
        {index < STEPS.length - 1 && (
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
        )}
      </div>
    ))}
  </div>
);

export default TokenFlow;
