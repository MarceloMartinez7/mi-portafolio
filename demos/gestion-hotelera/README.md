# Gestión hotelera

Demo estática del frontend de recepción hotelera. Las habitaciones, huéspedes, empleados y reportes son ejemplos ficticios.

El adaptador local conserva los contratos usados por las pantallas y guarda cambios en este navegador. No importa SDK de base de datos ni conecta autenticación, funciones remotas, cámara o servicios externos. Se abre automáticamente con un perfil de administrador de demostración. El simulador de escaneo rellena un ejemplo sin usar cámara.

## Compilar

```sh
npm ci
npm run build
```

Publicar `dist/` bajo `/demos/gestion-hotelera/`. No registra service workers. Las claves locales empiezan por `portfolio-hotel-demo-`; borrarlas y recargar restablece los ejemplos.
