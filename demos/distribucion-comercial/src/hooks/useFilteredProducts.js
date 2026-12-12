import { useCallback, useMemo } from "react";

const asId = (x) =>
  typeof x === "object" ? (x?.id || x?._id || "") : (x || "");

export function useFilteredProducts(products, state, selectedCategory, selectedSubcategory) {
  const { searchTerm, sortOption, viewMode } = state;

  // Normaliza una sola vez
  const normalized = useMemo(() => {
    return (products || []).map((p) => ({
      ...p,
      _name: (p.name || "").toLowerCase(),
      _desc: (p.description || "").toLowerCase(),
      _brand: typeof p.brand === "object" ? (p.brand?.name || "") : (p.brand || ""),
      categoryId: asId(p.category),
      subcategoryId: asId(p.subcategory),
    }));
  }, [products]);

  // Filtros + orden
  const filteredProducts = useMemo(() => {
    let res = normalized;

    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      res = res.filter((p) =>
        p._name.includes(t) ||
        p._desc.includes(t) ||
        p._brand.toLowerCase().includes(t)
      );
    } else if (selectedCategory && selectedCategory.id !== "all") {
      if (selectedSubcategory) {
        const sid = selectedSubcategory.id;
        res = res.filter((p) => p.subcategoryId === sid);
      } else {
        const cid = selectedCategory.id;
        const subIds = new Set(selectedCategory.subcategories?.map((s) => s.id));
        res = res.filter(
          (p) => p.categoryId === cid || (p.subcategoryId && subIds.has(p.subcategoryId))
        );
      }
    } else if (viewMode === "categories") {
      // vista inicial: no filtramos
    }

    switch (sortOption) {
      case "name":       res = [...res].sort((a, b) => a.name.localeCompare(b.name)); break;
      case "price-asc":  res = [...res].sort((a, b) => (a.price || 0) - (b.price || 0)); break;
      case "price-desc": res = [...res].sort((a, b) => (b.price || 0) - (a.price || 0)); break;
      case "newest":     res = [...res].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)); break;
      default: break;
    }
    return res;
  }, [normalized, searchTerm, sortOption, selectedCategory, selectedSubcategory, viewMode]);

  // Contadores
  const countBySubcategory = useMemo(() => {
    const map = new Map();
    normalized.forEach((p) => {
      if (!p.subcategoryId) return;
      map.set(p.subcategoryId, (map.get(p.subcategoryId) || 0) + 1);
    });
    return map;
  }, [normalized]);

  const getProductsCountBySubcategory = useCallback(
    (sub) => countBySubcategory.get(sub.id) || 0,
    [countBySubcategory]
  );

  const getProductsCountByCategory = useCallback(
    (cat) => {
      const subIds = new Set(cat.subcategories?.map((s) => s.id));
      let count = 0;
      normalized.forEach((p) => {
        if (p.categoryId === cat.id || (p.subcategoryId && subIds.has(p.subcategoryId))) count++;
      });
      return count;
    },
    [normalized]
  );

  return { filteredProducts, getProductsCountByCategory, getProductsCountBySubcategory };
}
