# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_badge import icon_badge
from portafolio.components.icon_button import icon_button
from portafolio.data import Info
from portafolio.styles.styles import IMAGE_HEIGHT, EmSize, Size


def _project_detail(info: Info) -> rx.Component:
    preview = []
    if info.image:
        image = rx.el.img(
            src=info.image,
            alt=f"Vista previa de {info.title}",
            loading="lazy",
            decoding="async",
            class_name="project-card__image",
        )
        if info.url:
            preview.append(rx.el.a(
                image,
                href=info.url,
                aria_label=f"Explorar {info.title}",
                class_name="project-card__preview",
                **({"reload_document": True, "discover": "none"}
                   if info.url.startswith("/demos/") else {}),
                **({"target": "_blank", "rel": "noopener noreferrer"}
                   if info.url.startswith(("https://", "http://")) else {}),
            ))
        else:
            preview.append(rx.el.div(image, class_name="project-card__preview"))

    actions = []
    if info.url:
        actions.append(icon_button(
            "link", info.url,
            text="Probar demo" if info.url.startswith("/demos/") else "Ver proyecto",
        ))
    if info.github:
        actions.append(icon_button("github", info.github))
    if info.certificate:
        actions.append(icon_button("shield-check", info.certificate, solid=True))

    return rx.el.article(
        *preview,
        rx.el.div(
            rx.el.div(
                icon_badge(info.icon),
                rx.el.div(
                    rx.heading(info.title, as_="h3", size="4"),
                    *([rx.text(f"Cliente: {info.client}", size="2", weight="medium")]
                      if info.client else []),
                    class_name="project-card__heading",
                ),
                class_name="project-card__header",
            ),
            *([rx.text(info.subtitle, size="2", color_scheme="gray")]
              if info.subtitle else []),
            rx.text(info.description, size="2", color_scheme="gray",
                    class_name="project-card__description"),
            *([rx.flex(
                *[rx.badge(
                    *([rx.el.i(class_name=technology.icon, aria_hidden=True)]
                      if technology.icon else []),
                    technology.name,
                    color_scheme="gray",
                ) for technology in info.technologies],
                wrap="wrap", spacing=Size.SMALL.value,
                class_name="project-card__technologies",
            )] if info.technologies else []),
            *([rx.badge(info.date, color_scheme="gray") ] if info.date else []),
            *([rx.el.div(*actions, class_name="project-card__actions")] if actions else []),
            class_name="project-card__body",
        ),
        class_name="project-card" if preview else "project-card project-card--text",
    )


def info_detail(info: Info, project: bool = False) -> rx.Component:
    if project:
        return _project_detail(info)
    return rx.flex(
        rx.hstack(
            icon_badge(info.icon),
            rx.vstack(
                rx.text.strong(info.title),
                *([
                    rx.text(f"Cliente: {info.client}", size="2", weight="medium")
                ] if info.client else []),
                rx.text(info.subtitle),
                rx.text(
                    info.description,
                    size=Size.SMALL.value,
                    color_scheme="gray"
                ),
                rx.cond(
                    bool(info.technologies),
                    rx.flex(
                        *[
                            rx.badge(
                                rx.box(class_name=technology.icon),
                                technology.name,
                                color_scheme="gray"
                            )
                            for technology in info.technologies
                        ],
                        wrap="wrap",
                        spacing=Size.SMALL.value
                    )
                ),
                rx.hstack(
                    rx.cond(
                        info.url != "",
                        icon_button(
                            "link",
                            info.url,
                            text="Probar demo" if info.url.startswith("/demos/") else ""
                        )
                    ),
                    rx.cond(
                        info.github != "",
                        icon_button(
                            "github",
                            info.github
                        )
                    )
                ),
                spacing=Size.SMALL.value,
                width="100%",
                min_width="0",
                overflow_wrap="anywhere"
            ),
            spacing=Size.DEFAULT.value,
            width="100%",
            min_width="0"
        ),
        rx.cond(
            info.image != "",
            rx.image(
                src=info.image,
                alt=f"Imagen de {info.title}",
                height=IMAGE_HEIGHT,
                width="auto",
                max_width="100%",
                flex_shrink="0",
                border_radius=EmSize.DEFAULT.value,
                object_fit="cover"
            )
        ),
        rx.vstack(
            rx.cond(
                info.date != "",
                rx.badge(info.date)
            ),
            rx.cond(
                info.certificate != "",
                icon_button(
                    "shield-check",
                    info.certificate,
                    solid=True
                )
            ),
            spacing=Size.SMALL.value,
            align="end",
            max_width="100%",
            flex_shrink="0"
        ),
        flex_direction=["column-reverse", "row"],
        spacing=Size.DEFAULT.value,
        width="100%",
        min_width="0"
    )
