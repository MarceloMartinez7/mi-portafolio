import React from "react";
import styles from "./SectionDivider.module.css";

const SectionDivider = ({ subtitle = "Explora", title = "Nuestros Productos" }) => {
  return (
    <section className={styles.wrap}>
      <div className={styles.sub}>
        <span className={styles.line} />
        <span>{subtitle}</span>
        <span className={styles.line} />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <span className={styles.underline} />
    </section>
  );
};

export default SectionDivider;
