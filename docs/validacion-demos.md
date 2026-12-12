# Validación de las demostraciones

El portafolio conserva seis demos generalizadas como recursos estáticos. Las copias de trabajo de los proyectos de origen se conservaron sin cambios.

Este informe recoge las comprobaciones de la integración inicial que corresponden a las seis demos seleccionadas. Después de ajustar la selección, se repitieron la comprobación de demos, la exportación de Reflex y la preparación de `public/`. Se verificó que el catálogo y la galería contienen seis proyectos y que `frontend.zip` y `public/` no contienen páginas, capturas ni referencias a los ejercicios retirados. No se repitieron las pruebas de interfaz.

## Resultado comprobado

- Compilaciones de las seis aplicaciones React correctas.
- Exportación de producción de Reflex correcta. `frontend.zip` y `public/` contienen la portada, la galería, seis páginas de demo, seis capturas y `_redirects`.
- Los botones **Probar demo** de las seis aplicaciones conservadas se recorrieron en el sitio exportado: todos cargan el documento de la demo y permiten volver a la portada. Para esos enlaces se usa `reload_document=True`, evitando que el router de Reflex intente resolverlos.
- Cero errores JavaScript y cero respuestas HTTP fallidas durante el recorrido completo del portafolio y las demos.
- Las seis demos cargan sin solicitudes externas en los recorridos revisados. Los catálogos usan SVG y archivos de muestra locales; sus imágenes se verificaron con `decode()` para contemplar la carga diferida.
- Portada y demos revisadas a 390 px de ancho sin desbordamiento horizontal.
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

Los catálogos presentan la parte pública. Los paneles incluidos funcionan con datos locales y no representan autenticación o permisos de un servidor. Las comprobaciones de navegador cubren los flujos descritos, no todas las combinaciones posibles de los proyectos originales.

Las comprobaciones históricas se realizaron sobre el paquete local, antes de su envío al repositorio remoto.
