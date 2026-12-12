#!/usr/bin/env bash
# Modificado en 2026 para exportar el portafolio de Marcelo en hosting estatico.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

python3 -m venv .venv
source .venv/bin/activate
python -m pip install --disable-pip-version-check -r requirements.txt -r requirements-lock.txt
python scripts/check_demos.py
reflex init --no-agents
reflex export --frontend-only
python scripts/prepare_publish.py
python scripts/check_site.py
