import reflex as rx

from portafolio.components.heading import heading
from portafolio.data import TextItem
from portafolio.styles.styles import Size


def work_process(steps: list[TextItem]) -> rx.Component:
    return rx.vstack(
        heading("Cómo trabajo"),
        rx.text(
            "Un proceso claro, con alcance acordado y revisiones durante el desarrollo.",
            color_scheme="gray",
        ),
        rx.el.ol(
            *[
                rx.el.li(
                    rx.hstack(
                        rx.box(
                            f"{number:02}",
                            color=rx.color("accent", 11),
                            background="var(--accent-3)",
                            border_radius="50%",
                            width="2.25em",
                            height="2.25em",
                            display="flex",
                            align_items="center",
                            justify_content="center",
                            font_weight="600",
                            font_size="0.875rem",
                            flex_shrink="0",
                            aria_hidden=True,
                        ),
                        rx.vstack(
                            rx.text(step.title, weight="medium"),
                            rx.text(step.description, size="2", color_scheme="gray"),
                            spacing=Size.SMALL.value,
                            min_width="0",
                        ),
                        align="start",
                        spacing=Size.DEFAULT.value,
                        padding_y="1em",
                        border_bottom="1px solid var(--gray-6)" if number < len(steps) else "none",
                        width="100%",
                    ),
                )
                for number, step in enumerate(steps, start=1)
            ],
            role="list",
            list_style_type="none",
            padding="0",
            margin="0",
            width="100%",
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
