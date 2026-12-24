
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS SERVICE AUTHENTICATION
# REV.04.04-E.10-A
# LOCAL DEVELOPMENT ONLY

import hmac
import re

from pathlib import Path
from fastapi import HTTPException, Request


SECRET_FILE = Path(
    "/run/secrets/registry_service_secret"
)

SECRET_PATTERN = re.compile(r"[a-f0-9]{64}")

SERVICE_SECRET = SECRET_FILE.read_text(
    encoding="utf-8"
).strip()

if not SECRET_PATTERN.fullmatch(SERVICE_SECRET):

    raise RuntimeError(
        "Invalid registry service credential"
    )


def require_service_auth(request: Request):

    values = request.headers.getlist(
        "authorization"
    )

    if len(values) != 1:

        deny_access()

    scheme, separator, credential = (
        values[0].partition(" ")
    )

    if (
        scheme.lower() != "bearer"
        or not separator
        or not SECRET_PATTERN.fullmatch(credential)
    ):

        deny_access()

    if not hmac.compare_digest(
        credential,
        SERVICE_SECRET
    ):

        deny_access()


def deny_access():

    raise HTTPException(
        status_code=401,
        detail="Service authentication required",
        headers={
            "WWW-Authenticate": "Bearer"
        }
    )
