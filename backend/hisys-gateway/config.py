
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS AUTHENTICATION CONFIGURATION
# REV.06-B.03
# DEVELOPMENT / HTTPS STAGING

import os
import stat

from pathlib import Path
from urllib.parse import urlsplit


PROJECT_ROOT = Path(__file__).resolve().parents[2]

MAINFRAME_ROOT = PROJECT_ROOT / "prototype-v04"

DEPLOYMENT_MODE = os.environ.get(
    "KHI_DEPLOYMENT_MODE",
    "development"
)

if DEPLOYMENT_MODE not in {
    "development",
    "https"
}:
    raise RuntimeError("Invalid deployment mode")


HTTPS_MODE = DEPLOYMENT_MODE == "https"


CONFIG_ROOT = Path(
    os.environ.get(
        "KHI_CONFIG_ROOT",
        str(Path.home() / ".config" / "hisys-dev")
    )
).resolve()


CLIENT_SECRET_FILE = (
    CONFIG_ROOT / "oidc_client_secret"
)


GATEWAY_HOST = "127.0.0.1"

GATEWAY_PORT = int(
    os.environ.get("KHI_GATEWAY_PORT", "8095")
)

if not 1 <= GATEWAY_PORT <= 65535:
    raise RuntimeError("Invalid gateway port")


def validate_url(value, expected_scheme, origin=False):

    parsed = urlsplit(value)

    if (
        parsed.scheme != expected_scheme
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.query
        or parsed.fragment
        or any(c.isspace() for c in value)
    ):
        raise RuntimeError("Invalid deployment URL")

    # Validate explicit port, if present.
    _ = parsed.port

    if origin and parsed.path not in {"", "/"}:
        raise RuntimeError("Invalid gateway origin")

    return value.rstrip("/")


if HTTPS_MODE:

    GATEWAY_ORIGIN = validate_url(
        os.environ["KHI_GATEWAY_ORIGIN"],
        "https",
        origin=True
    )

    OIDC_ISSUER = validate_url(
        os.environ["KHI_OIDC_ISSUER"],
        "https"
    )

else:

    GATEWAY_ORIGIN = validate_url(
        "http://localhost:8095",
        "http",
        origin=True
    )

    OIDC_ISSUER = validate_url(
        "http://localhost:8096/realms/kurogane",
        "http"
    )


TRUSTED_HOSTS = [
    urlsplit(GATEWAY_ORIGIN).hostname
]


OIDC_CLIENT_ID = "hisys-mainframe"


OIDC_DISCOVERY = (
    OIDC_ISSUER
    + "/.well-known/openid-configuration"
)


OIDC_CALLBACK = (
    GATEWAY_ORIGIN
    + "/auth/callback"
)


OIDC_LOGOUT_REDIRECT = (
    GATEWAY_ORIGIN
    + "/"
)


REGISTRY_API = (
    "http://127.0.0.1:8094/api/v1/"
)


SESSION_COOKIE = "hisys_sid"

TRANSACTION_COOKIE = "hisys_tx"

SESSION_TTL = 1800

TRANSACTION_TTL = 300

COOKIE_SECURE = HTTPS_MODE


def load_client_secret():

    if CLIENT_SECRET_FILE.is_symlink():
        raise RuntimeError("Invalid secret file")

    metadata = CLIENT_SECRET_FILE.stat()

    if not stat.S_ISREG(metadata.st_mode):
        raise RuntimeError(
            "Secret must be a regular file"
        )

    if stat.S_IMODE(metadata.st_mode) != 0o600:
        raise RuntimeError(
            "Invalid secret file permissions"
        )

    secret = CLIENT_SECRET_FILE.read_text(
        encoding="utf-8"
    ).strip()

    if not secret:
        raise RuntimeError(
            "OIDC client secret is empty"
        )

    return secret
