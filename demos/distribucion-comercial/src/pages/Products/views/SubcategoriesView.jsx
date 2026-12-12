// src/pages/Products/views/SubcategoriesView.jsx
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { FiChevronRight, FiGrid, FiList } from "react-icons/fi";
import Accordion from "../components/Accordion";

const getProductsCountBySubcategory = (allProducts, subcategory) =>
  (allProducts || []).filter((product) => {
    const ps = product.subcategory;
    return (
      (ps && typeof ps === "object" && ps.id === subcategory.id) ||
      (ps && typeof ps === "string" && ps === subcategory.id) ||
      (ps && typeof ps === "object" && ps._id === subcategory.id)
    );
  }).length;

const SubcategoriesView = ({
  category,
  categories = [],
  allProducts,
  previews,
  loadingSub,
  openCat,
  openSub,
  mobileCatsOpen,
  setMobileCatsOpen,
  toggleCat,
  toggleSub,
  goToProduct,
  onSelectSubcategory,
  onShowAllProducts,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Vista conmutable (grid/list) recordada en URL y localStorage
  const [subcView, setSubcView] = useState(() => {
    const fromUrl = (searchParams.get("subcView") || searchParams.get("view") || "").toLowerCase();
    const fromStorage = (typeof window !== "undefined" && localStorage.getItem("subcView")) || "";
    const v = fromUrl || fromStorage;
    return v === "list" ? "list" : "grid";
  });

  useEffect(() => {
    try {
      localStorage.setItem("subcView", subcView);
    } catch {
      // La vista elegida puede funcionar aunque no se pueda persistir.
    }
    const p = new URLSearchParams(searchParams);
    p.set("subcView", subcView);
    setSearchParams(p, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subcView]);

  // --- FIX DEL ACORDEÓN ---
  // Abre la categoría activa SOLO una vez por cada category.id.
  // No dependas de openCat ni de toggleCat para no pelear con los clics del usuario.
  const openedForCatRef = useRef(null);
  useEffect(() => {
    if (!category?.id) return;
    if (openedForCatRef.current === category.id) return; // ya inicializado para esta categoría
    if (openCat == null || openCat === undefined) {
      // toggleCat espera un objeto (usamos sólo id)
      if (typeof toggleCat === "function") toggleCat({ id: category.id });
    }
    openedForCatRef.current = category.id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id]);

  const subCount = category?.subcategories?.length || 0;

  const handleShowAll = () => {
    if (typeof onShowAllProducts === "function") {
      onShowAllProducts();
    }
  };

  return (
    <div className="products-subcats">
      <div className="products-header">
        <h1>{category.name}</h1>
        <p>Selecciona una subcategoría o ve todos los productos</p>
        <button onClick={handleShowAll} className="view-all-in-category-btn">
          Ver Todos
        </button>
      </div>

      {/* Controles (conteo + toggle vista) */}
      <div className="products-controls">
        <div className="results-count">
          {subCount} subcategoría{subCount === 1 ? "" : "s"}
        </div>
        <div className="controls-right">
          <div className="view-toggle" role="tablist" aria-label="Cambiar vista">
            <button
              type="button"
              className={`toggle-btn ${subcView === "grid" ? "active" : ""}`}
              onClick={() => setSubcView("grid")}
              aria-pressed={subcView === "grid"}
              title="Vista de cuadrícula"
            >
              <FiGrid size={18} />
            </button>
            <button
              type="button"
              className={`toggle-btn ${subcView === "list" ? "active" : ""}`}
              onClick={() => setSubcView("list")}
              aria-pressed={subcView === "list"}
              title="Vista de lista"
            >
              <FiList size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="subcat-layout left">
        {/* Sidebar escritorio */}
        <aside className="subcat-sidebar desktop-only">
          <h3 className="subcat-heading">Colección</h3>
          <Accordion
            categories={categories.length ? categories : [category]}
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

        {/* Toggle móvil */}
        <div className="mobile-cat-block mobile-only">
          <button
            className={`mobile-cat-toggle ${mobileCatsOpen ? "open" : ""}`}
            onClick={() => setMobileCatsOpen((o) => !o)}
          >
            <span>CATEGORÍAS</span>
            {mobileCatsOpen ? "-" : "+"}
          </button>
          <div className={`mobile-cat-panel ${mobileCatsOpen ? "open" : ""}`}>
            <div className="mobile-accordion">
              <Accordion
                categories={categories.length ? categories : [category]}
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
          </div>
        </div>

        {/* Grid / Lista de subcategorías */}
        <div
          className={`subcategories-grid ${
            subcView === "list" ? "subcategories-list" : "subcategories-grid--compact"
          }`}
        >
          {(category.subcategories || []).map((subcategory, idx) => {
            const productCount = getProductsCountBySubcategory(allProducts, subcategory);
            return (
              <div
                key={subcategory.id}
                className={`subcategory-card subc subc--sm ${subcView === "list" ? "subc--row" : ""}`}
                role="button"
                onClick={() => onSelectSubcategory(subcategory)}
              >
                {subcView === "grid" && (
                  <div className="subc__bar">
                    <span className="subc__more">
                      Más detalles <FiChevronRight aria-hidden />
                    </span>
                  </div>
                )}

                <div className="subc__body">
                  <div className="subc__index">{String(idx + 1).padStart(2, "0")}</div>
                  <h3 className="subc__title">{subcategory.name}</h3>
                  <div className="subc__image">
                    {subcategory.imageUrl ? (
                      <img
                        src={subcategory.imageUrl}
                        alt={subcategory.name}
                        loading="lazy"
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                    ) : (
                      <div className="subc__img-fallback">Sin imagen</div>
                    )}
                  </div>
                </div>

                <div className="subc__footer">
                  <span className="subc__count">
                    {productCount} {productCount === 1 ? "producto" : "productos"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SubcategoriesView;
