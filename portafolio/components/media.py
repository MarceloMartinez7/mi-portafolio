# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_button import icon_button
from portafolio.data import Media
from portafolio.styles.styles import Size


def media(data: Media) -> rx.Component:
    contacts = []
    if data.email:
        contacts.append(icon_button("mail", f"mailto:{data.email}", data.email, True))
    for icon, url in (
        ("file-text", data.cv),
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
