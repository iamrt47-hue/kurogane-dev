
"""Hi-SYS API security regression tests.

企業情報基盤安全性検証
REV.04.04-E.10-A
"""

import json
import re

from pathlib import Path

from urllib.request import (
    Request,
    build_opener,
    ProxyHandler,
    HTTPRedirectHandler
)

from urllib.parse import urlencode
from urllib.error import HTTPError


BASE = "http://127.0.0.1:8094/api/v1"

SECRET_FILE = (
    Path.home()
    / ".config"
    / "hisys-dev"
    / "registry_service_secret"
)

SECRET = SECRET_FILE.read_text(
    encoding="utf-8"
).strip()

if not re.fullmatch(
    r"[a-f0-9]{64}",
    SECRET
):

    raise RuntimeError(
        "Invalid test credential"
    )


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

passed = 0


def request(
    path,
    method="GET",
    credential=SECRET
):

    headers = {
        "Accept": "application/json"
    }

    if credential is not None:

        headers["Authorization"] = (
            "Bearer " + credential
        )

    req = Request(
        BASE + path,
        method=method,
        headers=headers
    )

    try:

        with opener.open(
            req,
            timeout=10
        ) as response:

            return (
                response.status,
                json.load(response)
            )

    except HTTPError as exc:

        return exc.code, None


def check(label, condition):

    global passed

    if not condition:

        raise AssertionError(
            f"[FAIL] {label}"
        )

    passed += 1

    print(f"[PASS] {label}")


# Unauthenticated requests must be denied.

for endpoint in [
    "/health",
    "/ready",
    "/systems",
    "/systems/GENESIS",
    "/divisions",
    "/facilities",
    "/status",
    "/search?q=robotics"
]:

    code, _ = request(
        endpoint,
        credential=None
    )

    check(
        f"Unauthenticated access denied: {endpoint}",
        code == 401
    )


# Incorrect service credentials must be denied.

invalid = (
    ("0" if SECRET[0] != "0" else "1")
    + SECRET[1:]
)

code, _ = request(
    "/systems",
    credential=invalid
)

check(
    "Incorrect credential rejected",
    code == 401
)

code, _ = request(
    "/systems",
    credential="invalid"
)

check(
    "Malformed credential rejected",
    code == 401
)


# Authenticated functional regressions.

code, data = request("/health")

check(
    "API liveness",
    code == 200
    and data["status"] == "alive"
)

code, data = request("/ready")

check(
    "Database readiness",
    code == 200
    and data["database"] == "connected"
)

code, data = request("/systems")

check(
    "Corporate registry",
    code == 200
    and data["count"] == 13
)

code, data = request("/divisions")

check(
    "Division registry",
    code == 200
    and data["count"] == 8
)

code, data = request("/systems/GENESIS")

check(
    "System profile",
    code == 200
    and data["system_code"] == "GENESIS"
)

code, data = request("/facilities")

check(
    "Facility registry",
    code == 200
    and data["count"] == 0
)

code, data = request("/status")

check(
    "Health registry",
    code == 200
    and data["count"] == 13
)

check(
    "Unmeasured health remains unknown",
    all(
        row["health"] == "unknown"
        for row in data["systems"]
    )
)

code, data = request(
    "/search?" +
    urlencode({"q": "生命科学"})
)

check(
    "Japanese search",
    code == 200
    and data["count"] == 1
)

code, _ = request("/systems/UNKNOWN")

check(
    "Unknown system rejected",
    code == 404
)

code, _ = request("/search?q=")

check(
    "Empty search rejected",
    code == 422
)

code, data = request(
    "/search?" +
    urlencode({
        "q": "' OR 1=1 --"
    })
)

check(
    "SQL injection regression",
    code == 200
    and data["count"] == 0
)

code, _ = request(
    "/systems",
    method="POST"
)

check(
    "Unsupported write method rejected",
    code == 405
)

print(
    f"\n[PASS] All {passed} API checks passed."
)

print("APIセキュリティ検証完了")
