import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ImageZoom from "../components/ui/ImageZoom.jsx";
import { supabase } from "../lib/supabaseClient.js";
import "./styles/ProductDetailPage.css";

const DEFAULT_IMAGE =
  "/demos/catalogo-comercial/contacto";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProductDetail() {
      try {
        setLoading(true);
        setErrorMessage("");

        const { data: productData, error: productError } = await supabase
          .from("products")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (productError) throw productError;

        if (!productData) {
          throw new Error("No se encontró el producto solicitado.");
        }

        let categoryData = null;
        let relatedData = [];

        if (productData.category_id) {
          const { data, error } = await supabase
            .from("categories")
            .select("*")
            .eq("id", productData.category_id)
            .maybeSingle();

          if (!error) categoryData = data;
        }

        if (productData.category_id) {
          const { data, error } = await supabase
            .from("products")
            .select("*")
            .eq("category_id", productData.category_id)
            .neq("id", productData.id)
            .limit(4);

          if (!error && Array.isArray(data)) relatedData = data;
        }

        if (isMounted) {
          setProduct(productData);
          setCategory(categoryData);
          setRelatedProducts(relatedData);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.message || "No se pudo cargar el detalle del producto."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProductDetail();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const productName = product?.name || "Producto sin nombre";
  const productImage = product?.image_url || DEFAULT_IMAGE;
  const productSku = product?.sku || "N/D";

  const categoryName = category?.name || "Categoría no definida";

  const description =
    product?.description ||
    "Producto disponible en el catálogo de Catálogo comercial.";

  const whatsappUrl = `${import.meta.env.BASE_URL}contacto`;

  if (loading) {
    return (
      <section className="product-detail-page py-5">
        <div className="container">
          <div className="product-detail-loading">
            <div className="spinner-border product-detail-spinner" role="status">
              <span className="visually-hidden">Cargando producto...</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="product-detail-page py-5">
        <div className="container">
          <div className="product-detail-alert">
            <h1>Producto no encontrado</h1>
            <p>{errorMessage}</p>

            <button
              type="button"
              className="btn product-detail-btn-primary"
              onClick={() => navigate("/productos")}
            >
              Volver a productos
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="product-detail-page py-4 py-lg-5">
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb product-detail-breadcrumb mb-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none">
                Inicio
              </Link>
            </li>

            <li className="breadcrumb-item">
              <Link to="/productos" className="text-decoration-none">
                Productos
              </Link>
            </li>

            <li className="breadcrumb-item active" aria-current="page">
              {productName}
            </li>
          </ol>
        </nav>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-lg-6">
            <div className="product-detail-card product-detail-image-card">
              <div className="product-detail-image-box">
                <span className="product-detail-sku">SKU: {productSku}</span>

                <ImageZoom
                  src={productImage}
                  alt={productName}
                  zoomScale={2.5}
                  lensSize={120}
                  paneWidth={420}
                  paneHeight={420}
                  disabled={productImage === DEFAULT_IMAGE}
                />
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="product-detail-card product-detail-info-card">
              <div className="product-detail-info-body">
                <div className="product-detail-badges">
                  <span className="product-detail-badge">{categoryName}</span>
                </div>

                <h1 className="product-detail-title">{productName}</h1>

                <p className="product-detail-description">{description}</p>

                <div className="product-detail-specs">
                  <div className="row g-3">
                    <div className="col-12 col-sm-6">
                      <span>Categoría</span>
                      <strong>{categoryName}</strong>
                    </div>

                    <div className="col-12 col-sm-6">
                      <span>SKU</span>
                      <strong>{productSku}</strong>
                    </div>

                    <div className="col-12 col-sm-6">
                      <span>Disponibilidad</span>
                      <strong>
                        {product?.is_available === false
                          ? "Consultar disponibilidad"
                          : "Disponible para cotización"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="product-detail-actions">
                  <a
                    href={whatsappUrl}

                    rel="noopener noreferrer"
                    className={`btn product-detail-whatsapp ${
                      whatsappUrl === "#" ? "disabled" : ""
                    }`}
                  >
                    Simular cotización
                  </a>

                  <Link to="/productos" className="btn product-detail-back">
                    Volver al catálogo
                  </Link>
                </div>

                <p className="product-detail-note">La consulta se simula con datos de ejemplo.</p>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="product-detail-related mt-5">
            <div className="product-detail-related-header">
              <h2>Productos relacionados</h2>
              <p>Otros productos de la misma categoría.</p>
            </div>

            <div className="row g-3">
              {relatedProducts.map((item) => {
                const itemName = item.name || "Producto sin nombre";
                const itemImage = item.image_url || DEFAULT_IMAGE;

                return (
                  <div className="col-6 col-md-4 col-lg-3" key={item.id}>
                    <Link
                      to={`/productos/${item.slug}`}
                      className="product-detail-related-link"
                    >
                      <article className="product-detail-related-card">
                        <div className="product-detail-related-image-box">
                          <img
                            src={itemImage}
                            alt={itemName}
                            className="product-detail-related-image"
                          />
                        </div>

                        <div className="product-detail-related-body">
                          <h3>{itemName}</h3>
                          <p>SKU: {item.sku || "N/D"}</p>
                        </div>
                      </article>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
