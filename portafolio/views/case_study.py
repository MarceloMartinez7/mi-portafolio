import reflex as rx

from portafolio.components.heading import heading
from portafolio.components.icon_button import icon_button
from portafolio.data import CaseStudy
from portafolio.i18n import tr
from portafolio.styles.styles import Size


def case_study(case: CaseStudy, locale: str = "es") -> rx.Component:
    image = getattr(case, "image", "")
    demo_note = getattr(case, "demo_note", "")
    return rx.vstack(
        heading(tr(locale, "Caso de proyecto", "Case study")),
        rx.vstack(
            rx.badge(case.role, variant="soft"),
            rx.heading(case.title, as_="h3", size="5"),
            rx.text(case.summary, color_scheme="gray"),
            *([rx.text("Demo interface in Spanish", size="1", color_scheme="gray")]
              if locale == "en" and case.demo_url else []),
            *([rx.el.figure(
                rx.el.img(
                    src=image,
                    alt=getattr(case, "image_alt", "") or tr(
                        locale, f"Interfaz de {case.title}", f"Interface of {case.title}",
                    ),
                    loading="lazy",
                    decoding="async",
                    custom_attrs={"width": 1440, "height": 1000},
                    **({"src_set": f"{image[:-5]}-768.webp 768w, {image} 1440w",
                        "sizes": "(max-width: 700px) calc(100vw - 84px), (max-width: 1104px) calc(100vw - 116px), 988px"}
                       if image == "/images/demos/bienestar-detalle.webp" else {}),
                    class_name="case-study__image",
                ),
                rx.el.figcaption(
                    rx.el.span(tr(locale, "Interfaz de la demo", "Demo interface"),
                               class_name="case-study__image-label"),
                    *([rx.el.span(demo_note)] if demo_note else []),
                    class_name="case-study__caption",
                ),
                class_name="case-study__figure",
            )] if image else []),
            rx.grid(
                *[
                    rx.vstack(
                        rx.text(label, weight="medium"),
                        rx.text(description, size="2", color_scheme="gray"),
                        spacing=Size.SMALL.value,
                        min_width="0",
                    )
                    for label, description in (
                        (tr(locale, "La necesidad", "The need"), case.problem),
                        (tr(locale, "La solución", "The solution"), case.solution),
                    )
                ],
                columns=rx.breakpoints(initial="1", sm="2"),
                spacing=Size.DEFAULT.value,
                width="100%",
            ),
            rx.box(
                rx.text(tr(locale, "Resultado", "Outcome"), weight="medium", margin_bottom="0.5em"),
                rx.text(case.outcome, size="2", color_scheme="gray"),
                padding="1em",
                background="var(--accent-2)",
                border_left="3px solid var(--accent-8)",
                border_radius="8px",
                width="100%",
            ),
            *([
                rx.el.details(
                    rx.el.summary(
                        rx.el.span(tr(locale, "Decisiones técnicas", "Technical decisions")),
                        rx.icon(
                            "chevron-down", size=18, aria_hidden=True,
                            class_name="case-study__decisions-icon",
                        ),
                        class_name="case-study__decisions-summary",
                    ),
                    rx.vstack(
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
                        spacing=Size.DEFAULT.value,
                        width="100%",
                        class_name="case-study__decisions-body",
                    ),
                    class_name="case-study__decisions",
                )
            ] if case.decisions else []),
            *([
                rx.flex(
                    rx.text(tr(locale, "Tecnologías del proyecto", "Project technologies"),
                            size="2", color_scheme="gray"),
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
                icon_button("link", case.demo_url,
                            tr(locale, "Explorar la demo", "Explore the demo"), locale=locale),
                *([rx.text(demo_note or tr(
                    locale, "La demo permite explorar el proyecto con datos ficticios.",
                    "Explore the project using fictional data in the demo.",
                ), size="1", color_scheme="gray")] if not image else []),
            ] if case.demo_url else []),
            spacing=Size.DEFAULT.value,
            padding=["1.25em", "1.5em"],
            border="1px solid var(--gray-6)",
            border_radius="16px",
            width="100%",
            min_width="0",
            class_name="case-study__card",
        ),
        spacing=Size.DEFAULT.value,
        width="100%",
    )
