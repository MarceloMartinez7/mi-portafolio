import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";
import { getCategoriesWithSubcategories } from "../services/categoryService";

export function useProductsData() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const [p, c] = await Promise.all([
          getProducts(),
          getCategoriesWithSubcategories(),
        ]);
        if (!alive) return;
        setProducts(p || []);
        setCategories(c || []);
      } catch (e) {
        console.error(e);
        setError("No se pudieron cargar los productos. Por favor, intenta nuevamente.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return { products, categories, loading, error };
}
