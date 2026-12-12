import { Fragment, useEffect, useMemo, useState } from "react";
import { Alert, Spinner, Badge, Carousel } from "react-bootstrap";
import { supabase } from "../../lib/supabaseClient";
import ProductCard from "../../components/catalog/ProductCard.jsx";
import { useBanners } from "../../components/banners/BannerContext";
import "./Promotions.css";

function isWithinWindow(row) {
  const now = Date.now();
  const s = row?.starts_at ? new Date(row.starts_at).getTime() : null;
  const e = row?.ends_at ? new Date(row.ends_at).getTime() : null;

  if (s && now < s) return false;
  if (e && now > e) return false;

  return true;
}

function normalize(s) {
  return (s ?? "").toString().trim().toLowerCase();
}

function BannerBlock({
  items = [],
  rounded = 12,
  carouselIfMany = false,
  className = "",
}) {
  if (!items.length) return null;

  const imgStyle = {
    width: "100%",
    height: "auto",
    display: "block",
    borderRadius: rounded,
  };

  const renderOne = (b) => {
    const targetUrl = b.href || b.link_url || "";

    const img = (
      <img
        src={b.image_url}
        alt={b.alt_text || b.title || "banner"}
        loading="lazy"
        style={imgStyle}
      />
    );

    return targetUrl ? (
      <a href={targetUrl} aria-label={b.alt_text || b.title || "banner"}>
        {img}
      </a>
    ) : (
      img
    );
  };

  if (carouselIfMany && items.length > 1) {
    return (
      <div className={className}>
        <Carousel
          interval={4500}
          controls={items.length > 1}
          indicators={items.length > 1}
        >
          {items.map((b) => (
            <Carousel.Item key={b.id}>{renderOne(b)}</Carousel.Item>
          ))}
        </Carousel>
      </div>
    );
  }

  return <div className={className}>{renderOne(items[0])}</div>;
}

