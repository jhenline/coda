#!/usr/bin/env python3
"""Household profile data: ratings, to-buy, queues."""

from __future__ import annotations

import json
import os
import sqlite3
import tempfile
import unittest
from unittest import mock

import catalog
import profiles


class ProfileDataTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp.name, "catalog.sqlite")
        self.data_dir = os.path.join(self.tmp.name, "data")
        os.makedirs(self.data_dir, exist_ok=True)
        self._db_patch = mock.patch.object(catalog, "DB_FILE", self.db_path)
        self._db_patch.start()
        self._flag = os.path.join(self.data_dir, ".profile_db_migrated")
        self._catalog_flag_patch = mock.patch.object(
            catalog, "_PROFILE_DB_MIGRATION_FLAG", self._flag
        )
        self._catalog_flag_patch.start()
        self._root_patch = mock.patch.object(profiles, "ROOT", self.tmp.name)
        self._root_patch.start()
        profiles.DATA_DIR = os.path.join(self.tmp.name, "data")
        profiles.PROFILES_REGISTRY_FILE = os.path.join(self.data_dir, "profiles.json")
        profiles.QUEUES_DIR = os.path.join(self.data_dir, "queues")
        profiles.PREFS_DIR = os.path.join(self.data_dir, "profiles")
        profiles.LEGACY_MIGRATION_FLAG = os.path.join(self.data_dir, ".legacy_migrated")
        os.makedirs(profiles.QUEUES_DIR, exist_ok=True)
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
            con.commit()
        finally:
            con.close()

    def tearDown(self):
        self._root_patch.stop()
        self._catalog_flag_patch.stop()
        self._db_patch.stop()
        self.tmp.cleanup()

    def test_rating_migration_and_per_profile(self):
        catalog.set_track_rating("aaa", "love", profile_id="jeff")
        self.assertEqual(catalog.get_track_rating("aaa", "jeff"), "love")
        self.assertIsNone(catalog.get_track_rating("aaa", "trang"))
        self.assertTrue(catalog.set_track_rating("aaa", "like", profile_id="trang"))
        self.assertEqual(catalog.get_track_rating("aaa", "trang"), "like")
        self.assertEqual(catalog.get_track_rating("aaa", "jeff"), "love")

    def test_to_buy_scoped_by_profile(self):
        catalog.migrate_profile_data()
        item_j, _ = catalog.add_to_buy("A", "B", profile_id="jeff")
        item_t, _ = catalog.add_to_buy("C", "D", profile_id="trang")
        jeff_list = catalog.list_to_buy("jeff")
        trang_list = catalog.list_to_buy("trang")
        self.assertEqual([x["id"] for x in jeff_list], [item_j["id"]])
        self.assertEqual([x["id"] for x in trang_list], [item_t["id"]])

    def test_queue_per_profile(self):
        profiles.save_library_queue("jeff", {"items": [{"id": "x", "artist": "", "title": ""}], "index": 0, "revision": 1, "updated_at": 0})
        profiles.save_library_queue("trang", {"items": [], "index": -1, "revision": 0, "updated_at": 0})
        jeff_q = profiles.load_library_queue("jeff")
        trang_q = profiles.load_library_queue("trang")
        self.assertEqual(len(jeff_q["items"]), 1)
        self.assertEqual(jeff_q["items"][0]["id"], "x")
        self.assertEqual(trang_q["items"], [])

    def test_device_lock_conflict(self):
        from fastapi import HTTPException

        profiles.acquire_device_locks("jeff", ["kitchen"])
        with self.assertRaises(HTTPException) as ctx:
            profiles.acquire_device_locks("trang", ["kitchen"])
        self.assertEqual(ctx.exception.status_code, 409)


if __name__ == "__main__":
    unittest.main()