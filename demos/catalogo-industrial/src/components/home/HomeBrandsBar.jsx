import { useEffect, useMemo, useState } from "react";
import { Alert, Placeholder } from "react-bootstrap";
import { supabase } from "../../lib/supabaseClient";
import "./HomeBrandsBar.css";

function getErrMsg(e) {
  if (!e) return "Error desconocido.";
  if (typeof e === "string") return e;
  return e.message || "Error desconocido.";
}

async function fetchBrandsSafe() {
  let res = await supabase
    .from("brands")
    .select("id,name,slug,logo_url,is_active,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (!res.error) return res;

  return await supabase
    .from("brands")
    .select("id,name,slug,logo_url,is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });
}

function getLogoKind(width, height) {
  if (!width || !height) return "regular";

  const ratio = width / height;

  if (ratio >= 3.2) return "ultra-wide";
  if (ratio >= 1.7) return "wide";
  if (ratio <= 0.75) return "tall";
  if (ratio >= 0.85 && ratio <= 1.25) return "square";

  return "regular";
}

function BrandButton({ brand, active, single, onToggle }) {
  const [logoKind, setLogoKind] = useState("regular");

  return (
    <button
      type="button"
      className={[
        "home-brands__btn",
        active ? "is-active" : "",
        single ? "is-single-btn" : "",
        `home-brands__btn--${logoKind}`,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onToggle}
      title={brand.name}
      aria-label={`Filtrar por marca ${brand.name}`}
      aria-pressed={active}
    >
      {brand.logo ? (
        <span className="home-brands__logoBox">
          <img
            src={brand.logo}
            alt={brand.name}
            className="home-brands__logo"
            loading="lazy"
            onLoad={(e) => {
              const img = e.currentTarget;
              setLogoKind(getLogoKind(img.naturalWidth, img.naturalHeight));
            }}
          />
        </span>
      ) : (
        <span className="home-brands__fallback">
          {String(brand.name || "Marca").slice(0, 2).toUpperCase()}
        </span>
      )}
    </button>
  );
}

export default function HomeBrandsBar({ value = null, onChange }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      setStatus("loading");
      setError("");

      const { data, error } = await fetchBrandsSafe();
      if (!alive) return;

      if (error) {
        setError(getErrMsg(error));
        setStatus("error");
        return;
      }

      setItems(Array.isArray(data) ? data : []);
      setStatus("ok");
    })();

    return () => {
      alive = false;
    };
  }, []);

  const brands = useMemo(() => {
    return items.map((b) => ({
      ...b,
      logo: b.logo_url || "",
    }));
  }, [items]);

  const selectedValue = value === "all" ? null : value;
  const isSingle = brands.length === 1;

  const header = (
    <div className="home-brands__head">
      <h2 className="home-brands__title">Nuestras marcas</h2>
      <p className="home-brands__hint">Selecciona una marca para filtrar</p>
    </div>
  );

  if (status === "loading") {
    return (
      <section className="home-brands">
        {header}

        <div className="home-brands__scroller">
          <div className="home-brands__rail">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="home-brands__skeleton" key={i}>
                <Placeholder as="div" animation="glow" className="m-0">
                  <Placeholder xs={12} className="home-brands__skeletonBox" />
                </Placeholder>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (status === "error") {
    return (
      <Alert variant="danger" className="mt-3">
        No se pudieron cargar las marcas: {error}
      </Alert>
    );
  }

  if (!brands.length) return null;

  return (
    <section className="home-brands">
      {header}

      <div className="home-brands__scroller">
        <div
          className={`home-brands__rail ${isSingle ? "is-single" : ""}`}
          role="tablist"
          aria-label="Marcas"
        >
          {brands.map((b) => {
            const active = String(selectedValue) === String(b.id);

            return (
              <BrandButton
                key={b.id}
                brand={b}
                active={active}
                single={isSingle}
                onToggle={() => onChange?.(active ? null : b.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}