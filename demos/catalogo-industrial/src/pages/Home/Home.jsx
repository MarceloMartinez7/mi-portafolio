import { useEffect, useState } from "react";

import Promotions from "../Promotions/Promotions.jsx";
import BannerLayout from "../../components/banners/BannerLayout.jsx";
import BannerSlot from "../../components/banners/BannerSlot.jsx";
import HomeCategoriesBar from "../../components/home/HomeCategoriesBar.jsx";
import HomeBrandsBar from "../../components/home/HomeBrandsBar.jsx";
import HomeBrandProducts from "../../components/home/HomeBrandProducts.jsx";
import HomeFeaturedProducts from "../../components/home/HomeFeaturedProducts.jsx";

import { supabase } from "../../lib/supabaseClient";

import "./Home.css";

async function checkActivePromotions() {
  const today = new Date().toISOString().slice(0, 10);

  try {
    const { data, error } = await supabase
      .from("promotions")
      .select("id")
      .eq("is_active", true)
      .or(`starts_at.is.null,starts_at.lte.${today}`)
      .or(`ends_at.is.null,ends_at.gte.${today}`)
      .limit(1);

    if (error) return false;

    return Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

export default function Home() {
  const [brandId, setBrandId] = useState("all");
  const [hasActivePromotions, setHasActivePromotions] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadPromotionsStatus() {
      const result = await checkActivePromotions();

      if (!ignore) {
        setHasActivePromotions(result);
      }
    }

    loadPromotionsStatus();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <BannerLayout viewKey="home">
      <main className="cod-home">
        <section className="cod-home__banner-section cod-home__banner-section--top">
          <div className="container">
            <BannerSlot slotKey="top" />
          </div>
        </section>

        <section className="cod-home__categories-section">
          <HomeCategoriesBar />
        </section>

        <section className="cod-home__banner-section">
          <div className="container">
            <BannerSlot slotKey="middle" />
          </div>
        </section>

        <section className="cod-home__featured-section">
          <div className="container">
            <HomeFeaturedProducts limit={9} />
          </div>
        </section>

        <section className="cod-home__brands-section">
          <HomeBrandsBar value={brandId} onChange={setBrandId} />
        </section>

        {brandId !== "all" && (
          <section className="cod-home__products-section">
            <div className="container">
              <div className="cod-home__section-head">
                <span className="cod-home__kicker">Productos</span>
                <h2>Productos de la marca seleccionada</h2>
              </div>

              <HomeBrandProducts brandId={brandId} limit={12} />
            </div>
          </section>
        )}

        <section className="cod-home__banner-section cod-home__banner-section--bottom">
          <div className="container">
            <BannerSlot slotKey="bottom" />
          </div>
        </section>

        {hasActivePromotions && (
          <section className="cod-home__promotions-section">
            <Promotions viewKey="home" />
          </section>
        )}
      </main>
    </BannerLayout>
  );
}