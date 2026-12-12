"""Prepara public/ a partir de una exportación verificada de Reflex."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import json
import shutil
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from portafolio.settings import SITE_URL

ROOT = Path(__file__).resolve().parent.parent
publish = ROOT / "public"
if publish.is_symlink() or publish.is_junction() or publish.resolve().parent != ROOT:
    raise RuntimeError("La carpeta de publicación debe ser public/ dentro del proyecto.")
slugs = json.loads((ROOT / "demos" / "manifest.json").read_text(encoding="utf-8"))
required = ["index.html", "en/index.html", "demos/index.html", "_redirects",
            "images/og/portfolio-es.png", "images/og/portfolio-en.png",
            "images/demos/bienestar-detalle.webp", "images/demos/bienestar-detalle-768.webp"]
required += [f"demos/{slug}/index.html" for slug in slugs]
required += [f"images/demos/{slug}.png" for slug in slugs]
required += [f"images/demos/{slug}.webp" for slug in slugs]
required += [f"images/demos/{slug}-768.webp" for slug in slugs]
with ZipFile(ROOT / "frontend.zip") as archive:
    names = set(archive.namelist())
    for name in required:
        if name not in names or archive.getinfo(name).file_size == 0:
            raise RuntimeError(f"La exportación está incompleta: falta {name}.")
    for name in names:
        path = PurePosixPath(name)
        if path.is_absolute() or ".." in path.parts:
            raise RuntimeError("La exportación contiene una ruta no permitida.")
    if publish.exists():
        shutil.rmtree(publish)
    publish.mkdir()
    archive.extractall(publish)

# Reflex comparte el documento HTML entre rutas; la versión exportada identifica
# también el idioma antes de ejecutar JavaScript (lectores y buscadores incluidos).
for locale, filename in (("es", "index.html"), ("en", "en/index.html")):
    page = publish / filename
    source = page.read_text(encoding="utf-8")
    source, changes = re.subn(r'(<html\b[^>]*\blang=")[^"]*(")',
                              lambda match: f'{match[1]}{locale}{match[2]}', source, count=1)
    if changes != 1:
        raise RuntimeError(f"No se pudo definir el idioma de {filename}.")
    page.write_text(source, encoding="utf-8")

(publish / "robots.txt").write_text(
    f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n", encoding="utf-8")
print(f"Portafolio y {len(slugs)} demos listos para publicar desde public/.")
