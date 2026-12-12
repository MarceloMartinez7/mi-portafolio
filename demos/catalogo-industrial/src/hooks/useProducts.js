import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useProducts({ includeInactive = false } = {}) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setStatus("loading");
    setError(null);

    let query = supabase
      .from("products")
      .select(`
        id,
        name,
        slug,
        sku,
        description,
        price,
        image_url,
        technical_sheet_url,
        youtube_url,
        technical_specs,
        created_at,
        is_active,
        is_featured,
        category_id,
        brand_id,
        category:categories!products_category_fk (
          id,
          name,
          slug,
          parent_id
        ),
        brand:brands!products_brand_fk (
          id,
          name,
          slug,
          logo_url
        ),
        images:product_images (
          id,
          url,
          public_url,
          alt,
          is_main,
          sort_order
        )
      `)
      .order("name", { ascending: true });

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error) {
      setItems([]);
      setStatus("error");
      setError(error);

      console.error("Supabase useProducts error:", error);
      console.error("message:", error.message);
      console.error("details:", error.details);
      console.error("hint:", error.hint);
      return;
    }

    const mapped = (data ?? []).map((row) => {
      const categoryObj = row.category ?? null;
      const brandObj = row.brand ?? null;
      const images = Array.isArray(row.images) ? row.images : [];

      return {
        id: row.id,
        name: row.name ?? "",
        slug: row.slug ?? "",
        sku: row.sku ?? "",
        description: row.description ?? "",

        price: row.price == null ? null : Number(row.price),

        image_url: row.image_url ?? "",
        technical_sheet_url: row.technical_sheet_url ?? "",
        youtube_url: row.youtube_url ?? "",
        technical_specs: Array.isArray(row.technical_specs)
          ? row.technical_specs
          : row.technical_specs ?? [],

        created_at: row.created_at ?? null,
        is_active: row.is_active ?? true,
        is_featured: row.is_featured ?? false,

        category_id: row.category_id ?? null,
        brand_id: row.brand_id ?? null,

        category: categoryObj,
        brand: brandObj,
        images,

        categoryName: categoryObj?.name ?? "",
        brandName: brandObj?.name ?? "",

        imageUrl: row.image_url ?? "",
        technicalSheetUrl: row.technical_sheet_url ?? "",
        youtubeUrl: row.youtube_url ?? "",
        technicalSpecs: Array.isArray(row.technical_specs)
          ? row.technical_specs
          : row.technical_specs ?? [],
        createdAt: row.created_at ?? null,
      };
    });

    setItems(mapped);
    setStatus("success");
  }, [includeInactive]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { items, status, error, refresh: fetchProducts };
}
