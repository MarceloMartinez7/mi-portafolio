# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_button import icon_button
from portafolio.data import Media
from portafolio.styles.styles import Size


def media(data: Media) -> rx.Component:
    contacts = []
    if data.email:
        contacts.append(icon_button("mail", f"mailto:{data.email}", data.email, True))
    if data.whatsapp:
        contacts.append(icon_button("message-circle", data.whatsapp, "WhatsApp"))
    if data.cv_es:
        contacts.append(icon_button(
            "file-text",
            data.cv_es,
            "CV en español",
            download="CV-Marcelo-Martinez-ES.pdf",
        ))
    elif data.cv:
        contacts.append(icon_button(
            "file-text",
            data.cv,
            "Descargar CV",
            download="CV-Marcelo-Martinez.pdf",
        ))
    if data.cv_en:
        contacts.append(icon_button(
            "file-text",
            data.cv_en,
            "CV in English",
            download="CV-Marcelo-Martinez-EN.pdf",
            language="en",
        ))
    for icon, url in (
        ("github", data.github),
        ("linkedin", data.linkedin),
    ):
        if url:
            contacts.append(icon_button(icon, url))
    if not contacts:
        return rx.fragment()
    return rx.flex(
        *contacts,
        spacing=Size.SMALL.value,
        wrap="wrap",
        align="center"
    )
