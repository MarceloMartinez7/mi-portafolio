# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_button import icon_button
from portafolio.data import Media


def media(data: Media, locale="es", compact=False) -> rx.Component:
    contacts = []
    if data.email:
        contacts.append(icon_button(
            "mail", f"mailto:{data.email}", "" if compact else data.email,
            solid=not compact, locale=locale,
        ))
    if data.whatsapp:
        contacts.append(icon_button(
            "message-circle", data.whatsapp, "" if compact else "WhatsApp", locale=locale,
        ))
    documents = []
    if data.cv_es:
        documents.append(icon_button(
            "file-text",
            data.cv_es,
            "CV · ES" if compact else ("CV in Spanish" if locale == "en" else "CV en español"),
            download="CV-Marcelo-Martinez-ES.pdf",
            language="es",
            locale=locale,
            accessible_label=("CV · ES — Download CV in Spanish" if locale == "en"
                              else "CV · ES — Descargar CV en español") if compact else "",
        ))
    elif data.cv:
        documents.append(icon_button(
            "file-text",
            data.cv,
            "Download CV" if locale == "en" else "Descargar CV",
            download="CV-Marcelo-Martinez.pdf",
            locale=locale,
        ))
    if data.cv_en:
        documents.append(icon_button(
            "file-text",
            data.cv_en,
            "CV · EN" if compact else "CV in English",
            download="CV-Marcelo-Martinez-EN.pdf",
            language="en",
            locale=locale,
            accessible_label=("CV · EN — Download CV in English" if locale == "en"
                              else "CV · EN — Descargar CV en inglés") if compact else "",
        ))
    social = []
    for icon, url in (
        ("github", data.github),
        ("linkedin", data.linkedin),
    ):
        if url:
            social.append(icon_button(icon, url, locale=locale))
    groups = [
        rx.el.div(*items, class_name=f"portfolio-contacts__group portfolio-contacts__{name}")
        for name, items in (("direct", contacts), ("documents", documents), ("social", social))
        if items
    ]
    if not groups:
        return rx.fragment()
    return rx.el.div(
        *groups,
        class_name="portfolio-contacts portfolio-contacts--compact" if compact else "portfolio-contacts",
    )
