import { useEffect, useMemo, useState } from "react";
import {
  Row,
  Col,
  Spinner,
  Alert,
  Form,
  InputGroup,
  Badge,
  Pagination,
} from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaSearch,
  FaLayerGroup,
  FaTags,
  FaBoxOpen,
  FaThLarge,
  FaListUl,
  FaTimes,
} from "react-icons/fa";
import "./Products.css";

import { useProducts } from "../../hooks/useProducts.js";
import { useCategories } from "../../hooks/useCategories.js";
import ProductCard from "../../components/catalog/ProductCard.jsx";
import ProductListItem from "../../components/catalog/ProductListItem.jsx";
import Promotions from "../Promotions/Promotions.jsx";

function buildChildrenMap(categories) {
  const map = new Map();

  for (const c of categories) {
    const pid = c.parent_id ?? null;

    if (!map.has(pid)) {
      map.set(pid, []);
    }

    map.get(pid).push(c);
  }

  return map;
}

function getDescendantIds(childrenByParent, rootId) {
  const ids = [];
  const stack = [rootId];

  while (stack.length) {
    const id = stack.pop();
    ids.push(id);

    const kids = childrenByParent.get(id) ?? [];

    for (const k of kids) {
      stack.push(k.id);
    }
  }

  return ids;
}

function getSavedViewMode() {
  if (typeof window === "undefined") return "grid";

  const saved = window.localStorage.getItem("products.viewMode");

  return saved === "list" ? "list" : "grid";
}

function getSavedPageSize() {
  if (typeof window === "undefined") return 12;

  const saved = Number(window.localStorage.getItem("products.pageSize"));

  return [6, 12, 24].includes(saved) ? saved : 12;
}

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    items.push("start-ellipsis");
  }

  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }

  if (end < totalPages - 1) {
    items.push("end-ellipsis");
  }

  items.push(totalPages);

  return items;
}

function getProductDetailUrl(product) {
  const target = product?.id || product?.slug || product?.sku;

  if (!target) return "/productos";

  return `/productos/${encodeURIComponent(String(target))}`;
}

