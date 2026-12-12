import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import "./BannersSlot.css";

const BANNERS_TABLE = "banners";

const VIEW_MAP = {
  home: "home",
  inicio: "home",

  products: "products",
  productos: "products",

  promotions: "promotions",
  ofertas: "promotions",

  catalogs: "catalogs",
  catalogos: "catalogs",
  catálogos: "catalogs",
};

const SLOT_MAP = {
  hero: "hero",
  "hero principal": "hero",
  principal: "hero",

  top: "top",
  superior: "top",

  middle: "middle",
  intermedio: "middle",

  bottom: "bottom",
  inferior: "bottom",
};

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function resolveViewKey(value) {
  const clean = normalizeText(value);
  return VIEW_MAP[clean] || clean || "home";
}

function resolveSlotKey(value) {
  const clean = normalizeText(value);
  return SLOT_MAP[clean] || clean || "top";
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

export default function BannersSlot({
  view = "home",
  location = "top",
  slot,
  variant = "default",
  limit = 0,
  className = "",
}) {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  const viewKey = useMemo(() => resolveViewKey(view), [view]);

  const slotKey = useMemo(() => {
    return resolveSlotKey(slot || location);
  }, [slot, location]);

  useEffect(() => {
    let alive = true;

    async function loadBanners() {
      setLoading(true);

      let query = supabase
        .from(BANNERS_TABLE)
        .select(
          `
          id,
          title,
          view_key,
          slot_key,
          image_url,
          link_url,
          position,
          is_active,
          created_at
        `
        )
        .eq("is_active", true)
        .eq("view_key", viewKey)
        .eq("slot_key", slotKey)
        .order("position", { ascending: true })
        .order("created_at", { ascending: false });

      if (limit > 0) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (!alive) return;

      if (error) {
        console.error("Error cargando banners:", error);
        setBanners([]);
      } else {
        setBanners(Array.isArray(data) ? data : []);
      }

      setLoading(false);
    }

    loadBanners();

    return () => {
      alive = false;
    };
  }, [viewKey, slotKey, limit]);

  if (loading || banners.length === 0) return null;

  return (
    <section
      className={`bannerSlot bannerSlot--${variant} ${className}`.trim()}
      data-count={banners.length}
    >
      <div className="bannerSlot__grid">
        {banners.map((banner) => {
          const imageUrl = banner.image_url || "";
          const linkUrl = banner.link_url || "";
          const title = banner.title || "Banner";

          if (!imageUrl) return null;

          const image = (
            <img
              className="bannerSlot__img"
              src={imageUrl}
              alt={title}
              loading="lazy"
            />
          );

          if (!linkUrl) {
            return (
              <div key={banner.id} className="bannerSlot__item">
                {image}
              </div>
            );
          }

          if (isExternalUrl(linkUrl)) {
            return (
              <a
                key={banner.id}
                className="bannerSlot__item"
                href={linkUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={title}
              >
                {image}
              </a>
            );
          }

          return (
            <Link
              key={banner.id}
              className="bannerSlot__item"
              to={linkUrl}
              aria-label={title}
            >
              {image}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
