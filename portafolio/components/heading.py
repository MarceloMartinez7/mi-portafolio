# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.styles.styles import Size


def heading(text: str, h1=False) -> rx.Component:
    return rx.heading(
        text,
        as_="h1" if h1 else "h2",
        size=rx.breakpoints(initial="6", sm="7", md="8") if h1 else Size.MEDIUM.value,
        overflow_wrap="anywhere"
    )
