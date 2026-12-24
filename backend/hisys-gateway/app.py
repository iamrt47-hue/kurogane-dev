
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS AUTHENTICATION GATEWAY
# REV.04.04-E.09-C
# LOCAL DEVELOPMENT ONLY

import logging
import secrets
import time
import hmac
import os
from urllib.parse import urlsplit

from flask import (
    Flask,
    request,
    redirect,
    jsonify,
    abort
)

from werkzeug.exceptions import HTTPException
from authlib.integrations.flask_client import OAuth

from config import (
    GATEWAY_HOST,
    GATEWAY_PORT,
    GATEWAY_ORIGIN,
    OIDC_CLIENT_ID,
    OIDC_DISCOVERY,
    OIDC_ISSUER,
    OIDC_CALLBACK,
    SESSION_COOKIE,
    TRANSACTION_COOKIE,
    SESSION_TTL,
    TRANSACTION_TTL,
    COOKIE_SECURE,
    HTTPS_MODE,
    TRUSTED_HOSTS,
    load_client_secret
)

from sessions import SessionStore
from mainframe import register_mainframe
from portal import register_portal
from identity_routes import register_identity_routes

# HTTP is permitted only for this isolated
# loopback development environment.

if HTTPS_MODE:
    os.environ.pop("AUTHLIB_INSECURE_TRANSPORT", None)
else:
    os.environ["AUTHLIB_INSECURE_TRANSPORT"] = "1"

app = Flask(__name__, static_folder=None)

app.config.update(
    SECRET_KEY=secrets.token_hex(32),
    TRUSTED_HOSTS=TRUSTED_HOSTS,
    DEBUG=False,
    TESTING=False
)

store = SessionStore()


class OIDCCache:

    def __init__(self):
        self.entries = {}

    def set(self, key, value, expires=300):

        now = time.time()

        self.entries = {
            k: v for k, v in self.entries.items()
            if v[1] > now
        }

        if len(self.entries) >= 1024:
            raise RuntimeError("OIDC cache capacity")

        self.entries[key] = (
            value,
            now + min(expires or 300, 300)
        )

    def get(self, key):

        entry = self.entries.get(key)

        if not entry:
            return None

        if entry[1] <= time.time():
            self.entries.pop(key, None)
            return None

        return entry[0]

    def delete(self, key):
        self.entries.pop(key, None)


oauth = OAuth(app, cache=OIDCCache())

oauth.register(
    name="kagami",
    client_id=OIDC_CLIENT_ID,
    client_secret=load_client_secret(),
    server_metadata_url=OIDC_DISCOVERY,
    client_kwargs={
        "scope": "openid profile",
        "code_challenge_method": "S256",
        "token_endpoint_auth_method":
            "client_secret_basic",
        "timeout": 10
    }
)


@app.before_request
def verify_origin():

    if request.host != urlsplit(GATEWAY_ORIGIN).netloc:
        abort(403)


@app.after_request
def security_headers(response):

    response.headers["Cache-Control"] = "no-store"

    response.headers[
        "X-Content-Type-Options"
    ] = "nosniff"

    response.headers[
        "X-Frame-Options"
    ] = "DENY"

    response.headers[
        "Referrer-Policy"
    ] = "no-referrer"

    response.headers[
        "Content-Security-Policy"
    ] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "style-src 'self'; "
        "connect-src 'self'; "
        "object-src 'none'; "
        "base-uri 'none'; "
        "frame-ancestors 'none'; "
        "form-action 'none'"
    )

    return response


def set_cookie(response, name, value, ttl):

    response.set_cookie(
        name,
        value,
        max_age=ttl,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="Lax",
        path="/"
    )

    return response


def current_identity():

    data = store.get(
        request.cookies.get(SESSION_COOKIE)
    )

    if not data:
        return None

    if data.get("type") != "authenticated":
        return None

    roles = data.get("roles")

    if not isinstance(roles, list):
        return None

    if "hisys_access" not in roles:
        return None

    return data


@app.get("/")
def index():

    return redirect("/corporate/")


@app.get("/auth/login")
def auth_login():

    store.cleanup()

    store.delete(
        request.cookies.get(TRANSACTION_COOKIE)
    )

    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(32)

    metadata = oauth.kagami.load_server_metadata()

    if metadata.get("issuer") != OIDC_ISSUER:
        abort(503)

    response = oauth.kagami.authorize_redirect(
        OIDC_CALLBACK,
        state=state,
        nonce=nonce
    )

    transaction = store.create(
        {
            "type": "oidc_transaction",
            "state": state,
            "nonce": nonce
        },
        ttl=TRANSACTION_TTL
    )

    return set_cookie(
        response,
        TRANSACTION_COOKIE,
        transaction,
        TRANSACTION_TTL
    )


