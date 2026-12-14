"""
Add uploaded singles to the "Greatest Hits of 60s, 70s & 80s" compilation album.

Uploads are staged on local disk (outside music/) until the user reviews and edits
their tags. Committing a batch retags each file as part of the album, numbers it
after the album's current highest track number, and moves it into the album folder
as 'Artist - Title - Year.ext'. Existing album files are never changed.
"""

from __future__ import annotations

import os
import re
import shutil
import threading
import time
import uuid
from typing import BinaryIO

from mutagen import File as MutagenFile

import music_lib
from music_lib import (
    EXTENSIONS,
    MUSIC_DIR,
    ROOT,
    parse_track_number,
    parse_year,
    read_tags,
    sanitize_filename_part,
    write_genre_tag,
    write_tags,
)

ALBUM = "Greatest Hits of 60s, 70s & 80s"
ALBUM_ARTIST = "Various Artists"
COMPILATION_DIR = os.environ.get("CODA_COMPILATION_DIR") or os.path.join(
    MUSIC_DIR, "03 - Compilations", "Greatest Hits of 60s_70s _80s"
)
STAGING_DIR = os.path.join(ROOT, "data", "compilation_staging")
STAGE_MAX_AGE_SECS = 24 * 3600
MAX_UPLOAD_BYTES = 1024 * 1024 * 1024
PARTIAL_SUFFIX = ".partial"

_STAGE_ID_RE = re.compile(r"^[0-9a-f]{32}$")
_commit_lock = threading.Lock()


class CompilationError(Exception):
    """A problem the user can fix. `errors` maps staged id (or '') to a message."""

    def __init__(self, message: str, errors: dict[str, str] | None = None):
        super().__init__(message)
        self.errors = errors or {}


def is_compilation_path(path: str) -> bool:
    folder = os.path.abspath(COMPILATION_DIR)
    return os.path.dirname(os.path.abspath(path)) == folder


def target_filename(artist: str, title: str, year: int | None, ext: str) -> str:
    """'Artist - Title - Year.ext', the naming used throughout the album folder."""
    if not ext.startswith("."):
        ext = "." + ext
    year_part = str(year) if year is not None else "????"
    return (
        f"{sanitize_filename_part(artist)} - "
        f"{sanitize_filename_part(title)} - "
        f"{year_part}{ext.lower()}"
    )


def _album_files() -> list[str]:
    if not os.path.isdir(COMPILATION_DIR):
        return []
    return sorted(
        os.path.join(COMPILATION_DIR, name)
        for name in os.listdir(COMPILATION_DIR)
        if name.lower().endswith(EXTENSIONS) and not name.startswith(".")
    )


def next_track_number() -> int:
    """One past the highest track number in the album (track totals like '3/10' are ignored)."""
    highest = 0
    for path in _album_files():
        num = parse_track_number(read_tags(path).get("tracknumber"))
        if num and num > highest:
            highest = num
    return highest + 1


def album_info() -> dict:
    files = _album_files()
    return {
        "album": ALBUM,
        "album_artist": ALBUM_ARTIST,
        "folder": os.path.relpath(COMPILATION_DIR, MUSIC_DIR),
        "exists": os.path.isdir(COMPILATION_DIR),
        "track_count": len(files),
        "next_track": next_track_number(),
    }


# ---------------------------------------------------------------- staging


def _staged_path(stage_id: str) -> str | None:
    if not _STAGE_ID_RE.match(stage_id or ""):
        return None
    for ext in EXTENSIONS:
        path = os.path.join(STAGING_DIR, stage_id + ext)
        if os.path.isfile(path):
            return path
    return None


