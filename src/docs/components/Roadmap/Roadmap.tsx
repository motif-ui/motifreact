import { PropsWithChildren } from "react";
import styles from "./Roadmap.module.scss";

type Status = "focus" | "ongoing" | "later";

const STATUS_LABELS: Record<Status, string> = { focus: "Main goal", ongoing: "Ongoing", later: "Later" };

export const RoadmapGroup = ({ status, children }: PropsWithChildren<{ status: Status }>) => (
  <div className={`${styles.group} ${styles[status]}`}>{children}</div>
);

type CardProps = {
  icon: string;
  title: string;
  status: Status;
  image?: string;
  imageAlt?: string;
  tags?: string[];
  // A full-row card with the image beside the text
  wide?: boolean;
  // A drawn picture instead of a screenshot, for a plan that has nothing to show yet
  illustration?: "phone";
};

const Phone = () => (
  <div className={styles.phone} aria-hidden>
    <span className={styles.phoneBar} />
    <span className={styles.phoneHero} />
    <span className={styles.phoneLine} />
    <span className={styles.phoneLine} />
    <span className={styles.phoneButton} />
  </div>
);

export const RoadmapCard = ({ icon, title, status, image, imageAlt, tags, wide, illustration, children }: PropsWithChildren<CardProps>) => (
  <div className={wide ? `${styles.card} ${styles.wide}` : styles.card}>
    {(image || illustration) && <div className={styles.media}>{image ? <img src={image} alt={imageAlt ?? ""} /> : <Phone />}</div>}
    <div className={styles.body}>
      <div className={styles.heading}>
        <span className={styles.icon}>{icon}</span>
        <span className={styles.title}>{title}</span>
        <span className={`${styles.pill} ${styles[`pill-${status}`]}`}>{STATUS_LABELS[status]}</span>
      </div>
      <div className={styles.text}>{children}</div>
      {tags && (
        <div className={styles.tags}>
          {tags.map(tag => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}
    </div>
  </div>
);
