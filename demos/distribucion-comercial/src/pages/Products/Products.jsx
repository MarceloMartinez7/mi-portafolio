// src/pages/Products/Products.jsx
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  getProducts,
  getProductsBySubcategory,
  normalizeSKU,
} from "../../services/productService";
import { getCategoriesWithSubcategories } from "../../services/categoryService";

import useRevealBySelector from "../../hooks/useRevealBySelector";
import Loading from "../../components/Loading/Loading";
import ProductCard from "../../components/ProductCard/ProductCard"; // usado en ProductsView

import { filterProducts, sortProducts } from "./utils/sortAndFilter";
import { buildPreviewFromState, fetchPreviewIfEmpty } from "./utils/previews";

import ScrollToTopOnChange from "./components/ScrollToTopOnChange";
import CategoriesView from "./views/CategoriesView";
import SubcategoriesView from "./views/SubcategoriesView";
import ProductsView from "./views/ProductsView";

const PRODUCT_DETAIL_BASE = "/producto";

const Products = () => {
  // ===== Datos base =====
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // ===== UI =====
  const [sortOption, setSortOption] = useState("name-asc"); // A–Z

  // 🧠 cardsView con memoria de preferencia del usuario (fallback: 'list')
  const [cardsView, setCardsView] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cardsView");
      if (saved === "grid" || saved === "list") return saved;
    }
    return "list";
  });
  const rememberCardsView = (mode) => {
    setCardsView(mode);
    try {
      localStorage.setItem("cardsView", mode);
    } catch {
      // La preferencia de vista no es crítica si localStorage falla.
    }
  };

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ===== Navegación/URL =====
  const [viewMode, setViewMode] = useState("categories"); // 'categories' | 'subcategories' | 'products'
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // ===== Acordeón =====
  const [openCat, setOpenCat] = useState(null);
  const [openSub, setOpenSub] = useState(null);
  const [previews, setPreviews] = useState({});
  const [loadingSub, setLoadingSub] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Animaciones al entrar
  useRevealBySelector(
    [
      ".products-page .products-header",
      ".products-page .filters-bar",
      ".products-page .categories-grid",
      ".products-page .subcategories-grid",
      ".products-page .products-grid",
      ".products-page .products-grid .product-card",
    ],
    { debug: false }
  );

  // ===== Carga inicial =====
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [p, c] = await Promise.all([getProducts(), getCategoriesWithSubcategories()]);
        setProducts(p || []);
        setCategories(c || []);
        setError(null);
      } catch (e) {
        console.error(e);
        setError("No se pudieron cargar los productos. Intenta nuevamente.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ===== Derivar navegación desde URL =====
  useEffect(() => {
    const q = searchParams.get("search") || "";
    const catId = searchParams.get("categoria");
    const subId = searchParams.get("subcategoria");
    const explicitView = searchParams.get("view");

    setSearchTerm(q);

    if (categories && categories.length) {
      const cat = categories.find((c) => c.id === catId) || null;
      const sub = cat ? (cat.subcategories || []).find((s) => s.id === subId) || null : null;

      setSelectedCategory(cat);
      setSelectedSubcategory(sub);

      if (q) setViewMode("products");
      else if (cat && sub) setViewMode("products");
      else if (cat && !sub) setViewMode("subcategories");
      else if (explicitView === "products") setViewMode("products");
      else setViewMode("categories");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, categories?.length]);

  // ===== Filtrado + Ordenamiento =====
  const filteredProducts = useMemo(() => {
    const base = filterProducts({
      products,
      searchTerm,
      viewMode,
      selectedCategory,
      selectedSubcategory,
      normalizeSKU,
    });
    return sortProducts(base, sortOption);
  }, [products, searchTerm, viewMode, selectedCategory, selectedSubcategory, sortOption]);

  // ===== Handlers de URL =====
  const setParamAndScrollTop = (mutate) => {
    const p = new URLSearchParams(searchParams);
    mutate(p);
    setSearchParams(p);
    window.scrollTo({ top: 0, behavior: "auto" });
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  };

  const handleCategorySelect = (category) =>
    setParamAndScrollTop((p) => {
      p.set("categoria", category.id);
      p.delete("subcategoria");
      p.delete("search");
      p.delete("view");
    });

  // ✅ Corrige el categoryId de la subcategoría (busca en categories si no viene)
  const handleSubcategorySelect = (subcategory) =>
    setParamAndScrollTop((p) => {
      let catId =
        subcategory.categoryId ||
        (subcategory.category && (subcategory.category.id || subcategory.category)) ||
        null;

      if (!catId && categories?.length) {
        const owner = categories.find((c) =>
          (c.subcategories || []).some((s) => s.id === subcategory.id)
        );
        if (owner) catId = owner.id;
      }

      if (catId) p.set("categoria", catId);
      p.set("subcategoria", subcategory.id);
      p.delete("search");
      p.set("view", "products"); // forzamos la vista de productos
    });

  const handleShowAllProducts = () =>
    setParamAndScrollTop((p) => {
      p.delete("categoria");
      p.delete("subcategoria");
      p.delete("search");
      p.set("view", "products");
    });

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    setParamAndScrollTop((p) => {
      if (val) {
        p.set("search", val);
        p.delete("categoria");
        p.delete("subcategoria");
        p.set("view", "products");
      } else {
        p.delete("search");
        p.delete("view");
      }
    });
  };

  const clearSearch = () => handleSearchChange("");

  // 🔧 Limpiar TODO (búsqueda, cat/subcat, acordeones, sort, URL)
  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setOpenCat(null);
    setOpenSub(null);
    setMobileCatsOpen(false);
    setSortOption("name-asc");
    setParamAndScrollTop((p) => {
      p.delete("search");
      p.delete("categoria");
      p.delete("subcategoria");
      p.set("view", "products"); // mostrar todos los productos
    });
  };

  const goToProduct = (p) => {
    if (!p?.id) return;
    navigate(`${PRODUCT_DETAIL_BASE}/${encodeURIComponent(p.id)}`);
  };

  // ===== Acordeón: abrir/cerrar + previews =====
  const toggleCat = (cat) => setOpenCat((prev) => (prev === cat.id ? null : cat.id));

  const toggleSub = async (sub) => {
    const sid = sub.id;
    setOpenSub((prev) => (prev === sid ? null : sid));

    if (!previews[sid]) {
      let items = buildPreviewFromState(products, sid);
      if (items.length === 0) {
        try {
          setLoadingSub(true);
          items = await fetchPreviewIfEmpty(getProductsBySubcategory, sid, 4);
        } catch {
          // Si el preview falla, el acordeón se queda sin elementos preliminares.
        } finally {
          setLoadingSub(false);
        }
      }
      setPreviews((prev) => ({ ...prev, [sid]: items || [] }));
    }
  };

  if (loading) return <Loading text="Cargando productos..." />;

  if (error) {
    return (
      <div className="products-error">
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          Reintentar
        </button>
      </div>
    );
  }

  // ===== Rutas de UI =====
  if (viewMode === "categories") {
    return (
      <div className="products-page">
        <ScrollToTopOnChange />
        <CategoriesView categories={categories} onSelectCategory={handleCategorySelect} />
      </div>
    );
  }

  if (viewMode === "subcategories" && selectedCategory) {
    return (
      <div className="products-page">
        <ScrollToTopOnChange />
        <SubcategoriesView
          category={selectedCategory}
          categories={categories}
          allProducts={products}
          previews={previews}
          loadingSub={loadingSub}
          openCat={openCat}
          openSub={openSub}
          mobileCatsOpen={mobileCatsOpen}
          setMobileCatsOpen={setMobileCatsOpen}
          toggleCat={toggleCat}
          toggleSub={toggleSub}
          goToProduct={goToProduct}
          onSelectSubcategory={handleSubcategorySelect}
          onShowAllProducts={handleShowAllProducts}
        />
      </div>
    );
  }

  // products view
  const isViewingAllProducts =
    viewMode === "products" && !selectedCategory && !selectedSubcategory && !searchTerm;

  return (
    <div className="products-page">
      <ScrollToTopOnChange />
      <ProductsView
        // encabezado
        title={
          searchTerm
            ? `Resultados de búsqueda: "${searchTerm}"`
            : isViewingAllProducts
            ? "Todos los Productos"
            : selectedSubcategory?.name || selectedCategory?.name || "Productos"
        }
        subtitle={
          searchTerm
            ? "Productos que coinciden con tu búsqueda"
            : isViewingAllProducts
            ? "Nuestra colección completa de productos"
            : selectedSubcategory
            ? `Productos de ${selectedSubcategory.name.toLowerCase()}`
            : selectedCategory
            ? `Todos los productos de ${selectedCategory.name.toLowerCase()}`
            : "Explora nuestros productos"
        }
        showClearSearch={!!searchTerm}
        onClearSearch={clearSearch}
        // sidebar filtros + acordeón
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onClearFilters={handleClearFilters} /* nuevo handler */
        onShowAll={!isViewingAllProducts && !searchTerm ? handleShowAllProducts : null}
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
        onSelectSubcategory={handleSubcategorySelect}
        // controles superiores
        sortOption={sortOption}
        onSortChange={setSortOption}
        cardsView={cardsView}
        setCardsView={rememberCardsView}
        // listado
        products={filteredProducts}
        ProductCard={ProductCard}
      />
    </div>
  );
};

export default Products;
