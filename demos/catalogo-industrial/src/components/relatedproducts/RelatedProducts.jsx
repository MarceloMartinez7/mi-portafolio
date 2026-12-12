import { useEffect, useMemo, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { supabase } from "../../lib/supabaseClient";
import ProductCard from "../catalog/ProductCard";
import "./RelatedProducts.css";

function getErrMsg(err) {
  if (!err) return "Error desconocido.";
  if (typeof err === "string") return err;
  return err.message || err.details || JSON.stringify(err);
}

function rankProducts(items, categoryId, brandId) {
  return (items || [])
    .map((item) => {
      let score = 0;

      if (categoryId && item.category_id === categoryId) score += 3;
      if (brandId && item.brand_id === brandId) score += 2;

      return {
        ...item,
        _score: score,
      };
    })
    .sort((a, b) => {
      if (b._score !== a._score) return b._score - a._score;
      return (a.name || "").localeCompare(b.name || "");
    });
}

export default function RelatedProducts({
  productId,
  categoryId = null,
  brandId = null,
  limit = 8,
  title = "Productos relacionados",
}) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const hasCriteria = useMemo(() => {
    return Boolean(categoryId || brandId);
  }, [categoryId, brandId]);

  useEffect(() => {
    let alive = true;

    async function loadRelated() {
      if (!productId) {
        setItems([]);
        setStatus("done");
        return;
      }

      setStatus("loading");
      setError("");

      try {
        const baseSelect = `
          id,
          name,
          slug,
          sku,
          price,
          description,
          image_url,
          category_id,
          brand_id,
          is_active,
          brand:brands!products_brand_fk (
            id,
            name,
            slug,
            logo_url
          ),
          category:categories!products_category_fk (
            id,
            name,
            slug,
            parent_id
          ),
          images:product_images (
            id,
            url,
            public_url,
            alt,
            is_main,
            sort_order
          )
        `;

        let relatedData = [];

        if (hasCriteria) {
          let query = supabase
            .from("products")
            .select(baseSelect)
            .eq("is_active", true)
            .neq("id", productId);

          if (categoryId && brandId) {
            query = query.or(`category_id.eq.${categoryId},brand_id.eq.${brandId}`);
          } else if (categoryId) {
            query = query.eq("category_id", categoryId);
          } else if (brandId) {
            query = query.eq("brand_id", brandId);
          }

          const { data, error } = await query.limit(limit * 3);

          if (error) throw error;
          relatedData = Array.isArray(data) ? data : [];
        }

        let ranked = rankProducts(relatedData, categoryId, brandId);

        if (ranked.length === 0) {
          const { data: fallbackData, error: fallbackError } = await supabase
            .from("products")
            .select(baseSelect)
            .eq("is_active", true)
            .neq("id", productId)
            .order("name", { ascending: true })
            .limit(limit);

          if (fallbackError) throw fallbackError;

          ranked = rankProducts(fallbackData || [], categoryId, brandId);
        }

        const unique = [];
        const seen = new Set();

        for (const item of ranked) {
          if (!item?.id || seen.has(item.id)) continue;
          seen.add(item.id);
          unique.push(item);
          if (unique.length >= limit) break;
        }

        if (!alive) return;

        setItems(unique);
        setStatus("done");
      } catch (err) {
        if (!alive) return;
        setError(getErrMsg(err));
        setItems([]);
        setStatus("error");
      }
    }

    loadRelated();

    return () => {
      alive = false;
    };
  }, [productId, categoryId, brandId, limit, hasCriteria]);

  return (
    <section className="rp-section">
      <div className="rp-head">
        <h2 className="rp-title">{title}</h2>
      </div>

      {status === "loading" && (
        <div className="rp-state">
          <Spinner animation="border" size="sm" />
          <span>Cargando productos relacionados...</span>
        </div>
      )}

      {status === "error" && (
        <Alert variant="danger" className="mb-0">
          {error}
        </Alert>
      )}

      {status === "done" && items.length > 0 && (
        <>
          <div className="rp-mobile-hint">Desliza para ver más productos</div>

          <div className="rp-list">
            {items.map((product) => (
              <div key={product.id} className="rp-item">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </>
      )}

      {status === "done" && items.length === 0 && (
        <div className="rp-empty">
          No hay productos relacionados disponibles por ahora.
        </div>
      )}
    </section>
  );
}