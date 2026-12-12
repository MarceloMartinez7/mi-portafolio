"""Sirve assets y resuelve las rutas de las SPA de demostración sin backend."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import gzip
import io

ROOT = Path(__file__).resolve().parent.parent


class DemoServer(ThreadingHTTPServer):
    request_queue_size = 128


class DemoHandler(SimpleHTTPRequestHandler):
    compress = False

    def send_head(self):
        path = Path(self.translate_path(urlsplit(self.path).path))
        if path.is_dir() and self.path.endswith("/"):
            path = path / "index.html"
        if (self.compress and "gzip" in self.headers.get("Accept-Encoding", "")
                and path.is_file() and path.suffix.lower() in {".html", ".css", ".js", ".json", ".svg", ".xml"}):
            content = gzip.compress(path.read_bytes())
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(path)))
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            return io.BytesIO(content)
        return super().send_head()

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
    parser.add_argument("--compress", action="store_true", help="Comprimir texto para auditar con un transporte similar al hosting")
    args = parser.parse_args()
    DemoHandler.compress = args.compress
    directory = ROOT / ("public" if args.site else "assets")
    if not directory.is_dir():
        parser.error("Primero prepara la carpeta public/ o integra las demos.")
    handler = partial(DemoHandler, directory=str(directory))
    server = DemoServer(("127.0.0.1", args.port), handler)
    print(f"Demos locales: http://127.0.0.1:{args.port}/demos/", flush=True)
    server.serve_forever()
