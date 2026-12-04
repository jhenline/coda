#!/usr/bin/env python3
"""Unit checks for track ratings (stdlib unittest)."""

from __future__ import annotations

import os
import sqlite3
import tempfile
import unittest
from unittest import mock

import catalog


class RatingTests(unittest.TestCase):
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
                VALUES ('aaa', ?, 'T', NULL, 0)
                """,
                (os.path.join(self.tmp.name, "a.mp3"),),
            )
            con.execute(
                """
                INSERT INTO tracks (id, path, title, artist_id, verified)
                VALUES ('bbb', ?, 'U', NULL, 0)
                """,
                (os.path.join(self.tmp.name, "b.mp3"),),
            )
            con.commit()
        finally:
            con.close()

    def tearDown(self):
        self._db_patch.stop()
        self.tmp.cleanup()

    def test_migration_default_unrated(self):
        self.assertIsNone(catalog.get_track_rating("aaa", "jeff"))
        self.assertIsNone(catalog.get_track_rating("bbb", "jeff"))

    def test_set_change_clear(self):
        self.assertTrue(catalog.set_track_rating("aaa", "like"))
        self.assertEqual(catalog.get_track_rating_by_path(os.path.join(self.tmp.name, "a.mp3")), "like")
        self.assertTrue(catalog.set_track_rating("aaa", "love"))
        self.assertEqual(catalog.get_track_rating_by_path(os.path.join(self.tmp.name, "a.mp3")), "love")
        self.assertTrue(catalog.set_track_rating("aaa", None))
        self.assertIsNone(catalog.get_track_rating_by_path(os.path.join(self.tmp.name, "a.mp3")))

    def test_normalize_rejects_invalid(self):
        with self.assertRaises(ValueError):
            catalog.normalize_rating("stars")

    def test_filter_helpers(self):
        self.assertTrue(catalog.song_matches_rating_filter("love", "love"))
        self.assertFalse(catalog.song_matches_rating_filter("like", "love"))
        self.assertTrue(catalog.song_matches_rating_filter("like", "like"))
        self.assertFalse(catalog.song_matches_rating_filter("love", "like"))
        self.assertTrue(catalog.song_matches_rating_filter("like", "liked_loved"))
        self.assertTrue(catalog.song_matches_rating_filter("love", "liked_loved"))
        self.assertTrue(catalog.song_matches_rating_filter(None, "unrated"))
        self.assertTrue(catalog.song_matches_rating_filter("like", "rated"))
        self.assertFalse(catalog.song_matches_rating_filter(None, "rated"))
        self.assertTrue(catalog.song_matches_rating_filter("dislike", "disliked"))
        self.assertTrue(catalog.song_excluded_for_playback("dislike", exclude_disliked=True))
        self.assertFalse(catalog.song_excluded_for_playback("like", exclude_disliked=True))
        self.assertFalse(catalog.song_excluded_for_playback(None, exclude_disliked=False))

    def test_profile_rating_round_trip(self):
        catalog.set_track_rating("aaa", "dislike")
        self.assertEqual(catalog.get_track_rating("aaa", "jeff"), "dislike")
        catalog.set_track_rating("aaa", None)
        self.assertIsNone(catalog.get_track_rating("aaa", "jeff"))

    def test_query_rating_filter(self):
        catalog.set_track_rating("aaa", "love")
        catalog.set_track_rating("bbb", "like")
        loved = catalog.query_track_tags(rating="love")
        self.assertEqual(1, len(loved))
        self.assertEqual("love", loved[0][1].get("rating"))
        liked_only = catalog.query_track_tags(rating="like")
        self.assertEqual(1, len(liked_only))
        self.assertEqual("like", liked_only[0][1].get("rating"))
        liked_loved = catalog.query_track_tags(rating="liked_loved")
        self.assertEqual(2, len(liked_loved))
        catalog.set_track_rating("bbb", "dislike")
        excluded = catalog.query_track_tags(exclude_disliked=True)
        self.assertEqual(1, len(excluded))
        rated_any = catalog.query_track_tags(rating="rated")
        self.assertEqual(2, len(rated_any))
        unrated = catalog.query_track_tags(rating="unrated")
        self.assertEqual(0, len(unrated))

    def test_list_track_ratings_for_song(self):
        catalog.set_track_rating("aaa", "love", profile_id="jeff")
        catalog.set_track_rating("aaa", "like", profile_id="trang")
        rows = catalog.list_track_ratings_for_song("aaa")
        self.assertEqual(2, len(rows))
        self.assertEqual("jeff", rows[0]["profile_id"])
        self.assertEqual("love", rows[0]["rating"])
        self.assertEqual("trang", rows[1]["profile_id"])


if __name__ == "__main__":
    unittest.main()