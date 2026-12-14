#!/usr/bin/env python3
"""Checks for adding uploaded songs to the Greatest Hits compilation (stdlib unittest)."""

from __future__ import annotations

import io
import os
import shutil
import subprocess
import tempfile
import unittest
from unittest import mock

from mutagen import File as MutagenFile
from mutagen.easyid3 import EasyID3
from mutagen.flac import FLAC

import compilation
import music_lib

HAVE_FFMPEG = shutil.which("ffmpeg") is not None


def _make_audio(path: str, *, artist: str, title: str, tracknumber: str | None = None, album: str = "") -> None:
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "1", path],
        check=True,
    )
    if path.endswith(".mp3"):
        audio = EasyID3()
        audio["artist"] = artist
        audio["title"] = title
        if tracknumber:
            audio["tracknumber"] = tracknumber
        if album:
            audio["album"] = album
        audio.save(path)
    else:
        audio = FLAC(path)
        audio["artist"] = [artist]
        audio["title"] = [title]
        if tracknumber:
            audio["tracknumber"] = [tracknumber]
        if album:
            audio["album"] = [album]
        audio["musicbrainz_albumid"] = ["old-album-id"]
        audio.save()


@unittest.skipUnless(HAVE_FFMPEG, "ffmpeg is needed to make test audio")
class CompilationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fixtures = tempfile.TemporaryDirectory()
        cls.src_mp3 = os.path.join(cls.fixtures.name, "upload.mp3")
        cls.src_flac = os.path.join(cls.fixtures.name, "upload.flac")
        _make_audio(cls.src_mp3, artist="Toto", title="Africa", album="Toto IV")
        _make_audio(cls.src_flac, artist="Blondie", title="Call Me", album="American Gigolo")

    @classmethod
    def tearDownClass(cls):
        cls.fixtures.cleanup()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.music = os.path.join(self.tmp.name, "music")
        self.album_dir = os.path.join(self.music, "03 - Compilations", "Greatest Hits")
        self.staging = os.path.join(self.tmp.name, "staging")
        os.makedirs(self.album_dir)
        _make_audio(os.path.join(self.album_dir, "A - One - 1970.mp3"), artist="A", title="One", tracknumber="7/9")
        _make_audio(os.path.join(self.album_dir, "B - Two - 1971.mp3"), artist="B", title="Two", tracknumber="3/10")
        self.patches = [
            mock.patch.object(compilation, "COMPILATION_DIR", self.album_dir),
            mock.patch.object(compilation, "STAGING_DIR", self.staging),
            mock.patch.object(compilation, "MUSIC_DIR", self.music),
            mock.patch.object(music_lib, "MUSIC_DIR", self.music),
            mock.patch.object(music_lib, "PROGRESS_FILE", os.path.join(self.tmp.name, "progress.txt")),
            mock.patch.object(compilation, "_duplicate_of", return_value=None),
        ]
        for p in self.patches:
            p.start()
        self.record = mock.patch.object(compilation, "_record_in_library").start()
        self.patches.append(self.record)

    def tearDown(self):
        mock.patch.stopall()
        self.tmp.cleanup()

    def _stage(self, src: str, name: str | None = None) -> dict:
        with open(src, "rb") as fh:
            return compilation.stage_upload(name or os.path.basename(src), fh)

    def _album_names(self) -> list[str]:
        return sorted(os.listdir(self.album_dir))

    def test_next_track_is_one_past_highest(self):
        self.assertEqual(compilation.next_track_number(), 8)

    def test_target_filename_has_no_prefix_and_is_sanitized(self):
        self.assertEqual(
            compilation.target_filename("AC/DC", 'Who Made Who?', 1986, ".MP3"),
            "AC-DC - Who Made Who - 1986.mp3",
        )
        self.assertEqual(compilation.target_filename("X", "Y", None, ".flac"), "X - Y - ????.flac")

    def test_stage_reads_tags(self):
        staged = self._stage(self.src_flac)
        self.assertEqual(staged["artist"], "Blondie")
        self.assertEqual(staged["title"], "Call Me")
        self.assertEqual(staged["original_name"], "upload.flac")
        self.assertTrue(os.path.isfile(os.path.join(self.staging, staged["id"] + ".flac")))

    def test_stage_rejects_other_types_and_garbage(self):
        with self.assertRaises(compilation.CompilationError):
            compilation.stage_upload("notes.txt", io.BytesIO(b"hello"))
        with self.assertRaises(compilation.CompilationError):
            compilation.stage_upload("fake.mp3", io.BytesIO(b"not audio at all"))
        self.assertEqual(os.listdir(self.staging), [])

    def test_commit_tags_numbers_and_moves_in_order(self):
        a = self._stage(self.src_mp3)
        b = self._stage(self.src_flac)
        result = compilation.commit(
            [
                {"id": b["id"], "artist": "Blondie", "title": "Call Me", "year": 1980, "genre": "Rock"},
                {"id": a["id"], "artist": "Toto", "title": "Africa", "year": 1982, "genre": ""},
            ]
        )
        self.assertEqual([x["track"] for x in result["added"]], [8, 9])
        self.assertIn("Blondie - Call Me - 1980.flac", self._album_names())
        self.assertIn("Toto - Africa - 1982.mp3", self._album_names())
        self.assertFalse(any(n.endswith(compilation.PARTIAL_SUFFIX) for n in self._album_names()))
        self.assertEqual(os.listdir(self.staging), [])

        flac = FLAC(os.path.join(self.album_dir, "Blondie - Call Me - 1980.flac"))
        self.assertEqual(flac["album"], [compilation.ALBUM])
        self.assertEqual(flac["albumartist"], [compilation.ALBUM_ARTIST])
        self.assertEqual(flac["tracknumber"], ["8/8"])
        self.assertEqual(flac["compilation"], ["1"])
        self.assertEqual(flac["genre"], ["Rock"])
        self.assertEqual(flac["date"], ["1980"])
        self.assertNotIn("musicbrainz_albumid", flac)

        mp3 = MutagenFile(os.path.join(self.album_dir, "Toto - Africa - 1982.mp3"), easy=True)
        self.assertEqual(mp3["album"], [compilation.ALBUM])
        self.assertEqual(mp3["tracknumber"], ["9/9"])
        self.assertEqual(mp3["date"], ["1982"])

        self.assertEqual(compilation.next_track_number(), 10)
        self.record.assert_called_once()

    def test_name_clash_rejects_whole_batch(self):
        a = self._stage(self.src_mp3)
        b = self._stage(self.src_flac)
        before = self._album_names()
        with self.assertRaises(compilation.CompilationError) as ctx:
            compilation.commit(
                [
                    {"id": b["id"], "artist": "Blondie", "title": "Call Me", "year": 1980},
                    {"id": a["id"], "artist": "A", "title": "One", "year": 1970},
                ]
            )
        self.assertIn(a["id"], ctx.exception.errors)
        self.assertEqual(self._album_names(), before)
        self.assertEqual(len(os.listdir(self.staging)), 2)
        self.record.assert_not_called()

    def test_same_name_twice_in_batch_is_rejected(self):
        a = self._stage(self.src_mp3)
        b = self._stage(self.src_mp3)
        with self.assertRaises(compilation.CompilationError) as ctx:
            compilation.commit(
                [
                    {"id": a["id"], "artist": "Toto", "title": "Africa", "year": 1982},
                    {"id": b["id"], "artist": "Toto", "title": "africa", "year": 1982},
                ]
            )
        self.assertIn(b["id"], ctx.exception.errors)

    def test_missing_artist_or_unknown_id_is_rejected(self):
        a = self._stage(self.src_mp3)
        with self.assertRaises(compilation.CompilationError) as ctx:
            compilation.commit(
                [
                    {"id": a["id"], "artist": " ", "title": "Africa", "year": 1982},
                    {"id": "0" * 32, "artist": "X", "title": "Y", "year": 1982},
                    {"id": "../../etc/passwd", "artist": "X", "title": "Z", "year": 1982},
                ]
            )
        self.assertEqual(len(ctx.exception.errors), 3)

    def test_discard_removes_staged_files(self):
        a = self._stage(self.src_mp3)
        self.assertEqual(compilation.discard([a["id"], "bogus"]), 1)
        self.assertEqual(os.listdir(self.staging), [])

    def test_cleanup_stale(self):
        a = self._stage(self.src_mp3)
        path = os.path.join(self.staging, a["id"] + ".mp3")
        os.utime(path, (1, 1))
        self.assertEqual(compilation.cleanup_stale(), 1)

    def test_editing_album_track_keeps_folder_naming(self):
        path = os.path.join(self.album_dir, "0230 - Eric Carmen - All By Myself - 1975.mp3")
        shutil.copyfile(self.src_mp3, path)
        new_path = music_lib.rename_metadata_filename(
            path, track_num=230, artist="Eric Carmen", title="All by Myself", year=1975
        )
        self.assertEqual(os.path.basename(new_path), "Eric Carmen - All by Myself - 1975.mp3")

        plain = os.path.join(self.album_dir, "A - One - 1970.mp3")
        renamed = music_lib.rename_metadata_filename(plain, track_num=7, artist="A", title="One", year=1969)
        self.assertEqual(os.path.basename(renamed), "A - One - 1969.mp3")


if __name__ == "__main__":
    unittest.main()
