import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBrands } from "../../services/brandService";
import "./Brands.css";

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getBrands();
        setBrands(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Error cargando marcas:", e);
        setError(e?.message || "No se pudieron cargar las marcas");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="container">Cargando marcas…</div>;

  return (
    <div className="container brands-page brands--sm">
      {error && <div className="alert-error" style={{ marginBottom: 16 }}>{error}</div>}
      {!error && brands.length === 0 && (
        <div className="empty-state">
          <h2>No hay marcas para mostrar</h2>
          <p>Cuando registres marcas desde la administración aparecerán aquí.</p>
        </div>
      )}

      {brands.map((brand, idx) => {
        const hasBanner = !!brand.bannerUrl;
        const visual = hasBanner ? brand.bannerUrl : (brand.imageUrl || "");
        const visualFit = hasBanner ? "cover" : "contain";

        return (
          <section key={brand.id} className={`brand-hero ${idx % 2 ? "is-reverse" : ""}`}>
            {/* Visual grande */}
            <div className="brand-hero__visual">
              {visual ? (
                <img
                  src={visual}
                  alt={brand.name}
                  style={{ objectFit: visualFit }}
                  loading="lazy"
                />
              ) : (
                <div className="brand-hero__visual--empty" />
              )}
            </div>

            {/* Panel */}
            <div className="brand-hero__panel">
              {brand.imageUrl ? (
                <img className="brand-hero__logo" src={brand.imageUrl} alt={brand.name} />
              ) : (
                <h2 className="brand-hero__title">{brand.name}</h2>
              )}

              {brand.description?.trim() && (
                <p className="brand-hero__desc">{brand.description}</p>
              )}

              <Link to={`/marcas/${brand.id}`} className="btn-cta">VER PRODUCTOS</Link>
            </div>
          </section>
        );
      })}
    </div>
  );
}
