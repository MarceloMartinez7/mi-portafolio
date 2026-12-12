import { useEffect, useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  Offcanvas,
  Pagination,
  Row,
  Spinner,
} from "react-bootstrap";
import BannersSlot from "../components/banners/BannersSlot.jsx";
import { useProducts } from "../hooks/useProducts";
import "./styles/ProductsPage.css";

const PRODUCTS_PER_PAGE = 12;

function formatPrice(price) {
  if (price === null || price === undefined || price === "") return null;

  const numberPrice = Number(price);

  if (Number.isNaN(numberPrice)) return null;

  return new Intl.NumberFormat("es-NI", {
    style: "currency",
    currency: "NIO",
    minimumFractionDigits: 2,
  }).format(numberPrice);
}

function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function slugify(value = "") {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getProductCategoryName(product) {
  return product.category?.name || "Sin categoría";
}

function resolveCategoryValue(categories, value) {
  const cleanValue = String(value || "").trim();

  if (!cleanValue || cleanValue === "all") return "all";

  const cleanSlug = slugify(cleanValue);

  const category = categories.find((item) => {
    return (
      String(item.id) === cleanValue ||
      slugify(item.slug) === cleanSlug ||
      slugify(item.name) === cleanSlug
    );
  });

  return category?.id || "all";
}

function getCategoryFilterIds(categories, selectedCategory) {
  if (!selectedCategory || selectedCategory === "all") return [];

  const selectedIds = new Set([selectedCategory]);

  let changed = true;

  while (changed) {
    changed = false;

    categories.forEach((category) => {
      if (category.parent_id && selectedIds.has(category.parent_id)) {
        if (!selectedIds.has(category.id)) {
          selectedIds.add(category.id);
          changed = true;
        }
      }
    });
  }

  return Array.from(selectedIds);
}

function sortCategories(categories = []) {
  const parents = categories.filter((category) => !category.parent_id);
  const children = categories.filter((category) => category.parent_id);

  const ordered = [];

  parents.forEach((parent) => {
    ordered.push(parent);

    children
      .filter((child) => child.parent_id === parent.id)
      .forEach((child) => ordered.push(child));
  });

  children
    .filter((child) => {
      return !parents.some((parent) => parent.id === child.parent_id);
    })
    .forEach((child) => ordered.push(child));

  return ordered;
}

function ProductCard({ product }) {
  const price = formatPrice(product.price);
  const detailPath = `/productos/${product.slug || product.id}`;

  return (
    <Card as={Link} to={detailPath} className="product-card h-100">
      <div className="product-card__image">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" />
        ) : (
          <span>Sin imagen</span>
        )}
      </div>

      <Card.Body className="product-card__body">
        <div className="product-card__meta">
          <Badge className="product-card__category">
            {getProductCategoryName(product)}
          </Badge>

          {product.sku && <small>SKU: {product.sku}</small>}
        </div>

        <Card.Title as="h3">{product.name}</Card.Title>

        <div className="product-card__footer">
          <p>Disponible para cotización</p>
          {price && <strong>{price}</strong>}
        </div>
      </Card.Body>
    </Card>
  );
}

