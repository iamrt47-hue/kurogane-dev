
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS SERVER-SIDE SESSION STORE
# REV.04.04-E.09-B.04
# Local development only.

import json
import os
import re
import secrets
import sqlite3
import time

from pathlib import Path


SESSION_DB = (
    Path.home()
    / ".config"
    / "hisys-dev"
    / "sessions.sqlite3"
)

SESSION_TTL = 1800

SID_PATTERN = re.compile(r"[A-Za-z0-9_-]{43}")


class SessionStore:

    def __init__(self, path=SESSION_DB):

        self.path = Path(path)

        self.path.parent.mkdir(
            mode=0o700,
            parents=True,
            exist_ok=True
        )

        if self.path.is_symlink():
            raise RuntimeError(
                "Invalid session database path"
            )

        fd = os.open(
            self.path,
            os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW,
            0o600
        )

        os.close(fd)
        os.chmod(self.path, 0o600)

        with self.connect() as db:

            db.execute("""
                CREATE TABLE IF NOT EXISTS sessions (
                    sid TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    expires_at INTEGER NOT NULL
                )
            """)

            db.execute("""
                CREATE INDEX IF NOT EXISTS
                sessions_expiry
                ON sessions(expires_at)
            """)

    def connect(self):

        return sqlite3.connect(
            self.path,
            timeout=5
        )

    def create(self, data, ttl=SESSION_TTL):

        sid = secrets.token_urlsafe(32)
        expires = int(time.time()) + ttl

        with self.connect() as db:

            db.execute(
                """
                INSERT INTO sessions
                (sid, data, expires_at)
                VALUES (?, ?, ?)
                """,
                (
                    sid,
                    json.dumps(data),
                    expires
                )
            )

        return sid

    def get(self, sid):

        if not isinstance(sid, str):
            return None

        if not SID_PATTERN.fullmatch(sid):
            return None

        with self.connect() as db:

            row = db.execute(
                """
                SELECT data FROM sessions
                WHERE sid = ?
                AND expires_at > ?
                """,
                (sid, int(time.time()))
            ).fetchone()

        if row is None:
            return None

        return json.loads(row[0])

    def consume(self, sid):

        if not isinstance(sid, str):
            return None

        if not SID_PATTERN.fullmatch(sid):
            return None

        with self.connect() as db:

            db.execute("BEGIN IMMEDIATE")

            row = db.execute(
                """
                SELECT data FROM sessions
                WHERE sid = ?
                AND expires_at > ?
                """,
                (sid, int(time.time()))
            ).fetchone()

            db.execute(
                "DELETE FROM sessions WHERE sid = ?",
                (sid,)
            )

        if row is None:
            return None

        return json.loads(row[0])

    def delete(self, sid):

        if not isinstance(sid, str):
            return

        if not SID_PATTERN.fullmatch(sid):
            return

        with self.connect() as db:

            db.execute(
                "DELETE FROM sessions WHERE sid = ?",
                (sid,)
            )

    def cleanup(self):

        with self.connect() as db:

            result = db.execute(
                """
                DELETE FROM sessions
                WHERE expires_at <= ?
                """,
                (int(time.time()),)
            )

            return result.rowcount
