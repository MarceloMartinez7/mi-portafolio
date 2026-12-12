// src/pages/Products/utils/sortAndFilter.js
const normalizeText = (s) =>
  typeof s === "string"
    ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    : "";

const nameOf = (p) => normalizeText(p?.name || "");
const brandNameOf = (p) => {
  const b = p?.brand;
  return b ? normalizeText(typeof b === "object" ? b.name || "" : b) : "";
};

const dateOf = (p) => {
  const d = p?.createdAt;
  if (!d) return 0;
  if (typeof d === "number") return d;
  if (typeof d === "string") return new Date(d).getTime() || 0;
  if (typeof d?.toMillis === "function") return d.toMillis();
  if (d instanceof Date) return d.getTime();
  return 0;
};

export const filterProducts = ({
  products,
  searchTerm,
  viewMode,
  selectedCategory,
  selectedSubcategory,
  normalizeSKU,
}) => {
  let result = [...(products || [])];

  if (searchTerm) {
    const qText = String(searchTerm).toLowerCase().trim();
    const qSku = normalizeSKU(searchTerm);
    result = result.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      const brand = (
        typeof p.brand === "object" ? p.brand?.name || "" : p.brand || ""
      ).toLowerCase();
      const cat = (
        typeof p.category === "object" ? p.category?.name || "" : p.category || ""
      ).toLowerCase();
      const sub = (
        typeof p.subcategory === "object"
          ? p.subcategory?.name || ""
          : p.subcategory || ""
      ).toLowerCase();
      const skuN = p.skuNorm || normalizeSKU(p.sku || "");
      const matchText =
        qText && (name.includes(qText) || desc.includes(qText) || brand.includes(qText) || cat.includes(qText) || sub.includes(qText));
      const matchSku = qSku ? String(skuN).includes(qSku) : false;
      return matchText || matchSku;
    });
    return result;
  }

  // por categorías/subcategorías
  if (viewMode === "categories" && !selectedCategory) return result;

  if (selectedCategory) {
    result = result.filter((product) => {
      const pc = product.category;
      const ps = product.subcategory;

      if (selectedSubcategory) {
        return (
          (ps && typeof ps === "object" && ps.id === selectedSubcategory.id) ||
          (ps && typeof ps === "string" && ps === selectedSubcategory.id) ||
          (ps && typeof ps === "object" && ps._id === selectedSubcategory.id)
        );
      }

      const inMain =
        (pc && typeof pc === "object" && pc.id === selectedCategory.id) ||
        (pc && typeof pc === "string" && pc === selectedCategory.id) ||
        (pc && typeof pc === "object" && pc._id === selectedCategory.id);

      const inSubs =
        ps &&
        (selectedCategory.subcategories || []).some(
          (sub) =>
            (typeof ps === "object" && ps.id === sub.id) ||
            (typeof ps === "string" && ps === sub.id) ||
            (typeof ps === "object" && ps._id === sub.id)
        );

      return inMain || inSubs;
    });
  }

  return result;
};

export const sortProducts = (arr, sortOption) => {
  const result = [...(arr || [])];
  switch (sortOption) {
    case "name-asc":
      result.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
      break;
    case "name-desc":
      result.sort((a, b) => nameOf(b).localeCompare(nameOf(a)));
      break;
    case "brand-asc":
      result.sort((a, b) => brandNameOf(a).localeCompare(brandNameOf(b)));
      break;
    case "brand-desc":
      result.sort((a, b) => brandNameOf(b).localeCompare(brandNameOf(a)));
      break;
    case "recent":
      result.sort((a, b) => dateOf(b) - dateOf(a));
      break;
    default:
      break;
  }
  return result;
};

export const helpers = { normalizeText, nameOf, brandNameOf, dateOf };
