// src/pages/ProductDetail/components/MediaGallery.jsx
import ImageZoom from "../../../components/ImageZoom/ImageZoom";
import { formatFirebaseUrl } from "../utils/productDetailUtils";

const MediaGallery = ({
  productName,
  images = [],
  isMobile,
  currentIndex,
  onChangeIndex,
  onOpenModal,
}) => {
  const hasImages = Array.isArray(images) && images.length > 0;
  const currentImage = hasImages ? formatFirebaseUrl(images[currentIndex]) : "/demos/distribucion-comercial/demo-assets/product-1.svg";

  const prev = (e) => {
    e?.stopPropagation?.();
    if (!hasImages) return;
    onChangeIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  };
  const next = (e) => {
    e?.stopPropagation?.();
    if (!hasImages) return;
    onChangeIndex((i) => (i + 1) % images.length);
  };

  return (
    <div className="main-image-container">
      <div className="main-image" role="button" aria-label="Ampliar imagen" tabIndex={0}>
        <ImageZoom
          src={currentImage}
          alt={productName}
          zoomScale={isMobile ? 1.5 : 1.8}
          lensSize={isMobile ? 80 : 120}
          paneWidth={isMobile ? 280 : 360}
          paneHeight={isMobile ? 280 : 360}
          onClick={() => onOpenModal(currentIndex)}
        />

        {hasImages && images.length > 1 && (
          <>
            <button className="image-nav-btn prev-btn" onClick={prev} aria-label="Imagen anterior" type="button">‹</button>
            <button className="image-nav-btn next-btn" onClick={next} aria-label="Imagen siguiente" type="button">›</button>

            <div className="image-indicators">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`indicator ${index === currentIndex ? "active" : ""}`}
                  onClick={(e) => { e.stopPropagation(); onChangeIndex(index); }}
                  aria-label={`Ver imagen ${index + 1}`}
                  type="button"
                />
              ))}
            </div>
          </>
        )}
      </div>

      {hasImages && images.length > 1 && (
        <div className="image-thumbnails" aria-label="Miniaturas">
          {images.map((img, index) => {
            const url = formatFirebaseUrl(img);
            return (
              <div
                key={index}
                className={`thumbnail ${currentIndex === index ? "active" : ""}`}
                onClick={() => onChangeIndex(index)}
                role="button"
                tabIndex={0}
                aria-label={`Cambiar a miniatura ${index + 1}`}
              >
                <img
                  src={url}
                  alt={`Vista ${index + 1} de ${productName}`}
                  onError={(e) => (e.currentTarget.src = "/demos/distribucion-comercial/demo-assets/product-1.svg")}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
