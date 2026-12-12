import { useEffect, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient.js";
import ProductCard from "../catalog/ProductCard.jsx";
import "./HomeFeaturedProducts.css";

function getErrMsg(err) {
  if (!err) return "Error desconocido.";
  if (typeof err === "string") return err;
  return err.message || err.details || JSON.stringify(err);
}

export default function HomeFeaturedProducts({ limit = 9 }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      setStatus("loading");
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("products")
          .select(`
            id,
            name,
            slug,
            sku,
            description,
            price,
            image_url,
            category_id,
            brand_id,
            is_active,
            is_featured,
            updated_at,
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
          `)
          .eq("is_active", true)
          .eq("is_featured", true)
          .order("updated_at", { ascending: false })
          .limit(limit);

        if (queryError) throw queryError;
        if (!alive) return;

        setItems(data ?? []);
        setStatus("ok");
      } catch (e) {
        if (!alive) return;
        setError(getErrMsg(e));
        setStatus("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, [limit]);

  if (status === "loading") {
    return (
      <div className="home-featured-products__loading">
        <Spinner animation="border" size="sm" />
        <span>Cargando productos destacados...</span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert variant="danger" className="home-featured-products__alert">
        Error cargando productos destacados: {error}
      </Alert>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      <div className="cod-home__section-head cod-home__section-head--featured">
        <div>
          <span className="cod-home__kicker">Destacados</span>
          <h2>Productos destacados</h2>
          <p>Una selección rápida de equipos y accesorios recomendados.</p>
        </div>

        <Link to="/productos" className="cod-home__btn cod-home__btn--outline">
          Ver catálogo
        </Link>
      </div>

      <div className="home-featured-products__grid">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} compact />
        ))}
      </div>
    </>
  );
}
