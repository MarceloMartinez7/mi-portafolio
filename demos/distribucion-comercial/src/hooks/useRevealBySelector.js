import { useEffect } from "react";

export default function useRevealBySelector(
  targets = [],
  {
    rootMargin = "0px 0px -10% 0px",
    threshold = 0.12,
    once = true,
    debug = false, // <- pon true para ver logs
  } = {}
) {
  useEffect(() => {
    if (!targets.length) return;

    const html = document.documentElement;
    html.classList.add("motion");

    const queryAll = () =>
      targets.flatMap((sel) => Array.from(document.querySelectorAll(sel)));

    const log = (...a) => debug && console.log("[reveal]", ...a);

    const ensureVisible = (el) => {
      // “tick” siguiente garantiza transición incluso si entró ya visible
      requestAnimationFrame(() => el.classList.add("is-visible"));
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            ensureVisible(e.target);
            if (once) io.unobserve(e.target);
          }
        }
      },
      { root: null, rootMargin, threshold }
    );

    const observeNow = () => {
      const nodes = queryAll();
      log("observando", nodes.length, "nodos");
      nodes.forEach((el) => {
        // si ya está en viewport, márcalo visible
        const r = el.getBoundingClientRect();
        const inView =
          r.top < (window.innerHeight || 0) &&
          r.bottom > 0 &&
          r.left < (window.innerWidth || 0) &&
          r.right > 0;

        if (inView) {
          ensureVisible(el);
          if (!once) io.observe(el);
        } else {
          io.observe(el);
        }
      });
    };

    observeNow();

    // Mutations (por si tus cards aparecen después de la carga inicial)
    const mo = new MutationObserver(() => observeNow());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [targets.join("|"), rootMargin, threshold, once, debug]);
}