# Finanzas personales

Demo estática del frontend de control financiero. Incluye movimientos, presupuestos, gastos recurrentes y metas completamente ficticios. No utiliza servidores, servicios externos ni datos personales.

Los cambios se guardan únicamente en este navegador con claves propias de la demo. El botón «Restablecer demo» recupera los ejemplos.

## Compilar

```sh
npm ci
npm run build
```

Publicar `dist/` bajo `/demos/finanzas-personales/`. No registra service workers.
