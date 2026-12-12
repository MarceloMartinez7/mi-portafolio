import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Badge } from "react-bootstrap";
import { FaBoxOpen } from "react-icons/fa";
import "./ProductListItem.css";

function formatPrice(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    return "Consultar";
  }

  return new Intl.NumberFormat("es-NI", {
    style: "currency",
    currency: "NIO",
    minimumFractionDigits: 2,
  }).format(amount);
}

function truncateText(text = "", max = 180) {
  if (!text) return "";
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}...`;
}

function getProductImages(product) {
  const rawImages = Array.isArray(product?.images)
    ? product.images
    : Array.isArray(product?.product_images)
      ? product.product_images
      : [];

  return rawImages
    .map((img, index) => ({
      id: img?.id || `img-${index}`,
      src: img?.public_url || img?.url || img?.image_url || null,
      alt: img?.alt || img?.alt_text || product?.name || "Producto",
      isMain: Boolean(img?.is_main || img?.is_cover),
      sortOrder: img?.sort_order ?? index,
    }))
    .filter((img) => img.src)
    .sort((a, b) => {
      if (a.isMain && !b.isMain) return -1;
      if (!a.isMain && b.isMain) return 1;
      return a.sortOrder - b.sortOrder;
    });
}

export default function ProductListItem({ product }) {
  const gallery = useMemo(() => getProductImages(product), [product]);

  const image =
    gallery[0]?.src ||
    product?.image_url ||
    "/demos/catalogo-industrial/demo-assets/product-1.svg";

  const imageAlt = gallery[0]?.alt || product?.name || "Producto";
  const detailUrl = `/productos/${product?.slug || product?.id}`;

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [image]);

  return (
    <article className="product-list-item">
      <Link to={detailUrl} className="product-list-item__media">
        {!imgError ? (
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="product-list-item__placeholder">
            <FaBoxOpen />
          </div>
        )}
      </Link>

      <div className="product-list-item__body">
        <div className="product-list-item__badges">
          {product?.brand?.name && (
            <Badge bg="light" text="dark">
              {product.brand.name}
            </Badge>
          )}

          {product?.category?.name && (
            <Badge bg="light" text="dark">
              {product.category.name}
            </Badge>
          )}
        </div>

        <h3 className="product-list-item__title">
          <Link to={detailUrl}>{product?.name || "Producto sin nombre"}</Link>
        </h3>

        <p className="product-list-item__desc">
          {truncateText(
            product?.description ||
              "Producto disponible en el catálogo Catálogo industrial."
          )}
        </p>

        <div className="product-list-item__meta">
          {product?.sku && (
            <span className="product-list-item__meta-pill">
              <strong>SKU:</strong> {product.sku}
            </span>
          )}

          {product?.category?.name && (
            <span className="product-list-item__meta-pill">
              <strong>Categoría:</strong> {product.category.name}
            </span>
          )}
        </div>
      </div>

      <div className="product-list-item__aside">
        <div className="product-list-item__price">
          {formatPrice(product?.price)}
        </div>

        <Link to={detailUrl} className="product-list-item__button">
          Ver detalle
        </Link>
      </div>
    </article>
  );
}