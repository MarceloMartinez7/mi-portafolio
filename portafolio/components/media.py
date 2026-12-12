# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_button import icon_button
from portafolio.data import Media


def media(data: Media, locale="es") -> rx.Component:
    contacts = []
    if data.email:
        contacts.append(icon_button("mail", f"mailto:{data.email}", data.email, True, locale=locale))
    if data.whatsapp:
        contacts.append(icon_button("message-circle", data.whatsapp, "WhatsApp", locale=locale))
    if data.cv_es:
        contacts.append(icon_button(
            "file-text",
            data.cv_es,
            "CV in Spanish" if locale == "en" else "CV en español",
            download="CV-Marcelo-Martinez-ES.pdf",
            language="es",
            locale=locale,
        ))
    elif data.cv:
        contacts.append(icon_button(
            "file-text",
            data.cv,
            "Download CV" if locale == "en" else "Descargar CV",
            download="CV-Marcelo-Martinez.pdf",
            locale=locale,
        ))
    if data.cv_en:
        contacts.append(icon_button(
            "file-text",
            data.cv_en,
            "CV in English",
            download="CV-Marcelo-Martinez-EN.pdf",
            language="en",
            locale=locale,
        ))
    for icon, url in (
        ("github", data.github),
        ("linkedin", data.linkedin),
    ):
        if url:
            contacts.append(icon_button(icon, url, locale=locale))
    if not contacts:
        return rx.fragment()
    return rx.el.div(
        *contacts,
        class_name="portfolio-contacts",
    )
