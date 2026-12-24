
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# CORPORATE PORTAL ROUTING
# REV.05-B
# LOCAL DEVELOPMENT ONLY

from flask import (
    abort,
    redirect,
    send_from_directory
)

from config import PROJECT_ROOT


PORTAL_ROOT = PROJECT_ROOT / "prototype-v05"

PORTAL_ASSETS = frozenset({
    "style.css",
    "main.js",
    "integration.css",
    "integration.js"
})


def register_portal(app, current_identity):

    required = PORTAL_ASSETS | {"index.html"}

    for asset in required:

        if not (PORTAL_ROOT / asset).is_file():

            raise RuntimeError(
                f"Portal asset unavailable: {asset}"
            )


    @app.get("/corporate/")
    def corporate_portal():

        return send_from_directory(
            PORTAL_ROOT,
            "index.html"
        )


    @app.get("/corporate/<path:asset>")
    def corporate_asset(asset):

        if asset not in PORTAL_ASSETS:

            abort(404)

        return send_from_directory(
            PORTAL_ROOT,
            asset
        )


    @app.get("/connect")
    def corporate_connect():

        if current_identity():

            return redirect("/mainframe/")

        return redirect("/auth/login")