export default function Products() {
  const { items, status } = useProducts();

  const {
    categories: dbCategories,
    loading: catsLoading,
    error: catsError,
  } = useCategories();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const urlCatSlug = searchParams.get("cat") || "";
  const urlQ = searchParams.get("q") || "";

  const [q, setQ] = useState(urlQ);
  const [category, setCategory] = useState("all");
  const [order, setOrder] = useState("name_asc");
  const [viewMode, setViewMode] = useState(getSavedViewMode);
  const [pageSize, setPageSize] = useState(getSavedPageSize);
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const rows = Array.isArray(dbCategories) ? dbCategories : [];

    return [
      { value: "all", label: "Todas las categorías" },
      ...rows
        .map((c) => ({
          value: c.name,
          label: c.name,
        }))
        .filter((v, i, arr) => arr.findIndex((x) => x.value === v.value) === i)
        .sort((a, b) => a.label.localeCompare(b.label)),
    ];
  }, [dbCategories]);

  const childrenByParent = useMemo(
    () => buildChildrenMap(dbCategories || []),
    [dbCategories]
  );

  useEffect(() => {
    setQ(urlQ);
  }, [urlQ]);

  useEffect(() => {
    if (catsLoading) return;

    if (!urlCatSlug) {
      setCategory("all");
      return;
    }

    const found = (dbCategories || []).find((c) => c.slug === urlCatSlug);

    if (found?.name) {
      setCategory(found.name);
    }
  }, [urlCatSlug, catsLoading, dbCategories]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem("products.viewMode", viewMode);
  }, [viewMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem("products.pageSize", String(pageSize));
  }, [pageSize]);

  const selectedCategory = useMemo(() => {
    if (category === "all") return null;

    return (dbCategories || []).find((c) => c.name === category) ?? null;
  }, [dbCategories, category]);

  const allowedCategoryIds = useMemo(() => {
    if (!selectedCategory) return null;

    const ids = getDescendantIds(childrenByParent, selectedCategory.id);

    return new Set(ids);
  }, [selectedCategory, childrenByParent]);

  const filtered = useMemo(() => {
    let data = [...(items || [])];
    const query = q.trim().toLowerCase();

    if (query) {
      data = data.filter((p) => {
        const name = p.name?.toLowerCase() || "";
        const sku = p.sku?.toLowerCase() || "";
        const brand = p.brand?.name?.toLowerCase() || "";
        const categoryName = p.category?.name?.toLowerCase() || "";

        return (
          name.includes(query) ||
          sku.includes(query) ||
          brand.includes(query) ||
          categoryName.includes(query)
        );
      });
    }

    if (allowedCategoryIds?.size) {
      data = data.filter(
        (p) => p.category_id && allowedCategoryIds.has(p.category_id)
      );
    }

    if (order === "price_asc") {
      data.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    }

    if (order === "price_desc") {
      data.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    if (order === "name_desc") {
      data.sort((a, b) => (b.name ?? "").localeCompare(a.name ?? ""));
    }

    if (order === "newest") {
      data.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    if (order === "name_asc") {
      data.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
    }

    return data;
  }, [items, q, order, allowedCategoryIds]);

  useEffect(() => {
    setPage(1);
  }, [q, category, order, pageSize]);

  const totalResults = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = filtered.slice(startIndex, endIndex);
  const rangeStart = totalResults === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(endIndex, totalResults);
  const paginationItems = getPaginationItems(currentPage, totalPages);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const looksLikeRls =
    !catsLoading &&
    (dbCategories?.length ?? 0) > 0 &&
    (items?.length ?? 0) === 0;

  const hasActiveFilters =
    q.trim() || category !== "all" || order !== "name_asc";

  function clearFilters() {
    setQ("");
    setCategory("all");
    setOrder("name_asc");
    setPage(1);
  }

  function handleOpenProduct(product) {
    navigate(getProductDetailUrl(product));
  }

  function handleProductKeyDown(event, product) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenProduct(product);
    }
  }

  return (
    <div className="products-page">
      <div className="container products-shell">
        <section className="products-hero">
          <div className="products-hero__content">
            <div className="products-hero__eyebrow">Catálogo Catálogo industrial</div>

            <h1 className="products-hero__title">Productos</h1>

            <p className="products-hero__text">
              Maquinaria, repuestos, herramientas e insumos
            </p>

            <div className="products-hero__stats">
              <div className="products-stat">
                <span className="products-stat__icon">
                  <FaBoxOpen />
                </span>

                <div>
                  <strong>{items?.length || 0}</strong>
                  <span>productos</span>
                </div>
              </div>

              <div className="products-stat">
                <span className="products-stat__icon">
                  <FaLayerGroup />
                </span>

                <div>
                  <strong>{(dbCategories || []).length}</strong>
                  <span>categorías</span>
                </div>
              </div>

              <div className="products-stat">
                <span className="products-stat__icon">
                  <FaTags />
                </span>

                <div>
                  <strong>{filtered.length}</strong>
                  <span>resultados</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {status === "loading" ? (
          <div className="products-feedback">
            <Spinner animation="border" />
            <span>Cargando productos...</span>
          </div>
        ) : status === "error" ? (
          <Alert variant="danger" className="mt-3">
            No se pudieron cargar los productos.
          </Alert>
        ) : catsError ? (
          <Alert variant="danger" className="mt-3">
            No se pudieron cargar las categorías: {catsError}
          </Alert>
        ) : (
          <>
            {looksLikeRls && (
              <Alert variant="warning" className="mt-3">
                Estás recibiendo 0 productos. Normalmente eso pasa cuando RLS
                sigue fastidiando en <b>products</b> o todos tienen{" "}
                <b>is_active = false</b>.
              </Alert>
            )}

            <section className="products-filters-card">
              <div className="products-filters-head">
                <div>
                  <h2>Explora el catálogo</h2>
                  <p>Filtra por nombre, SKU, marca o categoría.</p>
                </div>

                <div className="products-head-actions">
                  <div
                    className="products-view-toggle"
                    aria-label="Cambiar vista"
                  >
                    <button
                      type="button"
                      className={`products-view-btn ${
                        viewMode === "grid" ? "is-active" : ""
                      }`}
                      onClick={() => setViewMode("grid")}
                      aria-pressed={viewMode === "grid"}
                      title="Vista de cuadrícula"
                    >
                      <FaThLarge />
                    </button>

                    <button
                      type="button"
                      className={`products-view-btn ${
                        viewMode === "list" ? "is-active" : ""
                      }`}
                      onClick={() => setViewMode("list")}
                      aria-pressed={viewMode === "list"}
                      title="Vista de lista"
                    >
                      <FaListUl />
                    </button>
                  </div>

                  <Form.Select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="products-control products-pagesize"
                    aria-label="Productos por página"
                  >
                    <option value={6}>6 por página</option>
                    <option value={12}>12 por página</option>
                    <option value={24}>24 por página</option>
                  </Form.Select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="products-clear-btn"
                      onClick={clearFilters}
                    >
                      <FaTimes />
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              <div className="products-filters-meta">
                <div className="products-results-pill">
                  {totalResults} resultado{totalResults === 1 ? "" : "s"}
                </div>

                <div className="products-range">
                  Mostrando {rangeStart}-{rangeEnd} de {totalResults} productos
                </div>
              </div>

              <Row className="g-3 align-items-end">
                <Col xs={12} lg={5}>
                  <Form.Label className="products-label">Buscar</Form.Label>

                  <InputGroup className="products-inputgroup">
                    <InputGroup.Text className="products-input-icon">
                      <FaSearch />
                    </InputGroup.Text>

                    <Form.Control
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Ej: martillo, pintura, pvc, 22333..."
                      className="products-control"
                    />
                  </InputGroup>
                </Col>

                <Col xs={12} md={6} lg={4}>
                  <Form.Label className="products-label">Categoría</Form.Label>

                  <Form.Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="products-control"
                  >
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </Form.Select>
                </Col>

                <Col xs={12} md={6} lg={3}>
                  <Form.Label className="products-label">
                    Ordenar por
                  </Form.Label>

                  <Form.Select
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    className="products-control"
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
                <div className="products-active-filters">
                  {q.trim() && (
                    <Badge bg="light" text="dark">
                      Búsqueda: {q}
                    </Badge>
                  )}

                  {category !== "all" && (
                    <Badge bg="light" text="dark">
                      Categoría: {category}
                    </Badge>
                  )}

                  {order !== "name_asc" && (
                    <Badge bg="light" text="dark">
                      Orden activo
                    </Badge>
                  )}
                </div>
              )}
            </section>

            <Promotions viewKey="products" hideWhenEmpty />

            {totalResults === 0 ? (
              <section className="products-empty">
                <div className="products-empty__icon">📦</div>
                <h3>No encontramos productos</h3>
                <p>Prueba cambiando la búsqueda o quitando algunos filtros.</p>
              </section>
            ) : (
              <>
                <section className="products-grid-wrap">
                  {viewMode === "grid" ? (
                    <Row xs={1} md={2} xl={3} xxl={4} className="g-4">
                      {paginatedItems.map((p) => (
                        <Col key={p.id || p.slug || p.sku}>
                          <div
                            className="product-card-clickbox"
                            role="link"
                            tabIndex={0}
                            onClick={() => handleOpenProduct(p)}
                            onKeyDown={(event) =>
                              handleProductKeyDown(event, p)
                            }
                            aria-label={`Ver detalle de ${
                              p.name || "producto"
                            }`}
                          >
                            <ProductCard product={p} />
                          </div>
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <div className="products-list">
                      {paginatedItems.map((p) => (
                        <div
                          key={p.id || p.slug || p.sku}
                          className="product-list-clickbox"
                          role="link"
                          tabIndex={0}
                          onClick={() => handleOpenProduct(p)}
                          onKeyDown={(event) => handleProductKeyDown(event, p)}
                          aria-label={`Ver detalle de ${
                            p.name || "producto"
                          }`}
                        >
                          <ProductListItem product={p} />
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {totalPages > 1 && (
                  <div className="products-pagination-wrap">
                    <Pagination className="products-pagination mb-0">
                      <Pagination.First
                        onClick={() => setPage(1)}
                        disabled={currentPage === 1}
                      />

                      <Pagination.Prev
                        onClick={() =>
                          setPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage === 1}
                      />

                      {paginationItems.map((item, index) =>
                        typeof item === "number" ? (
                          <Pagination.Item
                            key={item}
                            active={item === currentPage}
                            onClick={() => setPage(item)}
                          >
                            {item}
                          </Pagination.Item>
                        ) : (
                          <Pagination.Ellipsis
                            key={`${item}-${index}`}
                            disabled
                          />
                        )
                      )}

                      <Pagination.Next
                        onClick={() =>
                          setPage((prev) => Math.min(totalPages, prev + 1))
                        }
                        disabled={currentPage === totalPages}
                      />

                      <Pagination.Last
                        onClick={() => setPage(totalPages)}
                        disabled={currentPage === totalPages}
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}