function CategoryPanel({
  categories,
  selectedCategory,
  onSelectCategory,
  className = "",
}) {
  const orderedCategories = useMemo(
    () => sortCategories(categories),
    [categories]
  );

  return (
    <Card className={`products-sidebar ${className}`}>
      <Card.Body>
        <h2>Categorías</h2>

        <div className="products-categories">
          <Button
            type="button"
            className={
              selectedCategory === "all"
                ? "products-category is-active"
                : "products-category"
            }
            onClick={() => onSelectCategory("all")}
          >
            Todos
          </Button>

          {orderedCategories.map((category) => (
            <Button
              key={category.id}
              type="button"
              className={[
                "products-category",
                category.parent_id ? "is-child" : "",
                selectedCategory === category.id ? "is-active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelectCategory(category.id)}
            >
              {category.parent_id ? `— ${category.name}` : category.name}
            </Button>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}

function ProductsPagination({ currentPage, totalPages, onChangePage }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="products-pagination-wrap">
      <Pagination className="products-pagination">
        <Pagination.Prev
          disabled={currentPage === 1}
          onClick={() => onChangePage(currentPage - 1)}
        />

        {pages.map((page) => (
          <Pagination.Item
            key={page}
            active={page === currentPage}
            onClick={() => onChangePage(page)}
          >
            {page}
          </Pagination.Item>
        ))}

        <Pagination.Next
          disabled={currentPage === totalPages}
          onClick={() => onChangePage(currentPage + 1)}
        />
      </Pagination>
    </div>
  );
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam =
    searchParams.get("category") || searchParams.get("categoria") || "all";

  const queryParam = searchParams.get("q") || searchParams.get("buscar") || "";

  const {
    products,
    categories,
    activeProductsCount,
    status,
    error,
  } = useProducts();

  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const resolvedCategory = useMemo(() => {
    return resolveCategoryValue(categories, categoryParam);
  }, [categories, categoryParam]);

  const finalSelectedCategory =
    selectedCategory !== "all" ? selectedCategory : resolvedCategory;

  const filteredProducts = useMemo(() => {
    let items = [...products];

    if (finalSelectedCategory !== "all") {
      const validCategoryIds = getCategoryFilterIds(
        categories,
        finalSelectedCategory
      );

      items = items.filter((product) => {
        return validCategoryIds.includes(product.category_id);
      });
    }

    if (searchTerm.trim()) {
      const value = normalizeText(searchTerm);

      items = items.filter((product) => {
        const searchableText = [
          product.name,
          product.sku,
          product.description,
          product.category?.name,
          product.category?.slug,
        ]
          .filter(Boolean)
          .join(" ");

        return normalizeText(searchableText).includes(value);
      });
    }

    items.sort((a, b) => {
      if (sortBy === "category") {
        return getProductCategoryName(a).localeCompare(
          getProductCategoryName(b)
        );
      }

      return a.name.localeCompare(b.name);
    });

    return items;
  }, [products, categories, finalSelectedCategory, searchTerm, sortBy]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;

    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, finalSelectedCategory, sortBy]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const selectedCategoryName =
    finalSelectedCategory === "all"
      ? "Todas las categorías"
      : categories.find((category) => category.id === finalSelectedCategory)
          ?.name || "Todas las categorías";

  const resultsLabel = selectedCategoryName;

  const updateCategoryParams = (categoryId) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete("categoria");

    if (categoryId && categoryId !== "all") {
      const category = categories.find((item) => item.id === categoryId);
      nextParams.set("category", category?.slug || categoryId);
    } else {
      nextParams.delete("category");
    }

    setSearchParams(nextParams);
  };

  const updateSearchParams = (value) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete("buscar");

    if (value.trim()) {
      nextParams.set("q", value.trim());
    } else {
      nextParams.delete("q");
    }

    setSearchParams(nextParams);
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    updateCategoryParams(categoryId);
    setShowFilters(false);
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchTerm(value);
    updateSearchParams(value);
  };

  const handleChangePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <section className="products-page">
      <Container>
        <BannersSlot view="products" location="top" />

        <Card className="products-hero">
          <Card.Body>
            <Row className="g-3 align-items-center">
              <Col lg={8}>
                <span className="products-kicker">Catálogo</span>

                <h1 className="products-title">
                  Productos
                </h1>

                <p className="products-description">
                  Explorá herramientas, materiales de construcción, plomería y
                  productos ferreteros disponibles en Catálogo comercial.
                </p>
              </Col>

              <Col lg={4}>
                <div className="products-hero-card">
                  <strong>{activeProductsCount}</strong>
                  <span>productos activos</span>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Row className="g-3 align-items-stretch products-toolbar">
          <Col xs={12} lg={7}>
            <div className="products-search">
              <span className="products-search__icon" aria-hidden="true">
                <FiSearch />
              </span>

              <Form.Control
                type="text"
                placeholder="Buscar producto, categoría o SKU..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <Form.Select
              className="products-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Ordenar productos"
            >
              <option value="name">Ordenar por nombre</option>
              <option value="category">Ordenar por categoría</option>
            </Form.Select>
          </Col>

          <Col xs={12} sm={6} lg={2} className="d-lg-none">
            <Button
              type="button"
              className="products-filter-btn"
              onClick={() => setShowFilters(true)}
            >
              Categorías
            </Button>
          </Col>
        </Row>

        <BannersSlot view="products" location="middle" />

        {status === "loading" && (
          <Card className="products-state">
            <Card.Body>
              <Spinner animation="border" size="sm" className="me-2" />
              <strong>Cargando productos...</strong>
              <p>Consultando productos...</p>
            </Card.Body>
          </Card>
        )}

        {status === "error" && (
          <Alert
            variant="danger"
            className="products-state products-state--error"
          >
            <h2>No se pudieron cargar los productos</h2>
            <p>{error}</p>
          </Alert>
        )}

        {status === "success" && (
          <>
            <Row className="g-4 align-items-start">
              <Col lg={3} className="d-none d-lg-block">
                <CategoryPanel
                  categories={categories}
                  selectedCategory={finalSelectedCategory}
                  onSelectCategory={handleSelectCategory}
                />
              </Col>

              <Col xs={12} lg={9}>
                <div className="products-results">
                  <p>
                    Mostrando <strong>{paginatedProducts.length}</strong> de{" "}
                    <strong>{filteredProducts.length}</strong> productos
                  </p>

                  <span>{resultsLabel}</span>
                </div>

                {filteredProducts.length > 0 ? (
                  <>
                    <Row className="g-3 products-grid-bootstrap">
                      {paginatedProducts.map((product) => (
                        <Col xs={6} md={4} xl={3} key={product.id}>
                          <ProductCard product={product} />
                        </Col>
                      ))}
                    </Row>

                    <ProductsPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onChangePage={handleChangePage}
                    />
                  </>
                ) : (
                  <Card className="products-empty">
                    <Card.Body>
                      <h2>No se encontraron productos</h2>

                      <p>
                        Probá con otra búsqueda o seleccioná otra categoría.
                      </p>
                    </Card.Body>
                  </Card>
                )}
              </Col>
            </Row>
          </>
        )}

        <Offcanvas
          show={showFilters}
          onHide={() => setShowFilters(false)}
          placement="start"
          className="products-offcanvas"
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>Categorías</Offcanvas.Title>
          </Offcanvas.Header>

          <Offcanvas.Body>
            <CategoryPanel
              categories={categories}
              selectedCategory={finalSelectedCategory}
              onSelectCategory={handleSelectCategory}
              className="products-sidebar--offcanvas"
            />
          </Offcanvas.Body>
        </Offcanvas>
      </Container>
    </section>
  );
}
