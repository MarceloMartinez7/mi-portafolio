# Validación del portafolio — 12 de diciembre de 2026

Se comprobó la exportación estática de las versiones española e inglesa.

## Auditoría de laboratorio

Lighthouse 13.8.0, perfil móvil, Chrome en Windows y servidor local con compresión gzip de texto. Las dos mediciones se ejecutaron por separado para evitar interferencia entre navegadores.

| Categoría | Español | Inglés |
| --- | ---: | ---: |
| Rendimiento | 100 | 96 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 100 | 100 |

Ambas mediciones terminaron sin errores de consola. Los resultados describen esta ejecución de laboratorio y varían con el dispositivo, la red y el servidor. No equivalen a una evaluación completa de accesibilidad ni a métricas de usuarios reales.

Los informes completos de esta sesión quedan en `.playwright-mcp/audit-final-es.report.html` y `audit-final-en.report.html`, fuera de los archivos publicables.

## Comprobaciones funcionales

- ES y EN en anchos de 320, 390, 768 y 1280 px, sin desbordamiento horizontal ni desalineación de contactos.
- Selector de idioma, idioma HTML, enlaces de navegación y sección activa, incluido el bloque de más proyectos.
- Acceso con teclado, salto al contenido y preferencia de movimiento reducido en ambos idiomas.
- Contenido completo y seis proyectos disponibles sin JavaScript, con el idioma correcto en el HTML.
- Capturas WebP adaptadas al ancho, atributos de tamaño y SVG locales para tecnologías y redes.
- Imagen social de 1200 × 630 por idioma, URL pública absoluta, canonical, alternativas de idioma, sitemap y robots.txt.
- Validación de las seis demos, sus recursos y enlaces. Las políticas y servicios reales de Supabase/Firebase se describen como parte de los trabajos entregados, separados del funcionamiento local de las demos.

`scripts/check_site.py` valida el resultado de la exportación y se ejecuta también durante la compilación de Netlify. `scripts/check_demos.py` comprueba las demostraciones.

## Alcance de la publicación

La auditoría inicial del sitio publicado corresponde a la versión anterior: 91 en rendimiento, 100 en accesibilidad, 96 en buenas prácticas y 100 en SEO. Esa ejecución registró un error recuperable de hidratación de React; no se reprodujo en la nueva versión local. Conviene revalidar la URL pública tras desplegar esta actualización, ya que Netlify incorpora compresión, caché y elementos propios de la plataforma.

No se auditó el backend de los proyectos entregados: las demos incluidas son locales y no se conectan a esas bases de datos. La descripción de las tecnologías originales utiliza la información confirmada por Marcelo.
