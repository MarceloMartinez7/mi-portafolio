import { useEffect, useState } from "react";
import { Alert, Spinner, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient.js";
import ProductCard from "../catalog/ProductCard.jsx";
import "./HomeBrandProducts.css";

function getErrMsg(err) {
  if (!err) return "Error desconocido.";
  if (typeof err === "string") return err;
  return err.message || err.details || JSON.stringify(err);
}

export default function HomeBrandProducts({
  brandId = null,
  limit = 12,
  showViewAll = true,
}) {
  const [items, setItems] = useState([]);
  const [brandName, setBrandName] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | ok | error
  const [error, setError] = useState("");

  const selectedBrandId =
    brandId && brandId !== "all" && brandId !== "" ? brandId : null;

  useEffect(() => {
    let alive = true;

    (async () => {
      setError("");
      setItems([]);
      setBrandName("");

      if (!selectedBrandId) {
        setStatus("idle");
        return;
      }

      setStatus("loading");

      try {
        const bRes = await supabase
          .from("brands")
          .select("id,name")
          .eq("id", selectedBrandId)
          .maybeSingle();

        if (!alive) return;

        if (bRes.error) throw bRes.error;
        if (bRes.data?.name) setBrandName(bRes.data.name);

        const prodRes = await supabase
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
          .eq("brand_id", selectedBrandId)
          .order("name", { ascending: true })
          .limit(limit);

        if (prodRes.error) throw prodRes.error;

        if (!alive) return;
        setItems(prodRes.data ?? []);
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
  }, [selectedBrandId, limit]);

  const count = items.length;

  if (!selectedBrandId) {
    return null;
  }

  const header = (
    <div className="home-brand-products__head">
      <div className="home-brand-products__headText">
        <h2 className="section-title home-brand-products__title">
          Selecciona una marca
        </h2>

        {brandName ? (
          <p className="section-hint home-brand-products__hint">
            Mostrando productos de {brandName}
          </p>
        ) : null}
      </div>

      <div className="home-brand-products__actions">
        {status === "loading" ? (
          <Badge className="home-brand-products__badge" bg="secondary">
            Cargando...
          </Badge>
        ) : (
          <>
            <Badge className="home-brand-products__badge" bg="secondary">
              {count} mostrados
            </Badge>

            {showViewAll ? (
              <Link
                className="home-brand-products__viewAll btn btn-outline-primary btn-sm"
                to={`/productos?brand=${selectedBrandId}`}
              >
                Ver todos
              </Link>
            ) : null}
          </>
        )}
      </div>
    </div>
  );

  if (status === "loading") {
    return (
      <section className="home-brand-products">
        {header}

        <div className="home-brand-products__loading mt-3">
          <Spinner animation="border" size="sm" />
          <span className="section-message">Cargando productos...</span>
        </div>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="home-brand-products">
        {header}

        <Alert variant="danger" className="home-brand-products__error mt-3 mb-0">
          <div className="home-brand-products__errorTitle">
            Error cargando productos.
          </div>
          <div className="home-brand-products__errorText">{error}</div>
        </Alert>
      </section>
    );
  }

  return (
    <section className="home-brand-products">
      {header}

      {count === 0 ? (
        <Alert
          variant="secondary"
          className="home-brand-products__empty section-message mt-3 mb-0"
        >
          No hay productos activos en esta marca.
        </Alert>
      ) : (
        <div className="row g-3 mt-3">
          {items.map((p) => (
            <div className="home-brand-products__item" key={p.id}>
              <ProductCard product={p} compact />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
