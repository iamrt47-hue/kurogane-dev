
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS AUTHENTICATION CONFIGURATION
# REV.04.04-E.09-B.05
# LOCAL DEVELOPMENT ONLY

import stat

from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]

MAINFRAME_ROOT = PROJECT_ROOT / "prototype-v04"

CONFIG_ROOT = Path.home() / ".config" / "hisys-dev"

CLIENT_SECRET_FILE = CONFIG_ROOT / "oidc_client_secret"

GATEWAY_HOST = "127.0.0.1"

GATEWAY_PORT = 8095

GATEWAY_ORIGIN = "http://localhost:8095"

OIDC_ISSUER = "http://localhost:8096/realms/kurogane"

OIDC_CLIENT_ID = "hisys-mainframe"

OIDC_DISCOVERY = (
    OIDC_ISSUER
    + "/.well-known/openid-configuration"
)

OIDC_CALLBACK = GATEWAY_ORIGIN + "/auth/callback"

OIDC_LOGOUT_REDIRECT = GATEWAY_ORIGIN + "/"

REGISTRY_API = "http://127.0.0.1:8094/api/v1/"

SESSION_COOKIE = "hisys_sid"

TRANSACTION_COOKIE = "hisys_tx"

SESSION_TTL = 1800

TRANSACTION_TTL = 300

COOKIE_SECURE = False  # Local HTTP development only.


def load_client_secret():

    if CLIENT_SECRET_FILE.is_symlink():
        raise RuntimeError("Invalid secret file")

    metadata = CLIENT_SECRET_FILE.stat()

    if not stat.S_ISREG(metadata.st_mode):
        raise RuntimeError("Secret must be a regular file")

    if stat.S_IMODE(metadata.st_mode) != 0o600:
        raise RuntimeError("Invalid secret file permissions")

    secret = CLIENT_SECRET_FILE.read_text(
        encoding="utf-8"
    ).strip()

    if not secret:
        raise RuntimeError("OIDC client secret is empty")

    return secret
