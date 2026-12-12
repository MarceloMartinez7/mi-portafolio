// src/pages/ProductDetail/hooks/useProductDetail.js
import { useEffect, useMemo, useState } from "react";
import { getProductById, getRelatedProducts } from "../../../services/productService";
import { getBrandById, getBrands } from "../../../services/brandService";
import { getCategoriesWithSubcategories } from "../../../services/categoryService";
import { formatFirebaseUrl, extractPdfFiles, normalizeSpecs } from "../utils/productDetailUtils";

export default function useProductDetail(productId) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [product, setProduct] = useState(null);

  const [brandLogos, setBrandLogos] = useState([]);
  const [categories, setCategories] = useState([]);

  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedError, setRelatedError] = useState(null);

  // Producto
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        setLoading(true);
        const p = await getProductById(productId);
        if (!ignore) {
          setProduct(p || null);
          setError(null);
        }
      } catch {
        if (!ignore) setError("No se pudo cargar el producto. Por favor, intenta nuevamente.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [productId]);

  // Categorías
  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategoriesWithSubcategories();
        setCategories(cats || []);
      } catch {
        // noop
      }
    })();
  }, []);

  // Logos de marca
  useEffect(() => {
    const extractProductBrandLogos = (p) => {
      if (!p) return [];
      const cands = [];
      if (p.brandLogo) cands.push(p.brandLogo);
      if (p.brand_logo) cands.push(p.brand_logo);
      if (p.brandImage) cands.push(p.brandImage);
      if (p.brand_image) cands.push(p.brand_image);
      if (Array.isArray(p.brandLogos)) cands.push(...p.brandLogos);
      if (Array.isArray(p.brand_images)) cands.push(...p.brand_images);
      if (Array.isArray(p.brandImages)) cands.push(...p.brandImages);
      if (p.brand && typeof p.brand === "object") {
        if (p.brand.logo) cands.push(p.brand.logo);
        if (p.brand.logoUrl) cands.push(p.brand.logoUrl);
        if (Array.isArray(p.brand.logos)) cands.push(...p.brand.logos);
      }
      return Array.from(
        new Set(
          cands
            .map((u) => (typeof u === "string" ? u : u?.url || u?.src || ""))
            .map(formatFirebaseUrl)
            .filter(Boolean)
        )
      );
    };

    (async () => {
      if (!product) {
        setBrandLogos([]);
        return;
      }
      const fromProduct = extractProductBrandLogos(product);
      setBrandLogos(fromProduct);

      try {
        if (product.brandId) {
          const b = await getBrandById(product.brandId);
          const url = b?.imageUrl ? formatFirebaseUrl(b.imageUrl) : null;
          if (url) setBrandLogos([url]);
          return;
        }
        if (product.brand && typeof product.brand === "string") {
          const all = await getBrands();
          const normalized = String(product.brand).trim().toLowerCase();
          const found = all.find((x) => (x.nameLower || "").trim() === normalized);
          const url = found?.imageUrl ? formatFirebaseUrl(found.imageUrl) : null;
          if (url) setBrandLogos([url]);
        }
      } catch {
        // ignora errores de marca
      }
    })();
  }, [product]);

  // Relacionados
  useEffect(() => {
    (async () => {
      if (!product) {
        setRelatedProducts([]);
        return;
      }
      try {
        setRelatedLoading(true);
        setRelatedError(null);
        const items = await getRelatedProducts({ product, limit: 8 });
        items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        setRelatedProducts(items);
      } catch {
        setRelatedError("No se pudieron cargar los productos relacionados.");
      } finally {
        setRelatedLoading(false);
      }
    })();
  }, [product]);

  const images = useMemo(() => (Array.isArray(product?.images) ? product.images : []), [product]);
  const specsRows = useMemo(
    () => normalizeSpecs(product?.technicalSpecs ?? product?.technical_specs ?? product?.specs),
    [product]
  );
  const descriptionText = product?.description || "No hay descripción disponible para este producto.";
  const pdfFiles = useMemo(() => extractPdfFiles(product), [product]);

  return {
    loading,
    error,
    product,
    images,
    specsRows,
    descriptionText,
    pdfFiles,
    brandLogos,
    categories,
    relatedProducts,
    relatedLoading,
    relatedError,
  };
}
