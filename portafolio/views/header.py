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
            rx.text(data.skill, size="4", font_weight="500", color_scheme="gray"),
            *([
                rx.flex(
                    rx.icon("map-pin", size=16),
                    rx.text(data.location),
                    align="center",
                    spacing="1"
                )
            ] if data.location else []),
            *([
                rx.flex(
                    *([rx.badge(data.work_mode, color_scheme="gray")] if data.work_mode else []),
                    *[rx.badge(language, color_scheme="gray") for language in data.languages],
                    wrap="wrap",
                    spacing=Size.SMALL.value,
                )
            ] if data.work_mode or data.languages else []),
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
