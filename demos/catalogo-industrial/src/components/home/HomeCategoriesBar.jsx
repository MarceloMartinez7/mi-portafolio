import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Placeholder } from "react-bootstrap";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "./HomeCategoriesBar.css";

export default function HomeCategoriesBar() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const scrollerRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    let alive = true;

    async function load() {
      setStatus("loading");
      setError("");

      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,parent_id,sort_order,is_active,image_url")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (!alive) return;

      if (error) {
        setError(error.message || "No se pudieron cargar las categorías.");
        setStatus("error");
        return;
      }

      setRows(Array.isArray(data) ? data : []);
      setStatus("ok");
    }

    load();

    function handleReload() {
      load();
    }

    window.addEventListener("categories:changed", handleReload);

    return () => {
      alive = false;
      window.removeEventListener("categories:changed", handleReload);
    };
  }, []);

  const roots = useMemo(() => {
    const childrenMap = new Map();

    for (const row of rows) {
      if (!row.parent_id) continue;
      if (!childrenMap.has(row.parent_id)) childrenMap.set(row.parent_id, []);
      childrenMap.get(row.parent_id).push(row);
    }

    function findImageFromDescendants(rootId) {
      const queue = [...(childrenMap.get(rootId) || [])];

      while (queue.length) {
        const current = queue.shift();

        if (current?.image_url) return current.image_url;

        const children = childrenMap.get(current.id) || [];
        queue.push(...children);
      }

      return "";
    }

    return rows
      .filter((c) => !c.parent_id)
      .map((root) => ({
        ...root,
        display_image_url: root.image_url || findImageFromDescendants(root.id) || "",
      }));
  }, [rows]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      setCanLeft(el.scrollLeft > 2);
      setCanRight(el.scrollLeft < maxScroll - 2);
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [status, roots.length]);

  function scrollByDir(dir) {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.max(240, Math.floor(el.clientWidth * 0.7));
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }

  const showNav = canLeft || canRight;

  if (status === "error") {
    return (
      <Alert variant="danger" className="mb-3">
        {error}
      </Alert>
    );
  }

  return (
    <section className="homeCats">
      <div className="homeCats__head">
        <h2 className="homeCats__title">Compra por categorías</h2>
        <Link className="homeCats__all" to="/productos">
          Ver todo
        </Link>
      </div>

      <div className="homeCats__wrap">
        <div className="homeCats__scroller" ref={scrollerRef}>
          {status === "loading"
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="homeCats__item homeCats__item--skeleton">
                  <div className="homeCats__circle homeCats__circle--skeleton">
                    <Placeholder as="span" animation="glow" style={{ width: "55%", height: "55%" }}>
                      <Placeholder xs={12} />
                    </Placeholder>
                  </div>
                  <div className="homeCats__label homeCats__label--skeleton">
                    <Placeholder as="span" animation="glow">
                      <Placeholder xs={8} />
                    </Placeholder>
                  </div>
                </div>
              ))
            : roots.map((c) => (
                <Link
                  key={c.id}
                  className="homeCats__item"
                  to={`/productos?cat=${c.slug}`}
                  title={c.name}
                >
                  <div className={`homeCats__circle ${c.display_image_url ? "homeCats__circle--image" : ""}`}>
  {c.display_image_url ? (
    <img src={c.display_image_url} alt={c.name} loading="lazy" />
  ) : (
    <span className="homeCats__fallback">
      {(c.name?.trim()?.[0] ?? "?").toUpperCase()}
    </span>
  )}
</div>
                  <div className="homeCats__label">{c.name}</div>
                </Link>
              ))}
        </div>

        {showNav ? (
          <div className="homeCats__nav" aria-hidden="true">
            <button
              type="button"
              className="homeCats__navBtn"
              onClick={() => scrollByDir(-1)}
              disabled={!canLeft}
              aria-label="Categorías anteriores"
              title="Anterior"
            >
              <FaChevronLeft />
            </button>
            <button
              type="button"
              className="homeCats__navBtn"
              onClick={() => scrollByDir(1)}
              disabled={!canRight}
              aria-label="Categorías siguientes"
              title="Siguiente"
            >
              <FaChevronRight />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}