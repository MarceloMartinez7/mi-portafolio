# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.heading import heading
from portafolio.components.media import media
from portafolio.data import Data
from portafolio.styles.styles import Size


def header(data: Data) -> rx.Component:
    names = data.name.split()
    initials = (names[0][0] + names[-1][0]).upper() if names else ""
    return rx.flex(
        rx.avatar(
            src=data.avatar,
            fallback=initials,
            alt=data.name,
            size="7",
            flex_shrink="0"
        ),
        rx.vstack(
            heading(data.name, True),
            heading(data.skill),
            *([
                rx.flex(
                    rx.icon("map-pin", size=16),
                    rx.text(data.location),
                    align="center",
                    spacing="1"
                )
            ] if data.location else []),
            media(data.media),
            spacing=Size.SMALL.value,
            min_width="0",
            width="100%"
        ),
        spacing=Size.DEFAULT.value,
        direction=rx.breakpoints(initial="column", sm="row"),
        align="start",
        width="100%"
    )
