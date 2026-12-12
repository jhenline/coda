#!/usr/bin/env python3
"""Unit checks for lyrics lookup and storage (stdlib unittest)."""

from __future__ import annotations

import io
import json
import os
import tempfile
import unittest
import urllib.error
from unittest import mock

import catalog
import lyrics


class _Resp(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def _json_resp(data):
    return _Resp(json.dumps(data).encode("utf-8"))


def _http_error(code):
    return urllib.error.HTTPError("https://lrclib.net", code, "err", {}, None)


class LyricsCatalogTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp.name, "catalog.sqlite")
        self._db_patch = mock.patch.object(catalog, "DB_FILE", self.db_path)
        self._db_patch.start()
        con = catalog.connect()
        try:
            catalog.ensure_schema(con)
            con.execute("INSERT INTO artists (id, name, name_key) VALUES (1, 'The Band', 'the band')")
            for track_id, name in (("aaa", "a.mp3"), ("bbb", "b.flac"), ("ccc", "c.mp3")):
                title = "Other Song" if track_id == "ccc" else "Song"
                con.execute(
                    "INSERT INTO tracks (id, path, title, artist_id, verified) VALUES (?, ?, ?, 1, 0)",
                    (track_id, os.path.join(self.tmp.name, name), title),
                )
            con.commit()
        finally:
            con.close()

    def tearDown(self):
        self._db_patch.stop()
        self.tmp.cleanup()

    def test_never_looked_up(self):
        self.assertIsNone(catalog.load_track_lyrics("aaa"))

    def test_round_trip(self):
        self.assertTrue(catalog.save_track_lyrics("aaa", "line one\nline two\n", "lrclib"))
        self.assertEqual(
            catalog.load_track_lyrics("aaa"), {"lyrics": "line one\nline two", "source": "lrclib"}
        )

    def test_miss_is_saved(self):
        catalog.save_track_lyrics("aaa", "", "none")
        self.assertEqual(catalog.load_track_lyrics("aaa"), {"lyrics": "", "source": "none"})

    def test_bad_source_becomes_none(self):
        catalog.save_track_lyrics("aaa", "x", "bogus")
        self.assertEqual(catalog.load_track_lyrics("aaa")["source"], "none")

    def test_reused_for_same_artist_and_title(self):
        catalog.save_track_lyrics("aaa", "words", "lrclib")
        self.assertEqual(catalog.load_track_lyrics("bbb"), {"lyrics": "words", "source": "lrclib"})
        self.assertIsNone(catalog.load_track_lyrics("ccc"))

    def test_missing_track(self):
        self.assertFalse(catalog.save_track_lyrics("zzz", "x", "lrclib"))


class LrclibTests(unittest.TestCase):
    def test_get_hit(self):
        with mock.patch("urllib.request.urlopen", return_value=_json_resp({"plainLyrics": "hello\nworld"})) as m:
            out = lyrics.lrclib_lyrics("Artist", "Title", "Album", 201.6)
        self.assertEqual(out, {"ok": True, "lyrics": "hello\nworld", "instrumental": False, "reason": "ok"})
        url = m.call_args[0][0].full_url
        self.assertIn("/api/get?", url)
        self.assertIn("duration=202", url)
        self.assertIn("album_name=Album", url)

    def test_404_falls_back_to_search(self):
        responses = [_http_error(404), _json_resp([{"plainLyrics": ""}, {"plainLyrics": "found"}])]

        def fake(req, timeout=None):
            r = responses.pop(0)
            if isinstance(r, Exception):
                raise r
            return r

        with mock.patch("urllib.request.urlopen", side_effect=fake):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertTrue(out["ok"])
        self.assertEqual(out["lyrics"], "found")

    def test_synced_only_is_stripped(self):
        synced = "[ar:Artist]\n[00:12.34]First line\n[00:15.00] Second line"
        with mock.patch("urllib.request.urlopen", return_value=_json_resp({"syncedLyrics": synced})):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertEqual(out["lyrics"], "First line\nSecond line")

    def test_instrumental(self):
        with mock.patch("urllib.request.urlopen", return_value=_json_resp({"instrumental": True})):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertTrue(out["ok"])
        self.assertTrue(out["instrumental"])
        self.assertEqual(out["lyrics"], "")

    def test_not_found_anywhere(self):
        with mock.patch("urllib.request.urlopen", side_effect=_http_error(404)):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertTrue(out["ok"])
        self.assertEqual(out["lyrics"], "")

    def test_network_error(self):
        with mock.patch("urllib.request.urlopen", side_effect=urllib.error.URLError("down")):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertFalse(out["ok"])

    def test_server_error(self):
        with mock.patch("urllib.request.urlopen", side_effect=_http_error(500)):
            out = lyrics.lrclib_lyrics("Artist", "Title")
        self.assertFalse(out["ok"])

    def test_missing_tags_skip_network(self):
        with mock.patch("urllib.request.urlopen") as m:
            out = lyrics.lrclib_lyrics("", "Title")
        m.assert_not_called()
        self.assertTrue(out["ok"])


class EmbeddedTests(unittest.TestCase):
    def test_mp3_uslt(self):
        from mutagen.id3 import ID3, USLT

        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "x.mp3")
            open(path, "wb").close()
            tags = ID3()
            tags.add(USLT(encoding=3, lang="eng", desc="", text="la la\r\nla"))
            tags.save(path)
            self.assertEqual(lyrics.embedded_lyrics(path), "la la\nla")

    def test_mp3_without_tags(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "x.mp3")
            open(path, "wb").close()
            self.assertEqual(lyrics.embedded_lyrics(path), "")

    def test_missing_file(self):
        self.assertEqual(lyrics.embedded_lyrics("/nonexistent/file.flac"), "")


if __name__ == "__main__":
    unittest.main()
