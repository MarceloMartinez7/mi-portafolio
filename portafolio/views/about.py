import reflex as rx
from portafolio.components.heading import heading


def about(description: str, locale="es") -> rx.Component:
    return rx.vstack(
        heading("About me" if locale == "en" else "Sobre mí"),
        rx.text(description)
    )
