import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function usePromotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getPromotionDate = (promotion) => {
    return (
      promotion.created_at ||
      promotion.starts_at ||
      promotion.start_date ||
      promotion.updated_at ||
      null
    );
  };

  const isPromotionActive = (promotion) => {
    const now = new Date();

    const activeValue =
      promotion.is_active ??
      promotion.active ??
      promotion.status;

    const startsAt = promotion.starts_at || promotion.start_date || null;
    const endsAt = promotion.ends_at || promotion.end_date || null;

    const activeByStatus =
      activeValue === undefined ||
      activeValue === null ||
      activeValue === true ||
      activeValue === "active" ||
      activeValue === "activo";

    const activeByStart = !startsAt || new Date(startsAt) <= now;
    const activeByEnd = !endsAt || new Date(endsAt) >= now;

    return activeByStatus && activeByStart && activeByEnd;
  };

  const loadPromotions = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("promotions")
        .select("*");

      if (error) {
        throw error;
      }

      const activePromotions = (data || [])
        .filter(isPromotionActive)
        .sort((a, b) => {
          const dateA = getPromotionDate(a);
          const dateB = getPromotionDate(b);

          return new Date(dateB || 0) - new Date(dateA || 0);
        });

      setPromotions(activePromotions);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las promociones");
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromotions();
  }, []);

  return {
    promotions,
    loading,
    error,
    reload: loadPromotions,
  };
}