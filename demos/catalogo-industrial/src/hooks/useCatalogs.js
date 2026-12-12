import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function getErrorMessage(err) {
  if (!err) return "";
  if (typeof err === "string") return err;
  return err.message || "Ocurrió un error al cargar los catálogos.";
}

function normalizeCatalog(row) {
  return {
    ...row,
    fileUrl: row?.file_url || row?.fileUrl || row?.pdf_url || "",
    isActive: row?.is_active ?? row?.isActive ?? false,
  };
}

export default function useCatalogs() {
  const [catalogs, setCatalogs] = useState([]);
  const [activeCatalog, setActiveCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCatalogs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("catalogs")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      const normalized = (data ?? []).map(normalizeCatalog);

      setCatalogs(normalized);
      setActiveCatalog(normalized[0] ?? null);
    } catch (err) {
      setCatalogs([]);
      setActiveCatalog(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalogs();
  }, [fetchCatalogs]);

  return {
    catalogs,
    activeCatalog,
    loading,
    error,
    refetch: fetchCatalogs,
  };
}