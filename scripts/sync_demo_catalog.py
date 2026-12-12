"""Actualiza las fichas, la galería y las rutas estáticas desde los manifiestos."""
from pathlib import Path
import html
import json

ROOT = Path(__file__).resolve().parent.parent
slugs = json.loads((ROOT / "demos" / "manifest.json").read_text(encoding="utf-8"))
icons = {"bienestar": "heart", "gestion-hotelera": "bed-double", "finanzas-personales": "wallet", "gestion-agropecuaria": "sprout", "agenda-contactos": "contact", "analisis-musical": "chart-column", "contador-rondas": "gamepad-2"}
projects = []
cards = []
redirects = []
for slug in slugs:
    directory = ROOT / "demos" / slug
    metadata = directory / "demo.json"
    if not metadata.is_file():
        raise RuntimeError(f"Falta el manifiesto de {slug}")
    data = json.loads(metadata.read_text(encoding="utf-8-sig"))
    if not (ROOT / "assets" / "demos" / slug / "index.html").is_file():
        raise RuntimeError(f"Falta compilar {slug}")
    is_adaptation = data.get("source_kind") in {"adaptacion-web", "simulacion-web"}
    subtitle = "Muestra web del proyecto" if is_adaptation else "Demo interactiva"
    image = f"/images/demos/{slug}.png"
    projects.append({"icon": icons.get(slug, "layout-grid"), "title": data["title"], "subtitle": subtitle, "description": data["description"], "technologies": data["technologies"], "image": image, "url": f"/demos/{slug}/", "github": ""})
    title = html.escape(data["title"])
    description = html.escape(data["description"])
    cards.append(f'<article class="panel"><a href="/demos/{slug}/"><img src="{image}" alt="Vista de {title}" loading="lazy"><h2>{title}</h2></a><p class="muted">{description}</p><a class="button primary" href="/demos/{slug}/">Probar demo →</a></article>')
    redirects.append(f"/demos/{slug}/* /demos/{slug}/index.html 200")
data_path = ROOT / "assets" / "data" / "data.json"
portfolio = json.loads(data_path.read_text(encoding="utf-8-sig"))
portfolio["projects"] = projects
portfolio["about"] = "Soy Marcelo Enrique Martinez Rocha, ingeniero en Sistemas de Información. Aquí puedes explorar mis proyectos mediante demostraciones con datos de ejemplo."
data_path.write_text(json.dumps(portfolio, ensure_ascii=False, indent=4) + "\n", encoding="utf-8")
gallery = '<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Demostraciones de proyectos</title><link rel="stylesheet" href="/demos/_shared/demo.css"><style>.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem}.gallery .panel{margin:0;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start}.gallery img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px}.gallery a{text-decoration:none}.gallery p{flex:1}@media(max-width:700px){.gallery{grid-template-columns:1fr}}</style></head><body><main class="wrap"><a href="/">← Volver al portafolio</a><header class="head"><div><span class="eyebrow">Selección de proyectos</span><h1>Explora las demos.</h1><p class="muted">Aplicaciones y muestras web con datos ficticios. Puedes navegar, probar sus funciones y restablecer los cambios.</p></div></header><section class="gallery">' + "".join(cards) + '</section></main></body></html>'
(ROOT / "assets" / "demos" / "index.html").write_text(gallery, encoding="utf-8")
(ROOT / "assets" / "_redirects").write_text("\n".join(redirects) + "\n", encoding="utf-8")
print(f"Catálogo actualizado: {len(projects)} proyectos con demos locales.")
