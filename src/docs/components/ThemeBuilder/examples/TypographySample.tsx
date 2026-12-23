import styles from "./examples.module.scss";
import Text from "@/components/Text";

const SIZES = ["xl", "lg", "md", "sm", "xs"] as const;

/** The type scale: every size follows the font and text size seeds. */
const TypographySample = () => (
  <div className={styles.typography}>
    <section className={styles.card}>
      <Text type="caption" uppercase tone="soft" marginless text="Display" />
      {(["lg", "md", "sm"] as const).map(size => (
        <Text key={size} type="display" size={size} marginless text={`Display ${size}`} />
      ))}
    </section>
    <section className={styles.card}>
      <Text type="caption" uppercase tone="soft" marginless text="Headings" />
      {SIZES.map(size => (
        <Text key={size} type="heading" size={size} marginless text={`Heading ${size}: Orders shipped this week`} />
      ))}
    </section>
    <section className={styles.card}>
      <Text type="caption" uppercase tone="soft" marginless text="Body" />
      {SIZES.map(size => (
        <Text
          key={size}
          size={size}
          marginless
          text={`Body ${size}: Motif UI themes are built from a few seeds. Every color, size and shadow is derived from them.`}
        />
      ))}
    </section>
    <section className={styles.card}>
      <Text type="caption" uppercase tone="soft" marginless text="Tones and weights" />
      {(["stronger", "strong", "normal", "soft", "softer"] as const).map(tone => (
        <Text key={tone} tone={tone} marginless text={`Tone ${tone}`} />
      ))}
      {(["light", "regular", "medium", "semibold", "bold"] as const).map(weight => (
        <Text key={weight} weight={weight} marginless text={`Weight ${weight}`} />
      ))}
    </section>
  </div>
);

export default TypographySample;
