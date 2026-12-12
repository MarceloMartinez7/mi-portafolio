# Demostraciones del portafolio

Diez demostraciones independientes con títulos genéricos y datos sintéticos. Las fuentes están en las subcarpetas; las versiones publicables se conservan en `assets/demos/`. No requieren cuentas, claves, servidores de aplicación ni bases de datos.

| Demo | Alcance |
| --- | --- |
| Catálogo comercial | Catálogo público, búsqueda, filtros, detalle, ofertas y consultas simuladas. |
| Catálogo industrial | Catálogo público con categorías, marcas genéricas, promociones y descargas de muestra. |
| Distribución comercial | Navegación por categorías y subcategorías, SKU y vistas de lista y cuadrícula. |
| Gestión de bienestar | Espacios personal, infantil, profesional y administración con registros y agenda local. |
| Gestión hotelera | Recepción, habitaciones, registros de muestra, administración y reportes locales. |
| Finanzas personales | Movimientos, presupuestos, gastos recurrentes y metas. |
| Gestión agropecuaria | Adaptación web de la app móvil: lotes, insumos, mezclas y gráfico ilustrativo de peso. |
| Agenda de contactos | Adaptación estática de las vistas Rails: búsqueda y CRUD local. |
| Análisis musical | Visualización web del análisis desarrollado en R, con filtros y exportación CSV sintética. |
| Contador de rondas | Simulación web de la lógica de un HUD; el script original necesita un motor de juego. |

Los tres catálogos presentan la parte pública. Los paneles de bienestar y hotel simulan su funcionamiento en el navegador. Las muestras móvil, Rails, R y scripting se identifican como adaptaciones: no ejecutan sus entornos originales ni servicios de IA. No se copian datos de clientes, credenciales, logotipos, fotos ni documentos de los proyectos originales.

## Ver las demos

Desde la raíz del portafolio:

```powershell
.\.venv\Scripts\python.exe scripts/serve_demos.py
```

Abre http://127.0.0.1:4173/demos/. Para ver también el portafolio exportado, prepara `public/` según el README principal y añade `--site`.

## Actualizar una demo

Cada app React conserva su `package-lock.json`. El script instala las dependencias fijadas si aún no existen y ejecuta su compilación. Las muestras sin paquete Node se copian directamente:

```powershell
.\.venv\Scripts\python.exe scripts/build_demos.py --only catalogo-comercial
.\.venv\Scripts\python.exe scripts/sync_demo_catalog.py
.\.venv\Scripts\python.exe scripts/check_demos.py
```

`build_demos.py` sin `--only` regenera todas. `--skip-build` integra un `dist/` ya compilado. Los recursos de `assets/demos/` se versionan para que el despliegue del portafolio no tenga que instalar los paquetes de las seis apps React.

`manifest.json` fija el orden. Cada `demo.json` define la ficha y los prefijos de almacenamiento que el botón **Restablecer demo** puede limpiar. Cada demostración mantiene su propio almacenamiento; ese botón no borra el de otras demos.

Las capturas utilizadas por las fichas se guardan en `assets/images/demos/`. Al cambiar la apariencia, actualiza también su captura. `_shared/` contiene los controles de demo y los recursos de las cuatro adaptaciones pequeñas.

## Publicación

Las demos se sirven en `/demos/<carpeta>/`. Las apps usan base de compilación y router compatibles con esa subcarpeta. `assets/_redirects` contiene las reglas de Netlify para recargar rutas internas; los archivos existentes conservan prioridad. En otro hosting, configura esas mismas reescrituras para las apps que usan rutas de navegador.
