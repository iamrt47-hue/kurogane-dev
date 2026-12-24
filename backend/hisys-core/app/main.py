
"""KUROGANE HEAVY INDUSTRIES / 黒鉄重工

Hi-SYS Core API
基幹情報連携API
REV.04.04-E.10-A
"""

from fastapi import (
    FastAPI,
    HTTPException,
    Path,
    Query,
    Depends
)

from app.database import query
from app.security import require_service_auth


app = FastAPI(
    title="KUROGANE Hi-SYS Core API",
    description="企業情報連携基盤",
    version="0.4.4",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
    dependencies=[
        Depends(require_service_auth)
    ]
)


SYSTEM_SELECT = """
SELECT
    s.id,
    s.system_code,
    s.name,
    s.description_en,
    s.description_ja,
    s.lifecycle_state,
    d.code AS division_code,
    d.name_en AS division_en,
    d.name_ja AS division_ja
FROM systems AS s
JOIN divisions AS d ON s.division_id = d.id
"""


@app.get("/api/v1/health")
def health():

    return {
        "service": "hisys-core-api",
        "status": "alive",
        "environment": "development",
        "version": "0.4.4",
    }


@app.get("/api/v1/ready")
def readiness():

    query("SELECT id FROM systems LIMIT 1")

    return {
        "status": "ready",
        "database": "connected",
    }


@app.get("/api/v1/systems")
def systems():

    records = query(
        SYSTEM_SELECT + " ORDER BY s.id"
    )

    return {
        "count": len(records),
        "systems": records,
    }


@app.get("/api/v1/systems/{system_code}")
def system_profile(
    system_code: str = Path(
        min_length=1,
        max_length=32,
        pattern=r"^[A-Za-z0-9-]+$",
    ),
):

    records = query(
        SYSTEM_SELECT +
        " WHERE s.system_code = :code",
        {
            "code": system_code.upper()
        },
    )

    if not records:

        raise HTTPException(
            status_code=404,
            detail="System not found",
        )

    return records[0]


@app.get("/api/v1/divisions")
def divisions():

    records = query("""
        SELECT id, code, name_en, name_ja
        FROM divisions
        ORDER BY id
    """)

    return {
        "count": len(records),
        "divisions": records,
    }


@app.get("/api/v1/facilities")
def facilities():

    records = query("""
        SELECT
            f.facility_code,
            f.name_en,
            f.name_ja,
            f.city_en,
            f.city_ja,
            d.code AS division_code
        FROM facilities f
        JOIN divisions d ON f.division_id = d.id
        ORDER BY f.id
    """)

    return {
        "count": len(records),
        "facilities": records,
    }


@app.get("/api/v1/search")
def search(
    q: str = Query(
        min_length=1,
        max_length=100
    )
):

    term = q.strip()

    if not term:

        raise HTTPException(
            status_code=422,
            detail="Search term cannot be empty",
        )

    records = query(
        SYSTEM_SELECT + """
        WHERE
            LOCATE(:term, s.system_code) > 0
            OR LOCATE(:term, s.name) > 0
            OR LOCATE(:term, s.description_en) > 0
            OR LOCATE(:term, s.description_ja) > 0
            OR LOCATE(:term, d.code) > 0
            OR LOCATE(:term, d.name_en) > 0
            OR LOCATE(:term, d.name_ja) > 0
        ORDER BY s.id
        LIMIT 50
        """,
        {"term": term},
    )

    return {
        "count": len(records),
        "systems": records,
    }


@app.get("/api/v1/status")
def system_status():

    records = query("""
        SELECT
            s.system_code,
            s.name,
            s.lifecycle_state,
            COALESCE(
                h.check_status,
                'unknown'
            ) AS health,
            h.http_status,
            h.latency_ms,
            h.checked_at
        FROM systems s
        LEFT JOIN system_health h ON h.id = (
            SELECT h2.id
            FROM system_health h2
            WHERE h2.system_id = s.id
            ORDER BY h2.checked_at DESC, h2.id DESC
            LIMIT 1
        )
        ORDER BY s.id
    """)

    return {
        "count": len(records),
        "systems": records,
    }
