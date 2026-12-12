import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiChevronRight,
  FiExternalLink,
  FiMenu,
  FiX,
} from "react-icons/fi";

import "./CategoriesMegaMenu.css";

const ROOT_KEY = "__root__";

function byOrderThenName(a, b) {
  const ao = a?.sort_order ?? 999999;
  const bo = b?.sort_order ?? 999999;

  if (ao !== bo) return ao - bo;

  return String(a?.name ?? "").localeCompare(String(b?.name ?? ""));
}

export default function CategoriesMegaMenu({ categories = [], loading = false }) {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState([]);

  const wrapRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const { childrenByParent } = useMemo(() => {
    const map = new Map();

    for (const category of categories) {
      const parentId = category.parent_id ?? ROOT_KEY;

      if (!map.has(parentId)) {
        map.set(parentId, []);
      }

      map.get(parentId).push(category);
    }

    for (const [key, items] of map.entries()) {
      items.sort(byOrderThenName);
      map.set(key, items);
    }

    return { childrenByParent: map };
  }, [categories]);

  const getChildren = (parentId) => childrenByParent.get(parentId) ?? [];

  const hasChildren = (id) => {
    return (childrenByParent.get(id)?.length ?? 0) > 0;
  };

  const closeMenu = () => {
    setOpen(false);
    setPath([]);
  };

  const goToCategory = (category) => {
    closeMenu();

    const key = category?.slug ?? category?.id;

    if (!key) return;

    navigate(`/productos?cat=${encodeURIComponent(key)}`);
  };

  const pickAt = (paneIndex, category) => {
    const basePath = path.slice(0, paneIndex);

    if (hasChildren(category.id)) {
      setPath([...basePath, category]);
      return;
    }

    goToCategory(category);
  };

  const goBack = () => {
    setPath((currentPath) => currentPath.slice(0, -1));
  };

  useEffect(() => {
    function onDocClick(event) {
      if (!open) return;
      if (!wrapRef.current) return;

      if (!wrapRef.current.contains(event.target)) {
        closeMenu();
      }
    }

    document.addEventListener("mousedown", onDocClick);

    return () => {
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [open]);

  useEffect(() => {
    function onKey(event) {
      if (!open) return;

      if (event.key === "Escape") {
        closeMenu();
      }
    }

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    setTimeout(() => {
      panelRef.current?.focus?.();
    }, 0);
  }, [open]);

  const panes = useMemo(() => {
    const items = [
      {
        title: "Todas las categorías",
        parentId: ROOT_KEY,
        selectedId: path[0]?.id ?? null,
        category: null,
      },
    ];

    for (let index = 0; index < path.length; index++) {
      const selectedCategory = path[index];

      items.push({
        title: selectedCategory.name,
        parentId: selectedCategory.id,
        selectedId: path[index + 1]?.id ?? null,
        category: selectedCategory,
      });
    }

    return items;
  }, [path]);

  const level = path.length;
  const currentCategory = level > 0 ? path[level - 1] : null;

  const breadcrumb = useMemo(() => {
    if (path.length === 0) return "Categorías";

    return ["Categorías", ...path.map((category) => category.name)].join(" / ");
  }, [path]);

  return (
    <div className="catMegaWrap" ref={wrapRef}>
      <button
        type="button"
        className={`catMegaBtn ${open ? "is-open" : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <FiMenu className="catMegaBtn__icon" aria-hidden="true" />
        <span>Categorías</span>
      </button>

      {open ? (
        <>
          <div className="catMegaBackdrop" onClick={closeMenu} />

          <div
            className="catMegaPanel"
            role="dialog"
            aria-label="Menú de categorías"
            tabIndex={-1}
            ref={panelRef}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="catMegaTop">
              <div className="catMegaBreadcrumb" title={breadcrumb}>
                {breadcrumb}
              </div>

              <div className="catMegaTopActions">
                {level > 0 ? (
                  <button
                    type="button"
                    className="catBackBtn"
                    onClick={goBack}
                  >
                    <FiArrowLeft aria-hidden="true" />
                    <span>Atrás</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  className="catCloseBtn"
                  onClick={closeMenu}
                  aria-label="Cerrar menú"
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="catMegaLoading">
                <span />
                <span />
                <span />
              </div>
            ) : (
              <div className="catMegaViewport">
                <div
                  className="catMegaCarousel"
                  style={{ transform: `translateX(-${level * 100}%)` }}
                >
                  {panes.map((pane, paneIndex) => {
                    const items = getChildren(pane.parentId);

                    return (
                      <div
                        className="catMegaPane"
                        key={`${pane.parentId}:${paneIndex}`}
                      >
                        <div className="catPaneHeader">
                          <div className="catPaneTitle">{pane.title}</div>

                          {pane.category ? (
                            <button
                              type="button"
                              className="catPaneGoBtn"
                              onClick={() => goToCategory(pane.category)}
                            >
                              Ver productos
                            </button>
                          ) : null}
                        </div>

                        {items.length === 0 ? (
                          <div className="catEmpty">
                            No hay subcategorías disponibles.
                          </div>
                        ) : (
                          <ul className="catList">
                            {items.map((category) => {
                              const next = hasChildren(category.id);
                              const active = pane.selectedId === category.id;

                              return (
                                <li key={category.id}>
                                  <button
                                    type="button"
                                    className={`catItem ${
                                      active ? "active" : ""
                                    }`}
                                    onClick={() => pickAt(paneIndex, category)}
                                  >
                                    <span className="catItemText">
                                      {category.name}
                                    </span>

                                    <span className="catItemIcon">
                                      {next ? (
                                        <FiChevronRight aria-hidden="true" />
                                      ) : (
                                        <FiExternalLink aria-hidden="true" />
                                      )}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {currentCategory ? (
              <div className="catMegaBottom">
                <button
                  type="button"
                  className="catGoCurrentBtn"
                  onClick={() => goToCategory(currentCategory)}
                >
                  Ver productos de {currentCategory.name}
                </button>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}