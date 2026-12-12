"""Sirve assets y resuelve las rutas de las SPA de demostración sin backend."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse

ROOT = Path(__file__).resolve().parent.parent


class DemoHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        parts = path.strip("/").split("/")
        translated = Path(self.translate_path(path))
        if len(parts) >= 2 and parts[0] == "demos" and not translated.exists() and "." not in parts[-1]:
            candidate = ROOT / "assets" / "demos" / parts[1] / "index.html"
            if candidate.is_file():
                self.path = f"/demos/{parts[1]}/index.html"
        return super().do_GET()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--site", action="store_true", help="Servir public/ con el portafolio exportado")
    args = parser.parse_args()
    directory = ROOT / ("public" if args.site else "assets")
    if not directory.is_dir():
        parser.error("Primero prepara la carpeta public/ o integra las demos.")
    handler = partial(DemoHandler, directory=str(directory))
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    print(f"Demos locales: http://127.0.0.1:{args.port}/demos/", flush=True)
    server.serve_forever()
