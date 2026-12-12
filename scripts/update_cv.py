"""Incorpora una versión del CV en español o inglés al portafolio local."""

from pathlib import Path
from tempfile import NamedTemporaryFile
import argparse
import json
import os
import shutil
import sys


ROOT = Path(__file__).resolve().parent.parent
CV_LANGUAGES = {"es": "español", "en": "inglés"}


def update_cv(pdf_path: Path, project_root: Path = ROOT, language: str = "es") -> Path:
    if language not in CV_LANGUAGES:
        raise ValueError("El idioma debe ser es (español) o en (inglés).")
    cv_name = f"cv-marcelo-martinez-{language}.pdf"
    cv_url = f"/data/{cv_name}"
    try:
        source = Path(pdf_path).expanduser().resolve(strict=True)
    except FileNotFoundError as error:
        raise ValueError("No se encontró el archivo PDF indicado.") from error
    if not source.is_file():
        raise ValueError("Selecciona un archivo PDF, no una carpeta.")
    with source.open("rb") as pdf:
        if pdf.read(5) != b"%PDF-":
            raise ValueError("El archivo seleccionado no tiene una cabecera PDF válida.")

    data_path = Path(project_root) / "assets" / "data" / "data.json"
    try:
        data = json.loads(data_path.read_text(encoding="utf-8-sig"))
    except FileNotFoundError as error:
        raise ValueError("No se encontró assets/data/data.json en el proyecto.") from error
    except json.JSONDecodeError as error:
        raise ValueError("El archivo data.json no contiene JSON válido.") from error
    if not isinstance(data, dict) or not isinstance(data.get("media"), dict):
        raise ValueError("El archivo de datos debe contener un objeto media.")
    data["media"][f"cv_{language}"] = cv_url
    updated_data = json.dumps(data, ensure_ascii=False, indent=4) + "\n"

    destination = data_path.parent / cv_name
    staged_pdf = None
    staged_data = None
    try:
        if source != destination.resolve():
            with NamedTemporaryFile(dir=data_path.parent, suffix=".pdf.tmp", delete=False) as temp:
                staged_pdf = Path(temp.name)
                with source.open("rb") as pdf:
                    shutil.copyfileobj(pdf, temp)
        with NamedTemporaryFile(
            mode="w", encoding="utf-8", dir=data_path.parent, suffix=".json.tmp", delete=False
        ) as temp:
            staged_data = Path(temp.name)
            temp.write(updated_data)
        if staged_pdf:
            os.replace(staged_pdf, destination)
        os.replace(staged_data, data_path)
    finally:
        for temporary in (staged_pdf, staged_data):
            if temporary:
                temporary.unlink(missing_ok=True)
    return destination


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--language", choices=CV_LANGUAGES, default="es", help="Idioma del CV: es o en (predeterminado: es).")
    parser.add_argument("pdf", type=Path, help="Ruta al PDF de tu currículum.")
    args = parser.parse_args()
    try:
        destination = update_cv(args.pdf, language=args.language)
    except (OSError, ValueError) as error:
        print(f"No se pudo incorporar el CV: {error}", file=sys.stderr)
        return 1
    print(f"CV preparado en {destination}")
    button = "CV en español" if args.language == "es" else "CV in English"
    print(f"El botón {button} utilizará este PDF al compilar el portafolio.")
    print("Para publicarlo, incluye el PDF y data.json en el repositorio y despliega el sitio.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
