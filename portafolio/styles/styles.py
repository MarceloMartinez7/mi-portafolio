# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

from enum import Enum
import reflex as rx

MAX_WIDTH = "1040px"
IMAGE_HEIGHT = "200px"


class EmSize(Enum):
    DEFAULT = "1em"  # 16px
    MEDIUM = "2em"
    BIG = "4em"


class Size(Enum):
    ZERO = "0"
    SMALL = "2"  # 8px
    DEFAULT = "4"  # 16px/1em
    MEDIUM = "6"  # 32px
    BIG = "8"  # 48px


STYLESHEETS = [
    "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/devicon.min.css",
    "/portfolio.css",
    "/components.css",
    "/projects.css",
]

BASE_STYLE = {
    rx.button: {
        "--cursor-button": "pointer"
    }
}
