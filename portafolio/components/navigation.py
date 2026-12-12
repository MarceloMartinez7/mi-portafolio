import reflex as rx


def navigation(has_services: bool, locale="es") -> rx.Component:
    english = locale == "en"
    links = [("Home" if english else "Inicio", "inicio"),
             ("Projects" if english else "Proyectos", "proyectos")]
    if has_services:
        links.append(("Services" if english else "Servicios", "servicios"))
    links.append(("Contact" if english else "Contacto", "contacto"))
    return rx.el.nav(
        *[
            rx.el.a(
                label,
                href=f"#{target}",
                class_name="nav-link",
                reload_document=True,
                discover="none",
            )
            for label, target in links
        ],
        rx.el.a(
            "ES" if english else "EN",
            href="/" if english else "/en/",
            href_lang="es" if english else "en",
            lang="es" if english else "en",
            aria_label="ES — Leer en español" if english else "EN — Read in English",
            title="Leer en español" if english else "Read in English",
            class_name="nav-link nav-language",
            reload_document=True,
            discover="none",
        ),
        aria_label="Main navigation" if english else "Navegación principal",
        class_name="portfolio-nav",
    )
