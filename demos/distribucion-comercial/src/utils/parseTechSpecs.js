export function normalizeSpecs(specsInput) {
  if (!specsInput) return [];

  // 1) Si ya viene como objeto {clave:valor}
  if (typeof specsInput === "object" && !Array.isArray(specsInput)) {
    return Object.entries(specsInput)
      .filter(([k, v]) => String(k || "").trim() && String(v || "").trim())
      .map(([label, value]) => ({ label, value }));
  }

  // 2) Si ya viene como array [{label,value}] o [["k","v"]]
  if (Array.isArray(specsInput)) {
    const arr = [];
    for (const item of specsInput) {
      if (Array.isArray(item) && item.length >= 2) {
        arr.push({ label: String(item[0]).trim(), value: String(item[1]).trim() });
      } else if (item && typeof item === "object" && ("label" in item || "key" in item)) {
        arr.push({
          label: String(item.label ?? item.key ?? "").trim(),
          value: String(item.value ?? item.val ?? "").trim(),
        });
      }
    }
    return arr.filter((x) => x.label && x.value);
  }

  // 3) Texto plano (lo mas comun)
  const text = String(specsInput)
    .replace(/\r\n/g, "\n")
    .replace(/<br\s*\/?>/gi, "\n");

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const pairs = [];
  for (let line of lines) {
    line = line.replace(/^[*\u2022-]\s*/, "");
    const m = line.match(/\s*([^:\u2014\t-]+?)\s*[:\u2014\t-]\s*(.+)$/);
    if (m) {
      const label = m[1].trim();
      const value = m[2].trim();
      if (label && value) pairs.push({ label, value });
    }
  }
  return pairs;
}
