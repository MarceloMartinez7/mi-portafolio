import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProductsByBrand } from "../../services/productService";
import "./BrandsDetailPage.css";

export default function BrandDetailPage() {
  const { brandId } = useParams();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!brandId) {
        setProducts([]);
        setLoadingProducts(false);
        return;
      }

      try {
        setLoadingProducts(true);
        setError("");

        const res = await getProductsByBrand({ brandId });
        const items = Array.isArray(res?.items)
          ? res.items
          : Array.isArray(res)
          ? res
          : [];

        const ordered = [...items].sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", "es", {
            sensitivity: "base",
          })
        );

        if (alive) {
          setProducts(ordered);
        }
      } catch (e) {
        if (alive) {
          setError(e?.message || "No se pudieron cargar los productos.");
        }
      } finally {
        if (alive) {
          setLoadingProducts(false);
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, [brandId]);

  return (
    <section className="brand-detail-page">
      <div className="brand-detail-page__inner">
        {loadingProducts ? (
          <div className="loading">Cargando productos…</div>
        ) : error ? (
          <div className="alert-error">{error}</div>
        ) : products.length === 0 ? (
          <p className="no-results">No hay productos para esta marca.</p>
        ) : (
          <div className="products-grid">
            {products.map((p) => {
              const image =
                p?.image_url ||
                (Array.isArray(p?.images) && p.images[0] ? p.images[0] : null);

              return (
                <Link
                  key={p.id}
                  to={`/producto/${p.id}`}
                  className="product-card"
                >
                  <div className="product-thumb">
                    {image ? (
                      <img src={image} alt={p.name} loading="lazy" />
                    ) : (
                      <div className="placeholder-product">Sin imagen</div>
                    )}
                  </div>

                  <div className="product-info">
                    <h3>{p.name}</h3>
                    {p.model && <span className="muted">Modelo: {p.model}</span>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}