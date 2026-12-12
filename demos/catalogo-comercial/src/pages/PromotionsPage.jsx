import { Link } from "react-router-dom";
import BannersSlot from "../components/banners/BannersSlot.jsx";
import usePromotions from "../hooks/usePromotions";
import "./styles/PromotionsPage.css";

function getValue(item, keys, fallback = "") {
  for (const key of keys) {
    if (item?.[key]) return item[key];
  }

  return fallback;
}

function formatDate(dateValue) {
  if (!dateValue) return "";

  return new Intl.DateTimeFormat("es-NI", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateValue));
}

export default function PromotionsPage() {
  const { promotions, loading, error } = usePromotions();

  return (
    <main className="promotions-page">
      <div className="container">
        <BannersSlot view="promotions" location="top" />
      </div>

      <section className="promotions-hero">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-8">
              <span className="promotions-eyebrow">Ofertas especiales</span>

              <h1 className="promotions-title">
                Promociones de Catálogo comercial
              </h1>

              <p className="promotions-text">
                Conocé nuestras promociones vigentes en productos seleccionados.
                Consultá disponibilidad y precios especiales durante el período
                de oferta.
              </p>
            </div>

            <div className="col-12 col-lg-4">
              <div className="promotions-hero-card">
                <span className="promotions-hero-card__label">
                  Catálogo ferretero
                </span>

                <strong>Ofertas activas</strong>

                <p>
                  Consultá disponibilidad y solicitá cotización directa por
                  consulta de ejemplo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="promotions-content">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
            <div>
              <h2 className="promotions-section-title">Ofertas disponibles</h2>

              <p className="promotions-section-text">
                Selección de promociones con datos de ejemplo.
              </p>
            </div>

            <Link to="/productos" className="btn promotions-outline-btn">
              Ver productos
            </Link>
          </div>

          {loading && (
            <div className="promotions-state">
              <div
                className="spinner-border"
                role="status"
                aria-hidden="true"
              />
              <p>Cargando ofertas...</p>
            </div>
          )}

          {!loading && error && (
            <div className="promotions-state promotions-state--error">
              <h3>No se pudieron cargar las ofertas</h3>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && promotions.length === 0 && (
            <div className="promotions-empty">
              <span>Sin ofertas activas</span>

              <h3>No hay promociones disponibles por el momento</h3>

              <Link to="/productos" className="btn promotions-main-btn">
                Explorar productos
              </Link>
            </div>
          )}

          {!loading && !error && promotions.length > 0 && (
            <div className="row g-4">
              {promotions.map((promotion) => {
                const title = getValue(
                  promotion,
                  ["title", "name", "promotion_name"],
                  "Oferta especial",
                );

                const description = getValue(
                  promotion,
                  ["description", "details", "short_description"],
                  "Promoción disponible por tiempo limitado.",
                );

                const discount = getValue(
                  promotion,
                  [
                    "discount_label",
                    "discount_text",
                    "badge_text",
                    "label",
                    "discount",
                  ],
                  "Oferta",
                );

                const imageUrl = getValue(promotion, [
                  "image_url",
                  "cover_url",
                  "banner_url",
                  "photo_url",
                ]);

                const endsAt =
                  promotion.ends_at ||
                  promotion.end_date ||
                  promotion.valid_until ||
                  null;

                const productId =
                  promotion.product_slug || promotion.product_id ||
                  promotion.productId ||
                  promotion.product?.id ||
                  null;

                const detailUrl = productId
                  ? `/productos/${productId}`
                  : "/productos";

                return (
                  <div className="col-12 col-md-6 col-xl-4" key={promotion.id}>
                    <article className="promotion-card h-100">
                      <Link to={detailUrl} className="promotion-card__image">
                        {imageUrl ? (
                          <img src={imageUrl} alt={title} loading="lazy" />
                        ) : (
                          <div className="promotion-card__placeholder">
                            <span>DEMO</span>
                          </div>
                        )}

                        <span className="promotion-card__badge">
                          {discount}
                        </span>
                      </Link>

                      <div className="promotion-card__body">
                        <div>
                          <h3>{title}</h3>
                          <p>{description}</p>
                        </div>

                        <div className="promotion-card__footer">
                          {endsAt && (
                            <span className="promotion-card__date">
                              Válida hasta {formatDate(endsAt)}
                            </span>
                          )}

                          <Link
                            to={detailUrl}
                            className="btn promotion-card__btn"
                          >
                            Cotizar oferta
                          </Link>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
