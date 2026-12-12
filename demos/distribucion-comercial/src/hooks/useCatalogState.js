import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

export const VIEW = Object.freeze({
  CATEGORIES: "categories",
  SUBCATEGORIES: "subcategories",
  PRODUCTS: "products",
});

export function useCatalogState(categories) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [viewMode, setViewMode] = useState(VIEW.CATEGORIES);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("name");

  // Leer ?search al entrar
  useEffect(() => {
    const q = searchParams.get("search");
    if (q) {
      setSearchTerm(q);
      setSelectedCategory({ id: "all", name: "Resultados de búsqueda" });
      setSelectedSubcategory(null);
      setViewMode(VIEW.PRODUCTS);
      searchParams.delete("search");
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  // Sincronizar ?categoria & ?subcategoria -> estado
  useEffect(() => {
    const categoryParam = searchParams.get("categoria");
    const subcategoryParam = searchParams.get("subcategoria");
    if (!categories?.length || !categoryParam) return;

    const cat = categories.find((c) => c.id === categoryParam);
    if (!cat) return;

    setSelectedCategory(cat);
    setViewMode(subcategoryParam ? VIEW.PRODUCTS : VIEW.SUBCATEGORIES);

    if (subcategoryParam) {
      const sub = cat.subcategories?.find((s) => s.id === subcategoryParam);
      setSelectedSubcategory(sub || null);
    } else {
      setSelectedSubcategory(null);
    }
  }, [categories, searchParams]);

  // Acciones de navegación/controles
  const actions = useMemo(() => {
    const handleCategorySelect = (category) => {
      setSelectedCategory(category);
      setSelectedSubcategory(null);
      setViewMode(VIEW.SUBCATEGORIES);
      setSearchParams({ categoria: category.id });
    };

    const handleSubcategorySelect = (subcategory) => {
      setSelectedSubcategory(subcategory);
      setViewMode(VIEW.PRODUCTS);
      setSearchParams({ categoria: selectedCategory.id, subcategoria: subcategory.id });
    };

    const handleShowAllProducts = () => {
      setSelectedCategory({ id: "all", name: "Todos los productos" });
      setSelectedSubcategory(null);
      setViewMode(VIEW.PRODUCTS);
      setSearchTerm("");
      setSearchParams({});
    };

    const handleShowAllInCategory = () => {
      setSelectedSubcategory(null);
      setViewMode(VIEW.PRODUCTS);
      setSearchParams({ categoria: selectedCategory.id });
    };

    const handleBackToCategories = () => {
      setSelectedCategory(null);
      setSelectedSubcategory(null);
      setViewMode(VIEW.CATEGORIES);
      setSearchTerm("");
      setSortOption("name");
      setSearchParams({});
    };

    const handleBackToSubcategories = () => {
      setSelectedSubcategory(null);
      setViewMode(VIEW.SUBCATEGORIES);
      setSearchParams({ categoria: selectedCategory.id });
    };

    const clearFilters = () => { setSearchTerm(""); setSortOption("name"); };
    const clearSearch = () => { setSearchTerm(""); handleShowAllProducts(); };

    return {
      handleCategorySelect,
      handleSubcategorySelect,
      handleShowAllProducts,
      handleShowAllInCategory,
      handleBackToCategories,
      handleBackToSubcategories,
      clearFilters,
      clearSearch,
      setSearchTerm,
      setSortOption,
    };
  }, [selectedCategory, setSearchParams]);

  return {
    state: { selectedCategory, selectedSubcategory, viewMode, searchTerm, sortOption },
    actions,
  };
}
