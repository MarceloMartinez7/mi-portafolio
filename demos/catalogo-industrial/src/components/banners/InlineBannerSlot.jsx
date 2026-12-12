import { useMemo } from "react";
import { useBanners } from "./BannerContext";

export default function InlineBannerSlot({ slotKey, className = "" }) {
  const { banners } = useBanners();

  const items = useMemo(
    () => (banners ?? []).filter((b) => b.slot_key === slotKey),
    [banners, slotKey]
  );

  if (!items.length) return null;

  // Render simple: 1 banner (si querés carousel aquí, lo cambias)
  const b = items[0];

  return (
    <div className={className}>
      <a href={b.href || "#"} aria-label={b.alt_text || b.title || "banner"}>
        <img
          src={b.image_url}
          alt={b.alt_text || b.title || "banner"}
          style={{ width: "100%", height: "auto", borderRadius: 12, display: "block" }}
        />
      </a>
    </div>
  );
}