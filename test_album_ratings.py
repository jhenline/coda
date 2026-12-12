#!/usr/bin/env python3
"""Unit checks for album star ratings (stdlib unittest)."""

from __future__ import annotations

import os
import tempfile
import unittest
from unittest import mock

import catalog


class AlbumRatingTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp.name, "catalog.sqlite")
        self._db_patch = mock.patch.object(catalog, "DB_FILE", self.db_path)
        self._db_patch.start()
        self.album_id = self._make_album("De-Loused in the Comatorium", "t1")

    def tearDown(self):
        self._db_patch.stop()
        self.tmp.cleanup()

    def _make_album(self, title: str, track_id: str) -> int:
        con = catalog.connect()
        try:
            catalog.ensure_schema(con)
            artist_id = catalog._artist_id(con, "The Mars Volta")
            album_id = catalog._album_id(con, title, artist_id)
            con.execute(
                """
                INSERT INTO tracks (id, path, title, artist_id, album_id, verified)
                VALUES (?, ?, 'T', ?, ?, 0)
                """,
                (track_id, os.path.join(self.tmp.name, f"{track_id}.mp3"), artist_id, album_id),
            )
            con.commit()
            return album_id
        finally:
            con.close()

    def _rating(self, profile_id: str = "jeff"):
        albums = catalog.list_albums(profile_id=profile_id)
        return {a["title"]: a["rating"] for a in albums}["De-Loused in the Comatorium"]

    def test_unrated_by_default(self):
        self.assertIsNone(self._rating())

    def test_set_change_clear(self):
        self.assertTrue(catalog.set_album_rating(self.album_id, 4))
        self.assertEqual(self._rating(), 4)
        self.assertTrue(catalog.set_album_rating(self.album_id, 5))
        self.assertEqual(self._rating(), 5)
        self.assertTrue(catalog.set_album_rating(self.album_id, None))
        self.assertIsNone(self._rating())

    def test_per_profile(self):
        catalog.set_album_rating(self.album_id, 3, profile_id="jeff")
        self.assertEqual(self._rating("jeff"), 3)
        self.assertIsNone(self._rating("other"))

    def test_missing_album(self):
        self.assertFalse(catalog.set_album_rating(99999, 3))

    def test_rejects_invalid(self):
        for bad in (0, 6, "3", True, 2.5):
            with self.assertRaises(ValueError):
                catalog.set_album_rating(self.album_id, bad)

    def test_survives_album_row_recreated(self):
        catalog.set_album_rating(self.album_id, 5)
        con = catalog.connect()
        try:
            con.execute("DELETE FROM tracks")
            con.execute("DELETE FROM albums")
            con.commit()
        finally:
            con.close()
        self._make_album("Frances the Mute", "t2")  # takes the freed id
        new_id = self._make_album("De-Loused in the Comatorium", "t3")
        self.assertNotEqual(new_id, self.album_id)
        self.assertEqual(self._rating(), 5)


class LegacyAlbumRatingMigrationTests(unittest.TestCase):
    def test_album_id_rows_are_rekeyed(self):
        with tempfile.TemporaryDirectory() as tmp:
            db_path = os.path.join(tmp, "catalog.sqlite")
            with mock.patch.object(catalog, "DB_FILE", db_path):
                con = catalog.connect()
                try:
                    catalog.ensure_schema(con)
                    artist_id = catalog._artist_id(con, "311")
                    album_id = catalog._album_id(con, "311", artist_id)
                    con.execute(
                        "INSERT INTO tracks (id, path, title, artist_id, album_id, verified) VALUES ('x', ?, 'T', ?, ?, 0)",
                        (os.path.join(tmp, "x.mp3"), artist_id, album_id),
                    )
                    con.execute("DROP TABLE album_ratings")
                    con.execute(
                        """
                        CREATE TABLE album_ratings (
                            profile_id TEXT NOT NULL,
                            album_id INTEGER NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
                            stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
                            PRIMARY KEY (profile_id, album_id)
                        )
                        """
                    )
                    con.execute("INSERT INTO album_ratings VALUES ('jeff', ?, 5)", (album_id,))
                    con.commit()
                finally:
                    con.close()
                albums = catalog.list_albums(profile_id="jeff")
                self.assertEqual(albums[0]["rating"], 5)


if __name__ == "__main__":
    unittest.main()
