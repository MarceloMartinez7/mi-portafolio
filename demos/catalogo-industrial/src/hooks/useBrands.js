import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useBrands() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | error
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      setStatus("loading");
      setError("");

      const { data, error } = await supabase
        .from("brands")
        .select("id,name,slug,logo_url,cover_url,description,sort_order,is_active")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (!alive) return;

      if (error) {
        setError(error.message || "Error cargando marcas.");
        setStatus("error");
        return;
      }

      setItems(Array.isArray(data) ? data : []);
      setStatus("ok");
    })();

    return () => {
      alive = false;
    };
  }, []);

  return { items, status, error };
}