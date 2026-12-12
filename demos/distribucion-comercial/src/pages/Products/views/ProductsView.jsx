// src/pages/Products/views/ProductsView.jsx
import { FiGrid, FiList } from "react-icons/fi";
import SidebarFilters from "../components/SidebarFilters";
import "../Products.css";

const ProductsView = (props) => {
  const {
    title, subtitle, showClearSearch, onClearSearch,
    // sidebar
    searchTerm, onSearchChange, onClearFilters, onShowAll,
    categories, previews, loadingSub, openCat, openSub,
    mobileCatsOpen, setMobileCatsOpen, toggleCat, toggleSub,
    goToProduct, onSelectSubcategory,
    // controles
    sortOption, onSortChange, cardsView, setCardsView,
    // listado
    products = [], ProductCard,
  } = props;

  const plural = products.length !== 1;

  return (
    <div className="products-page">{/* <- NECESARIO para que apliquen las reglas */}
      <div className="products-header">
        <h1>{title}</h1>
        <p>{subtitle}</p>
        {showClearSearch && (
          <button onClick={onClearSearch} className="clear-search-btn">
            Limpiar búsqueda
          </button>
        )}
      </div>

      <div className="products-container">
        <SidebarFilters
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          onClearSearch={onClearSearch}
          onClearFilters={onClearFilters}
          onShowAll={onShowAll}
          categories={categories}
          previews={previews}
          loadingSub={loadingSub}
          openCat={openCat}
          openSub={openSub}
          mobileCatsOpen={mobileCatsOpen}
          setMobileCatsOpen={setMobileCatsOpen}
          toggleCat={toggleCat}
          toggleSub={toggleSub}
          goToProduct={goToProduct}
          onSelectSubcategory={onSelectSubcategory}
        />

        <main className="products-main">
          <div className="products-controls">
            <div className="results-count">
              {products.length} producto{plural ? "s" : ""} encontrado{plural ? "s" : ""}
            </div>

            <div className="controls-right">
              <label className="sort">
                Ordenar por:&nbsp;
                <select
                  value={sortOption}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="sort-select"
                >
                  <option value="name-asc">Nombre (A–Z)</option>
                  <option value="name-desc">Nombre (Z–A)</option>
                  <option value="brand-asc">Marca (A–Z)</option>
                  <option value="brand-desc">Marca (Z–A)</option>
                  <option value="recent">Más recientes</option>
                </select>
              </label>

              <div className="view-toggle" role="tablist" aria-label="Cambiar vista">
                <button
                  type="button"
                  className={`toggle-btn ${cardsView === "grid" ? "active" : ""}`}
                  onClick={() => setCardsView("grid")}
                  aria-pressed={cardsView === "grid"}
                  title="Vista de cuadrícula"
                >
                  <FiGrid size={18} />
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${cardsView === "list" ? "active" : ""}`}
                  onClick={() => setCardsView("list")}
                  aria-pressed={cardsView === "list"}
                  title="Vista de lista"
                >
                  <FiList size={18} />
                </button>
              </div>
            </div>
          </div>

          {products.length > 0 ? (
            <div key={cardsView} className={cardsView === "grid" ? "products-grid" : "products-list"}>
              {products.map((p) => (
                <ProductCard key={`${p.id}-${cardsView}`} product={p} view={cardsView} />
              ))}
            </div>
          ) : (
            <div className="no-products">
              <h3>No se encontraron productos</h3>
              <p>Intenta ajustar tus filtros de búsqueda</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductsView;
