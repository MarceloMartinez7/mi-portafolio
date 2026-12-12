// src/pages/ProductDetail/utils/productDetailUtils.js

// URLs Firebase: gs:// -> https
export const formatFirebaseUrl=(url)=>url||"";

export const guessFileName = (raw = "") => {
  const fallback = "Ficha tecnica.pdf";
  try {
    if (!raw) return fallback;
    if (raw.startsWith("gs://")) {
      const last = raw.split("/").pop();
      return last || fallback;
    }
    if (raw.startsWith("http")) {
      const u = new URL(raw);
      const afterO = u.pathname.includes("/o/") ? u.pathname.split("/o/")[1] : u.pathname;
      const decoded = decodeURIComponent(afterO);
      const last = decoded.split("/").pop();
      if (!last) return fallback;
      return /\.pdf$/i.test(last) ? last : `${last}.pdf`;
    }
    const last = raw.split("/").pop();
    return last || fallback;
  } catch {
    return fallback;
  }
};

// Devuelve [{name, url}] unicos (max 3)
export const extractPdfFiles = (p) => {
  if (!p) return [];
  const out = [];
  const pushItem = (item) => {
    if (!item) return;
    if (typeof item === "string") {
      const url = formatFirebaseUrl(item);
      if (url) out.push({ name: guessFileName(item), url });
      return;
    }
    if (typeof item === "object") {
      const url = formatFirebaseUrl(item.url || item.href || item.path || item.downloadURL);
      if (!url) return;
      const nameCandidate =
        item.name ||
        item.fileName ||
        item.filename ||
        item.originalName ||
        item.title ||
        item.label ||
        guessFileName(item.path || item.url || "");
      out.push({ name: nameCandidate, url });
    }
  };

  if (Array.isArray(p?.pdfs)) p.pdfs.forEach(pushItem);
  if (Array.isArray(p?.pdfFiles)) p.pdfFiles.forEach(pushItem);
  if (Array.isArray(p?.pdf_urls)) p.pdf_urls.forEach(pushItem);
  if (Array.isArray(p?.files)) {
    p.files.forEach((f) => {
      const isPdf =
        (f.type && String(f.type).toLowerCase().includes("pdf")) ||
        (f.url && /\.pdf(\?|$)/i.test(f.url)) ||
        (f.name && /\.pdf$/i.test(f.name));
      if (isPdf) pushItem(f);
    });
  }

  ["pdfFile", "pdf_url", "pdf", "datasheet", "datasheetUrl", "pdf1", "pdf2", "pdf3"].forEach(
    (k) => pushItem(p[k])
  );

  const seen = new Set();
  const unique = [];
  for (const f of out) {
    if (f.url && !seen.has(f.url)) {
      seen.add(f.url);
      unique.push(f);
      if (unique.length >= 3) break;
    }
  }
  return unique;
};

// Normaliza especificaciones a [{label,value}]
export const normalizeSpecs = (specsInput) => {
  if (!specsInput) return [];
  if (typeof specsInput === "object" && !Array.isArray(specsInput)) {
    return Object.entries(specsInput)
      .filter(([k, v]) => String(k || "").trim() && String(v || "").trim())
      .map(([label, value]) => ({ label, value }));
  }
  if (Array.isArray(specsInput)) {
    const out = [];
    for (const it of specsInput) {
      if (Array.isArray(it) && it.length >= 2) {
        out.push({ label: String(it[0]).trim(), value: String(it[1]).trim() });
      } else if (it && typeof it === "object") {
        const label = it.label ?? it.key ?? it.name ?? it.titulo ?? it.title;
        const value = it.value ?? it.val ?? it.valor;
        if (label && value) out.push({ label: String(label).trim(), value: String(value).trim() });
      } else if (typeof it === "string") {
        const s = it.replace(/^[*\u2022-]\s*/, "");
        const m = s.match(/\s*([^:\u2014\t-]+?)\s*[:\u2014\t-]\s*(.+)$/);
        if (m) out.push({ label: m[1].trim(), value: m[2].trim() });
      }
    }
    return out;
  }
  const text = String(specsInput).replace(/\r\n/g, "\n").replace(/<br\s*\/?>/gi, "\n");
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^[*\u2022-]\s*/, ""))
    .map((l) => {
      const m = l.match(/\s*([^:\u2014\t-]+?)\s*[:\u2014\t-]\s*(.+)$/);
      return m ? { label: m[1].trim(), value: m[2].trim() } : null;
    })
    .filter(Boolean);
};
