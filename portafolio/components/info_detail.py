# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import reflex as rx
from portafolio.components.icon_badge import icon_badge
from portafolio.components.icon_button import icon_button
from portafolio.data import Info
from portafolio.i18n import tr
from portafolio.styles.styles import IMAGE_HEIGHT, EmSize, Size


def _project_detail(info: Info, locale: str = "es") -> rx.Component:
    preview = []
    if info.image:
        image = rx.el.img(
            src=info.image,
            alt=tr(locale, f"Vista previa de {info.title}", f"Preview of {info.title}"),
            loading="lazy",
            decoding="async",
            custom_attrs={"width": 1280, "height": 900},
            **({"src_set": f"{info.image[:-5]}-768.webp 768w, {info.image} 1280w",
                "sizes": "(max-width: 700px) calc(100vw - 66px), (max-width: 1104px) calc((100vw - 64px) * 0.52 - 34px), 507px"}
               if info.image.startswith("/images/demos/") and info.image.endswith(".webp") else {}),
            class_name="project-card__image",
        )
        if info.url:
            preview.append(rx.el.a(
                image,
                href=info.url,
                aria_label=tr(locale, f"Explorar {info.title}", f"Explore {info.title}"),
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
            text=(tr(locale, "Probar demo", "Try demo") if info.url.startswith("/demos/")
                  else tr(locale, "Ver proyecto", "View project")),
            locale=locale,
        ))
    if info.github:
        actions.append(icon_button("github", info.github, locale=locale))
    if info.certificate:
        actions.append(icon_button("shield-check", info.certificate, solid=True, locale=locale))

    featured = getattr(info, "featured", False)
    implementation = getattr(info, "implementation", "")
    delivery_note = getattr(info, "delivery_note", "")
    classes = ["project-card"]
    if not preview:
        classes.append("project-card--text")
    if featured:
        classes.append("project-card--featured")

    return rx.el.article(
        *preview,
        rx.el.div(
            *([rx.badge(
                rx.icon("star", size=13, aria_hidden=True),
                tr(locale, "Destacado", "Featured"),
                variant="soft",
                class_name="project-card__featured",
            )] if featured else []),
            rx.el.div(
                icon_badge(info.icon),
                rx.el.div(
                    rx.heading(info.title, as_="h3", size="4"),
                    *([rx.text(tr(locale, f"Cliente: {info.client}", f"Client: {info.client}"),
                               size="2", weight="medium")]
                      if info.client else []),
                    class_name="project-card__heading",
                ),
                class_name="project-card__header",
            ),
            *([rx.text(info.subtitle, size="2", color_scheme="gray")]
              if info.subtitle else []),
            rx.text(info.description, size="2", color_scheme="gray",
                    class_name="project-card__description"),
            *([rx.el.div(
                rx.el.span(tr(locale, "Desarrollo", "Development"),
                           class_name="project-card__implementation-label"),
                rx.text(implementation, size="2"),
                class_name="project-card__implementation",
            )] if implementation else []),
            *([rx.el.div(
                rx.el.span(
                    tr(locale, "Tecnologías del proyecto", "Project technologies"),
                    class_name="project-card__technology-label",
                ),
                rx.flex(
                    *[rx.badge(
                        *([rx.el.i(class_name=technology.icon, aria_hidden=True)]
                          if technology.icon else []),
                        technology.name,
                        color_scheme="gray",
                    ) for technology in info.technologies],
                    wrap="wrap", spacing=Size.SMALL.value,
                    class_name="project-card__technologies",
                ),
                class_name="project-card__technology-group",
            )] if info.technologies else []),
            *([rx.badge(info.date, color_scheme="gray")] if info.date else []),
            *([rx.el.div(*actions, class_name="project-card__actions")] if actions else []),
            *([rx.text("Demo interface in Spanish", size="1", color_scheme="gray")]
              if locale == "en" and info.url.startswith("/demos/") else []),
            *([rx.text(delivery_note, size="1", color_scheme="gray",
                       class_name="project-card__delivery-note")] if delivery_note else []),
            class_name="project-card__body",
        ),
        class_name=" ".join(classes),
    )


def info_detail(info: Info, project: bool = False, locale: str = "es") -> rx.Component:
    if project:
        return _project_detail(info, locale=locale)
    return rx.flex(
        rx.hstack(
            icon_badge(info.icon),
            rx.vstack(
                rx.text.strong(info.title),
                *([
                    rx.text(tr(locale, f"Cliente: {info.client}", f"Client: {info.client}"),
                            size="2", weight="medium")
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
                            text=tr(locale, "Probar demo", "Try demo") if info.url.startswith("/demos/") else "",
                            locale=locale,
                        )
                    ),
                    rx.cond(
                        info.github != "",
                        icon_button(
                            "github",
                            info.github,
                            locale=locale,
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
                alt=tr(locale, f"Imagen de {info.title}", f"Image of {info.title}"),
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
                    solid=True,
                    locale=locale,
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
