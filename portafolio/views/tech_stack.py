# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.heading import heading
from portafolio.data import Technology
from portafolio.styles.styles import Size


def tech_stack(technologies: list[Technology], locale="es") -> rx.Component:
    return rx.vstack(
        heading("Technologies" if locale == "en" else "Tecnologías"),
        rx.flex(
            *[
                rx.badge(
                    *([
                        rx.box(
                            class_name=technology.icon,
                            font_size="24px",
                            aria_hidden=True,
                            flex_shrink="0"
                        )
                    ] if technology.icon else []),
                    rx.text(
                        technology.name,
                        min_width="0",
                        overflow_wrap="anywhere"
                    ),
                    size="2",
                    max_width="100%",
                    white_space="normal"
                )
                for technology in technologies
            ],
            wrap="wrap",
            spacing=Size.SMALL.value,
            width="100%",
            min_width="0"
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
        min_width="0"
    )
