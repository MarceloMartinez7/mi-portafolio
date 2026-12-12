# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio import data
from portafolio.styles.styles import BASE_STYLE, MAX_WIDTH, STYLESHEETS, EmSize, Size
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

DATA = data.data


def index() -> rx.Component:
    sections = [header(DATA), about(DATA.about), rx.divider()]
    if DATA.technologies:
        sections.append(tech_stack(DATA.technologies))
    if DATA.services:
        sections.append(services(DATA.services))
    if DATA.experience:
        sections.append(info("Experiencia", DATA.experience))
    if DATA.projects:
        sections.append(info(
            "Proyectos",
            DATA.projects,
            description="Proyectos desarrollados de forma individual. Explora las demos con datos de ejemplo.",
        ))
    else:
        sections.append(
            rx.vstack(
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
            )
        )
    if DATA.case_study:
        sections.append(case_study(DATA.case_study))
    if DATA.work_process:
        sections.append(work_process(DATA.work_process))
    if DATA.training:
        sections.append(info("Formación", DATA.training))
    if DATA.extras:
        sections.append(extra(DATA.extras))
    sections.extend([rx.divider(), footer(DATA.media, DATA.name)])
    return rx.center(
        rx.vstack(
            *sections,
            spacing=Size.MEDIUM.value,
            padding_x=["1.25em", EmSize.MEDIUM.value],
            padding_y=[EmSize.MEDIUM.value, EmSize.BIG.value],
            max_width=MAX_WIDTH,
            width="100%"
        ),
        min_height="100vh",
        align_items="start",
        justify="center"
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