@app.get("/auth/callback")
def auth_callback():

    transaction = store.consume(
        request.cookies.get(TRANSACTION_COOKIE)
    )

    if not transaction:
        abort(400)

    if transaction.get("type") != "oidc_transaction":
        abort(400)

    received_state = request.args.get("state", "")

    if not hmac.compare_digest(
        transaction["state"],
        received_state
    ):
        abort(400)

    if request.args.get("error"):
        abort(401)

    try:

        token = oauth.kagami.authorize_access_token()

        claims = token.get("userinfo")

        if not claims:
            abort(401)

        if claims.get("iss") != OIDC_ISSUER:
            abort(401)

        if claims.get("nonce") != transaction["nonce"]:
            abort(401)

        audience = claims.get("aud", [])

        if isinstance(audience, str):
            audience = [audience]

        if not isinstance(audience, list):
            abort(401)

        if OIDC_CLIENT_ID not in audience:
            abort(401)

        subject = claims.get("sub")

        if not isinstance(subject, str) or not subject:
            abort(401)

        roles = claims.get("hisys_roles", [])

        if not isinstance(roles, list):
            abort(403)

        if "hisys_access" not in roles:
            abort(403)

        ttl = min(
            SESSION_TTL,
            int(claims["exp"] - time.time()),
            int(token.get("expires_in", 0))
        )

        if ttl <= 0:
            abort(401)

    except Exception as exc:

        if isinstance(exc, HTTPException):
            raise

        app.logger.warning(
            "AUTH_CALLBACK_FAILED: %s",
            type(exc).__name__
        )

        abort(401)

    store.delete(
        request.cookies.get(SESSION_COOKIE)
    )

    sid = store.create(
        {
            "type": "authenticated",
            "subject": subject,
            "username": claims.get(
                "preferred_username", ""
            ),
            "name": claims.get("name", ""),
            "roles": ["hisys_access"]
        },
        ttl=ttl
    )

    response = redirect("/mainframe/")

    response.delete_cookie(
        TRANSACTION_COOKIE,
        path="/"
    )

    return set_cookie(
        response,
        SESSION_COOKIE,
        sid,
        ttl
    )


@app.get("/auth/session")
def auth_session():

    identity = current_identity()

    if not identity:

        return jsonify({
            "authenticated": False
        }), 401

    return jsonify({
        "authenticated": True,
        "system": "Hi-SYS",
        "identity_provider": "KAGAMI",
        "username": identity["username"],
        "name": identity["name"],
        "roles": identity["roles"]
    })


@app.post("/auth/logout")
def auth_logout():

    if request.headers.get("Origin") != GATEWAY_ORIGIN:
        abort(403)

    store.delete(
        request.cookies.get(SESSION_COOKIE)
    )

    store.delete(
        request.cookies.get(TRANSACTION_COOKIE)
    )

    response = jsonify({
        "application_session": "terminated"
    })

    response.delete_cookie(
        SESSION_COOKIE,
        path="/"
    )

    response.delete_cookie(
        TRANSACTION_COOKIE,
        path="/"
    )

    return response


@app.errorhandler(400)
@app.errorhandler(401)
@app.errorhandler(403)
@app.errorhandler(404)
@app.errorhandler(500)
@app.errorhandler(502)
@app.errorhandler(503)
def generic_error(error):

    return jsonify({
        "system": "Hi-SYS",
        "status": error.code,
        "message": error.name
    }), error.code


register_portal(app, current_identity)
register_identity_routes(app)

register_mainframe(app, current_identity)

if __name__ == "__main__":

    # Avoid logging authorization codes in URLs.

    logging.getLogger("werkzeug").setLevel(
        logging.ERROR
    )

    print(
        "Hi-SYS AUTH GATEWAY // DEVELOPMENT",
        flush=True
    )

    print(
        f"LISTEN: {GATEWAY_ORIGIN}",
        flush=True
    )

    app.run(
        host=GATEWAY_HOST,
        port=GATEWAY_PORT,
        debug=False,
        use_reloader=False,
        threaded=False
    )
