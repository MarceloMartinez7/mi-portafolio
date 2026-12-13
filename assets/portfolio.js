/* Mejora progresiva: sin JavaScript todo el contenido y los enlaces siguen disponibles. */
(() => {
  const start = () => {
    const main = document.querySelector('.portfolio-main');
    const nav = document.querySelector('.portfolio-nav');
    if (!main || !nav) return false;
    document.documentElement.lang = main.dataset.locale || 'es';
    if (main.dataset.enhanced) return true;
    main.dataset.enhanced = 'true';

    // Las decisiones se pueden abrir con ratón, teclado o tacto, incluso sin JavaScript.
    const compactLayout = window.matchMedia('(max-width: 700px)');
    const decisions = [...main.querySelectorAll('.case-study__decisions')];
    const adaptDecisions = () => {
      decisions.forEach(details => { details.open = !compactLayout.matches; });
    };
    adaptDecisions();
    compactLayout.addEventListener('change', adaptDecisions);

    let ticking = false;
    const updateNavigation = () => {
      ticking = false;
      // El router normaliza los href de fragmentos después de montar la página.
      const currentNav = document.querySelector('.portfolio-nav');
      if (!currentNav) return;
      const links = [...currentNav.querySelectorAll('.nav-link')].filter(link => link.hash);
      const sections = links.map(link => ({
        link, section: document.getElementById(link.hash.slice(1)),
      })).filter(item => item.section);
      for (const section of main.querySelectorAll('[data-nav-section]')) {
        const link = links.find(link => link.hash === `#${section.dataset.navSection}`);
        if (link) sections.push({ link, section });
      }
      // La referencia de lectura no depende de la barra, que se desplaza con la página.
      const marker = 64;
      const ordered = [...sections].sort((a, b) =>
        a.section.getBoundingClientRect().top - b.section.getBoundingClientRect().top);
      let current = ordered[0];
      for (const item of ordered) {
        if (item.section.getBoundingClientRect().top <= marker) current = item;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = ordered[ordered.length - 1];
      }
      for (const link of links) {
        if (link === current?.link && link.getAttribute('aria-current') !== 'location') {
          link.setAttribute('aria-current', 'location');
        } else if (link !== current?.link && link.hasAttribute('aria-current')) {
          link.removeAttribute('aria-current');
        }
      }
    };
    const scheduleNavigation = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateNavigation);
      }
    };
    window.addEventListener('scroll', scheduleNavigation, { passive: true });
    window.addEventListener('resize', scheduleNavigation);
    window.addEventListener('hashchange', scheduleNavigation);
    const navigationChanges = new MutationObserver(scheduleNavigation);
    navigationChanges.observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'],
    });
    updateNavigation();

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const items = [...main.querySelectorAll('.reveal-item, .project-card')];
    items.forEach(item => item.classList.add('reveal-item'));
    let observer;
    const revealAll = () => {
      observer?.disconnect();
      main.classList.remove('motion-ready');
      items.forEach(item => item.classList.add('is-visible'));
    };
    if (!motion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });
      items.forEach(item => {
        const bounds = item.getBoundingClientRect();
        if (bounds.top < window.innerHeight && bounds.bottom > 0) {
          item.classList.add('is-visible');
        } else observer.observe(item);
      });
      main.classList.add('motion-ready');
    } else revealAll();
    motion.addEventListener('change', event => {
      if (event.matches) revealAll();
    });
    // El foco de teclado también revela contenido todavía fuera de pantalla.
    main.addEventListener('focusin', event => {
      const item = event.target.closest('.reveal-item');
      if (item) {
        item.classList.add('is-visible');
        observer?.unobserve(item);
      }
    });
    return true;
  };

  if (!start()) {
    const pending = new MutationObserver(() => {
      if (start()) pending.disconnect();
    });
    pending.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
