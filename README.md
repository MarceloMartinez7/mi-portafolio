# Portafolio de Marcelo Enrique Martinez Rocha

Portafolio personal de un Ingeniero en Sistemas de Información, con un diseño oscuro y minimalista. Desarrollado con Python y Reflex. El contenido se incorpora a medida que esté disponible: presentación, tecnologías, experiencia, proyectos, formación y contacto.

## Entorno

- Python 3.12 (comprobado en esta computadora: 3.12.10).
- Node.js para las herramientas del frontend; ya está instalado en esta computadora.
- Reflex 0.11.0 y sus dependencias, definidos en `requirements.txt` y aislados en `.venv`. `requirements-lock.txt` conserva las versiones instaladas para reproducir el entorno.

El entorno virtual pertenece a este proyecto. No hace falta instalar Reflex globalmente ni activar `.venv` para usar los comandos de esta guía.

## Iniciar en Windows

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
.\iniciar.ps1
```

El script prepara el entorno y las dependencias necesarias e inicia la vista local. En el primer inicio se descargan las herramientas y los paquetes del frontend, por lo que puede tardar más.

Abre [http://localhost:3000](http://localhost:3000). Mantén abierta la terminal y pulsa `Ctrl+C` para detener el servidor. Los cambios del código se reflejan durante el desarrollo.

Si el entorno ya está preparado, también puedes iniciar directamente:

```powershell
.\.venv\Scripts\reflex.exe run --frontend-only
```

El portafolio actual presenta contenido estático (`enable_state=False`) y se ejecuta con el frontend solamente. Si más adelante se añaden formularios o funciones que requieran un servidor, habrá que configurar el backend.

## Personalizar el contenido

Edita [assets/data/data.json](assets/data/data.json) y guárdalo con codificación UTF-8. Conserva las claves y sus tipos: texto entre comillas y listas entre corchetes.

El sitio tiene dos versiones: español en `/` e inglés en `/en/`. La traducción está en `assets/data/data.en.json`; mantén sus proyectos y enlaces sincronizados al editar el contenido. El selector ES/EN cambia de página con enlaces accesibles. Los CV conservan su idioma y las demos mantienen sus interfaces en español.

| Campo | Contenido |
| --- | --- |
| `name`, `skill`, `location` | Nombre público, especialidad y ubicación. |
| `title`, `description`, `image` | Título y descripción de la página e imagen de vista previa. |
| `avatar`, `about` | Foto de perfil y presentación. |
| `media` | Correo público, CV en español (`cv_es`) e inglés (`cv_en`), GitHub, LinkedIn y WhatsApp. |
| `work_mode`, `languages` | Modalidad de trabajo e idiomas con su nivel. Son opcionales. |
| `services` | Servicios ofrecidos; cada entrada usa `icon`, `title` y `description`. |
| `case_study` | Caso de proyecto: necesidad, solución, decisiones técnicas y resultado. Es opcional. |
| `work_process` | Etapas de “Cómo trabajo”; cada entrada usa `title` y `description`. |
| `technologies` | Tecnologías que quieres destacar. |
| `experience`, `projects`, `training` | Experiencia, proyectos y formación. |
| `extras` | Contenido adicional. |

Deja un contacto sin completar con `""` y una sección sin elementos con `[]`; la interfaz oculta los contactos y las secciones vacías. Proyectos muestra un aviso de “Próximamente” hasta añadir la primera entrada. Así puedes incorporar los datos reales sin mostrar información de ejemplo.

`media.whatsapp` utiliza un enlace `https://wa.me/` seguido del número con código de país, sin espacios ni signo `+`. El encabezado y el bloque final de contacto muestran los canales disponibles. La modalidad de trabajo permanece oculta hasta completar `work_mode`.

### Añadir experiencia y proyectos

[assets/data/data_template.json](assets/data/data_template.json) contiene ejemplos de la estructura de cada sección. Copia únicamente el objeto que necesites a la lista correspondiente de `data.json` y sustituye sus datos por información real.

En `experience`, `projects` y `training`, los campos `icon`, `title`, `subtitle` y `description` describen cada entrada. Los campos `date`, `certificate`, `technologies`, `image`, `url`, `github` y `client` son opcionales. Cada tecnología utiliza `icon` y `name`. `client` identifica a la empresa para la que se desarrolló un proyecto. Los trabajos del perfil actual se presentan sin fechas.

Para los proyectos, `url` es el enlace a la demostración y `github` es el enlace al repositorio. Pueden dejarse vacíos hasta tener las demostraciones y los repositorios listos.

La sincronización del catálogo conserva los clientes de las fichas y la presentación personalizada del perfil.

`featured` marca los proyectos destacados. `implementation` explica el desarrollo original y `delivery_note` aclara el alcance de la demo. Las tecnologías de las fichas describen los proyectos; la autenticación, los datos y las políticas de Supabase/Firebase de los trabajos entregados no se ejecutan en las demos locales. El sincronizador conserva estos campos, las descripciones, los repositorios y las imágenes personalizadas en español; las traducciones se editan en `data.en.json`.

### Demostraciones incluidas

