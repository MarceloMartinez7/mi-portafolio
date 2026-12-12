import { useEffect } from "react";
export default function useScrollReveal({
  selector = `
    .reveal,
    [data-reveal],
    /* genéricos */
    .section, .card,
    /* páginas públicas */
    .brand-card, .brands-grid, .category-card, .product-card,
    .product-detail-container, .history .history-grid, .mv-card, .value-pill,
    .section-title, .hero, .trust-card,
    /* footer / header columnas */
    .footer .footer-col, .top-bar, .header
  `,
  rootMargin = "0px 0px -10% 0px",
  threshold = 0.12,
  once = true,
  watch,              // pásale pathname desde App para re-ejecutar
  observeMutations = true,
  resetOnRoute = true // re-arma animaciones al cambiar de ruta
} = {}) {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("anim-ready");

    const qAll = () =>
      Array.from(document.querySelectorAll(selector))
        .filter(el => el.getAttribute("data-reveal") !== "off"); // opt-out

    const seen = new WeakSet();

    const prime = (el) => {
      if (seen.has(el)) return;
      seen.add(el);

      el.classList.add("reveal");
      if (el.dataset?.reveal === "pop") el.classList.add("reveal-pop");
      const d = Number(el.dataset?.delay);
      if (!Number.isNaN(d)) el.style.transitionDelay = `${d * 80}ms`;
    };

    // Si reseteamos en cambio de ruta, quitamos estado visible
    if (resetOnRoute) {
      qAll().forEach((el) => el.classList.remove("is-visible"));
    }

    qAll().forEach(prime);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            // garantiza transición incluso si se añadió .reveal tarde
            requestAnimationFrame(() => el.classList.add("is-visible"));
            if (once) io.unobserve(el);
          }
        });
      },
      { root: null, rootMargin, threshold }
    );

    // Observar todo lo que coincida
    qAll().forEach((el) => {
      // si ya está en viewport, anímalo en el próximo frame
      const r = el.getBoundingClientRect();
      const inView =
        r.top < (window.innerHeight || document.documentElement.clientHeight) &&
        r.bottom > 0 &&
        r.right > 0 &&
        r.left < (window.innerWidth || document.documentElement.clientWidth);

      if (inView) {
        requestAnimationFrame(() => el.classList.add("is-visible"));
        if (!once) io.observe(el);
      } else {
        io.observe(el);
      }
    });

    // Reobserva DOM dinámico (cambios por router, lazy, etc.)
    let mo;
    if (observeMutations) {
      mo = new MutationObserver(() => {
        qAll().forEach((el) => {
          prime(el);
          io.observe(el);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      io.disconnect();
      mo && mo.disconnect();
    };
  }, [selector, rootMargin, threshold, once, watch, observeMutations, resetOnRoute]);
}
