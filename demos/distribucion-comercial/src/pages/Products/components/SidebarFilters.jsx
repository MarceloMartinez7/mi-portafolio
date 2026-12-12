// src/pages/Products/components/SidebarFilters.jsx
import { useEffect, useState } from "react";
import { FiMinus, FiPlus, FiSearch, FiX } from "react-icons/fi";
import Accordion from "./Accordion";

const SidebarFilters = ({
  // búsqueda (del padre)
  searchTerm,
  onSearchChange,
  onClearSearch,
  onClearFilters,
  onShowAll, // opcional
  // acordeón
  categories,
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
}) => {
  // ---- estado local para evitar navegar/scroll mientras tipeas o borras
  const [draft, setDraft] = useState(searchTerm ?? "");

  // si el padre cambia searchTerm desde fuera, sincroniza el input
  useEffect(() => {
    setDraft(searchTerm ?? "");
  }, [searchTerm]);

  const handleSubmit = (e) => {
    e.preventDefault(); // no recargar ni mover la página
    onSearchChange?.(draft.trim());
  };

  const handleClearClick = () => {
    setDraft("");           // limpia visual
    onClearSearch?.();      // deja que el padre limpie su estado/URL
  };

  return (
    <aside className="products-sidebar">
      {/* === FILTROS — tarjeta === */}
      <div className="filter-card">
        <h3>Filtrar Productos</h3>

        <div className="filter-stack">
          {/* Search: ahora es un <form> para capturar Enter sin navegar */}
          <form className="search-pill" onSubmit={handleSubmit} role="search">
            <FiSearch className="icon-left" aria-hidden />
            <input
              type="text"
              placeholder="Buscar por nombre, marca o SKU…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Buscar productos"
              autoComplete="off"
            />
            {draft ? (
              <button
                type="button"
                className="pill-clear"
                onClick={handleClearClick}
                aria-label="Limpiar búsqueda"
                title="Limpiar"
              >
                <FiX />
              </button>
            ) : null}
          </form>

          <button
            type="button"
            onClick={onClearFilters}
            className="btn--pill btn--ghost"
            aria-label="Limpiar filtros"
            title="Limpiar filtros"
          >
            Limpiar Filtros
          </button>

          {onShowAll && (
            <button
              type="button"
              onClick={onShowAll}
              className="btn--pill btn--primary"
            >
              Ver Todos
            </button>
          )}
        </div>
      </div>

      {/* === ACORDEÓN EN MÓVIL (toggle) === */}
      <div className="mobile-cat-block mobile-only">
        <button
          type="button"
          className={`mobile-cat-toggle ${mobileCatsOpen ? "open" : ""}`}
          onClick={() => setMobileCatsOpen((o) => !o)}
          aria-expanded={mobileCatsOpen}
          aria-controls="mobile-accordion-panel"
        >
          <span>Categorías</span>
          {mobileCatsOpen ? <FiMinus /> : <FiPlus />}
        </button>

        <div
          id="mobile-accordion-panel"
          className={`mobile-cat-panel ${mobileCatsOpen ? "open" : ""}`}
        >
          <div className="mobile-accordion">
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
        </div>
      </div>

      {/* === ACORDEÓN EN DESKTOP (siempre visible) === */}
      <div className="sidebar-accordion desktop-only">
        <h3 className="subcat-heading">Colección</h3>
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
  );
};

export default SidebarFilters;
