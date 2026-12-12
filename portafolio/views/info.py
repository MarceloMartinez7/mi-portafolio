# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx

from portafolio.components.heading import heading
from portafolio.components.info_detail import info_detail
from portafolio.data import Info
from portafolio.styles.styles import Size


def info(title: str, info: list[Info], description: str = "") -> rx.Component:
    return rx.vstack(
        heading(title),
        *([rx.text(description, color_scheme="gray")] if description else []),
        rx.vstack(
            *[
                info_detail(item)
                for item in info
            ],
            spacing=Size.DEFAULT.value,
            width="100%"
        ),
        spacing=Size.DEFAULT.value,
        width="100%"
    )
