# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx


def icon_button(icon: str, url: str, text="", solid=False, download="", language="", locale="es", accessible_label="") -> rx.Component:
    labels = {
        "mail": "Enviar correo",
        "file-text": "Descargar CV",
        "github": "Ver GitHub",
        "linkedin": "Ver LinkedIn",
        "link": "Visitar proyecto",
        "shield-check": "Ver certificado",
        "message-circle": "Contactar por WhatsApp",
    }
    if locale == "en":
        labels = {
            "mail": "Send email",
            "file-text": "Download CV",
            "github": "View GitHub",
            "linkedin": "View LinkedIn",
            "link": "Visit project",
            "shield-check": "View certificate",
            "message-circle": "Contact on WhatsApp",
        }
    fallback_label = "Open link" if locale == "en" else "Abrir enlace"
    brand_icons = {
        "github": "devicon-github-original",
        "linkedin": "devicon-linkedin-plain",
    }
    icon_component = (
        rx.el.i(class_name=brand_icons[icon], aria_hidden=True)
        if icon in brand_icons
        else rx.icon(icon, size=18, aria_hidden=True)
    )
    options = {}
    if download or url.startswith(("/demos/", "#")):
        options.update(reload_document=True, discover="none")
    if download:
        options["download"] = download
    elif url.startswith(("https://", "http://")):
        options.update(target="_blank", rel="noopener noreferrer")
    if language:
        options.update(lang=locale if accessible_label else language, href_lang=language)
    classes = ["portfolio-button"]
    if solid:
        classes.append("portfolio-button--solid")
    if not text:
        classes.append("portfolio-button--icon")
    if icon == "link" and text:
        classes.append("portfolio-button--project")

    # El mismo HTML y estilos para contactos, demos y descargas.
    # Reflex usa su router también para rx.el.a; las demos necesitan carga completa.
    # Un span evita que el texto genere un párrafo bajo el icono.
    return rx.el.a(
        icon_component,
        *([rx.el.span(text, class_name="portfolio-button-label")] if text else []),
        *([rx.icon("arrow-up-right", size=16, class_name="action-arrow", aria_hidden=True)]
          if icon == "link" and text else []),
        href=url,
        class_name=" ".join(classes),
        aria_label=accessible_label or text or labels.get(icon, fallback_label),
        title=accessible_label or text or labels.get(icon, fallback_label),
        **options,
    )