def _duplicate_of(artist: str, title: str) -> dict | None:
    """An existing library track with the same normalized artist and title, if any."""
    from csv_match import normalize_name

    key = f"{normalize_name(artist or '')}|{normalize_name(title or '')}"
    if key == "|":
        return None
    for summary in music_lib.get_library_summaries():
        other = f"{normalize_name(summary.get('artist') or '')}|{normalize_name(summary.get('title') or '')}"
        if other == key:
            path = summary.get("path") or ""
            return {
                "id": summary.get("id"),
                "artist": summary.get("artist") or "",
                "title": summary.get("title") or "",
                "album": summary.get("album") or "",
                "path": os.path.relpath(path, MUSIC_DIR) if path else "",
            }
    return None


def _describe_staged(stage_id: str, path: str, original_name: str) -> dict:
    tags = read_tags(path)
    year = parse_year(tags.get("originalyear")) or parse_year(tags.get("date"))
    return {
        "id": stage_id,
        "original_name": original_name,
        "artist": tags.get("artist") or "",
        "title": tags.get("title") or "",
        "year": year,
        "genre": tags.get("genre") or "",
        "album": tags.get("album") or "",
        "format": tags.get("format"),
        "bitrate_kbps": tags.get("bitrate_kbps"),
        "duration_secs": tags.get("duration_secs"),
        "duplicate": _duplicate_of(tags.get("artist") or "", tags.get("title") or ""),
    }


def stage_upload(original_name: str, fileobj: BinaryIO) -> dict:
    """Save one uploaded file to staging and return its current tags."""
    ext = os.path.splitext(original_name or "")[1].lower()
    if ext not in EXTENSIONS:
        raise CompilationError("Only .mp3 and .flac files can be added")
    os.makedirs(STAGING_DIR, exist_ok=True)
    stage_id = uuid.uuid4().hex
    path = os.path.join(STAGING_DIR, stage_id + ext)
    written = 0
    try:
        with open(path, "wb") as out:
            while True:
                chunk = fileobj.read(1024 * 1024)
                if not chunk:
                    break
                written += len(chunk)
                if written > MAX_UPLOAD_BYTES:
                    raise CompilationError("File is too large")
                out.write(chunk)
        try:
            audio = MutagenFile(path)
        except Exception:
            audio = None
        if audio is None or audio.info is None:
            raise CompilationError(f"{original_name} is not a readable {ext[1:].upper()} file")
    except BaseException:
        if os.path.exists(path):
            os.remove(path)
        raise
    return _describe_staged(stage_id, path, os.path.basename(original_name))


def discard(stage_ids: list[str]) -> int:
    removed = 0
    for stage_id in stage_ids:
        path = _staged_path(stage_id)
        if path:
            os.remove(path)
            removed += 1
    return removed


def cleanup_stale(max_age_secs: float = STAGE_MAX_AGE_SECS) -> int:
    """Delete staged uploads nobody committed or cancelled."""
    if not os.path.isdir(STAGING_DIR):
        return 0
    cutoff = time.time() - max_age_secs
    removed = 0
    for name in os.listdir(STAGING_DIR):
        path = os.path.join(STAGING_DIR, name)
        try:
            if os.path.isfile(path) and os.path.getmtime(path) < cutoff:
                os.remove(path)
                removed += 1
        except OSError:
            pass
    return removed


# ---------------------------------------------------------------- commit


def _clean(value) -> str:
    return " ".join(str(value or "").split())


