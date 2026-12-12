"""Valida las dos páginas exportadas, sus metadatos y los recursos que publican."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from portafolio.settings import SITE_URL, page_url


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.tags = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


issues = []
for locale, filename in (("es", "index.html"), ("en", "en/index.html")):
    source = ROOT / "public" / filename
    if not source.is_file():
        issues.append(f"Falta {filename}")
        continue
    page = Page(source.read_text(encoding="utf-8"))
    tags = page.tags
    lang = next((attrs.get("lang") for tag, attrs in tags if tag == "html"), None)
    if lang != locale:
        issues.append(f"Idioma incorrecto en {filename}: {lang}")
    ids = {attrs["id"] for _, attrs in tags if "id" in attrs}
    meta = {attrs.get("property", attrs.get("name")): attrs.get("content")
            for tag, attrs in tags if tag == "meta"}
    links = [attrs for tag, attrs in tags if tag == "link"]
    canonical = next((link.get("href") for link in links if link.get("rel") == "canonical"), None)
    if canonical != page_url(locale) or meta.get("og:url") != page_url(locale):
        issues.append(f"Dirección pública incorrecta en {filename}")
    expected_image = f"{SITE_URL}/images/og/portfolio-{locale}.png"
    if meta.get("og:image") != expected_image or meta.get("twitter:image") != expected_image:
        issues.append(f"Vista previa incorrecta en {filename}")
    if not meta.get("description") or not meta.get("og:title") or not meta.get("og:description"):
        issues.append(f"Metadatos incompletos en {filename}")
    alternates = {link.get("hreflang"): link.get("href") for link in links if link.get("rel") == "alternate"}
    for language in ("es", "en"):
        if alternates.get(language) != page_url(language):
            issues.append(f"Falta alternativa {language} en {filename}")
    if sum(tag == "h1" for tag, _ in tags) != 1:
        issues.append(f"Encabezado principal incorrecto en {filename}")
    for tag, attrs in tags:
        href = attrs.get("href", "")
        if tag == "a" and href.startswith("#") and href[1:] not in ids:
            issues.append(f"Ancla inexistente en {filename}: {href}")
        if tag == "img" and not attrs.get("alt"):
            issues.append(f"Imagen sin descripción en {filename}")
        resource = attrs.get("src", "")
        if resource.startswith("/"):
            target = ROOT / "public" / urlsplit(resource).path.lstrip("/")
            if not target.is_file():
                issues.append(f"Recurso ausente en {filename}: {resource}")
        for candidate in attrs.get("srcset", "").split(","):
            if candidate.strip():
                image_path = candidate.strip().split()[0]
                if image_path.startswith("/") and not (ROOT / "public" / image_path.lstrip("/")).is_file():
                    issues.append(f"Variante de imagen ausente en {filename}: {image_path}")

sitemap = ET.parse(ROOT / "public/sitemap.xml")
locations = {item.text for item in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
if locations != {page_url(), page_url("en")}:
    issues.append("El sitemap debe contener las dos direcciones públicas del portafolio.")
robots = ROOT / "public/robots.txt"
if not robots.is_file() or f"Sitemap: {SITE_URL}/sitemap.xml" not in robots.read_text(encoding="utf-8"):
    issues.append("Falta la referencia pública al sitemap en robots.txt.")
if issues:
    raise SystemExit("\n".join(issues))
print("Verificados ES/EN: idioma, metadatos, vista previa, anclas, imágenes y sitemap.")
