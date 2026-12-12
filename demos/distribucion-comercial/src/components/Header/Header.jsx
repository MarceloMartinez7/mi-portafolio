// src/components/Header/Header.jsx
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {





  FaSearch,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";
const demoDistributionLogo = `${import.meta.env.BASE_URL}demo-assets/logo.svg`;


// Helpers de SKU
import {
  findBySkuExact,
  findBySkuPrefix,
  normalizeSKU,
} from "../../services/productService";

/* Hook: usa el mismo breakpoint que el CSS */
function useMediaQuery(query) {
  const get = () => window.matchMedia(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    if (mql.addEventListener) mql.addEventListener("change", onChange);
    else mql.addListener(onChange);
    return () => {
      if (mql.removeEventListener) mql.removeEventListener("change", onChange);
      else mql.removeListener(onChange);
    };
  }, [query]);
  return matches;
}

const Header = () => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const productsOverviewPath = "/productos?view=products";

  const [isOpen, setIsOpen] = useState(false); // menú móvil
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false); // drawer de búsqueda móvil

  // Sugerencias SKU
  const [suggestions, setSuggestions] = useState([]);
  const [openSug, setOpenSug] = useState(false);
  const [loadingSug, setLoadingSug] = useState(false);
  const debounceRef = useRef(null);

  // refs click-fuera
  const desktopBoxRef = useRef(null);
  const mobileBoxRef = useRef(null);

  // refs para sticky/fixed
  const topBarRef = useRef(null);
  const bottomBarRef = useRef(null);

  // Estado para fijar la barra azul
  const [isStuck, setIsStuck] = useState(false);
  const [blueH, setBlueH] = useState(64); // altura calculada de la barra azul

  // Altura del top-bar y visibilidad del logo en móvil (solo en el tope)
  const [topH, setTopH] = useState(0);
  const [showTopMobile, setShowTopMobile] = useState(true);

  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen((v) => !v);
  const toggleSearch = () => {
    setIsOpen(false);
    setShowSearch((v) => !v);
  };

  // Cierra paneles al volver a desktop
  useEffect(() => {
    if (!isMobile) {
      setIsOpen(false);
      setShowSearch(false);
      setOpenSug(false);
    }
  }, [isMobile]);

  // Bloquear scroll del body cuando hay paneles abiertos
  useEffect(() => {
    document.body.style.overflow = isOpen || showSearch ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, showSearch]);

  // Cerrar sugerencias al hacer click fuera
  useEffect(() => {
    const onClick = (e) => {
      const t = e.target;
      const inDesktop = desktopBoxRef.current?.contains(t);
      const inMobile = mobileBoxRef.current?.contains(t);
      if (!inDesktop && !inMobile) setOpenSug(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Debounce búsqueda SKU
  const handleChange = (e) => {
    const v = e.target.value;
    setSearchTerm(v);

    clearTimeout(debounceRef.current);
    if (!v.trim()) {
      setSuggestions([]);
      setOpenSug(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const norm = normalizeSKU(v);
      if (!norm) {
        setSuggestions([]);
        setOpenSug(false);
        return;
      }
      try {
        setLoadingSug(true);
        const pref = await findBySkuPrefix(v, { availableOnly: true, max: 6 });
        setSuggestions(pref);
        setOpenSug(pref.length > 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSug(false);
      }
    }, 250);
  };

  // Enviar búsqueda
  const handleSearch = async (e) => {
    e?.preventDefault?.();
    const q = searchTerm.trim();
    if (!q) return;

    try {
      const exact = await findBySkuExact(q);
      if (exact.length === 1) {
        navigate(`/productos?search=${encodeURIComponent(q)}`);
      } else {
        navigate(`/productos?search=${encodeURIComponent(q)}`);
      }
    } catch (err) {
      console.error(err);
      navigate(`/productos?search=${encodeURIComponent(q)}`);
    } finally {
      setOpenSug(false);
      if (isMobile) setShowSearch(false);
    }
  };

  const selectSuggestion = (prod) => {
    const q = prod.sku || prod.name || "";
    navigate(`/productos?search=${encodeURIComponent(q)}`);
    setOpenSug(false);
    if (isMobile) setShowSearch(false);
  };

  /* Alturas y sticky */
  useEffect(() => {
    const recalcBlue = () => {
      const h = bottomBarRef.current?.offsetHeight ?? 64;
      setBlueH(h);
    };
    recalcBlue();
    window.addEventListener("resize", recalcBlue);
    return () => window.removeEventListener("resize", recalcBlue);
  }, []);

  useEffect(() => {
    const recalcTop = () => {
      const h = topBarRef.current?.offsetHeight ?? 0;
      setTopH(h);
    };
    recalcTop();
    window.addEventListener("resize", recalcTop);
    return () => window.removeEventListener("resize", recalcTop);
  }, []);

  // Fijar/desfijar barra azul y mostrar logo en móvil solo en el tope
  useEffect(() => {
    const getTopH = () => topBarRef.current?.offsetHeight ?? 0;
    const onScroll = () => {
      setIsStuck(window.scrollY > getTopH() - 1);
      if (isMobile) setShowTopMobile(window.scrollY <= 1);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isMobile]);

  /* estilos inline para el portal */
  const offcanvasStyle = {
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    width: "260px",
    maxWidth: "86vw",
    background: "#222a5c",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    transform: isOpen ? "translateX(0)" : "translateX(110%)",
    transition: "transform .3s ease",
    zIndex: 3000,
    boxShadow: "-6px 0 18px rgba(0,0,0,.18)",
  };

  // overlay por debajo del drawer de búsqueda
  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.45)",
    zIndex: isOpen || showSearch ? 1990 : 800,
  };

  // Drawer (fijo) — top depende de si el top-bar está visible en móvil
  const searchDrawerStyle = {
    position: "fixed",
    left: 0,
    right: 0,
    top: isMobile ? (showTopMobile ? blueH + topH : blueH) : 0,
    background: "#fff",
    transform: showSearch ? "translateY(0)" : "translateY(-120%)",
    transition: "transform .28s ease",
    boxShadow: "0 8px 24px rgba(0,0,0,.18)",
    zIndex: 2005,
  };

  return (
    <header
      className={`header ${isStuck ? "is-stuck" : ""}`}
      style={{ paddingTop: isStuck ? blueH : 0 }}
    >
      {/* Barra superior (logo). En móvil: solo visible en el tope */}
      <div
        className="top-bar"
        ref={topBarRef}
        style={
          isMobile
            ? {
                transform: showTopMobile ? "translateY(0)" : "translateY(-100%)",
                transition: "transform .22s ease",
              }
            : undefined
        }
      >
        <div className="logo">
          <Link to="/">
            <img src={demoDistributionLogo} alt="Distribución comercial Logo" />
          </Link>
        </div>

        {/* Buscador (compacto) solo desktop */}
        {!isMobile && (
          <div className="search-box" ref={desktopBoxRef}>
            <form onSubmit={handleSearch} className="search-pill xs">
              <span className="search-icon" aria-hidden>
                <FaSearch />
              </span>
              <input
                type="text"
                placeholder="Buscar Producto"
                value={searchTerm}
                onChange={handleChange}
                aria-label="Buscar producto por nombre o SKU"
              />
              <button type="submit" className="search-btn">
                <span className="label">Buscar</span>
                <span className="arrow" aria-hidden>
                  →
                </span>
              </button>
            </form>

            {/* Sugerencias SKU (desktop) */}
            {openSug && (
              <div className="search-suggestions">
                {loadingSug && (
                  <div className="search-sug-item muted">Buscando…</div>
                )}
                {!loadingSug && suggestions.length === 0 && (
                  <div className="search-sug-item muted">
                    Sin coincidencias por SKU
                  </div>
                )}
                {!loadingSug &&
                  suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="search-sug-item"
                      onClick={() => selectSuggestion(p)}
                    >
                      {p.images?.[0] && (
                        <img src={p.images[0]} alt={p.name} className="sug-thumb" />
                      )}
                      <div className="sug-meta">
                        <div className="sug-name">{p.name || "Producto"}</div>
                        <div className="sug-sku">SKU: {p.sku || "—"}</div>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Barra inferior (azul) */}
      <div className={`bottom-bar ${isStuck ? "stuck" : ""}`} ref={bottomBarRef}>

        {/* Menú desktop (oculto en móvil) */}
        {!isMobile && (
          <nav className="desktop-nav">
            <Link to="/">Inicio</Link>
            <Link to="/nosotros">Nosotros</Link>
            <Link to={productsOverviewPath}>Productos</Link>
            <Link to="/promociones">Promociones</Link>
            <Link to="/marcas">Marcas</Link>
            <Link to="/contacto">Contacto</Link>
          </nav>
        )}

        <div className="actions-right">
          {isMobile && (
            <button
              className="icon-button"
              onClick={toggleSearch}
              aria-label="Mostrar buscador"
            >
              <FaSearch />
            </button>
          )}

          {isMobile && (
            <div
              className={`hamburger ${isOpen ? "open" : ""}`}
              onClick={toggleMenu}
              aria-label="Abrir menú"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" ? toggleMenu() : null)}
            >
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          {!isMobile && (
            <div className="auth-links">
              <Link to="/login" className="login">
                Ingresar
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bandeja de búsqueda móvil (fija y por encima del overlay) */}
      {isMobile && (
        <div
          className={`search-drawer ${showSearch ? "open" : ""}`}
          ref={mobileBoxRef}
          style={searchDrawerStyle}
        >
          <form onSubmit={handleSearch} className="search-drawer-form">
            <input
              type="text"
              placeholder="Buscar por nombre o SKU…"
              value={searchTerm}
              onChange={handleChange}
              autoFocus
            />
            <button type="submit" aria-label="Buscar">
              <FaSearch />
            </button>
          </form>

          {/* Sugerencias SKU (móvil) */}
          {openSug && (
            <div className="search-suggestions mobile">
              {loadingSug && (
                <div className="search-sug-item muted">Buscando…</div>
              )}
              {!loadingSug && suggestions.length === 0 && (
                <div className="search-sug-item muted">
                  Sin coincidencias por SKU
                </div>
              )}
              {!loadingSug &&
                suggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="search-sug-item"
                    onClick={() => selectSuggestion(p)}
                  >
                    {p.images?.[0] && (
                      <img src={p.images[0]} alt={p.name} className="sug-thumb" />
                    )}
                    <div className="sug-meta">
                      <div className="sug-name">{p.name || "Producto"}</div>
                      <div className="sug-sku">SKU: {p.sku || "—"}</div>
                    </div>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Menú móvil + overlay en PORTAL */}
      {isMobile &&
        createPortal(
          <>
            <div
              className={`cd-offcanvas ${isOpen ? "active" : ""}`}
              data-offcanvas="true"
              style={offcanvasStyle}
              role="dialog"
              aria-modal="true"
              aria-label="Menú móvil"
            >
              <Link to="/" onClick={toggleMenu}>
                Inicio
              </Link>
              <Link to="/nosotros" onClick={toggleMenu}>
                Nosotros
              </Link>
              <Link to={productsOverviewPath} onClick={toggleMenu}>
                Productos
              </Link>
              <Link to="/promociones" onClick={toggleMenu}>
                Promociones
              </Link>
              <Link to="/marcas" onClick={toggleMenu}>
                Marcas
              </Link>
              <Link to="/contacto" onClick={toggleMenu}>
                Contacto
              </Link>
              <Link to="/login" onClick={toggleMenu}>
                Ingresar
              </Link>
            </div>

            {(isOpen || showSearch) && (
              <div
                className="cd-overlay"
                style={overlayStyle}
                onClick={() => {
                  setIsOpen(false);
                  setShowSearch(false);
                  setOpenSug(false);
                }}
              />
            )}
          </>,
          document.body
        )}
    </header>
  );
};

export default Header;
