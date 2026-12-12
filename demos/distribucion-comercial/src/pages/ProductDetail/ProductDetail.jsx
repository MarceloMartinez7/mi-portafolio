import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import useRevealBySelector from "../../hooks/useRevealBySelector";
import useMediaQuery from "./hooks/useMediaQuery";
import CategorySidebar from "./components/CategorySidebar";
import useProductDetail from "./hooks/useProductDetail";
import { formatFirebaseUrl } from "./utils/productDetailUtils";

import Loading from "../../components/Loading/Loading";
import ProductCard from "../../components/ProductCard/ProductCard";

import MediaGallery from "./components/MediaGallery";
import ImageModal from "./components/ImageModal";
import BrandBadge from "./components/BrandBadge";
import InfoSection from "./components/InfoSection";
import CategoryDrawer from "./components/CategoryDrawer";

import "./ProductDetail.css";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isMobile = useMediaQuery("(max-width: 768px)");
  const isDesktop = useMediaQuery("(min-width: 1200px)");

  const {
    loading,
    error,
    product,
    images,
    specsRows,
    descriptionText,
    pdfFiles,              // Viene del hook; se usa como último fallback
    brandLogos,
    categories,
    relatedProducts,
    relatedLoading,
    relatedError,
  } = useProductDetail(id);

  // Helpers locales para PDFs
  const baseUrl = (u) => {
    try {
      const url = new URL(u);
      url.searchParams.delete("token");
      return decodeURIComponent(url.origin + url.pathname);
    } catch {
      return u || "";
    }
  };

  const normalizePdfList = () => {
    // 1) Preferir pdfsMeta (con 'name' guardado en Firestore)
    if (Array.isArray(product?.pdfsMeta) && product.pdfsMeta.length) {
      return product.pdfsMeta
        .map((p, i) => ({ url: p?.url || "", name: p?.name || "", order: i }))
        .filter((x) => !!x.url);
    }

    // 2) Fallback: array de strings 'pdfs'
    if (Array.isArray(product?.pdfs) && product.pdfs.length) {
      return product.pdfs
        .map((u, i) => ({ url: u, name: "", order: i }))
        .filter((x) => !!x.url);
    }

    // 3) Fallback legacy: 'pdfFile' único
    if (product?.pdfFile) {
      return [{ url: product.pdfFile, name: "", order: 0 }];
    }

    // 4) Último recurso: lo que venga del hook (objetos o strings)
    if (Array.isArray(pdfFiles) && pdfFiles.length) {
      return pdfFiles
        .map((it, i) =>
          typeof it === "string"
            ? { url: it, name: "", order: i }
            : { url: it?.url || "", name: it?.name || "", order: i }
        )
        .filter((x) => !!x.url);
    }

    return [];
  };

  // Normaliza y deduplica por URL sin token
  const normalizedPdfs = (() => {
    const list = normalizePdfList();
    const seen = new Set();
    const out = [];
    for (const it of list) {
      const key = baseUrl(it.url);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(it);
      }
    }
    return out;
  })();

  // UI local
  const [catsOpen, setCatsOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);

  // Carrusel relacionados
  const relTrackRef = useRef(null);
  const [relShowArrows, setRelShowArrows] = useState(false);

  useRevealBySelector([
    ".product-detail-container .media",
    ".product-detail-container .product-title",
    ".product-detail-container .price-row",
    ".product-detail-container .buy-actions",
    ".product-detail-container .specs",
    ".product-detail-container .related-products",
    ".product-detail-container .related-products .product-card",
  ]);

  // Mostrar/ocultar flechas según overflow
  useEffect(() => {
    const track = relTrackRef.current;
    if (!track) return;
    const check = () => setRelShowArrows(track.scrollWidth > track.clientWidth + 4);
    check();
    const onResize = () => check();
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(check);
    ro.observe(track);
    return () => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, [relatedProducts]);

  const scrollRelated = (dir) => {
    const el = relTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.9), behavior: "smooth" });
  };

  const openImageModal = (index) => {
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };
  const closeImageModal = () => setShowImageModal(false);

  // Navegación desde categorías
  const goToCategory = (cat) => {
    navigate(`/productos?categoria=${encodeURIComponent(cat.id)}`);
    window.scrollTo({ top: 0, behavior: "auto" });
    setCatsOpen(false);
  };
  const goToSubcategory = (cat, sub) => {
    const params = new URLSearchParams();
    params.set("categoria", cat.id);
    params.set("subcategoria", sub.id);
    navigate(`/productos?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "auto" });
    setCatsOpen(false);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="product-detail-error">
        <p>{error}</p>
        <Link to="/productos" className="back-button">Volver a productos</Link>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="product-detail-error">
        <p>Producto no encontrado.</p>
        <Link to="/productos" className="back-button">Volver a productos</Link>
      </div>
    );
  }

  // Mostrar todos los SKUs si existe arreglo; si no, el SKU único
  const skuList = Array.isArray(product.skus) && product.skus.length
    ? product.skus.join(", ")
    : (product.sku || "N/A");

  return (
    <div className="product-detail-container">
      <nav className="breadcrumb" aria-label="breadcrumb">
        <Link to="/">Inicio</Link> &gt;
        <Link to="/productos">Productos</Link> &gt;
        <span>{product.name}</span>
      </nav>

      {!isDesktop && (
        <CategoryDrawer
          mode="inline"                     // Abre hacia abajo
          showTrigger                       // Botón único
          open={catsOpen}                   // Controlado
          onOpen={() => setCatsOpen(true)}  // Necesario
          onClose={() => setCatsOpen(false)}
          categories={categories}
          isMobile={isMobile}
          onGoCategory={goToCategory}
          onGoSubcategory={goToSubcategory}
        />
      )}

      {/* Layout principal con sidebar fijo en desktop */}
      <div className="product-detail-layout">
        {isDesktop && (
          <CategorySidebar
            categories={categories}
            onGoCategory={goToCategory}
            onGoSubcategory={goToSubcategory}
          />
        )}

        {/* Contenido (galería + info) */}
        <div className="product-detail-content">
          {/* Izquierda: imágenes */}
          <div className="product-images">
            <h1 className="left-column-title">{product.name}</h1>
            <MediaGallery
              productName={product.name}
              images={images}
              isMobile={isMobile}
              currentIndex={currentImageIndex}
              onChangeIndex={setCurrentImageIndex}
              onOpenModal={openImageModal}
            />
          </div>

          {/* Derecha: info */}
          <div className="product-info">
            <div className="info-card">
              <BrandBadge brandLogos={brandLogos} brandText={product.brand} />
              <h1 className="product-title">{product.name}</h1>

              <div className="product-meta">
                <span className="product-sku">SKU: {skuList}</span>
                <span className={`availability-status ${product.available ? "available" : "unavailable"}`}>
                  {product.available ? "Disponible" : "No disponible"}
                </span>
              </div>
            </div>

            <InfoSection
              isMobile={isMobile}
              productName={product.name}
              descriptionText={descriptionText}
              specsRows={specsRows}
              pdfFiles={normalizedPdfs}
              // Pasar objetos con {url, title, type, order} si existen
              videos={
                Array.isArray(product.videosMeta) && product.videosMeta.length
                  ? product.videosMeta
                  : product.videos || []
              }
              // Compatibilidad por si existe videoUrls en documentos antiguos
              videoUrls={product.videoUrls || []}
            />
          </div>
        </div>
      </div>

      {/* Modal de imagen */}
      <ImageModal
        open={showImageModal}
        images={images.map(formatFirebaseUrl)}
        index={currentImageIndex}
        productName={product.name}
        onClose={closeImageModal}
        onPrev={() => setCurrentImageIndex((i) => (i === 0 ? images.length - 1 : i - 1))}
        onNext={() => setCurrentImageIndex((i) => (i + 1) % images.length)}
        onJump={(idx) => setCurrentImageIndex(idx)}
      />

      {/* Relacionados */}
      <div className="product-related">
        <h2>Productos relacionados</h2>
        {relatedLoading && <div className="related-loading">Cargando relacionados…</div>}
        {relatedError && !relatedLoading && <div className="related-error">{relatedError}</div>}

        {!relatedLoading && !relatedError && (relatedProducts?.length ? (
          <div className="related-scroller">
            {relShowArrows && (
              <button className="rel-nav rel-prev" onClick={() => scrollRelated(-1)} aria-label="Ver anteriores" type="button">‹</button>
            )}
            <div className="related-products">
              <div className="related-track" ref={relTrackRef} aria-label="Productos relacionados (deslizable)">
                {relatedProducts.map((p) => (
                  <div className="related-card" key={p.id}>
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>
            {relShowArrows && (
              <button className="rel-nav rel-next" onClick={() => scrollRelated(1)} aria-label="Ver siguientes" type="button">›</button>
            )}
          </div>
        ) : (
          <p className="related-empty">Próximamente: productos relacionados</p>
        ))}
      </div>
    </div>
  );
};

export default ProductDetail;