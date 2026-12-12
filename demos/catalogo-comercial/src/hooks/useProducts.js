import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeProductsCount, setActiveProductsCount] = useState(0);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setStatus("loading");
      setError("");

      try {
        const { data: categoriesData, error: categoriesError } = await supabase
          .from("categories")
          .select("id, name, slug, parent_id, is_active, sort_order")
          .eq("is_active", true)
          .order("sort_order", { ascending: true, nullsFirst: false })
          .order("name", { ascending: true });

        if (categoriesError) throw categoriesError;

        const { data: productsData, error: productsError } = await supabase
          .from("products")
          .select(
            `
            id,
            name,
            slug,
            sku,
            description,
            price,
            image_url,
            category_id,
            is_active,
            created_at,
            category:categories (
              id,
              name,
              slug,
              parent_id
            )
          `
          )
          .eq("is_active", true)
          .order("name", { ascending: true });

        if (productsError) throw productsError;

        if (!isMounted) return;

        setProducts(productsData || []);
        setCategories(categoriesData || []);
        setActiveProductsCount(productsData?.length || 0);
        setStatus("success");
      } catch (fetchError) {
        console.error("Error cargando productos:", fetchError);

        if (!isMounted) return;

        setProducts([]);
        setCategories([]);
        setActiveProductsCount(0);
        setError("No se pudieron cargar los productos.");
        setStatus("error");
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    products,
    categories,
    activeProductsCount,
    status,
    error,
  };
}
