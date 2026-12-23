
"""Hi-SYS database connectivity / データベース接続"""

from pathlib import Path

from sqlalchemy import URL, create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from fastapi import HTTPException

password = Path("/run/secrets/db_api_password").read_text().strip()

database_url = URL.create(
    drivername="mysql+pymysql",
    username="hisys_api",
    password=password,
    host="database",
    port=3306,
    database="kurogane_core",
    query={"charset": "utf8mb4"},
)

engine = create_engine(
    database_url,
    pool_pre_ping=True,
    pool_recycle=300,
    pool_size=5,
    max_overflow=2,
    pool_timeout=5,
    echo=False,
    hide_parameters=True,
    connect_args={
        "connect_timeout": 5,
        "read_timeout": 5,
        "write_timeout": 5,
    },
)

del password


def query(sql, params=None):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text(sql),
                params or {},
            )
            return [dict(row) for row in result.mappings()]
    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database service unavailable",
        ) from None
