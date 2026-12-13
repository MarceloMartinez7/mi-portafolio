# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.heading import heading
from portafolio.components.media import media
from portafolio.components.icon_button import icon_button
from portafolio.data import Data
from portafolio.styles.styles import Size


def header(data: Data, locale="es") -> rx.Component:
    names = data.name.split()
    initials = (names[0][0] + names[-1][0]).upper() if names else ""
    return rx.el.header(
        rx.box(
            rx.avatar(
                src=data.avatar,
                fallback=initials,
                alt=data.name,
                size="7",
            ),
            class_name="hero-avatar hero-enter",
        ),
        rx.vstack(
            rx.box(heading(data.name, True), class_name="hero-title hero-enter"),
            rx.text(data.skill, size="4", font_weight="500", color_scheme="gray", class_name="hero-subtitle hero-enter"),
            rx.vstack(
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
                spacing=Size.SMALL.value,
                align="start",
                class_name="hero-meta hero-enter",
            ),
            rx.flex(
                icon_button("arrow-down", "#proyectos", "View projects" if locale == "en" else "Ver proyectos", solid=True, locale=locale),
                media(data.media, locale, compact=True),
                wrap="wrap",
                gap="0.75rem",
                align="center",
                width="100%",
                class_name="hero-actions hero-enter",
            ),
            spacing=Size.SMALL.value,
            min_width="0",
            width="100%"
        ),
        id="inicio",
        class_name="portfolio-hero",
    )
