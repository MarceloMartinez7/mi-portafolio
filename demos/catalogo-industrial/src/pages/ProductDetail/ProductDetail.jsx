import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaFilePdf,
  FaVideo,
} from "react-icons/fa";
import { supabase } from "../../lib/supabaseClient";
import ImageZoom from "../../components/imagezoom/ImageZoom";
import RelatedProducts from "../../components/relatedproducts/RelatedProducts";
import "./ProductDetail.css";



function isUuidLike(value) {
  return /^[0-9a-fA-F-]{36}$/.test(String(value || ""));
}

function safeJsonParse(value) {
  if (!value || typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function formatSpecValue(value) {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return Object.values(value).join(", ");
  return String(value);
}

function normalizeSpecs(product) {
  if (!product) return [];

  let raw =
    product.technical_specs ??
    product.specs ??
    product.specs_json ??
    product.attributes ??
    null;

  raw = safeJsonParse(raw);

  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const label = item.label || item.name || item.key || item.title;
        const value = item.value || item.content || item.description;
        if (!label) return null;
        return { label, value: formatSpecValue(value) };
      })
      .filter(Boolean);
  }

  if (typeof raw === "object") {
    return Object.entries(raw).map(([label, value]) => ({
      label,
      value: formatSpecValue(value),
    }));
  }

  return [];
}

function normalizeImages(product, galleryRows = []) {
  const legacyImages = [product?.image_url]
    .filter(Boolean)
    .map((url, index) => ({
      id: `legacy-${index}`,
      image_url: url,
      alt_text: product?.name || "Producto",
      sort_order: index + 1000,
      is_main: false,
    }));

  const galleryImages = Array.isArray(galleryRows)
    ? galleryRows
        .map((row, index) => ({
          id: row.id || `gallery-${index}`,
          image_url: row.public_url || row.url || null,
          alt_text: row.alt || product?.name || "Producto",
          sort_order: row.sort_order ?? index,
          is_main: Boolean(row.is_main),
        }))
        .filter((row) => row.image_url)
    : [];

  const merged = galleryImages.length > 0 ? galleryImages : legacyImages;

  const seen = new Set();

  return merged
    .filter((img) => {
      if (!img.image_url || seen.has(img.image_url)) return false;
      seen.add(img.image_url);
      return true;
    })
    .sort((a, b) => {
      if (a.is_main && !b.is_main) return -1;
      if (!a.is_main && b.is_main) return 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });
}

function getAvailability(product) {
  if (!product) {
    return {
      label: "No disponible",
      className: "pd-stock pd-stock--off",
    };
  }

  if (typeof product.stock === "number") {
    return product.stock > 0
      ? { label: "Disponible", className: "pd-stock pd-stock--ok" }
      : { label: "Agotado", className: "pd-stock pd-stock--off" };
  }

  if (typeof product.in_stock === "boolean") {
    return product.in_stock
      ? { label: "Disponible", className: "pd-stock pd-stock--ok" }
      : { label: "Agotado", className: "pd-stock pd-stock--off" };
  }

  return product.is_active
    ? { label: "Disponible", className: "pd-stock pd-stock--ok" }
    : { label: "No disponible", className: "pd-stock pd-stock--off" };
}

function buildWhatsappUrl(){return `${import.meta.env.BASE_URL}contacto`;}

function getYoutubeEmbedUrl(){return null;}

