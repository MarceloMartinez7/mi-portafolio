import React from "react";
import styles from "./CategoryCard.module.css";

import { FaTractor, FaCog, FaTint, FaSeedling, FaBolt } from "react-icons/fa";
import { GiWoodPile, GiGrainBundle, GiWateringCan, GiFertilizerBag } from "react-icons/gi";

// Quita acentos, minúsculas y convierte a slug
const slugify = (t = "") =>
  t
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

// Íconos por slug exacto (ajústalos a tus nombres reales)
const ICONS_BY_SLUG = {
  "picadoras-para-forraje": <FaSeedling />,
  "motores-de-combustion": <FaCog />,
  "bombas-para-agua": <FaTint />,
  "embolsadoras-y-bolsas-para-ensilaje": <GiFertilizerBag />,
  "trituradoras-para-ramas": <GiWoodPile />,
  "generadores-electricos-y-soldadores": <FaBolt />,
  "valvuleria-y-mangueras": <GiWateringCan />,
  "mixers-y-vagones-forrajeros": <FaTractor />,
  "silo-cosechadoras": <GiGrainBundle />,
};

const CategoryCard = ({ category, index = 0, onClick }) => {
  const number = String(index + 1).padStart(2, "0");

  // 1) Elegimos el slug desde category.slug o name
  const slug = slugify(category?.slug || category?.name || "");

  // 2) Elegimos el ícono: mapa -> category.icon -> default
  const iconNode =
    ICONS_BY_SLUG[slug] ??
    (category?.icon || <FaSeedling />);

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <article
      className={styles.card}
      onClick={onClick}
      onKeyDown={handleKey}
      role="button"
      tabIndex={0}
    >
      <header className={styles.header}>
        <div className={styles.iconBox}>
          <span className={styles.icon}>{iconNode}</span>
        </div>
        <span className={styles.more}>Más detalles →</span>
      </header>

      <div className={styles.body}>
        <span className={styles.badge}>{number}</span>
        <h3 className={styles.title}>{category.name}</h3>

        <div className={styles.thumb}>
          {category.imageUrl && (
            <img
              src={category.imageUrl}
              alt=""
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
        </div>
      </div>
    </article>
  );
};

export default CategoryCard;
