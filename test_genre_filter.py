#!/usr/bin/env python3
"""Unit checks for genre browse filters (stdlib unittest)."""

from __future__ import annotations

import os
import tempfile
import unittest
from unittest import mock

import catalog


class GenreFilterTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp.name, "catalog.sqlite")
        self._db_patch = mock.patch.object(catalog, "DB_FILE", self.db_path)
        self._db_patch.start()
        con = catalog.connect()
        try:
            catalog.ensure_schema(con)
            con.execute(
                """
                INSERT INTO tracks (id, path, title, artist_id, verified)
                VALUES ('rock1', ?, 'Rock Song', NULL, 0)
                """,
                (os.path.join(self.tmp.name, "rock.mp3"),),
            )
            con.execute(
                """
                INSERT INTO tracks (id, path, title, artist_id, verified)
                VALUES ('pop1', ?, 'Pop Song', NULL, 0)
                """,
                (os.path.join(self.tmp.name, "pop.mp3"),),
            )
            rock_id = catalog._genre_id(con, "Rock")
            pop_id = catalog._genre_id(con, "Pop")
            con.execute(
                "INSERT INTO track_genres (track_id, genre_id, position) VALUES ('rock1', ?, 0)",
                (rock_id,),
            )
            con.execute(
                "INSERT INTO track_genres (track_id, genre_id, position) VALUES ('pop1', ?, 0)",
                (pop_id,),
            )
            con.execute(
                "INSERT INTO track_genres (track_id, genre_id, position) VALUES ('pop1', ?, 1)",
                (rock_id,),
            )
            con.commit()
        finally:
            con.close()

    def tearDown(self):
        self._db_patch.stop()
        self.tmp.cleanup()

    def test_song_matches_genre(self):
        self.assertTrue(catalog.song_matches_genre("Rock; Pop", "Rock"))
        self.assertTrue(catalog.song_matches_genre("Pop, Rock", "rock"))
        self.assertFalse(catalog.song_matches_genre("Hard Rock", "Rock"))
        self.assertFalse(catalog.song_matches_genre("", "Rock"))
        self.assertTrue(catalog.song_matches_genre("Pop", ""))

    def test_list_genres(self):
        self.assertEqual(["Pop", "Rock"], catalog.list_genres())

    def test_query_genre_filter(self):
        rock_only = catalog.query_track_tags(genre="Rock")
        ids = {row[0] for row in rock_only}
        self.assertEqual(
            {os.path.join(self.tmp.name, "rock.mp3"), os.path.join(self.tmp.name, "pop.mp3")}, ids
        )
        pop_only = catalog.query_track_tags(genre="Pop")
        self.assertEqual(1, len(pop_only))
        self.assertTrue(pop_only[0][0].endswith("pop.mp3"))


if __name__ == "__main__":
    unittest.main()