export default function ProductDetail() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [galleryRows, setGalleryRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomDisabled, setZoomDisabled] = useState(
    typeof window !== "undefined" ? window.innerWidth < 992 : true
  );

  useEffect(() => {
    const onResize = () => {
      setZoomDisabled(window.innerWidth < 992);
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      setStatus("loading");
      setError("");
      setItem(null);
      setGalleryRows([]);
      setActiveIndex(0);

      let query = supabase
        .from("products")
        .select(`
          *,
          category:categories!products_category_fk (
            id,
            name,
            slug,
            parent_id
          ),
          brand:brands!products_brand_fk (
            id,
            name,
            slug,
            logo_url
          )
        `);

      query = isUuidLike(id) ? query.eq("id", id) : query.eq("slug", id);

      const { data, error } = await query.single();

      if (!alive) return;

      if (error) {
        setError(error.message || "No se pudo cargar el producto.");
        setStatus("error");
        return;
      }

      setItem(data ?? null);

      if (data?.id) {
        const { data: imgs, error: imgsError } = await supabase
          .from("product_images")
          .select("id, url, public_url, alt, sort_order, is_main, storage_path")
          .eq("product_id", data.id)
          .order("is_main", { ascending: false })
          .order("sort_order", { ascending: true });

        if (!alive) return;

        if (!imgsError) {
          setGalleryRows(Array.isArray(imgs) ? imgs : []);
        }
      }

      setStatus("ok");
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  const images = useMemo(() => normalizeImages(item, galleryRows), [item, galleryRows]);
  const specs = useMemo(() => normalizeSpecs(item), [item]);
  const availability = useMemo(() => getAvailability(item), [item]);
  const youtubeEmbedUrl = useMemo(
    () => getYoutubeEmbedUrl(item?.youtube_url),
    [item?.youtube_url]
  );

  const relatedCategoryId = item?.category_id || item?.category?.id || null;
  const relatedBrandId = item?.brand_id || item?.brand?.id || null;

  useEffect(() => {
    if (activeIndex > images.length - 1) {
      setActiveIndex(0);
    }
  }, [images.length, activeIndex]);

  const activeImage = images[activeIndex] || null;
  const canSlide = images.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  if (status === "loading") {
    return (
      <div className="pd-loading">
        <Spinner animation="border" />
      </div>
    );
  }

  if (status === "error") {
    return <Alert variant="danger">{error || "No se pudo cargar el producto."}</Alert>;
  }

  if (!item) {
    return <Alert variant="warning">Producto no encontrado.</Alert>;
  }

  return (
    <section className="pd-page">
      <Row className="g-4">
        <Col lg={7}>
          <Card className="pd-card pd-gallery-card">
            <div className="pd-stage">
              {activeImage ? (
                <div className="pd-stage-zoom">
                  <ImageZoom
                    src={activeImage.image_url}
                    alt={activeImage.alt_text || item.name}
                    zoomScale={2.2}
                    lensSize={120}
                    paneWidth={380}
                    paneHeight={380}
                    disabled={zoomDisabled}
                  />
                </div>
              ) : (
                <div className="pd-stage-empty">Sin imagen</div>
              )}

              {canSlide && (
                <>
                  <button
                    type="button"
                    className="pd-arrow pd-arrow--left"
                    onClick={goPrev}
                    aria-label="Imagen anterior"
                  >
                    <FaChevronLeft />
                  </button>

                  <button
                    type="button"
                    className="pd-arrow pd-arrow--right"
                    onClick={goNext}
                    aria-label="Imagen siguiente"
                  >
                    <FaChevronRight />
                  </button>
                </>
              )}
            </div>

            {canSlide && (
              <div className="pd-dots">
                {images.map((img, index) => (
                  <button
                    key={img.id}
                    type="button"
                    className={`pd-dot ${index === activeIndex ? "is-active" : ""}`}
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Ir a imagen ${index + 1}`}
                  />
                ))}
              </div>
            )}

            {images.length > 0 && (
              <div className="pd-thumbs">
                {images.map((img, index) => (
                  <button
                    key={img.id}
                    type="button"
                    className={`pd-thumb ${index === activeIndex ? "is-active" : ""}`}
                    onClick={() => setActiveIndex(index)}
                  >
                    <img src={img.image_url} alt={img.alt_text || item.name} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="pd-card pd-meta-card">
            <div className="pd-meta-top">
              <div className="pd-meta-left">
                {item.sku ? <span className="pd-sku">SKU: {item.sku}</span> : null}
                <span className={availability.className}>{availability.label}</span>
              </div>

              <div className="pd-brandbox">
                {item.brand?.logo_url ? (
                  <img
                    src={item.brand.logo_url}
                    alt={item.brand?.name || "Marca"}
                    className="pd-brand-logo"
                  />
                ) : item.brand?.name ? (
                  <span className="pd-brand-name">{item.brand.name}</span>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="pd-card pd-summary-card mt-3">
            <h1 className="pd-title">{item.name}</h1>

            <h2 className="pd-subtitle">Descripción</h2>

            <p className="pd-description">
              {item.description || "Este producto aún no tiene descripción cargada."}
            </p>

            <div className="pd-actions">
              <Button
                className="pd-whatsapp-btn"
                href={buildWhatsappUrl(item)}

                rel="noreferrer"
              >
                <FaEnvelope />
                Cotizar
              </Button>

              {item.technical_sheet_url ? (
                <Button
                  variant="outline-dark"
                  href={item.technical_sheet_url}

                  rel="noreferrer"
                >
                  <FaFilePdf className="me-2" />
                  Ficha técnica
                </Button>
              ) : null}

              {item.youtube_url ? (
                <Button
                  variant="outline-danger"
                  href={item.youtube_url}

                  rel="noreferrer"
                >
                  <FaVideo className="me-2" />
                  Ver video
                </Button>
              ) : null}
            </div>
          </Card>

          {youtubeEmbedUrl && (
            <Card className="pd-card mt-3">
              <h2 className="pd-section-title">VIDEO DEL PRODUCTO</h2>
              <div className="pd-video-wrap">
                <iframe
                  width="100%"
                  height="315"
                  src={youtubeEmbedUrl}
                  title={`Video de ${item.name}`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </Card>
          )}

          <Card className="pd-card pd-specs-card mt-3">
            <h2 className="pd-section-title">ESPECIFICACIONES TÉCNICAS</h2>

            {specs.length > 0 ? (
              <div className="pd-specs-table">
                {specs.map((spec, index) => (
                  <div className="pd-spec-row" key={`${spec.label}-${index}`}>
                    <div className="pd-spec-label">{spec.label}</div>
                    <div className="pd-spec-value">{spec.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pd-empty-specs">
                No hay especificaciones técnicas registradas para este producto.
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <div className="pd-related-wrap">
        <RelatedProducts
          productId={item.id}
          categoryId={relatedCategoryId}
          brandId={relatedBrandId}
          limit={8}
          title="PRODUCTOS RELACIONADOS"
        />
      </div>
    </section>
  );
}