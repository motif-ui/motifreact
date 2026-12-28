import type { ReactNode } from "react";
import styles from "./TokenLayers.module.scss";

const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

type Row = { seed: string; generated?: ReactNode; roles: { label: string; preview: ReactNode }[] };

const swatch = (cssVar: string) => <span className={styles.swatch} style={{ background: `var(${cssVar})` }} />;

const ROWS: Row[] = [
  {
    seed: "primary: #0083cb",
    generated: (
      <div className={styles.ramp}>
        {STEPS.map(step => (
          <span key={step} style={{ background: `var(--mtf-color-palette-primary-${step})` }} title={step} />
        ))}
        <code>palette-primary-50 … 950</code>
      </div>
    ),
    roles: [
      { label: "color-primary-solid", preview: swatch("--mtf-color-primary-solid") },
      { label: "color-primary-text", preview: <span className={styles.textSample}>Aa</span> },
      { label: "color-on-primary", preview: <span className={styles.onSample}>Aa</span> },
    ],
  },
  {
    seed: "fontSize: 16",
    generated: (
      <div className={styles.typeScale}>
        {["xs", "sm", "md", "lg", "xl", "xxl"].map(step => (
          <span key={step} style={{ fontSize: `var(--mtf-typography-text-${step}-font-size)` }}>
            Aa
          </span>
        ))}
        <code>typography-text-3xs … 8xl</code>
      </div>
    ),
    roles: [
      { label: "typography-heading-h5", preview: <span className={styles.heading}>Title</span> },
      { label: "typography-body-md", preview: <span className={styles.body}>Text</span> },
    ],
  },
  {
    seed: "space: 4",
    roles: [
      {
        label: "sizing-space-2 … 128",
        preview: (
          <span className={styles.spaces}>
            {[4, 8, 16, 24].map(step => (
              <span key={step} style={{ width: `var(--mtf-sizing-space-${step})` }} />
            ))}
          </span>
        ),
      },
    ],
  },
  {
    seed: "radius: 4",
    roles: [
      {
        label: "sizing-radius-sm, md, lg",
        preview: (
          <span className={styles.radii}>
            {["sm", "md", "lg"].map(size => (
              <span key={size} style={{ borderRadius: `var(--mtf-sizing-radius-${size})` }} />
            ))}
          </span>
        ),
      },
    ],
  },
];

const TokenLayers = () => (
  <div className={styles.container}>
    <div className={styles.head}>
      <span>
        <strong>Seed</strong>the theme file
      </span>
      <span>
        <strong>Palette and scales</strong>generated
      </span>
      <span>
        <strong>Role</strong>what components use
      </span>
    </div>
    {ROWS.map(({ seed, generated, roles }) => (
      <div key={seed} className={styles.row}>
        <code className={styles.seed}>{seed}</code>
        <span className={styles.arrow}>→</span>
        <div className={styles.generated}>{generated ?? <span className={styles.line} />}</div>
        <span className={styles.arrow}>→</span>
        <div className={styles.roles}>
          {roles.map(({ label, preview }) => (
            <div key={label} className={styles.role}>
              {preview}
              <code>{label}</code>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default TokenLayers;
