# Iconos Devicon locales

Los 16 SVG de `assets/icons/devicon/` proceden de [Devicon v2.18.0](https://github.com/devicons/devicon/tree/v2.18.0), bajo licencia MIT. Se descargaron sin modificar del tag `v2.18.0` el 12 de diciembre de 2026.

Cada archivo conserva su nombre y procede de esta ruta del repositorio:

```text
https://raw.githubusercontent.com/devicons/devicon/v2.18.0/icons/{nombre}/{nombre}-{variante}.svg
```

| Nombre | Variante |
| --- | --- |
| bootstrap | plain |
| css3 | plain |
| firebase | plain |
| git | plain |
| github | original |
| html5 | plain |
| java | plain |
| javascript | plain |
| linkedin | plain |
| materialui | plain |
| microsoftsqlserver | plain |
| mysql | original |
| nodejs | plain |
| postgresql | plain |
| react | original |
| supabase | plain |

Esta selección cubre las clases de iconos utilizadas en los datos públicos en español e inglés y en los botones de GitHub y LinkedIn. `assets/devicons.css` mantiene esas clases y utiliza los SVG como máscaras CSS con `currentColor`, para conservar la apariencia monocroma del portafolio sin cargar una fuente o una hoja de estilos externa. Los tamaños heredan el tamaño del texto o los estilos del componente.

La [licencia original](https://raw.githubusercontent.com/devicons/devicon/v2.18.0/LICENSE), Copyright (c) 2015 konpa, se conserva en [LICENSE](LICENSE). También se incluye en `assets/icons/devicon/LICENSE` para acompañar a los SVG cuando se exporta el sitio. Las marcas representadas pertenecen a sus respectivos titulares.

Al agregar una nueva clase Devicon al contenido, incorpora su SVG correspondiente del mismo tag y su regla en `assets/devicons.css`.
