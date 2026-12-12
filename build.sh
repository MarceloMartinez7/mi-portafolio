#!/usr/bin/env bash
# Modificado en 2026 para exportar el portafolio de Marcelo en hosting estatico.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

python3 -m venv .venv
source .venv/bin/activate
python -m pip install --disable-pip-version-check -r requirements.txt -r requirements-lock.txt
reflex init --no-agents
reflex export --frontend-only

python - <<'PY'
from pathlib import Path
from zipfile import ZipFile
import shutil

root = Path.cwd().resolve()
publish = root / "public"
if publish.is_symlink() or publish.resolve().parent != root:
    raise RuntimeError("La carpeta de publicacion debe estar dentro del proyecto.")

with ZipFile(root / "frontend.zip") as archive:
    if "index.html" not in archive.namelist() or archive.getinfo("index.html").file_size == 0:
        raise RuntimeError("La exportacion no contiene un index.html valido.")
    if publish.exists():
        shutil.rmtree(publish)
    publish.mkdir()
    archive.extractall(publish)

if not (publish / "index.html").is_file():
    raise RuntimeError("No se ha generado public/index.html.")
print("Portafolio listo para publicar desde public/.")
PY
