import { Alert, Container, Spinner } from "react-bootstrap";
import { useBrands } from "../../hooks/useBrands";
import BrandShowcase from "../../components/brands/BrandShowcase";
import Promotions from "../Promotions/Promotions.jsx";
import "./Brands.css";

export default function Brands() {
  const { items, status, error } = useBrands();

  return (
    <div className="brands-page">
      <Container className="py-4 py-lg-5">
        <div className="brands-header">
          <span className="brands-kicker">Nuestros aliados</span>

          <h1 className="brands-title">Marcas</h1>

          <p className="brands-subtitle">
            Trabajamos con marcas reconocidas por su calidad, respaldo y
            rendimiento en el sector agroindustrial.
          </p>

          <div className="brands-line" />
        </div>

        {status === "loading" ? (
          <div className="brands-state">
            <Spinner animation="border" size="sm" />
            <span>Cargando marcas…</span>
          </div>
        ) : null}

        {status === "error" ? <Alert variant="danger">{error}</Alert> : null}

        {status === "ok" && items.length === 0 ? (
          <Alert variant="secondary">No hay marcas activas.</Alert>
        ) : null}

        {status === "ok" && items.length > 0 ? (
          <div className="brands-list">
            {items.map((brand) => (
              <BrandShowcase key={brand.id} brand={brand} />
            ))}
          </div>
        ) : null}
      </Container>

      <Promotions viewKey="brands" hideWhenEmpty />
    </div>
  );
}