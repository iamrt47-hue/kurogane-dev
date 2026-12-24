
# Hi-SYS SESSION SECURITY TESTS

import tempfile
import unittest
import sys
import stat

from pathlib import Path

sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[1])
)

from sessions import SessionStore


class SessionTests(unittest.TestCase):

    def setUp(self):

        self.directory = tempfile.TemporaryDirectory()

        self.path = (
            Path(self.directory.name)
            / "test-sessions.sqlite3"
        )

        self.store = SessionStore(self.path)

    def tearDown(self):

        self.directory.cleanup()

    def test_session_creation(self):

        sid = self.store.create({
            "subject": "synthetic-test-user"
        })

        self.assertEqual(len(sid), 43)

        self.assertEqual(
            self.store.get(sid)["subject"],
            "synthetic-test-user"
        )

    def test_unique_identifiers(self):

        first = self.store.create({})
        second = self.store.create({})

        self.assertNotEqual(first, second)

    def test_invalid_identifier(self):

        self.assertIsNone(
            self.store.get("invalid-session")
        )

    def test_unknown_session(self):

        self.assertIsNone(
            self.store.get("A" * 43)
        )

    def test_expiration(self):

        sid = self.store.create(
            {"test": True},
            ttl=-1
        )

        self.assertIsNone(self.store.get(sid))

    def test_session_deletion(self):

        sid = self.store.create({})

        self.store.delete(sid)

        self.assertIsNone(self.store.get(sid))

    def test_single_use_session(self):

        sid = self.store.create({
            "state": "synthetic-state"
        })

        self.assertEqual(
            self.store.consume(sid),
            {"state": "synthetic-state"}
        )

        self.assertIsNone(
            self.store.consume(sid)
        )

    def test_cleanup(self):

        self.store.create({}, ttl=-1)

        self.assertEqual(
            self.store.cleanup(),
            1
        )

    def test_database_permissions(self):

        mode = stat.S_IMODE(
            self.path.stat().st_mode
        )

        self.assertEqual(mode, 0o600)


if __name__ == "__main__":

    unittest.main(verbosity=2)

