import styles from "./DesignTokenNamingDiagram.module.scss";

const TOKEN_PARTS = [
  {
    pill: "mtf",
    title: "Prefix",
    hint: "(always mtf)",
  },
  {
    pill: "color",
    title: "Type",
    hint: "(color, sizing, typography, elevation)",
  },
  {
    pill: "primary",
    title: "Group",
    hint: "(primary, surface, text, space, ...)",
  },
  {
    pill: "solid",
    title: "Role",
    hint: "(solid, soft, overlay, text, ...)",
  },
  {
    pill: "hover",
    title: "State",
    hint: "(hover, active)",
  },
];

const DesignTokenNamingDiagram = () => {
  return (
    <div className={styles.container}>
      <div className={styles.diagramContainer}>
        {TOKEN_PARTS.map(({ pill, title, hint }, index) => (
          <div key={pill} className={styles.column}>
            <div className={styles.tokenPill}>{pill}</div>
            <div className={styles.connector} aria-hidden="true" />
            <div className={styles.numberCircle}>{index + 1}</div>
            <div className={styles.explanationText}>
              <strong>{title}</strong>
              <br />
              {hint}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DesignTokenNamingDiagram;
