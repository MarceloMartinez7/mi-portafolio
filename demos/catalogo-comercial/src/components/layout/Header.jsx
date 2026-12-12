import { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
const logodemoCatalog = `${import.meta.env.BASE_URL}demo-assets/logo.svg`;
import { useCategories } from "../../hooks/useCategories";
import "./Header.css";

const navItems = [
  { to: "/ofertas", label: "Ofertas" },
  { to: "/catalogos", label: "Catálogos" },
  { to: "/contacto", label: "Contacto" },
];

function getCategoryUrl(slug) {
  if (!slug) return "/productos";
  return `/productos?categoria=${encodeURIComponent(slug)}`;
}

function findFirstIndexWithChildren(items) {
  const index = items.findIndex((item) => item.children?.length > 0);
  return index >= 0 ? index : 0;
}

function ProductsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6.5h16M4 12h16M4 17.5h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CaretIcon({ open = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      aria-hidden="true"
      focusable="false"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 0.2s ease",
      }}
    >
      <path
        d="M7 10l5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const { tree: categoryTree, status: categoriesStatus } = useCategories();

  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [activeMainIndex, setActiveMainIndex] = useState(0);
  const [activeSubIndex, setActiveSubIndex] = useState(0);
  const [search, setSearch] = useState("");

  const productsActive = location.pathname.startsWith("/productos");

  const safeCategoryTree = useMemo(() => {
    return Array.isArray(categoryTree) ? categoryTree : [];
  }, [categoryTree]);

  const activeMain =
    safeCategoryTree[activeMainIndex] || safeCategoryTree[0] || null;

  const activeSub =
    activeMain?.children?.[activeSubIndex] || activeMain?.children?.[0] || null;

  const hasCategories = safeCategoryTree.length > 0;

  const closeMenu = () => {
    setMenuOpen(false);
    setMegaOpen(false);
    setMobileProductsOpen(false);
  };

  const prepareMegaMenu = () => {
    if (!safeCategoryTree[activeMainIndex]) {
      const nextIndex = findFirstIndexWithChildren(safeCategoryTree);
      setActiveMainIndex(nextIndex);
      setActiveSubIndex(0);
    }
  };

  const handleToggleMenu = () => {
    const nextState = !menuOpen;

    setMenuOpen(nextState);
    setMegaOpen(false);

    if (!nextState) {
      setMobileProductsOpen(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const cleanSearch = search.trim();

    if (!cleanSearch) {
      navigate("/productos");
      closeMenu();
      return;
    }

    navigate(`/productos?buscar=${encodeURIComponent(cleanSearch)}`);
    closeMenu();
  };

  const handleDesktopProductsMouseEnter = () => {
    if (!hasCategories) return;

    prepareMegaMenu();
    setMegaOpen(true);
  };

  const handleDesktopProductsMouseLeave = () => {
    setMegaOpen(false);
  };

  const handleDesktopProductsBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setMegaOpen(false);
    }
  };

  const handleMobileCategoriesToggle = () => {
    if (!hasCategories) {
      navigate("/productos");
      closeMenu();
      return;
    }

    setMobileProductsOpen((prev) => !prev);
  };

  const handleMainCategoryEnter = (index) => {
    setActiveMainIndex(index);
    setActiveSubIndex(0);
  };

  const renderDesktopMegaMenu = () => {
    if (categoriesStatus === "loading") {
      return (
        <div className="at-header__mega-loading">
          Cargando categorías...
        </div>
      );
    }

    if (!hasCategories) {
      return (
        <div className="at-header__mega-empty">
          No hay categorías activas todavía.
        </div>
      );
    }

    return (
      <div className="at-header__mega-desktop d-none d-lg-grid">
        <div className="at-header__mega-col">
          <p className="at-header__mega-title">Categorías</p>

          {safeCategoryTree.map((category, index) => (
            <NavLink
              key={category.id}
              to={getCategoryUrl(category.slug)}
              className={`at-header__mega-button ${
                activeMainIndex === index ? "is-active" : ""
              }`}
              onMouseEnter={() => handleMainCategoryEnter(index)}
              onFocus={() => handleMainCategoryEnter(index)}
              onClick={closeMenu}
            >
              <span>{category.name}</span>

              {category.children?.length > 0 && (
                <span aria-hidden="true">›</span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="at-header__mega-col">
          <p className="at-header__mega-title">
            {activeMain?.name || "Subcategorías"}
          </p>

          {activeMain?.children?.length > 0 ? (
            activeMain.children.map((subcategory, index) => (
              <NavLink
                key={subcategory.id}
                to={getCategoryUrl(subcategory.slug)}
                className={`at-header__mega-button ${
                  activeSubIndex === index ? "is-active" : ""
                }`}
                onMouseEnter={() => setActiveSubIndex(index)}
                onFocus={() => setActiveSubIndex(index)}
                onClick={closeMenu}
              >
                <span>{subcategory.name}</span>

                {subcategory.children?.length > 0 && (
                  <span aria-hidden="true">›</span>
                )}
              </NavLink>
            ))
          ) : (
            <NavLink
              to={getCategoryUrl(activeMain?.slug)}
              className="at-header__mega-featured"
              onClick={closeMenu}
            >
              Ver productos de {activeMain?.name}
            </NavLink>
          )}
        </div>

        <div className="at-header__mega-col at-header__mega-col--last">
          <p className="at-header__mega-title">
            {activeSub?.name || activeMain?.name || "Productos"}
          </p>

          <NavLink
            to={getCategoryUrl(activeSub?.slug || activeMain?.slug)}
            className="at-header__mega-featured"
            onClick={closeMenu}
          >
            Ver todo en {activeSub?.name || activeMain?.name}
          </NavLink>

          <div className="at-header__mega-leaf-list">
            {activeSub?.children?.length > 0 ? (
              activeSub.children.map((item) => (
                <NavLink
                  key={item.id}
                  to={getCategoryUrl(item.slug)}
                  className="at-header__mega-leaf"
                  onClick={closeMenu}
                >
                  {item.name}
                </NavLink>
              ))
            ) : (
              <span className="at-header__mega-help">
                Esta categoría no tiene más niveles.
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderMobileMegaMenu = () => {
    if (categoriesStatus === "loading") {
      return (
        <div className="at-header__mega-loading">
          Cargando categorías...
        </div>
      );
    }

    if (!hasCategories) {
      return (
        <div className="at-header__mega-empty">
          No hay categorías activas todavía.
        </div>
      );
    }

    return (
      <div className="at-header__mega-mobile">
        <NavLink
          to="/productos"
          className="at-header__mega-mobile-all"
          onClick={closeMenu}
        >
          Ver todos los productos
        </NavLink>

        {safeCategoryTree.map((category) => (
          <details key={category.id} className="at-header__mobile-category">
            <summary>{category.name}</summary>

            <div className="at-header__mobile-category-body">
              <NavLink
                to={getCategoryUrl(category.slug)}
                className="at-header__mobile-main-link"
                onClick={closeMenu}
              >
                Ver todo en {category.name}
              </NavLink>

              {category.children?.map((subcategory) => (
                <div
                  key={subcategory.id}
                  className="at-header__mobile-subgroup"
                >
                  <NavLink
                    to={getCategoryUrl(subcategory.slug)}
                    className="at-header__mobile-subtitle"
                    onClick={closeMenu}
                  >
                    {subcategory.name}
                  </NavLink>

                  {subcategory.children?.length > 0 && (
                    <div className="at-header__mobile-leaves">
                      {subcategory.children.map((item) => (
                        <NavLink
                          key={item.id}
                          to={getCategoryUrl(item.slug)}
                          className="at-header__mobile-leaf"
                          onClick={closeMenu}
                        >
                          {item.name}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    );
  };

  return (
    <header className="at-header">
      <div className="at-header__accent" />

      <div className="container py-3">
        <div className="row align-items-center g-3">
          <div className="col-auto order-1">
            <NavLink to="/" className="at-header__brand" onClick={closeMenu}>
              <img
                src={logodemoCatalog}
                alt="Catálogo comercial"
                className="at-header__logo img-fluid"
              />
            </NavLink>
          </div>

          <div className="col-auto ms-auto order-2 d-lg-none">
            <button
              type="button"
              className={`at-header__toggle ${menuOpen ? "is-open" : ""}`}
              onClick={handleToggleMenu}
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

          <div className="col-12 col-lg order-3 order-lg-2">
            <form
              className="at-header__search mx-lg-auto"
              onSubmit={handleSearch}
            >
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar en toda la tienda..."
                aria-label="Buscar productos"
              />

              <button type="submit" aria-label="Buscar">
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  aria-hidden="true"
                >
                  <path
                    d="M10.7 5.2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0-2.2a7.7 7.7 0 1 0 4.78 13.74l3.89 3.89a1.15 1.15 0 0 0 1.62-1.62l-3.89-3.89A7.7 7.7 0 0 0 10.7 3Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="at-header__nav-wrap">
        <div className="container position-relative">
          <nav className="at-header__nav d-none d-lg-flex align-items-center">
            <div
              className="at-header__products-item"
              onMouseEnter={handleDesktopProductsMouseEnter}
              onMouseLeave={handleDesktopProductsMouseLeave}
              onFocus={handleDesktopProductsMouseEnter}
              onBlur={handleDesktopProductsBlur}
            >
              <NavLink
                to="/productos"
                className={`at-header__products-trigger ${
                  productsActive ? "is-active" : ""
                }`}
                onClick={closeMenu}
                aria-haspopup="true"
                aria-expanded={megaOpen}
              >
                <span className="at-header__products-icon" aria-hidden="true">
                  <ProductsIcon />
                </span>
                Productos
                <span className="at-header__products-caret" aria-hidden="true">
                  <CaretIcon open={megaOpen} />
                </span>
              </NavLink>

              <div
                className={`at-header__products-menu ${
                  megaOpen ? "is-open" : ""
                }`}
              >
                <div className="at-header__mega-inner">
                  {renderDesktopMegaMenu()}
                </div>
              </div>
            </div>

            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `at-header__link ${isActive ? "is-active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <nav
            className={`at-header__mobile-nav d-lg-none ${
              menuOpen ? "is-open" : ""
            }`}
          >
            <div className="d-flex align-items-stretch gap-2">
              <NavLink
                to="/productos"
                onClick={closeMenu}
                className={`at-header__products-trigger at-header__products-trigger--mobile flex-grow-1 ${
                  productsActive ? "is-active" : ""
                }`}
              >
                <span className="at-header__products-icon" aria-hidden="true">
                  <ProductsIcon />
                </span>
                Productos
              </NavLink>

              <button
                type="button"
                className={`at-header__products-trigger at-header__products-trigger--mobile px-3 ${
                  mobileProductsOpen ? "is-active" : ""
                }`}
                onClick={handleMobileCategoriesToggle}
                aria-label="Mostrar categorías de productos"
                aria-haspopup="true"
                aria-expanded={mobileProductsOpen}
              >
                <span className="at-header__products-caret" aria-hidden="true">
                  <CaretIcon open={mobileProductsOpen} />
                </span>
              </button>
            </div>

            <div
              className={`at-header__mobile-products ${
                mobileProductsOpen ? "is-open" : ""
              }`}
            >
              {renderMobileMegaMenu()}
            </div>

            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `at-header__link ${isActive ? "is-active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
