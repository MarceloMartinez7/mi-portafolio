"""Dirección pública compartida por los metadatos, el sitemap y la publicación."""
import os
from urllib.parse import urlsplit

SITE_URL = os.environ.get(
    "PORTFOLIO_SITE_URL", "https://amazing-peony-6ab030.netlify.app"
).rstrip("/")
_site = urlsplit(SITE_URL)
if _site.scheme not in ("http", "https") or not _site.netloc or _site.query or _site.fragment:
    raise ValueError("PORTFOLIO_SITE_URL debe ser una dirección web sin consulta ni fragmento.")


def page_url(locale: str = "es") -> str:
    return f"{SITE_URL}/en/" if locale == "en" else f"{SITE_URL}/"
