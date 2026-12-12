import reflex as rx

from portafolio.components.heading import heading
from portafolio.data import TextItem
from portafolio.styles.styles import Size


def work_process(steps: list[TextItem], locale="es") -> rx.Component:
    return rx.vstack(
        heading("How I work" if locale == "en" else "Cómo trabajo"),
        rx.text(
            "A clear process, with an agreed scope and reviews throughout development."
            if locale == "en" else
            "Un proceso claro, con alcance acordado y revisiones durante el desarrollo.",
            color_scheme="gray",
        ),
        rx.el.ol(
            *[
                rx.el.li(
                    rx.el.span(
                        f"{number:02}",
                        class_name="process-step-number",
                        aria_hidden=True,
                    ),
                    rx.el.div(
                        rx.el.h3(step.title, class_name="process-step-title"),
                        rx.el.p(step.description, class_name="process-step-description"),
                        class_name="process-step-content",
                    ),
                    class_name="process-step",
                )
                for number, step in enumerate(steps, start=1)
            ],
            role="list",
            class_name="process-timeline",
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
