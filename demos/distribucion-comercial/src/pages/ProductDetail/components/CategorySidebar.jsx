// src/pages/ProductDetail/components/CategorySidebar.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Accordion from "../../Products/components/Accordion";
import * as productService from "../../../services/productService";

const CategorySidebar = ({
  categories = [],
  onGoSubcategory,
  onGoProduct, // opcional
}) => {
  const navigate = useNavigate();

  const [openCat, setOpenCat] = useState(null);
  const [openSub, setOpenSub] = useState(null);
  const [previews, setPreviews] = useState({});
  const [loadingSub, setLoadingSub] = useState(false);

  const pickPreviewFn =
    productService.getProductsBySubcategoryPreview ||
    productService.getProductsBySubcategory ||
    productService.fetchProductsBySubcategory ||
    productService.listProductsBySubcategory ||
    null;

  const toggleCat = (cat) => {
    setOpenCat((p) => (p === cat.id ? null : cat.id));
    setOpenSub(null);
  };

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
    if (onGoProduct) return onGoProduct(p); // respeta handler del padre
    const href = `/producto/${p?.slug ?? p?.url_key ?? p?.permalink ?? p?.id ?? p?.productId}`;
    if (!href || href.endsWith("/")) return;
    try {
      navigate(href);                     // SPA
    } catch {
      window.location.assign(href);       // fallback full reload
    }
  };

  const onSelectSubcategory = (sub) => {
    const cat =
      categories.find((c) => c.id === openCat) ||
      categories.find((c) => (c.subcategories || []).some((s) => s.id === sub.id));
    onGoSubcategory?.(cat, sub);
  };

  return (
    <aside className="category-sidebar" aria-label="Colección">
      <div className="category-sidebar__header">
        <h3>Colección</h3>
      </div>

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
    </aside>
  );
};

export default CategorySidebar;
