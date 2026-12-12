# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.media import media
from portafolio.components.heading import heading
from portafolio.data import Media
from portafolio.styles.styles import Size


def footer(data: Media, name: str) -> rx.Component:
    return rx.vstack(
        *([
            rx.vstack(
                heading("Hablemos"),
                rx.text(
                    "¿Buscas un desarrollador full stack para tu equipo o necesitas "
                    "una solución web para tu negocio? Escríbeme y conversemos.",
                    color_scheme="gray",
                ),
                media(data),
                spacing=Size.DEFAULT.value,
                padding=["1.25em", "1.5em"],
                border="1px solid var(--accent-7)",
                background="var(--accent-2)",
                border_radius="16px",
                width="100%",
            )
        ] if any((data.email, data.whatsapp, data.linkedin, data.github, data.cv_es, data.cv_en, data.cv)) else []),
        rx.text(name, size="2", color_scheme="gray"),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
