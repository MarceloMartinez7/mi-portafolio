"""Genera WebP para las fichas y optimiza las dos tarjetas sociales sin cambiar su tamaño.

Herramienta de edición opcional: requiere Pillow, no usado por el sitio ni su despliegue.
"""
from pathlib import Path
import argparse
import sys

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--pillow-path", help="Directorio de una instalación aislada de Pillow")
parser.add_argument("--detail", type=Path, help="Captura interna de bienestar que se convertirá a WebP")
args = parser.parse_args()
if args.pillow_path:
    sys.path.insert(0, args.pillow_path)
try:
    from PIL import Image
except ImportError:
    raise SystemExit("Instala Pillow para usar esta herramienta: python -m pip install Pillow")

before = after = 0
for source in sorted((ROOT / "assets/images/demos").glob("*.png")):
    target = source.with_suffix(".webp")
    with Image.open(source) as image:
        image.convert("RGB").save(target, "WEBP", quality=88, method=6)
        image.convert("RGB").resize((768, 540), Image.Resampling.LANCZOS).save(
            source.with_name(f"{source.stem}-768.webp"), "WEBP", quality=88, method=6)
        print(f"{source.stem}: {image.width}x{image.height}, {source.stat().st_size} -> {target.stat().st_size} bytes")
    before += source.stat().st_size
    after += target.stat().st_size
if args.detail:
    target = ROOT / "assets/images/demos/bienestar-detalle.webp"
    with Image.open(args.detail) as image:
        image.convert("RGB").save(target, "WEBP", quality=90, method=6)
        image.convert("RGB").resize((768, 533), Image.Resampling.LANCZOS).save(
            target.with_name("bienestar-detalle-768.webp"), "WEBP", quality=90, method=6)
        print(f"Detalle: {image.width}x{image.height}, {target.stat().st_size} bytes")
for source in (ROOT / "assets/images/og").glob("*.png"):
    with Image.open(source) as image:
        image.save(source, "PNG", optimize=True)
print(f"Capturas de proyectos: {before} -> {after} bytes ({100 * (1 - after / before):.1f}% menos)")
