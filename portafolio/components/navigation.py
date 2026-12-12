import reflex as rx


def navigation(has_services: bool) -> rx.Component:
    links = [("Inicio", "inicio"), ("Proyectos", "proyectos")]
    if has_services:
        links.append(("Servicios", "servicios"))
    links.append(("Contacto", "contacto"))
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
        aria_label="Navegación principal",
        class_name="portfolio-nav",
    )
