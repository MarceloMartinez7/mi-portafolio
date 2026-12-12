import { useMemo, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import useCatalogs from "../../hooks/useCatalogs";
import PdfFlipbook from "../../components/catalogspdf/PdfFlipbook";
import "./Catalogs.css";

export default function CatalogsPage() {
  const { catalogs, loading, error } = useCatalogs();
  const [openCatalogId, setOpenCatalogId] = useState(null);

  const activeCatalogs = useMemo(() => {
    return Array.isArray(catalogs) ? catalogs : [];
  }, [catalogs]);

  const hasCatalogs = activeCatalogs.length > 0;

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
              Explora los catálogos disponibles y revisa la información de
              productos directamente desde la web.
            </p>
          </div>
        </div>
      </section>

      <section className="catalogs-viewer-section">
        <div className="container">
          {loading && (
            <div className="catalogs-loading">
              <Spinner animation="border" size="sm" />
              <span>Cargando catálogos...</span>
            </div>
          )}

          {!loading && error && (
            <Alert variant="danger" className="catalogs-alert">
              {error}
            </Alert>
          )}

          {!loading && !error && !hasCatalogs && (
            <div className="catalogs-empty">
              <h2>No hay catálogos disponibles</h2>
              <p>Por el momento no hay catálogos visibles para consultar.</p>
            </div>
          )}

          {!loading && !error && hasCatalogs && (
            <div className="catalogs-list">
              {activeCatalogs.map((catalog) => {
                const isOpen = openCatalogId === catalog.id;

                return (
                  <article
                    className={`catalogs-card ${isOpen ? "is-open" : ""}`}
                    key={catalog.id}
                  >
                    <div className="catalogs-card__header">
                      <div>
                        <span className="catalogs-card__label">
                          Catálogo disponible
                        </span>

                        <h2 className="catalogs-card__title">
                          {catalog.title}
                        </h2>
                      </div>

                      <Button
                        type="button"
                        className="catalogs-card__button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenCatalogId(isOpen ? null : catalog.id)
                        }
                      >
                        {isOpen ? "Cerrar catálogo" : "Ver catálogo"}
                      </Button>
                    </div>

                    {isOpen ? (
                      <div className="catalogs-pdf-wrap catalogs-pdf-wrap--book">
                        <PdfFlipbook
                          fileUrl={catalog.fileUrl}
                          title={catalog.title}
                        />
                      </div>
                    ) : (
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