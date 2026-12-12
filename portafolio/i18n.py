"""Etiquetas compartidas para las dos versiones del portafolio."""


def tr(locale: str, spanish: str, english: str) -> str:
    return english if locale == "en" else spanish
