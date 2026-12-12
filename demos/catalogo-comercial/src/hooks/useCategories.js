import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function buildCategoryTree(categories) {
  const map = new Map();

  categories.forEach((category) => {
    map.set(category.id, {
      ...category,
      children: [],
    });
  });

  const roots = [];

  map.forEach((category) => {
    if (category.parent_id && map.has(category.parent_id)) {
      map.get(category.parent_id).children.push(category);
    } else {
      roots.push(category);
    }
  });

  const sortTree = (items) => {
    return items
      .sort((a, b) => {
        const orderA = a.sort_order ?? 0;
        const orderB = b.sort_order ?? 0;

        if (orderA !== orderB) return orderA - orderB;

        return a.name.localeCompare(b.name, "es");
      })
      .map((item) => ({
        ...item,
        children: sortTree(item.children || []),
      }));
  };

  return sortTree(roots);
}

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      setStatus("loading");
      setError(null);

      const { data, error: queryError } = await supabase
        .from("categories")
        .select("id, name, slug, parent_id, image_url, is_active, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (ignore) return;

      if (queryError) {
        console.error("Error cargando categorías:", queryError);
        setError(queryError);
        setCategories([]);
        setStatus("error");
        return;
      }

      setCategories(data || []);
      setStatus("success");
    }

    loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  const tree = useMemo(() => buildCategoryTree(categories), [categories]);

  return {
    categories,
    tree,
    status,
    error,
  };
}