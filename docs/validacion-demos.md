# Validación de las demostraciones

Se prepararon diez demos generalizadas y se integraron como recursos estáticos del portafolio. Las copias de trabajo de los proyectos de origen se conservaron sin cambios.

## Resultado comprobado

- Compilaciones de las seis aplicaciones React correctas; las cuatro adaptaciones pequeñas se sirven directamente como HTML, CSS y JavaScript.
- Exportación de producción de Reflex correcta. `frontend.zip` y `public/` contienen la portada, la galería, diez páginas de demo, diez capturas y `_redirects`.
- Los diez botones **Probar demo** se recorrieron en el sitio exportado: todos cargan el documento de la demo y permiten volver a la portada. Para esos enlaces se usa `reload_document=True`, evitando que el router de Reflex intente resolverlos.
- Cero errores JavaScript y cero respuestas HTTP fallidas durante el recorrido completo del portafolio y las demos.
- Las diez demos cargan sin solicitudes externas en los recorridos revisados. Los catálogos usan SVG y archivos de muestra locales; sus imágenes se verificaron con `decode()` para contemplar la carga diferida.
- Portada y demos revisadas a 390 px de ancho sin desbordamiento horizontal. Las pantallas principales de la muestra agropecuaria también se recorrieron individualmente.
- Agenda: creación, persistencia después de recargar, edición, cancelación y confirmación de eliminación. El restablecimiento recupera los tres ejemplos y conserva las claves ajenas de almacenamiento.
- Agropecuaria: registro y persistencia de un lote, mezcla completa/incompleta y selección del gráfico de peso.
- Análisis musical: filtro de año, recálculo de estadísticas y exportación CSV.
- Contador: reducción del total, cambio de opacidad y avance de ronda.
- Bienestar: diario persistente, lectura profesional, registro emocional, agenda local y espacios infantil y administrativo.
- Hotel: adaptador local verificado para CRUD, eventos y reportes derivados; recepción, habitaciones, usuarios y auditoría usan datos sintéticos.
- Catálogos: búsqueda, filtros, detalle, ofertas, descargas y consultas simuladas. Distribución añade categorías/subcategorías, SKU y lista/cuadrícula.
- Auditoría de los recursos públicos: sin nombres de los negocios originales, logotipos o medios de clientes, credenciales, dominios de servicios backend, contactos reales, fuentes remotas, analíticas ni registro de service workers.

## Comprobaciones repetibles

```powershell
.\.venv\Scripts\python.exe scripts/check_demos.py
.\.venv\Scripts\python.exe -m compileall -q scripts
.\.venv\Scripts\reflex.exe export --frontend-only
.\.venv\Scripts\python.exe scripts/prepare_publish.py
git diff --check
```

Las pruebas de interfaz se realizaron con Playwright sobre las vistas locales. `check_demos.py` comprueba archivos, capturas, enlaces, XML de los SVG y referencias a servicios remotos que no deben publicarse. La revisión de nombres y recursos de marca se realizó por separado; sus identidades no se conservan como patrones dentro del repositorio.

## Límites de las muestras

Los catálogos presentan la parte pública. Los paneles incluidos funcionan con datos locales y no representan autenticación o permisos de un servidor. Las adaptaciones de Rails, R, app móvil y scripting se identifican expresamente como muestras web; no ejecutan sus entornos originales ni servicios de IA. Las comprobaciones de navegador cubren los flujos descritos, no todas las combinaciones posibles de los proyectos originales.

Este informe describe las comprobaciones realizadas sobre el paquete local, antes de su envío al repositorio remoto.
