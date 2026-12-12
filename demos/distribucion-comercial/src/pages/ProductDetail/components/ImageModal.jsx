// src/pages/ProductDetail/components/ImageModal.jsx
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { formatFirebaseUrl } from "../utils/productDetailUtils";

const ImageModal = ({
  open,
  images = [],
  index = 0,
  productName = "",
  onClose,
  onPrev,
  onNext,
  onJump,
}) => {
  // Bloquear scroll del fondo y evitar efectos de transform en ancestros
  useEffect(() => {
    if (!open) return;
    const y = window.scrollY || 0;
    document.body.dataset.scrollY = String(y);
    document.body.style.position = "fixed";
    document.body.style.top = `-${y}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.classList.add("has-modal"); // para CSS de hardening

    return () => {
      document.body.classList.remove("has-modal");
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      window.scrollTo(0, Number(document.body.dataset.scrollY || 0));
      delete document.body.dataset.scrollY;
    };
  }, [open]);

  if (!open) return null;

  const modal = (
    <div className="image-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} type="button">×</button>

        <div className="modal-image-container">
          <img
            src={formatFirebaseUrl(images[index])}
            alt={`${productName} - Imagen ${index + 1}`}
          />

          {images.length > 1 && (
            <>
              <button className="modal-nav-btn modal-prev-btn" onClick={onPrev} type="button">‹</button>
              <button className="modal-nav-btn modal-next-btn" onClick={onNext} type="button">›</button>

              <div className="modal-image-indicators">
                {images.map((_, i) => (
                  <button
                    key={i}
                    className={`modal-indicator ${i === index ? "active" : ""}`}
                    onClick={() => onJump(i)}
                    aria-label={`Ir a imagen ${i + 1}`}
                    type="button"
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="image-counter">Imagen {index + 1} de {images.length || 1}</div>
      </div>
    </div>
  );

  // Portal → fuera de .product-detail-container
  return createPortal(modal, document.body);
};

export default ImageModal;
