#!/usr/bin/env python3
"""Local same-origin gateway. Synthetic development data only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, urlencode, unquote
from urllib.request import build_opener, ProxyHandler, HTTPRedirectHandler, Request
from urllib.error import HTTPError, URLError
import re

ROOT = Path(__file__).resolve().parents[3] / "prototype-v04"
UPSTREAM = "http://127.0.0.1:8094/api/v1/"
PORT = 8095

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

OPENER = build_opener(ProxyHandler({}), NoRedirect())

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # Do not log search text or credentials.

    def allowed_host(self):
        return self.headers.get("Host") in {f"localhost:{PORT}", f"127.0.0.1:{PORT}"}

    def do_HEAD(self):
        self.send_error(405)

    def do_GET(self):
        if not self.allowed_host():
            self.send_error(403)
            return
        url = urlsplit(self.path)
        if url.scheme or url.netloc or url.fragment:
            self.send_error(400)
            return
        if url.path.startswith("/api/"):
            self.proxy(url)
            return
        # No directory listing, symlink escape or arbitrary filesystem access.
        target = (ROOT / unquote(url.path).lstrip("/")).resolve()
        if url.path == "/":
            target = ROOT / "index.html"
        if not target.is_relative_to(ROOT) or not target.is_file():
            self.send_error(404)
            return
        super().do_GET()

    def proxy(self, url):
        path = url.path.removeprefix("/api/v1/")
        allowed = {"health", "ready", "systems", "divisions", "facilities", "status", "search"}
        if path not in allowed and not re.fullmatch(r"systems/[A-Za-z0-9-]{1,32}", path):
            self.send_error(404)
            return
        query = ""
        if path == "search":
            try:
                args = parse_qs(url.query, keep_blank_values=True, strict_parsing=True, max_num_fields=1)
            except ValueError:
                self.send_error(400)
                return
            if set(args) != {"q"} or len(args["q"][0]) > 100:
                self.send_error(400)
                return
            query = "?" + urlencode({"q": args["q"][0]})
        elif url.query:
            self.send_error(400)
            return
        try:
            with OPENER.open(Request(UPSTREAM + path + query), timeout=6) as response:
                body = response.read(1024*1024+1)
                if len(body)>1024*1024 or response.headers.get_content_type() != "application/json":
                    self.send_error(502)
                    return
                status = response.status
        except HTTPError as exc:
            self.send_error(exc.code if exc.code in {404,422,503} else 502)
            return
        except (URLError, TimeoutError, OSError):
            self.send_error(503)
            return
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    print(f"Hi-SYS local integration: http://127.0.0.1:{PORT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
