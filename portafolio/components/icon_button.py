# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx


def icon_button(icon: str, url: str, text="", solid=False, download="", language="") -> rx.Component:
    labels = {
        "mail": "Enviar correo",
        "file-text": "Descargar CV",
        "github": "Ver GitHub",
        "linkedin": "Ver LinkedIn",
        "link": "Visitar proyecto",
        "shield-check": "Ver certificado",
        "message-circle": "Contactar por WhatsApp",
    }
    brand_icons = {
        "github": "devicon-github-original",
        "linkedin": "devicon-linkedin-plain",
    }
    icon_component = (
        rx.el.i(
            class_name=brand_icons[icon],
            font_size="18px",
            aria_hidden=True,
        )
        if icon in brand_icons
        else rx.icon(icon, size=18, aria_hidden=True)
    )
    # Las demos y las descargas deben evitar la navegación interna del router.
    is_demo = url.startswith("/demos/")
    link = rx.el.a if is_demo or download else rx.link
    if download:
        options = {"download": download, "reload_document": True, "discover": "none"}
    elif is_demo:
        options = {"reload_document": True, "discover": "none"}
    else:
        options = {"is_external": url.startswith(("https://", "http://"))}
    if language:
        options["lang"] = language
    return link(
        icon_component,
        *([rx.text(text, overflow_wrap="anywhere")] if text else []),
        href=url,
        **options,
        aria_label=text or labels.get(icon, "Abrir enlace"),
        title=text or labels.get(icon, "Abrir enlace"),
        display="inline-flex",
        align_items="center",
        justify_content="center",
        gap="0.5rem",
        min_height="2rem",
        max_width="100%",
        padding="0.35rem 0.7rem" if text else "0.4rem",
        border_radius="var(--radius-full)",
        background=rx.color("accent", 9) if solid else rx.color("accent", 3),
        color="var(--accent-contrast)" if solid else rx.color("accent", 11),
        border=f"1px solid {rx.color('accent', 7)}",
        font_size="0.875rem",
        font_weight="500",
        line_height="1",
        text_decoration="none",
        _hover={
            "background": rx.color("accent", 10) if solid else rx.color("accent", 4),
        },
        _focus_visible={
            "outline": f"2px solid {rx.color('accent', 8)}",
            "outline_offset": "3px",
        },
    )
