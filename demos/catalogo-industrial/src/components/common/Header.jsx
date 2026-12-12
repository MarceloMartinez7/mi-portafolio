import React, { useEffect, useRef, useState } from "react";
import {
  Container,
  Navbar,
  Nav,
  Form,
  InputGroup,
  Button,
  Offcanvas,
} from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {




  FaSearch,
  FaBars,
} from "react-icons/fa";

import { supabase } from "../../lib/supabaseClient";
import CategoriesMegaMenu from "../home/CategoriesMegaMenu";

import "./styles/Header.css";
const logo = `${import.meta.env.BASE_URL}demo-assets/logo.svg`;


export default function Header() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const [catItems, setCatItems] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [q, setQ] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isNavPinned, setIsNavPinned] = useState(false);
  const [navHeight, setNavHeight] = useState(0);

  const topbarRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    let alive = true;

    async function fetchCategories() {
      setCatLoading(true);

      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,parent_id,sort_order,is_active,image_url")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (!alive) return;

      if (error) {
        console.error("Error cargando categorías:", error);
        setCatItems([]);
      } else {
        setCatItems(Array.isArray(data) ? data : []);
      }

      setCatLoading(false);
    }

    fetchCategories();

    function onCatsChanged() {
      fetchCategories();
    }

    window.addEventListener("categories:changed", onCatsChanged);

    return () => {
      alive = false;
      window.removeEventListener("categories:changed", onCatsChanged);
    };
  }, []);

  useEffect(() => {
    function measureNav() {
      setNavHeight(navRef.current?.offsetHeight || 0);
    }

    measureNav();
    window.addEventListener("resize", measureNav);

    return () => {
      window.removeEventListener("resize", measureNav);
    };
  }, []);

  useEffect(() => {
    function handleScroll() {
      const topbarHeight = topbarRef.current?.offsetHeight || 0;
      setIsNavPinned(window.scrollY >= topbarHeight);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const panelTo =
    !user ? "/admin" : role === "admin" ? "/admin/dashboard" : "/admin";

  const panelLabel = user && role === "admin" ? "Panel" : "Ingresar";

  const linkClass = ({ isActive }) => `cod-link${isActive ? " active" : ""}`;

  const onSearch = (e) => {
    e.preventDefault();

    const query = q.trim();

    if (!query) return;

    navigate(`/productos?q=${encodeURIComponent(query)}`);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const NavItems = ({ onItemClick }) => (
    <>
      <NavLink className={linkClass} to="/" end onClick={onItemClick}>
        Inicio
      </NavLink>

      <NavLink className={linkClass} to="/nosotros" onClick={onItemClick}>
        Nosotros
      </NavLink>

      <NavLink className={linkClass} to="/productos" onClick={onItemClick}>
        Productos
      </NavLink>

      <NavLink className={linkClass} to="/marcas" onClick={onItemClick}>
        Marcas
      </NavLink>

      <NavLink className={linkClass} to="/catalogos" onClick={onItemClick}>
        Catálogo
      </NavLink>

      <NavLink className={linkClass} to="/contacto" onClick={onItemClick}>
        Contacto
      </NavLink>
    </>
  );

  return (
    <header
      className={`cod-header${isNavPinned ? " is-nav-pinned" : ""}`}
      style={{ "--cod-nav-height": `${navHeight}px` }}
    >
      <div className="cod-topbar" ref={topbarRef}>
        <Container className="cod-topbar-inner">
          <NavLink to="/" className="cod-logo" aria-label="Ir al inicio">
            <img src={logo} alt="Catálogo industrial" />
          </NavLink>

          <Form className="cod-search" onSubmit={onSearch}>
            <InputGroup className="cod-search-group">
              <span className="cod-search-icon">
                <FaSearch />
              </span>

              <Form.Control
                className="cod-search-input"
                placeholder="Buscar Producto"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />

              <Button className="cod-search-btn" type="submit">
                Buscar <span className="cod-search-arrow">→</span>
              </Button>
            </InputGroup>
          </Form>
        </Container>
      </div>

      <div className="cod-navwrap" ref={navRef}>
        <Navbar className="cod-navbar navbar-dark">
          <Container className="cod-nav-inner">
            <div className="cod-leftnav">
              <div className="cod-catwrap">
                <CategoriesMegaMenu
                  categories={catItems}
                  loading={catLoading}
                />
              </div>
            </div>

            <div className="d-none d-lg-flex flex-grow-1 align-items-center">
              <Nav className="cod-menu mx-auto">
                <NavItems onItemClick={() => {}} />
              </Nav>

              <div className="cod-auth">
                <NavLink className="cod-auth-link" to={panelTo}>
                  {panelLabel}
                </NavLink>
              </div>
            </div>

            <button
              type="button"
              className="cod-mobmenu-btn d-lg-none"
              aria-label="Abrir menú"
              onClick={() => setMobileMenuOpen(true)}
            >
              <FaBars />
            </button>
          </Container>
        </Navbar>
      </div>

      <Offcanvas
        show={mobileMenuOpen}
        onHide={closeMobileMenu}
        placement="end"
        style={{ background: "#1f2a59", color: "#fff" }}
      >
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title style={{ color: "#fff", fontWeight: 800 }}>
            Menú
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body>
          <Nav className="d-flex flex-column" style={{ gap: 10 }}>
            <NavItems onItemClick={closeMobileMenu} />
          </Nav>

          <div
            style={{
              marginTop: 16,
              paddingTop: 12,
              borderTop: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <NavLink
              className="cod-auth-link"
              to={panelTo}
              onClick={closeMobileMenu}
            >
              {panelLabel}
            </NavLink>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </header>
  );
}