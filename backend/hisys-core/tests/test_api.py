
"""Hi-SYS API security and functional regression tests."""

import json
from urllib.request import Request, build_opener, ProxyHandler
from urllib.parse import urlencode
from urllib.error import HTTPError

BASE = "http://127.0.0.1:8094/api/v1"
opener = build_opener(ProxyHandler({}))


def request(path, method="GET"):
    req = Request(BASE + path, method=method)

    try:
        with opener.open(req, timeout=10) as response:
            return response.status, json.load(response)
    except HTTPError as exc:
        return exc.code, None


def check(label, condition):
    if not condition:
        raise AssertionError(f"[FAIL] {label}")

    print(f"[PASS] {label}")


code, data = request("/health")
check("API liveness", code == 200 and data["status"] == "alive")

code, data = request("/ready")
check("Database readiness", code == 200 and data["database"] == "connected")

code, data = request("/systems")
check("Corporate registry", code == 200 and data["count"] == 13)

code, data = request("/divisions")
check("Division registry", code == 200 and data["count"] == 8)

code, data = request("/systems/GENESIS")
check("System profile", code == 200 and data["system_code"] == "GENESIS")

code, data = request("/facilities")
check("Facility registry", code == 200 and data["count"] == 0)

code, data = request("/status")
check("Health registry", code == 200 and data["count"] == 13)

check(
    "Unmeasured health remains unknown",
    all(row["health"] == "unknown" for row in data["systems"]),
)

code, data = request("/search?" + urlencode({"q": "生命科学"}))
check("Japanese search", code == 200 and data["count"] == 1)

code, _ = request("/systems/UNKNOWN")
check("Unknown system rejected", code == 404)

code, _ = request("/search?q=")
check("Empty search rejected", code == 422)

code, data = request(
    "/search?" + urlencode({"q": "' OR 1=1 --"})
)
check(
    "SQL injection regression",
    code == 200 and data["count"] == 0,
)

code, _ = request("/systems", method="POST")
check("Unsupported write method rejected", code == 405)

print("\n[PASS] All 13 API regression checks passed.")
print("APIセキュリティ検証完了")
