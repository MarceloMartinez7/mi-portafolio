import reflex as rx

from portafolio.components.heading import heading
from portafolio.data import Service
from portafolio.styles.styles import Size


def services(items: list[Service], locale="es") -> rx.Component:
    return rx.vstack(
        heading("Services" if locale == "en" else "Servicios"),
        rx.text(
            "Web development and maintenance for your business." if locale == "en"
            else "Desarrollo y mantenimiento de soluciones web para tu negocio.",
            color_scheme="gray",
        ),
        rx.grid(
            *[
                rx.vstack(
                    rx.icon(item.icon, size=22, color=rx.color("accent", 11), aria_hidden=True),
                    rx.text(item.title, weight="medium"),
                    rx.text(item.description, size="2", color_scheme="gray"),
                    spacing=Size.SMALL.value,
                    padding="1.25em",
                    border="1px solid var(--gray-6)",
                    border_radius="16px",
                    min_width="0",
                    class_name="service-card",
                )
                for item in items
            ],
            columns=rx.breakpoints(initial="1", sm="2"),
            spacing=Size.DEFAULT.value,
            width="100%",
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
