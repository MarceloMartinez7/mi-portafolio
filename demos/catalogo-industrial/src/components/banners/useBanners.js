import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

function getErrorMessage(err) {
  if (!err) return "";
  if (typeof err === "string") return err;
  return err.message || "Ocurrió un error inesperado.";
}

function normKey(v) {
  return String(v || "").trim().toLowerCase();
}

export function useBanners(viewKey, slotKey) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | empty | error
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      const v = normKey(viewKey);
      const s = normKey(slotKey);

      if (!v || !s) {
        setItems([]);
        setStatus("empty");
        return;
      }

      setStatus("loading");
      setError("");

      try {
        const { data, error } = await supabase
          .from("banners")
          .select(
            "id,title,image_url,alt_text,href,sort_order,starts_at,ends_at,is_active,view_key,slot_key"
          )
          .eq("is_active", true)
          .eq("view_key", v)
          .eq("slot_key", s)
          .order("sort_order", { ascending: true });

        if (!alive) return;

        if (error) {
          setError(getErrorMessage(error));
          setStatus("error");
          return;
        }

        const now = new Date();
        const filtered = (data || []).filter((b) => {
          const st = b.starts_at ? new Date(b.starts_at) : null;
          const en = b.ends_at ? new Date(b.ends_at) : null;
          if (st && now < st) return false;
          if (en && now > en) return false;
          return true;
        });

        setItems(filtered);
        setStatus(filtered.length ? "ok" : "empty");
      } catch (e) {
        if (!alive) return;
        setError(getErrorMessage(e));
        setStatus("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, [viewKey, slotKey]);

  return { items, status, error };
}