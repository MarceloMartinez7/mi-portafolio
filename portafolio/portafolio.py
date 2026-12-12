# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio import data
from portafolio.styles.styles import BASE_STYLE, MAX_WIDTH, STYLESHEETS, Size
from portafolio.views.about import about
from portafolio.views.extra import extra
from portafolio.views.footer import footer
from portafolio.views.header import header
from portafolio.views.info import info
from portafolio.views.tech_stack import tech_stack
from portafolio.views.services import services
from portafolio.views.case_study import case_study
from portafolio.views.work_process import work_process
from portafolio.components.heading import heading
from portafolio.components.navigation import navigation

DATA = data.data


def section(component: rx.Component, name: str, reveal: bool = True) -> rx.Component:
    return rx.el.section(
        component,
        id=name,
        class_name="portfolio-section reveal-item" if reveal else "portfolio-section",
    )


def index() -> rx.Component:
    sections = [header(DATA), section(about(DATA.about), "sobre-mi"), rx.divider()]
    if DATA.technologies:
        sections.append(section(tech_stack(DATA.technologies), "tecnologias"))
    if DATA.services:
        sections.append(section(services(DATA.services), "servicios"))
    if DATA.experience:
        sections.append(section(info("Experiencia", DATA.experience), "experiencia"))
    if DATA.projects:
        sections.append(section(info(
            "Proyectos",
            DATA.projects,
            description="Proyectos desarrollados de forma individual. Explora las demos con datos de ejemplo.",
            projects=True,
        ), "proyectos", reveal=False))
    else:
        sections.append(
            section(rx.vstack(
                heading("Proyectos"),
                rx.box(
                    rx.badge("Próximamente", variant="soft", size="2"),
                    rx.text(
                        "Aquí encontrarás las demos de mis proyectos.",
                        color_scheme="gray",
                        margin_top="1em"
                    ),
                    padding="1.5em",
                    border="1px solid var(--gray-6)",
                    border_radius="16px",
                    width="100%"
                ),
                spacing=Size.DEFAULT.value,
                width="100%"
            ), "proyectos")
        )
    if DATA.case_study:
        sections.append(section(case_study(DATA.case_study), "caso-de-proyecto"))
    if DATA.work_process:
        sections.append(section(work_process(DATA.work_process), "como-trabajo"))
    if DATA.training:
        sections.append(section(info("Formación", DATA.training), "formacion"))
    if DATA.extras:
        sections.append(section(extra(DATA.extras), "extras"))
    sections.extend([rx.divider(), section(footer(DATA.media, DATA.name), "contacto")])
    return rx.fragment(
        rx.el.a(
            "Saltar al contenido", href="#contenido", class_name="skip-link",
            reload_document=True, discover="none",
        ),
        navigation(bool(DATA.services)),
        rx.el.main(
            rx.vstack(
                *sections,
                spacing=Size.BIG.value,
                max_width=MAX_WIDTH,
                width="100%",
                class_name="portfolio-content",
            ),
            id="contenido",
            tab_index=-1,
            class_name="portfolio-main",
        ),
        rx.script(src="/portfolio.js", defer=True),
    )


app = rx.App(
    enable_state=False,
    html_lang="es",
    stylesheets=STYLESHEETS,
    style=BASE_STYLE,
    head_components=[rx.el.link(rel="icon", href="/favicon.svg", type="image/svg+xml")]
)

title = DATA.title
description = DATA.description
image = DATA.image

app.add_page(
    index,
    title=title,
    description=description,
    image=image
)
