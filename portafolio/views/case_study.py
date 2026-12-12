import reflex as rx

from portafolio.components.heading import heading
from portafolio.components.icon_button import icon_button
from portafolio.data import CaseStudy
from portafolio.styles.styles import Size


def case_study(case: CaseStudy) -> rx.Component:
    return rx.vstack(
        heading("Caso de proyecto"),
        rx.vstack(
            rx.badge(case.role, variant="soft"),
            rx.heading(case.title, as_="h3", size="5"),
            rx.text(case.summary, color_scheme="gray"),
            rx.grid(
                *[
                    rx.vstack(
                        rx.text(label, weight="medium"),
                        rx.text(description, size="2", color_scheme="gray"),
                        spacing=Size.SMALL.value,
                        min_width="0",
                    )
                    for label, description in (
                        ("La necesidad", case.problem),
                        ("La solución", case.solution),
                    )
                ],
                columns=rx.breakpoints(initial="1", sm="2"),
                spacing=Size.DEFAULT.value,
                width="100%",
            ),
            *([
                rx.vstack(
                    rx.text("Decisiones del proyecto", weight="medium"),
                    *[
                        rx.hstack(
                            rx.icon("check", size=16, color=rx.color("accent", 11), flex_shrink="0", aria_hidden=True),
                            rx.text(
                                rx.text.strong(f"{item.title}. "),
                                item.description,
                                size="2",
                                color_scheme="gray",
                            ),
                            align="start",
                            spacing=Size.SMALL.value,
                            width="100%",
                        )
                        for item in case.decisions
                    ],
                    spacing=Size.SMALL.value,
                    width="100%",
                )
            ] if case.decisions else []),
            rx.box(
                rx.text("Resultado", weight="medium", margin_bottom="0.5em"),
                rx.text(case.outcome, size="2", color_scheme="gray"),
                padding="1em",
                background="var(--accent-2)",
                border_left="3px solid var(--accent-8)",
                border_radius="8px",
                width="100%",
            ),
            *([
                rx.flex(
                    rx.text("Tecnologías de la demo", size="2", color_scheme="gray"),
                    *[
                        rx.badge(
                            rx.el.i(class_name=tech.icon, aria_hidden=True),
                            tech.name,
                            color_scheme="gray",
                        )
                        for tech in case.technologies
                    ],
                    spacing=Size.SMALL.value,
                    wrap="wrap",
                    align="center",
                    width="100%",
                )
            ] if case.technologies else []),
            *([
                icon_button("link", case.demo_url, "Explorar registro emocional"),
                rx.text("La demo permite explorar el proyecto con datos ficticios.", size="1", color_scheme="gray"),
            ] if case.demo_url else []),
            spacing=Size.DEFAULT.value,
            padding=["1.25em", "1.5em"],
            border="1px solid var(--gray-6)",
            border_radius="16px",
            width="100%",
            min_width="0",
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
