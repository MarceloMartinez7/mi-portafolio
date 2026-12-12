"""Compila e integra las demostraciones locales en los assets del portafolio."""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "demos"
OUTPUT = ROOT / "assets" / "demos"


def safe_replace(source: Path, target: Path) -> None:
    if target.is_symlink() or not target.resolve().is_relative_to(OUTPUT.resolve()):
        raise RuntimeError(f"Destino de demo no permitido: {target}")
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(source, target, ignore=shutil.ignore_patterns("*.map", "node_modules", ".env*"))


def build(slugs: list[str], skip_build: bool) -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    safe_replace(SOURCES / "_shared", OUTPUT / "_shared")
    for directory in sorted(SOURCES.iterdir()):
        metadata = directory / "demo.json"
        if not metadata.is_file() or (slugs and directory.name not in slugs):
            continue
        data = json.loads(metadata.read_text(encoding="utf-8-sig"))
        target = OUTPUT / directory.name
        if (directory / "package.json").is_file():
            if not skip_build:
                npm = shutil.which("npm.cmd") or shutil.which("npm")
                if not npm:
                    raise RuntimeError("Se necesita Node.js y npm para compilar las demos React.")
                if not (directory / "node_modules").is_dir():
                    subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=directory, check=True)
                subprocess.run([npm, "run", "build"], cwd=directory, check=True)
            source = directory / "dist"
            if not (source / "index.html").is_file():
                raise RuntimeError(f"Falta la compilación de {directory.name}")
            safe_replace(source, target)
        else:
            if target.is_symlink() or not target.resolve().is_relative_to(OUTPUT.resolve()):
                raise RuntimeError("Destino estático no permitido")
            if target.exists():
                shutil.rmtree(target)
            target.mkdir()
            for item in directory.iterdir():
                if item.is_file() and item.suffix in {".html", ".js", ".css", ".svg", ".R", ".gsc"}:
                    shutil.copy2(item, target / item.name)
        index = target / "index.html"
        text = index.read_text(encoding="utf-8-sig")
        prefixes = data.get("storage_prefixes", [])
        configuration = html.escape(json.dumps(prefixes), quote=True)
        toolbar = f'<script defer src="/demos/_shared/toolbar.js" data-reset-prefixes="{configuration}"></script>'
        if "data-reset-prefixes=" not in text:
            text = text.replace("</head>", toolbar + "</head>")
        index.write_text(text, encoding="utf-8")
        print(f"Demo lista: /demos/{directory.name}/ — {data['title']}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", nargs="*", default=[], help="Compilar solo estas carpetas")
    parser.add_argument("--skip-build", action="store_true", help="Integrar los dist ya compilados")
    args = parser.parse_args()
    build(args.only, args.skip_build)
