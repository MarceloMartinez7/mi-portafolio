"""Comprueba que las demos públicas están completas y sin servicios remotos."""
from pathlib import Path
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
slugs = json.loads((ROOT / "demos" / "manifest.json").read_text(encoding="utf-8"))
forbidden = re.compile(r"\.supabase\.co|\.firebaseio\.com|\.firebasestorage\.app", re.I)
issues = []
for slug in slugs:
    directory = ASSETS / "demos" / slug
    for path in [directory / "index.html", ASSETS / "images" / "demos" / f"{slug}.png"]:
        if not path.is_file() or path.stat().st_size == 0:
            issues.append(f"Falta {path.relative_to(ROOT)}")
    for path in directory.rglob("*"):
        if path.is_file() and path.suffix.lower() == ".svg":
            try:
                ET.parse(path)
            except ET.ParseError:
                issues.append(f"SVG inválido: {path.relative_to(ROOT)}")
        if path.is_file() and path.suffix.lower() in {".js", ".html", ".css", ".json", ".svg", ".txt", ".csv"}:
            if forbidden.search(path.read_text(encoding="utf-8", errors="replace")):
                issues.append(f"Referencia a un servicio remoto en {path.relative_to(ROOT)}")
        if path.name.startswith(".env") or path.suffix == ".map":
            issues.append(f"Archivo que no debe publicarse: {path.relative_to(ROOT)}")
portfolio = json.loads((ASSETS / "data" / "data.json").read_text(encoding="utf-8"))
for project in portfolio["projects"]:
    if project["url"].startswith("/demos/") and not (ASSETS / project["url"].lstrip("/") / "index.html").is_file():
        issues.append(f"Enlace roto: {project['url']}")
if issues:
    raise SystemExit("\n".join(issues))
print(f"Verificadas {len(slugs)} demos: páginas, capturas, enlaces y ausencia de servicios remotos.")
