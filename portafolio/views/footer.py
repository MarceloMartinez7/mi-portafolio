# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.media import media
from portafolio.data import Media
from portafolio.styles.styles import Size


def footer(data: Media, name: str) -> rx.Component:
    return rx.vstack(
        rx.text(name),
        media(data),
        spacing=Size.SMALL.value
    )
