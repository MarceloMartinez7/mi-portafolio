"""Prepara public/ a partir de una exportación verificada de Reflex."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import json
import shutil

ROOT = Path(__file__).resolve().parent.parent
publish = ROOT / "public"
if publish.is_symlink() or publish.is_junction() or publish.resolve().parent != ROOT:
    raise RuntimeError("La carpeta de publicación debe ser public/ dentro del proyecto.")
slugs = json.loads((ROOT / "demos" / "manifest.json").read_text(encoding="utf-8"))
required = ["index.html", "demos/index.html", "_redirects"]
required += [f"demos/{slug}/index.html" for slug in slugs]
required += [f"images/demos/{slug}.png" for slug in slugs]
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
print(f"Portafolio y {len(slugs)} demos listos para publicar desde public/.")
