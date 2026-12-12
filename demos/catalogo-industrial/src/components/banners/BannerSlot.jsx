import { useMemo, useEffect } from "react";
import { Carousel } from "react-bootstrap";
import { useBanners } from "./BannerContext";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();

export default function BannerSlot({
  slotKey,
  className = "",
  rounded = 12,
  carousel = true,
  debug = false,
}) {
  const { banners } = useBanners();
  const key = norm(slotKey);

  const items = useMemo(() => {
    return (banners ?? [])
      .map((banner) => ({
        ...banner,
        slot_key: norm(banner.slot_key),
      }))
      .filter((banner) => banner.slot_key === key)
      .filter((banner) => Boolean(banner.image_url))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [banners, key]);

  useEffect(() => {
    if (!debug) return;

    const total = (banners ?? []).length;
    const ids = items.map((banner) => banner.id).join(", ") || "-";
    const titles = items.map((banner) => banner.title).join(" | ") || "-";

    const slotsCount = (banners ?? []).reduce((acc, banner) => {
      const slot = norm(banner.slot_key);
      acc[slot] = (acc[slot] ?? 0) + 1;
      return acc;
    }, {});

    console.log(
      `[BannerSlot:${key}] total_ctx=${total} items=${items.length} ids=${ids} titles=${titles} slots=`,
      slotsCount
    );
  }, [debug, key, banners, items]);

  if (!items.length) {
    return null;
  }

  const imgStyle = {
    width: "100%",
    height: "auto",
    display: "block",
    borderRadius: rounded,
  };

  const renderOne = (banner) => {
    const img = (
      <img
        src={banner.image_url}
        alt={banner.alt_text || banner.title || "Banner Catálogo industrial"}
        loading="lazy"
        style={imgStyle}
      />
    );

    if (banner.href) {
      return (
        <a
          href={banner.href}
          aria-label={banner.alt_text || banner.title || "Banner Catálogo industrial"}
          className="banner-slot__link"
        >
          {img}
        </a>
      );
    }

    return img;
  };

  if (carousel && items.length > 1) {
    return (
      <div className={`banner-slot ${className}`.trim()}>
        <Carousel interval={4500} controls indicators>
          {items.map((banner) => (
            <Carousel.Item key={banner.id}>
              {renderOne(banner)}
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    );
  }

  return (
    <div className={`banner-slot ${className}`.trim()}>
      {renderOne(items[0])}
    </div>
  );
}