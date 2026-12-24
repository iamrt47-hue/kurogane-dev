
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS PROTECTED CORPORATE MAINFRAME
# REV.04.04-E.10-A
# LOCAL DEVELOPMENT ONLY

import re
import stat
import os

from pathlib import Path

from urllib.parse import urlencode

from urllib.request import (
    build_opener,
    ProxyHandler,
    HTTPRedirectHandler,
    Request
)

from urllib.error import HTTPError, URLError

from flask import (
    abort,
    redirect,
    request,
    Response,
    send_from_directory
)

from config import MAINFRAME_ROOT, REGISTRY_API


SECRET_FILE = (
    Path.home()
    / ".config"
    / "hisys-dev"
    / "registry_service_secret"
)

SECRET_PATTERN = re.compile(r"[a-f0-9]{64}")


def load_service_secret():

    if SECRET_FILE.is_symlink():

        raise RuntimeError(
            "Invalid service credential path"
        )

    metadata = SECRET_FILE.stat()

    if not stat.S_ISREG(metadata.st_mode):

        raise RuntimeError(
            "Invalid service credential file"
        )

    if stat.S_IMODE(metadata.st_mode) != 0o600:

        raise RuntimeError(
            "Invalid service credential permissions"
        )

    if metadata.st_uid != os.geteuid():

        raise RuntimeError(
            "Invalid service credential owner"
        )

    secret = SECRET_FILE.read_text(
        encoding="utf-8"
    ).strip()

    if not SECRET_PATTERN.fullmatch(secret):

        raise RuntimeError(
            "Invalid service credential"
        )

    return secret


SERVICE_SECRET = load_service_secret()


ALLOWED_ASSETS = {
    "css/tokens.css",
    "css/terminal.css",
    "js/main.js",
    "js/registry.js",
    "js/terminal.js",
    "js/graphics.js",
    "js/live-registry.js",
    "js/identity.js",
    "js/navigation.js",
    "css/navigation.css",
    "i18n/en.json",
    "i18n/ja.json"
}


ALLOWED_API = {
    "health",
    "ready",
    "systems",
    "divisions",
    "facilities",
    "status",
    "search"
}


class NoRedirect(HTTPRedirectHandler):

    def redirect_request(
        self,
        *args,
        **kwargs
    ):

        return None


opener = build_opener(
    ProxyHandler({}),
    NoRedirect()
)


def register_mainframe(
    app,
    current_identity
):

    @app.get("/mainframe/")
    def mainframe_index():

        if not current_identity():

            return redirect("/auth/login")

        return send_from_directory(
            MAINFRAME_ROOT,
            "index.html"
        )


    @app.get("/mainframe/<path:asset>")
    def mainframe_asset(asset):

        if not current_identity():

            abort(401)

        if asset not in ALLOWED_ASSETS:

            abort(404)

        return send_from_directory(
            MAINFRAME_ROOT,
            asset
        )


    @app.get("/api/v1/<path:endpoint>")
    def registry_proxy(endpoint):

        if not current_identity():

            abort(401)

        if (
            endpoint not in ALLOWED_API
            and not re.fullmatch(
                r"systems/[A-Za-z0-9-]{1,32}",
                endpoint
            )
        ):

            abort(404)

        query = ""

        if endpoint == "search":

            if set(request.args.keys()) != {"q"}:

                abort(400)

            values = request.args.getlist("q")

            if len(values) != 1:

                abort(400)

            if len(values[0]) > 100:

                abort(400)

            query = "?" + urlencode({
                "q": values[0]
            })

        elif request.query_string:

            abort(400)

        target = (
            REGISTRY_API +
            endpoint +
            query
        )

        try:

            upstream_request = Request(
                target,
                headers={
                    "Accept": "application/json",
                    "Authorization":
                        "Bearer " + SERVICE_SECRET
                }
            )

            with opener.open(
                upstream_request,
                timeout=6
            ) as upstream:

                body = upstream.read(
                    1024 * 1024 + 1
                )

                if len(body) > 1024 * 1024:

                    abort(502)

                if (
                    upstream.headers.get_content_type()
                    != "application/json"
                ):

                    abort(502)

                status = upstream.status

        except HTTPError as exc:

            if exc.code in {401, 403}:

                app.logger.warning(
                    "REGISTRY_SERVICE_AUTH_FAILED"
                )

                abort(502)

            abort(
                exc.code
                if exc.code in {404, 422, 503}
                else 502
            )

        except (
            URLError,
            TimeoutError,
            OSError
        ):

            abort(503)

        response = Response(
            body,
            status=status,
            content_type="application/json"
        )

        response.headers[
            "Cache-Control"
        ] = "no-store"

        return response