El portafolio incluye seis demos con nombres genéricos, capturas y datos ficticios. Sus enlaces usan `/demos/.../` y se publican junto con el portafolio. Las aplicaciones de catálogo, bienestar, hotel y finanzas conservan sus interfaces adaptadas.

La guía [demos/README.md](demos/README.md) detalla el alcance y cómo regenerarlas. Las fuentes están en `demos/`, los archivos publicables en `assets/demos/` y las capturas en `assets/images/demos/`. Los cambios de prueba se guardan localmente; **Restablecer demo** recupera los ejemplos de esa aplicación.

Para revisar únicamente las demos:

```powershell
.\.venv\Scripts\python.exe scripts/serve_demos.py
```

Abre [la galería local](http://127.0.0.1:4173/demos/). No necesitas acceso a servicios de los proyectos entregados.

Los iconos generales usan nombres de [Lucide](https://lucide.dev/icons/) y las tecnologías usan clases de [Devicon](https://devicon.dev/).

Los 16 iconos de tecnología y redes se sirven como SVG locales mediante `assets/devicons.css`, sin cargar fuentes ni hojas externas. Su procedencia y licencia MIT se conservan en `docs/vendor/devicon/` y `assets/icons/devicon/LICENSE`.

### Foto, imágenes y CV

Cuando tengas los archivos definitivos, colócalos en `assets/` y usa rutas desde la raíz del sitio. Por ejemplo, `assets/mi-foto.jpg` se referencia como `/mi-foto.jpg`, y `assets/data/mi-cv.pdf` como `/data/mi-cv.pdf`.

Deja los campos correspondientes vacíos mientras no tengas tu foto, capturas o CV definitivos. Los archivos dentro de `assets/` se incluyen en el sitio exportado; incorpora solamente los que quieras hacer públicos. El CV y las imágenes de ejemplo originales se conservan en [docs/plantilla-original](docs/plantilla-original), fuera de los archivos que se exportan al sitio.

### Incorporar o reemplazar tu CV en español e inglés

Desde la carpeta del proyecto, selecciona el PDF del idioma que quieras incorporar o reemplazar:

```powershell
.\actualizar-cv.ps1
.\actualizar-cv.ps1 -Idioma en
```

El primer comando prepara la versión en español y el segundo la versión en inglés. Cada selector copia el PDF original sin modificar su contenido a `assets/data/cv-marcelo-martinez-es.pdf` o `assets/data/cv-marcelo-martinez-en.pdf`, y configura `media.cv_es` o `media.cv_en` en `data.json`. Los botones **CV en español** y **CV in English** aparecen al compilar el portafolio. Para reemplazar una versión, repite su comando; la otra versión se conserva. También puedes adjuntar los PDF en el chat para incorporarlos al proyecto.

Para que los CV estén disponibles en la web publicada, sube los PDF y `assets/data/data.json` al repositorio conectado y despliega los cambios en Netlify. Si publicas manualmente, vuelve a exportar y carga la nueva versión completa del sitio. El selector prepara el contenido local; la publicación se realiza mediante el mismo despliegue del portafolio.

Puedes pasar una ruta directamente con `.\actualizar-cv.ps1 -Archivo "C:\ruta\mi-cv.pdf" -Idioma es`. Si incorporas los archivos desde GitHub, utiliza los mismos nombres anteriores y establece `media.cv_es` y `media.cv_en` como `/data/cv-marcelo-martinez-es.pdf` y `/data/cv-marcelo-martinez-en.pdf`. Para actualizarlos después, reemplaza el archivo del idioma correspondiente y vuelve a desplegar. El campo anterior `media.cv` se conserva como alternativa para perfiles con un solo documento.

## Personalizar la apariencia

El tema oscuro y el color de acento se configuran en [rxconfig.py](rxconfig.py), dentro de `RadixThemesPlugin` y `rx.theme(...)`. Los tamaños, el ancho del contenido y los estilos compartidos están en [portafolio/styles/styles.py](portafolio/styles/styles.py).

Las vistas se organizan en `portafolio/views/` y los componentes reutilizables en `portafolio/components/`. La carpeta `.web/` es generada por Reflex: los cambios se hacen en el código Python y en los datos, no en esa carpeta.

Los detalles visuales están en `assets/portfolio.css` (encabezado, navegación y entradas suaves), `assets/components.css` (botones de contacto y línea de pasos) y `assets/projects.css` (tarjetas y capturas de proyectos). `assets/portfolio.js` resalta la sección actual y revela cada bloque una sola vez al desplazarse. El contenido sigue disponible sin JavaScript y las animaciones respetan la preferencia del sistema de reducir movimiento.

La navegación permanece al inicio y se desplaza con la página en teléfono y escritorio, dejando el contenido libre al bajar. Los enlaces a las secciones conservan un margen superior de lectura.

El encabezado agrupa contacto, CV y redes; las abreviaturas `CV · ES` y `CV · EN` mantienen etiquetas accesibles completas. En móvil, el avatar y los espacios se reducen y las decisiones técnicas del caso de estudio comienzan plegadas; en escritorio comienzan abiertas. Se pueden abrir y cerrar con teclado o tacto, también sin JavaScript. Las capturas de proyectos conservan su proporción completa para evitar recortar los controles de las aplicaciones.

Las tarjetas para compartir el enlace están en `assets/images/og/portfolio-es.png` y `portfolio-en.png` (1200 × 630). Su diseño editable se conserva en `docs/social-preview.html`: abre el archivo con `?lang=es` o `?lang=en` y captura un área de 1200 × 630 sin márgenes del navegador. Los metadatos usan la imagen del idioma correspondiente.

La dirección pública se configura en `portafolio/settings.py`. `PORTFOLIO_SITE_URL` permite reemplazarla al compilar si cambias de dominio. No incluyas fragmentos como `#proyectos`. Se usa para canonical, alternativas de idioma, Open Graph, sitemap y robots.txt.

Las fichas usan WebP con variantes de 768 y 1280 px; los PNG originales se conservan como fuentes. `scripts/optimize_images.py` permite regenerarlas con Pillow como herramienta opcional de edición, sin añadir dependencias al sitio ni al despliegue. La captura interna del caso de estudio también tiene una variante para móvil.

## Comprobar y exportar

Si cambias las dependencias de `requirements.txt`, actualiza el entorno y regenera el archivo de versiones antes de volver a usar el iniciador:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pip freeze | Set-Content requirements-lock.txt -Encoding utf8
```

Los archivos de `reflex.lock/` conservan también las versiones de los paquetes del frontend.

Para comprobar la compilación sin generar archivos:

```powershell
.\.venv\Scripts\reflex.exe compile --dry
```

Para crear un archivo estático del frontend:

```powershell
.\.venv\Scripts\reflex.exe export --frontend-only
```

La exportación genera `frontend.zip`. Antes de compartirla, comprueba el sitio, los enlaces y los datos públicos. Exportar por sí solo no publica el portafolio.

Para comprobar las seis demos y preparar el sitio exportado:

```powershell
.\.venv\Scripts\python.exe scripts/check_demos.py
.\.venv\Scripts\python.exe scripts/prepare_publish.py
.\.venv\Scripts\python.exe scripts/check_site.py
.\.venv\Scripts\python.exe scripts/serve_demos.py --site --port 4180
```

Abre [el portafolio exportado](http://127.0.0.1:4180/). `prepare_publish.py` requiere una exportación completa, comprueba que incluya todas las demos y capturas y reemplaza la carpeta generada `public/`.

`check_site.py` verifica las dos páginas, sus idiomas, vistas previas, metadatos, enlaces internos, recursos y sitemap. La preparación define el idioma en el HTML exportado y genera `robots.txt`. Para medir rendimiento local con compresión de texto, añade `--compress` al servidor; las mediciones sin compresión no representan el transporte de Netlify.

## Desplegar en Netlify

Conecta el repositorio de GitHub desde **Import an existing project** y selecciona la rama `main`. [netlify.toml](netlify.toml) define la configuración de compilación y publicación:

| Campo | Valor |
| --- | --- |
| Base directory | Raíz del repositorio (`.`) |
| Build command | `bash build.sh` |
| Publish directory | `public` |
| Python | `3.12` |
| Node.js | Última versión de la rama `22` |

El proceso instala las dependencias, exporta el frontend y prepara `public/index.html`. Si falla alguna fase o falta esa página, la compilación se detiene. Netlify debe publicar la carpeta `public`, que contiene la web compilada.

También comprueba los archivos de las demos y conserva sus reglas de rutas en `_redirects`. Las demos compiladas ya están incluidas en `assets/`; el despliegue no requiere Supabase, Firebase ni instalar sus dependencias Node por separado.

Si ya habías conectado el repositorio con otra configuración, inicia un nuevo despliegue desde **Deploys → Trigger deploy → Deploy project**. Comprueba en el registro que el comando sea `bash build.sh` y el directorio de publicación termine en `/public`.

Para una carga manual, extrae `frontend.zip` y sube la carpeta que contiene `index.html`, los estilos y los archivos JavaScript. La carpeta fuente con los archivos Python requiere compilación antes de publicarse.

## Cambios de esta adaptación

- Actualización de Reflex a 0.11.0 y configuración del portafolio como sitio estático.
- Preparación del entorno para Windows, iniciador en PowerShell y versiones de dependencias fijadas.
- Incorporación del perfil y las tecnologías de Marcelo, con contactos y secciones pendientes ocultos.
- Perfil full stack para empleo y clientes, servicios, formación, idiomas y contacto por WhatsApp.
- Ajustes de presentación en pantallas pequeñas, enlaces, pie de página y carga de datos con UTF-8.

Los archivos modificados y añadidos se documentan en [NOTICE](NOTICE).

## Atribución y licencia

Adaptado para Marcelo Enrique Martinez Rocha a partir de [portafolio-template de Brais Moure / MoureDev](https://github.com/mouredev/portafolio-template).

El proyecto original se distribuye bajo la licencia Apache 2.0. Consulta [LICENSE](LICENSE) y conserva la licencia y los avisos correspondientes al redistribuir el código.
