# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.settings import SITE_URL

config = rx.Config(
    app_name="portafolio",
    telemetry_enabled=False,
    deploy_url=SITE_URL,
    plugins=[
        rx.plugins.RadixThemesPlugin(
            theme=rx.theme(appearance="dark", accent_color="grass", radius="full")
        ),
        rx.plugins.SitemapPlugin(),
    ],
)
