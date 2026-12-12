import { Row, Col, Form, InputGroup, Badge } from "react-bootstrap";
import { FaSearch } from "react-icons/fa";
import "./CatalogFilters.css";

export default function CatalogFilters({
  title,
  count,
  q,
  setQ,
  category,
  setCategory,
  order,
  setOrder,
  categories = [],
  className = "",
}) {
  const normalizedCategories = categories.map((c) => {
    if (typeof c === "string") {
      return {
        value: c,
        label: c === "all" ? "Todas las categorías" : c,
      };
    }

    return {
      value: c.value,
      label: c.label,
    };
  });

  const hasActiveFilters =
    (q || "").trim() || category !== "all" || order !== "name_asc";

  return (
    <section className={`catalog-filters ${className}`.trim()}>
      <div className="catalog-filters__header">
        <div className="catalog-filters__title-wrap">
          <span className="catalog-filters__eyebrow">Catálogo</span>
          <h1 className="catalog-filters__title">{title}</h1>
          <p className="catalog-filters__subtitle">
            Encuentra productos por nombre, SKU o categoría.
          </p>
        </div>

        <Badge className="catalog-filters__count">
          {count} resultado{count === 1 ? "" : "s"}
        </Badge>
      </div>

      <Row className="g-3">
        <Col xs={12} lg={5}>
          <Form.Label className="catalog-filters__label">Buscar</Form.Label>
          <InputGroup className="catalog-filters__group">
            <InputGroup.Text className="catalog-filters__icon">
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ej: martillo, pintura, pvc..."
              className="catalog-filters__control"
            />
          </InputGroup>
        </Col>

        <Col xs={12} md={6} lg={4}>
          <Form.Label className="catalog-filters__label">Categoría</Form.Label>
          <Form.Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="catalog-filters__control"
          >
            {normalizedCategories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Form.Select>
        </Col>

        <Col xs={12} md={6} lg={3}>
          <Form.Label className="catalog-filters__label">Ordenar por</Form.Label>
          <Form.Select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="catalog-filters__control"
          >
            <option value="name_asc">Nombre (A-Z)</option>
            <option value="name_desc">Nombre (Z-A)</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
            <option value="newest">Más recientes</option>
          </Form.Select>
        </Col>
      </Row>

      {hasActiveFilters && (
        <div className="catalog-filters__active">
          {q?.trim() && (
            <span className="catalog-filters__chip">Búsqueda: {q}</span>
          )}
          {category !== "all" && (
            <span className="catalog-filters__chip">Categoría: {category}</span>
          )}
          {order !== "name_asc" && (
            <span className="catalog-filters__chip">Orden aplicado</span>
          )}
        </div>
      )}
    </section>
  );
}