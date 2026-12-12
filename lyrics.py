"""Song lyrics: read from the audio file's tags, or look them up on LRCLIB."""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

LRCLIB_ROOT = "https://lrclib.net/api"
USER_AGENT = "Coda/1.0"
TIMEOUT_SECS = 15

_LRC_TIMESTAMP = re.compile(r"\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]")
_LRC_TAG_LINE = re.compile(r"^\[[a-z]+:[^\]]*\]$", re.IGNORECASE)


def _clean(text: str | None) -> str:
    return (text or "").replace("\r\n", "\n").replace("\r", "\n").strip()


def strip_lrc(text: str | None) -> str:
    """Turn synced LRC lyrics into plain text."""
    lines = []
    for line in _clean(text).split("\n"):
        line = line.strip()
        if _LRC_TAG_LINE.match(line):
            continue
        lines.append(_LRC_TIMESTAMP.sub("", line).strip())
    return "\n".join(lines).strip()


def _first_text(values) -> str:
    if not values:
        return ""
    if isinstance(values, (str, bytes)):
        values = [values]
    for value in values:
        if isinstance(value, bytes):
            value = value.decode("utf-8", "replace")
        text = _clean(str(value))
        if text:
            return text
    return ""


def embedded_lyrics(path: str) -> str:
    """Lyrics stored in the file's tags, or "" when there are none."""
    ext = os.path.splitext(path)[1].lower()
    try:
        if ext == ".mp3":
            from mutagen.id3 import ID3, ID3NoHeaderError

            try:
                id3 = ID3(path)
            except ID3NoHeaderError:
                return ""
            for frame in id3.getall("USLT"):
                text = _clean(frame.text)
                if text:
                    return strip_lrc(text) if _LRC_TIMESTAMP.search(text) else text
            return ""

        from mutagen import File as MutagenFile

        audio = MutagenFile(path)
        if audio is None or audio.tags is None:
            return ""
        tags = audio.tags
        if ext in (".m4a", ".mp4", ".aac", ".alac"):
            return _first_text(tags.get("\xa9lyr"))
        for key in ("lyrics", "unsyncedlyrics", "LYRICS", "UNSYNCEDLYRICS"):
            try:
                text = _first_text(tags.get(key))
            except (KeyError, ValueError, TypeError):
                text = ""
            if text:
                return strip_lrc(text) if _LRC_TIMESTAMP.search(text) else text
    except Exception as e:
        print(f"  [lyrics] could not read tags: {os.path.basename(path)}: {e}", file=sys.stderr)
    return ""


class _NotFound(Exception):
    pass


def _get_json(endpoint: str, params: dict):
    query = urllib.parse.urlencode({k: v for k, v in params.items() if v not in (None, "")})
    req = urllib.request.Request(
        f"{LRCLIB_ROOT}/{endpoint}?{query}",
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_SECS) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code in (400, 404):
            raise _NotFound() from exc
        raise


def _result(record: dict) -> dict | None:
    if not isinstance(record, dict):
        return None
    if record.get("instrumental"):
        return {"ok": True, "lyrics": "", "instrumental": True, "reason": "ok"}
    plain = _clean(record.get("plainLyrics"))
    if not plain:
        plain = strip_lrc(record.get("syncedLyrics"))
    if plain:
        return {"ok": True, "lyrics": plain, "instrumental": False, "reason": "ok"}
    return None


def lrclib_lyrics(
    artist: str,
    title: str,
    album: str = "",
    duration_secs: float | None = None,
) -> dict:
    """Look up lyrics on LRCLIB: {ok, lyrics, instrumental, reason}.

    ok is False only when the request failed, so a caller can try again later.
    """
    artist = " ".join((artist or "").split())
    title = " ".join((title or "").split())
    if not artist or not title:
        return {"ok": True, "lyrics": "", "instrumental": False, "reason": "missing_tags"}
    try:
        try:
            params = {"artist_name": artist, "track_name": title}
            if album:
                params["album_name"] = album
            if duration_secs:
                params["duration"] = int(round(float(duration_secs)))
            found = _result(_get_json("get", params))
            if found:
                return found
        except _NotFound:
            pass
        try:
            results = _get_json("search", {"artist_name": artist, "track_name": title})
        except _NotFound:
            results = []
        for record in results if isinstance(results, list) else []:
            found = _result(record)
            if found:
                return found
        return {"ok": True, "lyrics": "", "instrumental": False, "reason": "not_found"}
    except (
        urllib.error.HTTPError,
        urllib.error.URLError,
        TimeoutError,
        json.JSONDecodeError,
        ConnectionError,
        OSError,
        ValueError,
    ) as exc:
        print(f"  [lyrics] LRCLIB request failed: {exc}", file=sys.stderr)
        return {"ok": False, "lyrics": "", "instrumental": False, "reason": f"request_failed:{exc}"}