export default function Promotions({
  viewKey = "home",
  insertAfterIndex = 0,
  hideWhenEmpty = false,
}) {
  const ctx = useBanners?.() ?? { viewKey: null, banners: [] };

  const ctxView = normalize(ctx.viewKey);
  const wantView = normalize(viewKey) || "home";

  const usingContext =
    ctxView && ctxView === wantView && (ctx.banners?.length ?? 0) > 0;

  const [promos, setPromos] = useState([]);
  const [rawBanners, setRawBanners] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let alive = true;

    async function loadPromotions() {
      setStatus("loading");

      try {
        const promoQuery = supabase
          .from("promotions")
          .select(`
            id,
            title,
            description,
            slug,
            banner_url,
            starts_at,
            ends_at,
            is_active,
            promo_type,
            value,
            view_key,
            sort_order,
            promotion_items (
              id,
              discount_percent,
              promo_price,
              sort_order,
              product:product_id (
                id,
                name,
                slug,
                sku,
                description,
                price,
                image_url,
                category_id,
                brand_id,
                is_active,
                brand:brands!products_brand_fk (
                  id,
                  name,
                  slug,
                  logo_url
                ),
                category:categories!products_category_fk (
                  id,
                  name,
                  slug,
                  parent_id
                ),
                images:product_images (
                  id,
                  url,
                  public_url,
                  alt,
                  is_main,
                  sort_order
                )
              )
            )
          `)
          .eq("is_active", true)
          .eq("view_key", wantView)
          .order("sort_order", { ascending: true })
          .order("starts_at", { ascending: false });

        const reqs = [promoQuery];

        if (!usingContext) {
          reqs.push(
            supabase
              .from("banners")
              .select(
                "id,title,image_url,href,link_url,alt_text,sort_order,starts_at,ends_at,is_active,view_key,slot_key"
              )
              .eq("is_active", true)
              .eq("view_key", wantView)
              .order("slot_key", { ascending: true })
              .order("sort_order", { ascending: true })
          );
        }

        const res = await Promise.all(reqs);

        const promRes = res[0];
        const bannerRes = res[1];

        if (!alive) return;

        if (promRes.error) throw promRes.error;
        if (bannerRes?.error) throw bannerRes.error;

        const normalizedPromos = (promRes.data ?? [])
          .filter(isWithinWindow)
          .map((promo) => ({
            ...promo,
            view_key: normalize(promo.view_key),
            promotion_items: [...(promo.promotion_items ?? [])]
              .filter((item) => item?.product)
              .filter((item) => item.product?.is_active !== false)
              .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
          }))
          .filter((promo) => (promo.promotion_items ?? []).length > 0);

        setPromos(normalizedPromos);

        if (!usingContext) {
          const cleanedBanners = (bannerRes?.data ?? [])
            .map((banner) => ({
              ...banner,
              view_key: normalize(banner.view_key),
              slot_key: normalize(banner.slot_key),
              href: banner.href || banner.link_url || "",
            }))
            .filter(isWithinWindow);

          setRawBanners(cleanedBanners);
        }

        setStatus("ok");
      } catch (e) {
        console.error("Promotions load error:", e);
        if (alive) {
          setStatus("error");
        }
      }
    }

    loadPromotions();

    return () => {
      alive = false;
    };
  }, [wantView, usingContext]);

  const banners = usingContext ? ctx.banners ?? [] : rawBanners;

  const bySlot = useMemo(() => {
    const acc = {
      top: [],
      middle: [],
      bottom: [],
      sidebar: [],
    };

    for (const banner of banners) {
      const slot = normalize(banner.slot_key);

      if (acc[slot]) {
        acc[slot].push(banner);
      }
    }

    Object.keys(acc).forEach((slot) => {
      acc[slot] = acc[slot]
        .slice()
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    });

    return acc;
  }, [banners]);

  const totalProducts = useMemo(
    () =>
      promos.reduce(
        (acc, promo) => acc + (promo.promotion_items ?? []).length,
        0
      ),
    [promos]
  );

  if (status === "loading") {
    return (
      <div className="container promos-page py-4">
        <Spinner animation="border" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container promos-page py-4">
        <Alert variant="danger">Error cargando promociones.</Alert>
      </div>
    );
  }

  if (!promos.length || hideWhenEmpty) {
    return null;
  }

  const topItems = bySlot.top;
  const middleItems = bySlot.middle;
  const bottomItems = bySlot.bottom;
  const sidebarItems = bySlot.sidebar;

  return (
    <div className="container promos-page">
      <div className="promos-header">
        <h1 className="m-0">Promociones</h1>
        <Badge className="promos-count">
          {totalProducts} {totalProducts === 1 ? "producto" : "productos"}
        </Badge>
      </div>

      {!usingContext ? (
        <BannerBlock items={topItems} carouselIfMany className="my-3" />
      ) : null}

      {!usingContext ? (
        <BannerBlock
          items={sidebarItems}
          carouselIfMany={false}
          className="my-3"
        />
      ) : null}

      {promos.map((promo, idx) => {
        const visibleItems = promo.promotion_items ?? [];

        return (
          <Fragment key={promo.id}>
            <section className="promo-section">
              {promo.banner_url ? (
                <div className="promo-banner mb-3">
                  <img
                    src={promo.banner_url}
                    alt={promo.title || "Promoción"}
                    loading="lazy"
                  />
                </div>
              ) : null}

              <div>
                <h3 className="promo-title cod-section-title">
                  {promo.title}
                </h3>

                {promo.description ? (
                  <div className="promo-desc">{promo.description}</div>
                ) : null}

                <div className="promo-divider" />
              </div>

              <div className="row g-3 promo-grid">
                {visibleItems.map((item) => {
                  const product = item.product;

                  return (
                    <div
                      className="col-6 col-sm-4 col-md-3 col-lg-2"
                      key={item.id}
                    >
                      <div className="promo-product-compact">
                        <ProductCard
                          product={{
                            ...product,
                            promo_price: item.promo_price ?? null,
                            discount_percent: item.discount_percent ?? null,
                            promo_type: promo.promo_type,
                            promo_value: promo.value,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {middleItems.length &&
            idx === insertAfterIndex &&
            promos.length > idx + 1 ? (
              <BannerBlock items={middleItems} carouselIfMany className="my-4" />
            ) : null}
          </Fragment>
        );
      })}

      {!usingContext ? (
        <BannerBlock items={bottomItems} carouselIfMany className="my-4" />
      ) : null}
    </div>
  );
}