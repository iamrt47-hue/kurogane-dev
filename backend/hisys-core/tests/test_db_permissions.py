
"""Hi-SYS database security regression tests.

データベースアクセス権限検証
"""

from sqlalchemy import text
from sqlalchemy.exc import DBAPIError
from app.database import engine

EXPECTED_ACCOUNT = "hisys_api@172.22.0.0/255.255.0.0"


def expect_denied(statement, label, expected_codes):
    with engine.connect() as conn:
        try:
            conn.execute(text(statement))
        except DBAPIError as exc:
            code = exc.orig.args[0]

            if code not in expected_codes:
                raise RuntimeError(
                    f"Unexpected database error: {code}"
                ) from None

            print(f"[PASS] {label}: denied ({code})")
        else:
            raise AssertionError(
                f"[FAIL] {label}: unexpectedly permitted"
            )
        finally:
            conn.rollback()


with engine.connect() as conn:
    account = conn.execute(
        text("SELECT CURRENT_USER()")
    ).scalar_one()

    assert account == EXPECTED_ACCOUNT
    print(f"[PASS] Database identity: {account}")

    count = conn.execute(
        text("SELECT COUNT(*) FROM systems")
    ).scalar_one()

    assert count == 13
    print(f"[PASS] Registry records: {count}")


expect_denied(
    "SELECT COUNT(*) FROM mysql.user",
    "Restricted system table access",
    {1142, 1143, 1044},
)

expect_denied(
    "UPDATE systems SET name = name WHERE 1 = 0",
    "Unauthorized UPDATE",
    {1142, 1143},
)

expect_denied(
    "DELETE FROM systems WHERE 1 = 0",
    "Unauthorized DELETE",
    {1142},
)

print("\n[PASS] All database permission tests passed.")
print("最小権限アクセス制御：検証完了")
