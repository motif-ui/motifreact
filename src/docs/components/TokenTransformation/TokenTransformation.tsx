import styles from "./TokenTransformation.module.scss";

type TokenTransformationProps = {
  /** [Figma token name, CSS variable] pairs, shown under one header */
  pairs: [string, string][];
};

const TokenTransformation = ({ pairs }: TokenTransformationProps) => (
  <div className={styles.container}>
    <div className={styles.label}>Token Name</div>
    <span />
    <div className={styles.label}>CSS Variable</div>
    {pairs.map(([tokenName, cssVariable]) => (
      <div key={tokenName} className={styles.row}>
        <code className={styles.token}>{tokenName}</code>
        <div className={styles.arrow}>→</div>
        <code className={styles.variable}>{cssVariable}</code>
      </div>
    ))}
  </div>
);

export default TokenTransformation;
