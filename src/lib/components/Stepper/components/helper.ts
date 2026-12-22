import styles from "../Stepper.module.scss";

// Brings the step into view by scrolling the step list only; scrollIntoView would scroll the page too
export const revealInList = (header: HTMLElement | null) => {
  if (!header) return;
  // How far a box sticks out of its container along one axis: negative before the start, positive past the end
  const overflow = (start: number, end: number, boxStart: number, boxEnd: number) =>
    start < boxStart ? start - boxStart : end > boxEnd ? end - boxEnd : 0;

  const list = header.closest<HTMLElement>(`.${styles.stepList}`);
  const item = header.getBoundingClientRect();
  const box = list?.getBoundingClientRect();
  box &&
    list?.scrollBy({
      left: overflow(item.left, item.right, box.left, box.right),
      top: overflow(item.top, item.bottom, box.top, box.bottom),
      behavior: "smooth",
    });
};
