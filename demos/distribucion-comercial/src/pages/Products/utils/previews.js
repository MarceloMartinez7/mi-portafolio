// src/pages/Products/utils/previews.js

// 1) construye preview desde estado (no toca red)
export const buildPreviewFromState = (products, subId) => {
  const items = (products || [])
    .filter((p) => {
      const ps = p.subcategory;
      const match =
        (ps && typeof ps === "object" && (ps.id === subId || ps._id === subId)) ||
        (typeof ps === "string" && ps === subId);
      const availableOk = p.available === undefined ? true : !!p.available;
      return match && availableOk;
    })
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""))
    .slice(0, 4)
    .map((p) => ({ id: p.id, slug: p.slug, name: p.name }));
  return items;
};

// 2) si está vacío, trae desde Firestore (ligero)
export const fetchPreviewIfEmpty = async (getProductsBySubcategory, sid, count = 4) => {
  const fetched = await getProductsBySubcategory(sid);
  return (fetched || [])
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""))
    .slice(0, count)
    .map((p) => ({ id: p.id, slug: p.slug, name: p.name }));
};
