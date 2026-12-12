import { Card, Button, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import "./ProductCard.css";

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

export default function ProductCard({ product, compact = false }) {
  const gallery = getProductImages(product);

  const image =
    gallery[0]?.src ||
    product?.image_url ||
    "/demos/catalogo-industrial/demo-assets/product-1.svg";

  const imageAlt = gallery[0]?.alt || product?.name || "Producto";
  const detailUrl = `/productos/${product?.slug || product?.id}`;
  const cardClassName = `cod-product-card border-0 h-100${
    compact ? " cod-product-card--compact" : ""
  }`;

  return (
    <Card
      as={compact ? Link : undefined}
      to={compact ? detailUrl : undefined}
      className={cardClassName}
      aria-label={
        compact ? `Ver detalle de ${product?.name || "producto"}` : undefined
      }
    >
      <div className="cod-product-card__media">
        <img
          src={image}
          alt={imageAlt}
          className="cod-product-card__img"
          loading="lazy"
        />

        {product?.sku && (
          <Badge className="cod-product-card__sku">SKU: {product.sku}</Badge>
        )}
      </div>

      <Card.Body className="cod-product-card__body">
        <div className="cod-product-card__meta">
          {product?.brand?.name && (
            <span className="cod-product-card__brand">
              {product.brand.name}
            </span>
          )}

          {product?.category?.name && (
            <span className="cod-product-card__category">
              {product.category.name}
            </span>
          )}
        </div>

        <Card.Title
          className="cod-product-card__title"
          title={product?.name || "Producto sin nombre"}
        >
          {product?.name || "Producto sin nombre"}
        </Card.Title>

        {!compact &&
          (product?.description ? (
            <Card.Text className="cod-product-card__desc">
              {product.description}
            </Card.Text>
          ) : (
            <div
              className="cod-product-card__desc cod-product-card__desc--empty"
              aria-hidden="true"
            >
              Sin descripcion
            </div>
          ))}

        {!compact && (
          <div className="cod-product-card__footer">
            <Button as={Link} to={detailUrl} className="cod-product-card__btn">
              Ver detalle
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
