const mockProducts = [
  { id: 1, name: "Martillo 16oz", slug: "martillo-16oz", price: 250, category: "Herramientas", isPromo: true },
  { id: 2, name: "Taladro 550W", slug: "taladro-550w", price: 1800, category: "Eléctrico", isPromo: false },
  { id: 3, name: "Cinta métrica 5m", slug: "cinta-metrica-5m", price: 120, category: "Medición", isPromo: false },

  { id: 4, name: "Llave ajustable 10”", slug: "llave-ajustable-10", price: 320, category: "Herramientas", isPromo: false },
  { id: 5, name: "Sierra circular 1200W", slug: "sierra-circular-1200w", price: 4500, category: "Eléctrico", isPromo: true },
  { id: 6, name: "Guantes de trabajo", slug: "guantes-de-trabajo", price: 95, category: "Seguridad", isPromo: false },

  { id: 7, name: "Cemento gris 50kg", slug: "cemento-gris-50kg", price: 380, category: "Construcción", isPromo: true },
  { id: 8, name: "Tubo PVC 1/2”", slug: "tubo-pvc-1-2", price: 60, category: "Plomería", isPromo: false },
  { id: 9, name: "Codo PVC 1/2”", slug: "codo-pvc-1-2", price: 25, category: "Plomería", isPromo: false },

  { id: 10, name: "Pintura blanca 1 galón", slug: "pintura-blanca-1-galon", price: 950, category: "Pintura", isPromo: true },
  { id: 11, name: "Brocha 2”", slug: "brocha-2", price: 55, category: "Pintura", isPromo: false },
  { id: 12, name: "Rodillo mediano", slug: "rodillo-mediano", price: 180, category: "Pintura", isPromo: false },

  { id: 13, name: "Caja de tornillos 1”", slug: "caja-tornillos-1", price: 220, category: "Tornillería", isPromo: false },
  { id: 14, name: "Clavos 2” (libra)", slug: "clavos-2-libra", price: 85, category: "Tornillería", isPromo: true },
  { id: 15, name: "Manguera 10m", slug: "manguera-10m", price: 420, category: "Jardinería", isPromo: false },
];

export async function listProducts() {
  return mockProducts;
}

export async function listPromotions() {
  return mockProducts.filter((p) => p.isPromo);
}

export async function getProductBySlug(slug) {
  return mockProducts.find((p) => p.slug === slug) ?? null;
}
