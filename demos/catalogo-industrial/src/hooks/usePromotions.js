import { useEffect, useState } from "react";
import { listPromotions } from "../services/productServices";

export function usePromotions() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const data = await listPromotions();
        if (!mounted) return;
        setItems(data);
        setStatus("ok");
      } catch {
        if (!mounted) return;
        setStatus("error");
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return { items, status };
}