def _validate(items: list[dict]) -> list[dict]:
    if not items:
        raise CompilationError("No songs to add")
    if not os.path.isdir(COMPILATION_DIR):
        raise CompilationError(f"Album folder not found: {COMPILATION_DIR}")

    existing = {name.lower() for name in os.listdir(COMPILATION_DIR)}
    errors: dict[str, str] = {}
    planned: list[dict] = []
    seen_names: dict[str, str] = {}
    seen_ids: set[str] = set()
    for item in items:
        stage_id = str(item.get("id") or "")
        artist = _clean(item.get("artist"))
        title = _clean(item.get("title"))
        year = item.get("year")
        genre = _clean(item.get("genre"))
        path = _staged_path(stage_id)
        if stage_id in seen_ids:
            errors[stage_id] = "Listed twice"
            continue
        seen_ids.add(stage_id)
        if not path:
            errors[stage_id] = "Upload not found. Remove it and upload the file again"
            continue
        if not artist or not title:
            errors[stage_id] = "Artist and title are required"
            continue
        if year is not None and not (isinstance(year, int) and 1900 <= year <= 2100):
            errors[stage_id] = "Year must be between 1900 and 2100"
            continue
        name = target_filename(artist, title, year, os.path.splitext(path)[1])
        key = name.lower()
        if key in existing:
            errors[stage_id] = f"{name} is already in the album folder"
            continue
        if key in seen_names:
            errors[stage_id] = f"Same filename as another song in this batch: {name}"
            continue
        seen_names[key] = stage_id
        planned.append(
            {
                "id": stage_id,
                "staged": path,
                "artist": artist,
                "title": title,
                "year": year,
                "genre": genre,
                "filename": name,
            }
        )
    if errors:
        raise CompilationError("Some songs could not be added", errors)
    return planned


def _place(item: dict, track_num: int) -> str:
    """Retag the staged file and move it into the album folder. Returns its new path."""
    staged = item["staged"]
    write_tags(
        staged,
        album=ALBUM,
        album_artist=ALBUM_ARTIST,
        artist=item["artist"],
        title=item["title"],
        track_num=track_num,
        track_total=track_num,
        year=item["year"],
    )
    if item["genre"]:
        write_genre_tag(staged, item["genre"])
    final = os.path.join(COMPILATION_DIR, item["filename"])
    partial = final + PARTIAL_SUFFIX
    try:
        shutil.copyfile(staged, partial)
        os.rename(partial, final)
    except BaseException:
        if os.path.exists(partial):
            os.remove(partial)
        raise
    os.remove(staged)
    return final


def _record_in_library(placed: list[dict]) -> None:
    """Index the new files and record user-entered years as verified."""
    from catalog import set_track_verified, sync_catalog

    meta = music_lib.load_meta()
    cache = music_lib.load_cache()
    now = music_lib.utc_now_iso()
    for item in placed:
        if item["year"] is None:
            continue
        key = music_lib.cache_key(item["artist"], item["title"])
        cache[key] = item["year"]
        entry = dict(meta.get(key) or {})
        entry.update(
            {
                "artist": item["artist"],
                "title": item["title"],
                "year": item["year"],
                "confidence": "verified",
                "verified": True,
                "source": "user",
                "updated_at": now,
            }
        )
        entry.setdefault("notes", "")
        entry.setdefault("candidates", [])
        entry.setdefault("openai", None)
        meta[key] = entry
    music_lib.save_cache(cache)
    music_lib.save_meta(meta)
    music_lib.mark_paths_ingested([item["path"] for item in placed])
    sync_catalog()
    for item in placed:
        if item["year"] is not None:
            set_track_verified(item["path"], True)
        music_lib.refresh_library_cache_entry(item["path"], meta=meta, cache=cache)


def commit(items: list[dict]) -> dict:
    """Add staged songs to the album, in the given order, numbered after the current last track.

    Every item is checked first; if any fails, nothing is written.
    """
    with _commit_lock:
        planned = _validate(items)
        track_num = next_track_number()
        placed: list[dict] = []
        try:
            for item in planned:
                path = _place(item, track_num)
                placed.append({**item, "path": path, "track": track_num})
                track_num += 1
        finally:
            if placed:
                _record_in_library(placed)
        return {
            "added": [
                {
                    "id": music_lib.song_id_for_path(item["path"]),
                    "track": item["track"],
                    "filename": item["filename"],
                    "artist": item["artist"],
                    "title": item["title"],
                    "year": item["year"],
                }
                for item in placed
            ],
            "album": album_info(),
        }
