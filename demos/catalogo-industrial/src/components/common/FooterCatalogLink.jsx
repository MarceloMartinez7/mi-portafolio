import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

function slugify(text = "") {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function FooterCatalogLink() {
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadCatalog() {
      setLoading(true);

      const { data, error } = await supabase
        .from("catalogs")
        .select("id, title, file_url, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error("Error cargando catálogo del footer:", error);
        setCatalog(null);
      } else {
        setCatalog(data ?? null);
      }

      setLoading(false);
    }

    loadCatalog();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleDownload(e) {
    e.preventDefault();

    if (!catalog?.file_url) return;

    try {
      const response = await fetch(catalog.file_url);
      const blob = await response.blob();

      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${slugify(catalog.title || "catalogo-del-mes")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("No se pudo descargar directamente. Abriendo catálogo...", err);
      window.open(catalog.file_url, "_blank", "noopener,noreferrer");
    }
  }

  if (loading) {
    return <p className="cod-footer-muted mb-0">Cargando catálogo...</p>;
  }

  if (!catalog?.file_url) {
    return (
      <p className="cod-footer-muted mb-0">
        Catálogo del mes: pronto disponible
      </p>
    );
  }

  return (
    <p className="cod-footer-muted mb-0">
      <button
        type="button"
        className="cod-footer-catalog-btn"
        onClick={handleDownload}
      >
        Descargar catálogo del mes
      </button>
    </p>
  );
}