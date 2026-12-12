import { useEffect, useMemo, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { supabase } from "../../lib/supabaseClient";
import { BannerProvider } from "./BannerContext";

function isWithinWindow(row) {
  const now = Date.now();
  const s = row?.starts_at ? new Date(row.starts_at).getTime() : null;
  const e = row?.ends_at ? new Date(row.ends_at).getTime() : null;
  if (s && now < s) return false;
  if (e && now > e) return false;
  return true;
}

export default function BannerLayout({ viewKey, children }) {
  const [banners, setBanners] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let alive = true;

    (async () => {
      setStatus("loading");
      try {
        const { data, error } = await supabase
          .from("banners")
          .select(
            "id,title,image_url,href,alt_text,sort_order,starts_at,ends_at,is_active,view_key,slot_key"
          )
          .eq("is_active", true)
          .eq("view_key", viewKey)
          .order("slot_key", { ascending: true })
          .order("sort_order", { ascending: true });

        if (!alive) return;
        if (error) throw error;

        const normalized = (data ?? [])
          .map((b) => ({
            ...b,
            view_key: (b.view_key ?? "").toString().trim().toLowerCase(),
            slot_key: (b.slot_key ?? "").toString().trim().toLowerCase(),
          }))
          .filter(isWithinWindow);

        setBanners(normalized);
        setStatus("ok");
      } catch (e) {
        console.error("BannerLayout load error:", e);
        setStatus("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, [viewKey]);

  const ctxValue = useMemo(() => ({ viewKey, banners }), [viewKey, banners]);

  if (status === "loading") {
    return (
      <div className="container py-4">
        <Spinner animation="border" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container py-4">
        <Alert variant="danger">Error cargando banners.</Alert>
      </div>
    );
  }

  return <BannerProvider value={ctxValue}>{children}</BannerProvider>;
}