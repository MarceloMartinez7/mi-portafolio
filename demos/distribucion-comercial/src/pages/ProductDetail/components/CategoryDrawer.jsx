// src/pages/ProductDetail/components/CategoryDrawer.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiChevronDown, FiChevronRight, FiPlus } from "react-icons/fi";
import Accordion from "../../Products/components/Accordion";
import * as productService from "../../../services/productService";

const CategoryDrawer = ({
  open,
  onOpen,
  onClose,
  categories = [],
  isMobile,
  onGoSubcategory,
  onGoProduct, // opcional
  mode = "inline",
  showTrigger = true,
  drawerClassName = "",
}) => {
  const navigate = useNavigate();

  // controlado / no-controlado
  const controlled = typeof open === "boolean";
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlled ? open : internalOpen;
  const doOpen = () => (controlled ? onOpen?.() : setInternalOpen(true));
  const doClose = () => {
    onClose?.();
    if (!controlled) setInternalOpen(false);
  };
  const doToggle = () => (isOpen ? doClose() : doOpen());

  // acordeón
  const [openCat, setOpenCat] = useState(null);
  const [openSub, setOpenSub] = useState(null);
  const toggleCat = (cat) => {
    setOpenCat((p) => (p === cat.id ? null : cat.id));
    setOpenSub(null);
  };

  // previews
  const [previews, setPreviews] = useState({});
  const [loadingSub, setLoadingSub] = useState(false);

  const pickPreviewFn =
    productService.getProductsBySubcategoryPreview ||
    productService.getProductsBySubcategory ||
    productService.fetchProductsBySubcategory ||
    productService.listProductsBySubcategory ||
    null;

  const toggleSub = async (sub) => {
    setOpenSub((p) => (p === sub.id ? null : sub.id));
    if (!previews[sub.id] && typeof pickPreviewFn === "function") {
      setLoadingSub(true);
      try {
        const items = await pickPreviewFn(sub.id, 4);
        setPreviews((m) => ({ ...m, [sub.id]: items || [] }));
      } catch {
        setPreviews((m) => ({ ...m, [sub.id]: [] }));
      } finally {
        setLoadingSub(false);
      }
    }
  };

  const goToProduct = (p) => {
    if (onGoProduct) {
      onGoProduct(p);
      doClose();
      return;
    }
    const href = `/producto/${p?.slug ?? p?.url_key ?? p?.permalink ?? p?.id ?? p?.productId}`;
    if (!href || href.endsWith("/")) return;
    try {
      navigate(href);
    } catch {
      window.location.assign(href);
    }
    doClose();
  };

  const onSelectSubcategory = (sub) => {
    const cat =
      categories.find((c) => c.id === openCat) ||
      categories.find((c) => (c.subcategories || []).some((s) => s.id === sub.id));
    onGoSubcategory?.(cat, sub);
    doClose();
  };

  // overlay: bloquear scroll + ESC
  const panelRef = useRef(null);
  useEffect(() => {
    if (mode !== "overlay" || !isOpen) return;
    const onKey = (e) => e.key === "Escape" && doClose();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => panelRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, mode]); // eslint-disable-line

  const Trigger = showTrigger ? (
    <div className="cat-trigger-row">
      <button
        type="button"
        className="cat-trigger-btn"
        onClick={doToggle}
        aria-haspopup={mode === "overlay" ? "dialog" : undefined}
        aria-expanded={isOpen}
      >
        <span className="cat-trigger__label">CATEGORÍAS</span>
        <span className="cat-trigger__chev" aria-hidden="true">
          {isOpen ? <FiChevronDown /> : <FiPlus />}
        </span>
      </button>
    </div>
  ) : null;

  if (mode === "inline") {
    return (
      <>
        {Trigger}
        {isOpen && (
          <div className="cat-inline">
            <Accordion
              categories={categories}
              previews={previews}
              loadingSub={loadingSub}
              openCat={openCat}
              openSub={openSub}
              toggleCat={toggleCat}
              toggleSub={toggleSub}
              goToProduct={goToProduct}
              onSelectSubcategory={onSelectSubcategory}
            />
          </div>
        )}
      </>
    );
  }

  if (!isOpen) return Trigger;

  return (
    <>
      {Trigger}
      <div
        className={`cat-drawer ${drawerClassName} is-open`}
        role="dialog"
        aria-modal="true"
        aria-label="Colección"
      >
        <div className="cat-drawer__backdrop" onClick={doClose} />
        <aside
          className="cat-drawer__panel"
          style={{ width: isMobile ? "100%" : 360 }}
          ref={panelRef}
          tabIndex={-1}
        >
          <header className="cat-drawer__header">
            <h3 className="cat-drawer__title">Colección</h3>
            <button type="button" className="cat-drawer__close" onClick={doClose} aria-label="Cerrar">
              ×
            </button>
          </header>
          <div className="cat-drawer__body">
            <Accordion
              categories={categories}
              previews={previews}
              loadingSub={loadingSub}
              openCat={openCat}
              openSub={openSub}
              toggleCat={toggleCat}
              toggleSub={toggleSub}
              goToProduct={goToProduct}
              onSelectSubcategory={onSelectSubcategory}
            />
          </div>
        </aside>
      </div>
    </>
  );
};

export default CategoryDrawer;
