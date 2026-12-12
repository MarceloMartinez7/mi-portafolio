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
from portafolio.i18n import tr
from portafolio.settings import SITE_URL, page_url

DATA = data.data


def section(component: rx.Component, name: str, reveal: bool = True, nav_section: str = "") -> rx.Component:
    return rx.el.section(
        component,
        id=name,
        class_name="portfolio-section reveal-item" if reveal else "portfolio-section",
        custom_attrs={"data-nav-section": nav_section} if nav_section else {},
    )


def index(locale: str = "es") -> rx.Component:
    content = data.load_data(locale)
    featured = [project for project in content.projects if project.featured]
    remaining = [project for project in content.projects if not project.featured]
    sections = [header(content, locale), section(about(content.about, locale), "sobre-mi")]
    if content.projects:
        sections.append(section(info(
            tr(locale, "Proyectos destacados", "Featured projects") if featured else tr(locale, "Proyectos", "Projects"),
            featured or content.projects,
            description=tr(locale,
                "Una selección de mi trabajo. Las demos usan datos de ejemplo para explorar sus funciones.",
                "A selection of my work. The demos use sample data so you can explore their features."),
            projects=True,
            locale=locale,
        ), "proyectos", reveal=False))
    else:
        sections.append(
            section(rx.vstack(
                heading(tr(locale, "Proyectos", "Projects")),
                rx.box(
                    rx.badge(tr(locale, "Próximamente", "Coming soon"), variant="soft", size="2"),
                    rx.text(
                        tr(locale, "Aquí encontrarás las demos de mis proyectos.", "Project demos will appear here."),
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
    if content.case_study:
        sections.append(section(case_study(content.case_study, locale), "caso-de-proyecto", nav_section="proyectos"))
    if content.technologies:
        sections.append(section(tech_stack(content.technologies, locale), "tecnologias"))
    if content.services:
        sections.append(section(services(content.services, locale), "servicios"))
    if content.experience:
        sections.append(section(info(tr(locale, "Experiencia", "Experience"), content.experience, locale=locale), "experiencia"))
    if featured and remaining:
        sections.append(section(info(
            tr(locale, "Más proyectos", "More projects"), remaining,
            projects=True, locale=locale,
        ), "mas-proyectos", reveal=False, nav_section="proyectos"))
    if content.work_process:
        sections.append(section(work_process(content.work_process, locale), "como-trabajo"))
    if content.training:
        sections.append(section(info(tr(locale, "Formación", "Education"), content.training, locale=locale), "formacion"))
    if content.extras:
        sections.append(section(extra(content.extras, locale), "extras"))
    sections.extend([rx.divider(), section(footer(content.media, content.name, locale), "contacto")])
    return rx.fragment(
        rx.el.a(
            tr(locale, "Saltar al contenido", "Skip to content"), href="#contenido", class_name="skip-link",
            reload_document=True, discover="none",
        ),
        navigation(bool(content.services), locale),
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
            custom_attrs={"data-locale": locale},
        ),
        rx.script(src="/portfolio.js", defer=True),
    )


app = rx.App(
    enable_state=False,
    html_lang="es",
    # El atributo se mantiene correcto al hidratar cada versión estática.
    html_custom_attrs={"lang": rx.Var(
        "(typeof window !== 'undefined' && /^\\/en(?:\\/|$)/.test(window.location.pathname) ? 'en' : 'es')"
    ).to(str)},
    stylesheets=STYLESHEETS,
    style=BASE_STYLE,
    head_components=[rx.el.link(rel="icon", href="/favicon.svg", type="image/svg+xml")]
)

def metadata(locale: str, content: data.Data) -> list:
    image = f"{SITE_URL}{content.image}"
    return [
        rx.el.link(rel="canonical", href=page_url(locale)),
        *[rx.el.link(rel="alternate", href_lang=lang, href=page_url(lang)) for lang in ("es", "en")],
        rx.el.link(rel="alternate", href_lang="x-default", href=page_url()),
        {"property": "og:title", "content": content.title},
        {"property": "og:description", "content": content.description},
        {"property": "og:type", "content": "website"},
        {"property": "og:url", "content": page_url(locale)},
        {"property": "og:locale", "content": "en_US" if locale == "en" else "es_NI"},
        {"property": "og:locale:alternate", "content": "es_NI" if locale == "en" else "en_US"},
        {"property": "og:site_name", "content": "Marcelo Martinez · Portfolio"},
        {"property": "og:image:width", "content": "1200"},
        {"property": "og:image:height", "content": "630"},
        {"property": "og:image:alt", "content": tr(locale,
            "Marcelo Enrique Martinez Rocha, desarrollador full stack en Managua, Nicaragua.",
            "Marcelo Enrique Martinez Rocha, full stack developer in Managua, Nicaragua.")},
        {"name": "twitter:card", "content": "summary_large_image"},
        {"name": "twitter:title", "content": content.title},
        {"name": "twitter:description", "content": content.description},
        {"name": "twitter:image", "content": image},
    ]

app.add_page(
    index,
    route="/",
    title=DATA.title,
    description=DATA.description,
    image=f"{SITE_URL}{DATA.image}",
    meta=metadata("es", DATA),
    context={"sitemap": {"loc": page_url()}},
)

ENGLISH = data.load_data("en")
app.add_page(
    lambda: index("en"),
    route="/en/",
    title=ENGLISH.title,
    description=ENGLISH.description,
    image=f"{SITE_URL}{ENGLISH.image}",
    meta=metadata("en", ENGLISH),
    context={"sitemap": {"loc": page_url("en")}},
)
