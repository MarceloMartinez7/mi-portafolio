// src/components/ProductCard/ProductCard.jsx
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import "./ProductCard.css";

const ProductCard = ({ product, view = "grid" }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [ratioClass, setRatioClass] = useState("square");
  const imgRef = useRef(null);

  // Normaliza arreglo de imágenes
  const productImages = useMemo(() => {
    if (!product?.images || product.images.length === 0) {
      return ["/demos/distribucion-comercial/demo-assets/product-1.svg"];
    }
    return Array.isArray(product.images) ? product.images : [product.images];
  }, [product]);

  const currentImage = imageError
    ? "/demos/distribucion-comercial/demo-assets/product-1.svg"
    : productImages[currentImageIndex];

  const isAvailable = product?.available === true;

  // ====== Brand robusto ======
  const pickLabel = useCallback((obj) => {
    if (!obj) return null;
    if (typeof obj === "string") return obj.trim() || null;
    if (Array.isArray(obj)) {
      const labels = obj.map(pickLabel).filter(Boolean);
      return labels.length ? labels.join(", ") : null;
    }
    if (typeof obj === "object") {
      const cands = [
        obj.name,
        obj.label,
        obj.title,
        obj.brand,
        obj.marca,
        obj.displayName,
      ];
      for (const c of cands) {
        if (typeof c === "string" && c.trim()) return c.trim();
      }
      if (typeof obj.name === "string" && obj.name.trim()) return obj.name.trim();
      if (typeof obj.label === "string" && obj.label.trim()) return obj.label.trim();
    }
    return null;
  }, []);

  const brandLabel = useMemo(() => {
    const p = product || {};
    const raw =
      p.brand ??
      p.brandName ??
      p.marca ??
      p.Brand ??
      p.Marca ??
      p.manufacturer ??
      p.fabricante ??
      p.make ??
      p.brands ??
      null;
    return pickLabel(raw);
  }, [product, pickLabel]);

  // Si cambia de producto, resetea índices/errores
  useEffect(() => {
    setCurrentImageIndex(0);
    setImageError(false);
  }, [product?.id]);

  // Avanza entre imágenes si una falla; si no hay más, usa placeholder
  const handleImageError = () => {
    if (currentImageIndex < productImages.length - 1) {
      setCurrentImageIndex((i) => i + 1);
      setImageError(false);
    } else {
      setImageError(true);
      setImageLoading(false);
    }
  };

  // Clasifica la relación de aspecto
  const classifyRatio = (w, h) => {
    if (!w || !h) return "square";
    const r = w / h;
    return r > 1.15 ? "landscape" : r < 0.85 ? "portrait" : "square";
  };

  const handleImageLoad = (e) => {
    setImageLoading(false);
    const w = e?.target?.naturalWidth || imgRef.current?.naturalWidth || 0;
    const h = e?.target?.naturalHeight || imgRef.current?.naturalHeight || 0;
    setRatioClass(classifyRatio(w, h));
  };

  // Solo reaccionar cuando cambia el SRC de la imagen (no por vista)
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImageLoading(false); // cacheada
      setRatioClass(classifyRatio(el.naturalWidth, el.naturalHeight));
    } else {
      setImageLoading(true);  // fade-in al cargar
      setRatioClass("square"); // valor seguro por defecto
    }
  }, [currentImage]);

  return (
    <article className={`product-card ${view === "list" ? "list" : "grid"}`}>
      <div className={`product-image-wrap ratio-${ratioClass}`}>
        <Link
          to={`/producto/${product?.id}`}
          className="image-link"
          aria-label={`Ver ${product?.name || "Producto"}`}
        >
          <img
            ref={imgRef}
            src={currentImage}
            alt={product?.name || "Producto"}
            className={`product-image ${imageLoading ? "is-loading" : "is-ready"}`}
            onError={handleImageError}
            onLoad={handleImageLoad}
            decoding="async"
            loading="lazy"
          />
        </Link>

        {productImages.length > 1 && !imageError && (
          <div className="image-counter">
            {currentImageIndex + 1}/{productImages.length}
          </div>
        )}

        {!isAvailable && <div className="out-of-stock-badge">Agotado</div>}
      </div>

      <div className="product-info">
        <h3 className="product-name">
          <Link to={`/producto/${product?.id}`}>{product?.name}</Link>
        </h3>

        {/* === Marca + SKU + Estado en la MISMA FILA === */}
        <div className="product-brand">
          {brandLabel && <span className="brand-chip">{brandLabel}</span>}
          {product?.sku && <span className="sku-chip">SKU: {product.sku}</span>}
          <span
            className={`stock-status ${isAvailable ? "in-stock" : "out-of-stock"}`}
            title={isAvailable ? "Disponible" : "Agotado"}
          >
            {isAvailable ? "Disponible" : "Agotado"}
          </span>
        </div>

        {/* meta ahora queda para rating (si existe) */}
        <div className="product-meta">
          {typeof product?.rating === "number" && (
            <div className="rating" aria-label={`Rating ${product.rating} de 5`}>
              <span className="stars">
                {"★".repeat(Math.round(product.rating)) +
                  "☆".repeat(5 - Math.round(product.rating))}
              </span>
              <span className="rating-count">({product?.ratingCount || 0})</span>
            </div>
          )}
        </div>

        {product?.description && (
          <div className="product-description">
            <p>
              {product.description.length > 120
                ? product.description.slice(0, 120) + "…"
                : product.description}
            </p>
          </div>
        )}
        {/* Botón de "Ver detalles" eliminado */}
      </div>
    </article>
  );
};

export default ProductCard;
