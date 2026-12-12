import React from "react";
import styles from "./HeroIntro.module.css";
import BannerSlot from "../BannerSlot/BannerSlot";

const HeroIntro = () => {
  // Si quieres ocultar TODO excepto el BannerSlot
  return (
    <div className={styles.bannerBox}>
      <BannerSlot
        placement="products"
        fit="cover"
        ratio={1.8}
        intervalMs={3000}
      />
    </div>
  );
};

export default HeroIntro;