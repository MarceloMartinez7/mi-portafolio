# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx

config = rx.Config(
    app_name="portafolio",
    telemetry_enabled=False,
    plugins=[
        rx.plugins.RadixThemesPlugin(
            theme=rx.theme(appearance="dark", accent_color="grass", radius="full")
        ),
        rx.plugins.SitemapPlugin(),
    ],
)
