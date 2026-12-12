import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PdfFlipbook from "../components/catalogspdf/PdfFlipbook";
import "./styles/CatalogsPage.css";

function normalizeCatalog(row) {
  return {
    id: row.id,
    title: row.title || "Catálogo sin título",
    fileUrl: row.file_url || row.fileUrl || "",
    isActive: row.is_active ?? row.isActive ?? true,
    createdAt: row.created_at || null,
  };
}

export default function CatalogsPage() {
  const [catalogs, setCatalogs] = useState([]);
  const [openCatalogId, setOpenCatalogId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadCatalogs() {
      setLoading(true);
      setErrorMsg("");

      const { data, error } = await supabase
        .from("catalogs")
        .select("id, title, file_url, is_active, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (!alive) return;

      if (error) {
        console.error("Error cargando catálogos:", error);
        setCatalogs([]);
        setErrorMsg("No se pudieron cargar los catálogos.");
      } else {
        const normalized = (data ?? []).map(normalizeCatalog);
        setCatalogs(normalized);
      }

      setLoading(false);
    }

    loadCatalogs();

    return () => {
      alive = false;
    };
  }, []);

  const activeCatalogs = useMemo(() => {
    return Array.isArray(catalogs) ? catalogs : [];
  }, [catalogs]);

  const hasCatalogs = activeCatalogs.length > 0;

  const handleToggleCatalog = (catalogId) => {
    setOpenCatalogId((currentId) =>
      currentId === catalogId ? null : catalogId
    );
  };

  return (
    <main className="catalogs-page">
      <section className="catalogs-hero">
        <div className="container">
          <div className="catalogs-hero__content">
            <span className="catalogs-hero__eyebrow">Catálogo digital</span>

            <h1 className="catalogs-hero__title">
              Consulta nuestros catálogos
            </h1>

            <p className="catalogs-hero__text">
              Explorá los catálogos disponibles y revisá la información de
              productos directamente desde la web.
            </p>
          </div>
        </div>
      </section>

      <section className="catalogs-viewer-section">
        <div className="container">
          {loading && (
            <div className="catalogs-loading">
              <span className="catalogs-loading__spinner" />
              <span>Cargando catálogos...</span>
            </div>
          )}

          {!loading && errorMsg && (
            <div className="catalogs-alert">
              {errorMsg}
            </div>
          )}

          {!loading && !errorMsg && !hasCatalogs && (
            <div className="catalogs-empty">
              <h2>No hay catálogos disponibles</h2>
              <p>Por el momento no hay catálogos visibles para consultar.</p>
            </div>
          )}

          {!loading && !errorMsg && hasCatalogs && (
            <div className="catalogs-list">
              {activeCatalogs.map((catalog) => {
                const isOpen = openCatalogId === catalog.id;

                return (
                  <article className="catalogs-card" key={catalog.id}>
                    <div className="catalogs-card__header">
                      <div>
                        <span className="catalogs-card__label">
                          Catálogo disponible
                        </span>

                        <h2 className="catalogs-card__title">
                          {catalog.title}
                        </h2>
                      </div>

                      <button
                        type="button"
                        className="catalogs-card__button"
                        onClick={() => handleToggleCatalog(catalog.id)}
                      >
                        {isOpen ? "Ocultar" : "Ver catálogo"}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="catalogs-pdf-wrap catalogs-pdf-wrap--book">
                        {catalog.fileUrl ? (
                          <PdfFlipbook
                            key={`${catalog.id}-${catalog.fileUrl}`}
                            fileUrl={catalog.fileUrl}
                            title={catalog.title}
                          />
                        ) : (
                          <div className="catalogs-empty">
                            <h2>No se encontró el archivo catálogo</h2>
                            <p>
                              Este catálogo no tiene una URL pública válida.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {!isOpen && (
                      <div className="catalogs-card__closed">
                        <p>
                          Haz clic en “Ver catálogo” para cargar este catálogo.
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}