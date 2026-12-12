import { useEffect, useMemo, useState } from "react";
import { Col, Container, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import BannersSlot from "../components/banners/BannersSlot.jsx";
import { supabase } from "../lib/supabaseClient";
import "./styles/HomePage.css";

const DEFAULT_CATEGORY_TEXT =
  "Explorá productos disponibles en esta categoría.";

function getInitials(text = "") {
  return text
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function getProductImage(product) {
  return product?.image_url || "";
}

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let alive = true;

    async function loadCategories() {
      setLoadingCategories(true);

      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, description, image_url, is_active")
        .eq("is_active", true)
        .order("name", { ascending: true })
        .limit(8);

      if (!alive) return;

      if (error) {
        console.error("Error cargando categorías:", error);
        setCategories([]);
      } else {
        setCategories(Array.isArray(data) ? data : []);
      }

      setLoadingCategories(false);
    }

    loadCategories();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    async function loadFeaturedProducts() {
      setLoadingFeatured(true);

      const { data, error } = await supabase
        .from("products")
        .select(
          `
          id,
          name,
          slug,
          sku,
          image_url,
          is_active,
          is_featured,
          created_at
        `
        )
        .eq("is_active", true)
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(8);

      if (!alive) return;

      if (error) {
        console.error("Error cargando productos destacados:", error);
        setFeaturedProducts([]);
      } else {
        setFeaturedProducts(Array.isArray(data) ? data : []);
      }

      setLoadingFeatured(false);
    }

    loadFeaturedProducts();

    return () => {
      alive = false;
    };
  }, []);

  const hasCategories = useMemo(() => categories.length > 0, [categories]);

  const hasFeaturedProducts = useMemo(
    () => featuredProducts.length > 0,
    [featuredProducts]
  );

  return (
    <main className="at-home">
      <section className="at-hero">
        <Container>
          <BannersSlot
            view="inicio"
            location="hero"
            variant="hero"
            limit={1}
          />

          <Row className="g-4 align-items-center">
            <Col xs={12} lg={7}>
              <div className="at-hero__content">
                <span className="at-hero__eyebrow">
                  Ferretería y maquinaria agroindustrial
                </span>

                <h1 className="at-hero__title">Todo lo que necesitás.</h1>

                <p className="at-hero__text">
                  En Catálogo comercial nos enorgullece ser líderes en la
                  distribución de maquinaria agroindustrial, herramientas de
                  ferretería y semillas. Brindamos soluciones integrales que
                  impulsan el éxito de nuestros clientes en el sector agrícola.
                </p>

                <div className="at-hero__actions d-grid d-sm-flex">
                  <Link to="/productos" className="at-btn at-btn--primary">
                    Ver productos
                  </Link>

                  <Link to="/contacto" className="at-btn at-btn--outline">
                    Contactar
                  </Link>
                </div>
              </div>
            </Col>

            <Col xs={12} lg={5}>
              <div
                className="at-hero__card"
                aria-label="Resumen de Catálogo comercial"
              >
                <div className="at-hero__badge">Catálogo comercial</div>

                <h2>Productos para cada necesidad</h2>

                <Row className="g-3 at-hero__stats">
                  <Col xs={12} sm={6}>
                    <div>
                      <strong>+150</strong>
                      <span>Productos iniciales</span>
                    </div>
                  </Col>

                  <Col xs={12} sm={6}>
                    <div>
                      <strong>24/7</strong>
                      <span>Catálogo disponible</span>
                    </div>
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <Container>
        <BannersSlot view="inicio" location="superior" variant="compact" />
      </Container>

      <section className="at-home-section">
        <Container>
          <div className="at-section-heading">
            <span>Categorías</span>
            <h2>Comprá por departamento</h2>
          </div>

          {loadingCategories ? (
            <div className="at-home-loading">
              <Spinner size="sm" />
              <span>Cargando categorías...</span>
            </div>
          ) : hasCategories ? (
            <Row className="g-3">
              {categories.map((category) => (
                <Col xs={12} sm={6} lg={3} key={category.id}>
                  <article className="at-category-card h-100">
                    <div className="at-category-card__media">
                      {category.image_url ? (
                        <img src={category.image_url} alt={category.name} />
                      ) : (
                        <span>{getInitials(category.name)}</span>
                      )}
                    </div>

                    <h3>{category.name}</h3>

                    <p>{category.description || DEFAULT_CATEGORY_TEXT}</p>

                    <Link
                      to={`/productos?categoria=${category.slug}`}
                      className="at-category-card__link"
                    >
                      Ver categoría
                    </Link>
                  </article>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="at-empty-box">
              Todavía no hay categorías activas para mostrar.
            </div>
          )}
        </Container>
      </section>

      <Container>
        <BannersSlot view="inicio" location="intermedio" />
      </Container>

      <section className="at-home-section at-home-section--soft">
        <Container>
          <div className="at-section-heading">
            <span>Productos</span>
            <h2>Productos destacados</h2>
          </div>

          {loadingFeatured ? (
            <div className="at-home-loading">
              <Spinner size="sm" />
              <span>Cargando productos destacados...</span>
            </div>
          ) : hasFeaturedProducts ? (
            <div className="at-featured-grid">
              {featuredProducts.map((product) => {
                const image = getProductImage(product);

                return (
                  <Link
                    to={`/productos/${product.slug}`}
                    className="at-featured-card"
                    key={product.id}
                  >
                    {product.sku ? (
                      <span className="at-featured-card__sku">
                        SKU: {product.sku}
                      </span>
                    ) : null}

                    <div className="at-featured-card__image">
                      {image ? (
                        <img src={image} alt={product.name} />
                      ) : (
                        <span>Sin imagen</span>
                      )}
                    </div>

                    <div className="at-featured-card__body">
                      <h3>{product.name}</h3>
                      <p>Producto destacado</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="at-empty-box">
              No hay productos destacados activos todavía.
            </div>
          )}
        </Container>
      </section>

      <Container>
        <BannersSlot view="inicio" location="inferior" variant="compact" />
      </Container>

      <section className="at-cta">
        <Container>
          <div className="at-cta__box">
            <Row className="g-4 align-items-center w-100">
              <Col xs={12} lg={8}>
                <span className="at-cta__eyebrow">
                  Atención y cotizaciones
                </span>

                <h2>¿Buscás algo específico?</h2>

                <p>
                  Contactá a Catálogo comercial para consultar disponibilidad,
                  precios o recomendaciones según tu proyecto.
                </p>
              </Col>

              <Col
                xs={12}
                lg={4}
                className="d-grid d-lg-flex justify-content-lg-end"
              >
                <Link to="/contacto" className="at-btn at-btn--light">
                  Solicitar información
                </Link>
              </Col>
            </Row>
          </div>
        </Container>
      </section>
    </main>
  );
}