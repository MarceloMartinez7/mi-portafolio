# Gestión de bienestar · Demostración

Aplicación estática con espacios personal, infantil, profesional y administración del equipo. Incluye registros emocionales, borradores, diario, filtros, calendario emocional, notas y sesiones de ejemplo. La identidad visual y los datos están generalizados.

## Iniciar y compilar

```powershell
npm ci
npm run dev
npm run build
```

La salida estática está en `dist/`. Está configurada para publicarse en `/demos/bienestar/`. La navegación usa el fragmento de la URL para que las páginas funcionen en hosting estático sin reglas de servidor. Abrí el sitio a través de un servidor HTTP, no directamente como archivo.

## Datos

Todos los datos iniciales son sintéticos. Los cambios se guardan en `localStorage`, con claves que empiezan por `bienestar:`. No hay cuentas, bases de datos, analíticas, recursos remotos ni llamadas a servicios externos. El formulario de contraseña solo demuestra la validación; no almacena contraseñas. La conexión de agenda es una simulación local.

Para restablecer la demo, eliminá sus claves `bienestar:` del almacenamiento del navegador o usá el control de restablecimiento del portafolio. Las funciones de ejemplo son una presentación del proyecto; no constituyen un servicio de atención profesional.
