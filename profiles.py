"""Household profiles, per-profile prefs/queues, and UP2STREAM playback sessions."""

from __future__ import annotations

import json
import os
import secrets
import shutil
import threading
import time
from typing import Any

from fastapi import HTTPException, Request

from music_lib import ROOT

DATA_DIR = os.path.join(ROOT, "data")
PROFILES_REGISTRY_FILE = os.path.join(DATA_DIR, "profiles.json")
QUEUES_DIR = os.path.join(DATA_DIR, "queues")
PREFS_DIR = os.path.join(DATA_DIR, "profiles")
LEGACY_QUEUE_FILE = os.path.join(ROOT, "library_queue.json")
LEGACY_MIGRATION_FLAG = os.path.join(DATA_DIR, ".legacy_migrated")

LEGACY_PROFILE_ID = "jeff"
PROFILE_HEADER = "x-coda-profile"
SESSION_TTL_SECS = 90.0
DEFAULT_PROFILES: list[dict[str, str]] = [
    {"id": "jeff", "name": "Jeff"},
    {"id": "trang", "name": "Trang"},
    {"id": "kurt", "name": "Kurt"},
]

_queue_lock = threading.Lock()
_sessions_lock = threading.Lock()
_playback_sessions: dict[str, dict[str, Any]] = {}
_device_locks: dict[str, str] = {}
_startup_done = False
_startup_lock = threading.Lock()


def list_profiles() -> list[dict[str, str]]:
    try:
        with open(PROFILES_REGISTRY_FILE, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict) and isinstance(data.get("profiles"), list):
            return [p for p in data["profiles"] if isinstance(p, dict) and p.get("id")]
    except (OSError, json.JSONDecodeError):
        pass
    return list(DEFAULT_PROFILES)


def profile_display_name(profile_id: str) -> str:
    for p in list_profiles():
        if p["id"] == profile_id:
            return str(p.get("name") or profile_id)
    return profile_id


def normalize_profile_id(value: str | None) -> str | None:
    if not value:
        return None
    key = str(value).strip().lower()
    if not key:
        return None
    valid = {p["id"] for p in DEFAULT_PROFILES}
    return key if key in valid else None


def profile_from_request(request: Request) -> str:
    header = request.headers.get(PROFILE_HEADER) or request.headers.get("X-Coda-Profile")
    pid = normalize_profile_id(header)
    if pid:
        return pid
    return LEGACY_PROFILE_ID


def _ensure_dirs() -> None:
    os.makedirs(QUEUES_DIR, exist_ok=True)
    os.makedirs(PREFS_DIR, exist_ok=True)


def _write_json_atomic(path: str, payload: Any) -> None:
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
        f.write("\n")
    os.replace(tmp, path)


def _ensure_registry() -> None:
    if os.path.isfile(PROFILES_REGISTRY_FILE):
        return
    _write_json_atomic(PROFILES_REGISTRY_FILE, {"profiles": DEFAULT_PROFILES})


def _default_player_prefs() -> dict[str, Any]:
    return {"selected_ids": [], "group_host_id": ""}


def _prefs_path(profile_id: str) -> str:
    return os.path.join(PREFS_DIR, profile_id, "player_prefs.json")


def load_player_prefs(profile_id: str) -> dict[str, Any]:
    path = _prefs_path(profile_id)
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict):
            selected = data.get("selected_ids") if isinstance(data.get("selected_ids"), list) else []
            return {
                "selected_ids": [str(s) for s in selected],
                "group_host_id": str(data.get("group_host_id") or ""),
            }
    except (OSError, json.JSONDecodeError):
        pass
    return _default_player_prefs()


def save_player_prefs(profile_id: str, prefs: dict[str, Any]) -> dict[str, Any]:
    _ensure_dirs()
    os.makedirs(os.path.join(PREFS_DIR, profile_id), exist_ok=True)
    out = {
        "selected_ids": [str(s) for s in (prefs.get("selected_ids") or [])],
        "group_host_id": str(prefs.get("group_host_id") or ""),
    }
    _write_json_atomic(_prefs_path(profile_id), out)
    return out


def queue_file(profile_id: str) -> str:
    return os.path.join(QUEUES_DIR, f"{profile_id}.json")


def _default_library_queue() -> dict[str, Any]:
    return {"items": [], "index": -1, "revision": 0, "updated_at": 0.0}


def _normalize_queue_item(raw: Any) -> dict[str, Any] | None:
    if not isinstance(raw, dict):
        return None
    sid = str(raw.get("id") or "").strip()
    if not sid:
        return None
    item: dict[str, Any] = {
        "id": sid,
        "artist": str(raw.get("artist") or ""),
        "title": str(raw.get("title") or ""),
        "album": str(raw.get("album") or ""),
        "year": raw.get("year"),
        "album_id": raw.get("album_id"),
        "cover": raw.get("cover"),
        "duration_secs": raw.get("duration_secs"),
    }
    rating = raw.get("rating")
    if rating in ("dislike", "like", "love"):
        item["rating"] = rating
    return item


def migrate_library_queue(raw: dict) -> dict[str, Any]:
    base = _default_library_queue()
    if not isinstance(raw, dict):
        return base
    items_in = raw.get("items") if isinstance(raw.get("items"), list) else []
    items: list[dict[str, Any]] = []
    for entry in items_in:
        norm = _normalize_queue_item(entry)
        if norm:
            items.append(norm)
    index = int(raw.get("index") if raw.get("index") is not None else -1)
    if index >= len(items):
        index = len(items) - 1 if items else -1
    if items and index < -1:
        index = -1
    revision = int(raw.get("revision") or 0)
    if revision < 0:
        revision = 0
    return {
        "items": items,
        "index": index,
        "revision": revision,
        "updated_at": float(raw.get("updated_at") or 0.0),
    }


def load_library_queue(profile_id: str) -> dict[str, Any]:
    path = queue_file(profile_id)
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict):
            return migrate_library_queue(data)
    except (OSError, json.JSONDecodeError):
        pass
    return _default_library_queue()


def save_library_queue(profile_id: str, state: dict[str, Any]) -> None:
    migrated = migrate_library_queue(state)
    _write_json_atomic(queue_file(profile_id), migrated)


def persist_library_queue_index_for_song(profile_id: str, song_id: str | None) -> None:
    if not song_id:
        return
    with _queue_lock:
        state = load_library_queue(profile_id)
        items = state["items"]
        idx = next((i for i, it in enumerate(items) if it.get("id") == song_id), None)
        if idx is None or state["index"] == idx:
            return
        state["index"] = idx
        state["revision"] = int(state["revision"]) + 1
        state["updated_at"] = time.time()
        save_library_queue(profile_id, state)


def _migrate_legacy_files(player_config: dict, migrate_player_config_fn) -> None:
    """One-time: queue, Jeff prefs from player_config; catalog migration runs separately."""
    if os.path.isfile(LEGACY_MIGRATION_FLAG):
        return
    _ensure_dirs()
    _ensure_registry()
    if os.path.isfile(LEGACY_QUEUE_FILE) and not os.path.isfile(queue_file(LEGACY_PROFILE_ID)):
        shutil.copy2(LEGACY_QUEUE_FILE, queue_file(LEGACY_PROFILE_ID))
    cfg = migrate_player_config_fn(player_config)
    jeff_prefs = {
        "selected_ids": list(cfg.get("selected_ids") or []),
        "group_host_id": str(cfg.get("group_host_id") or ""),
    }
    save_player_prefs(LEGACY_PROFILE_ID, jeff_prefs)
    for pid in ("trang", "kurt"):
        if not os.path.isfile(_prefs_path(pid)):
            save_player_prefs(pid, _default_player_prefs())
    for pid in ("jeff", "trang", "kurt"):
        if not os.path.isfile(queue_file(pid)):
            save_library_queue(pid, _default_library_queue())
    with open(LEGACY_MIGRATION_FLAG, "w", encoding="utf-8") as f:
        f.write("1\n")


def ensure_startup(player_config_loader, migrate_player_config_fn) -> None:
    global _startup_done
    with _startup_lock:
        if _startup_done:
            return
        _ensure_dirs()
        _ensure_registry()
        raw = player_config_loader()
        _migrate_legacy_files(raw, migrate_player_config_fn)
        from catalog import migrate_profile_data

        migrate_profile_data()
        from catalog import migrate_drop_legacy_tracks_rating

        migrate_drop_legacy_tracks_rating()
        _startup_done = True


def _session_defaults(profile_id: str) -> dict[str, Any]:
    return {
        "profile_id": profile_id,
        "kind": "library",
        "device_ids": [],
        "song_id": None,
        "media_url": None,
        "fetched_ids": set(),
        "queue_ids": [],
        "queue_items": [],
        "media_base_url": None,
        "ignore_stop_until": 0.0,
        "grouped_host_id": None,
        "last_seen_at": time.time(),
    }


def _prune_stale_sessions() -> None:
    now = time.time()
    stale: list[str] = []
    for pid, sess in _playback_sessions.items():
        if now - float(sess.get("last_seen_at") or 0) > SESSION_TTL_SECS:
            stale.append(pid)
    for pid in stale:
        _release_session_locks(pid)
        _playback_sessions.pop(pid, None)


def touch_session(profile_id: str) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if sess:
            sess["last_seen_at"] = time.time()


def get_session(profile_id: str) -> dict[str, Any] | None:
    with _sessions_lock:
        _prune_stale_sessions()
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return None
        return sess


def session_state_view(profile_id: str) -> dict[str, Any]:
    with _sessions_lock:
        _prune_stale_sessions()
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return _session_defaults(profile_id)
        return sess


def _release_session_locks(profile_id: str) -> None:
    to_drop = [did for did, owner in _device_locks.items() if owner == profile_id]
    for did in to_drop:
        _device_locks.pop(did, None)


def clear_house_session(profile_id: str) -> None:
    with _sessions_lock:
        _release_session_locks(profile_id)
        _playback_sessions.pop(profile_id, None)


def device_lock_owner(device_id: str) -> str | None:
    with _sessions_lock:
        _prune_stale_sessions()
        return _device_locks.get(device_id)


def device_occupancy(device_id: str) -> dict[str, Any] | None:
    with _sessions_lock:
        _prune_stale_sessions()
        owner = _device_locks.get(device_id)
        if not owner:
            return None
        sess = _playback_sessions.get(owner)
        if not sess:
            return None
        return {
            "profile_id": owner,
            "name": profile_display_name(owner),
            "kind": sess.get("kind") or "library",
        }


def all_device_occupancy() -> dict[str, dict[str, Any]]:
    with _sessions_lock:
        _prune_stale_sessions()
        out: dict[str, dict[str, Any]] = {}
        for did, owner in _device_locks.items():
            sess = _playback_sessions.get(owner)
            if sess:
                out[did] = {
                    "profile_id": owner,
                    "name": profile_display_name(owner),
                    "kind": sess.get("kind") or "library",
                }
        return out


def _devices_in_use_by_other(profile_id: str, device_ids: list[str]) -> list[dict[str, Any]]:
    conflicts: list[dict[str, Any]] = []
    with _sessions_lock:
        _prune_stale_sessions()
        for did in device_ids:
            owner = _device_locks.get(did)
            if owner and owner != profile_id:
                conflicts.append(
                    {
                        "device_id": did,
                        "profile_id": owner,
                        "name": profile_display_name(owner),
                    }
                )
    return conflicts


def acquire_device_locks(profile_id: str, device_ids: list[str], *, takeover: bool = False) -> None:
    conflicts = _devices_in_use_by_other(profile_id, device_ids)
    if conflicts and not takeover:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "Speaker in use by another profile",
                "occupant": conflicts[0],
                "conflicts": conflicts,
            },
        )
    if takeover:
        for c in conflicts:
            other = c["profile_id"]
            clear_house_session(other)
    with _sessions_lock:
        _release_session_locks(profile_id)
        for did in device_ids:
            _device_locks[did] = profile_id


def ensure_session(profile_id: str, device_ids: list[str], kind: str) -> dict[str, Any]:
    acquire_device_locks(profile_id, device_ids)
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if not sess:
            sess = _session_defaults(profile_id)
            _playback_sessions[profile_id] = sess
        sess["profile_id"] = profile_id
        sess["device_ids"] = list(device_ids)
        sess["kind"] = kind
        sess["last_seen_at"] = time.time()
        return sess


def remember_house_library_play(
    profile_id: str,
    device_ids: list[str],
    song_id: str,
    media_url: str,
    media_base_url: str,
    queue_ids: list[str],
    queue_items: list[dict],
    *,
    takeover: bool = False,
    skip_acquire: bool = False,
) -> None:
    if not skip_acquire:
        acquire_device_locks(profile_id, device_ids, takeover=takeover)
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id) or _session_defaults(profile_id)
        sess.update(
            {
                "profile_id": profile_id,
                "kind": "library",
                "device_ids": list(device_ids),
                "song_id": song_id,
                "media_url": media_url,
                "fetched_ids": set(),
                "queue_ids": list(queue_ids),
                "queue_items": [dict(i) for i in queue_items],
                "media_base_url": media_base_url,
                "ignore_stop_until": time.monotonic() + 4.0,
                "last_seen_at": time.time(),
            }
        )
        _playback_sessions[profile_id] = sess
        for did in device_ids:
            _device_locks[did] = profile_id
    persist_library_queue_index_for_song(profile_id, song_id)


def remember_house_stream_play(
    profile_id: str,
    device_ids: list[str],
    kind: str,
    media_url: str,
    *,
    takeover: bool = False,
    skip_acquire: bool = False,
) -> None:
    if not skip_acquire:
        acquire_device_locks(profile_id, device_ids, takeover=takeover)
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id) or _session_defaults(profile_id)
        sess.update(
            {
                "profile_id": profile_id,
                "kind": kind,
                "device_ids": list(device_ids),
                "song_id": None,
                "media_url": media_url,
                "fetched_ids": set(),
                "queue_ids": [],
                "queue_items": [],
                "media_base_url": None,
                "ignore_stop_until": time.monotonic() + 4.0,
                "grouped_host_id": sess.get("grouped_host_id"),
                "last_seen_at": time.time(),
            }
        )
        _playback_sessions[profile_id] = sess
        for did in device_ids:
            _device_locks[did] = profile_id


def touch_session_media_url(profile_id: str, media_url: str) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if sess:
            sess["media_url"] = media_url
            sess["last_seen_at"] = time.time()


def reset_session_media_fetch(profile_id: str, *, ignore_stop_secs: float = 4.0) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return
        sess["fetched_ids"] = set()
        sess["ignore_stop_until"] = time.monotonic() + ignore_stop_secs
        sess["last_seen_at"] = time.time()


def update_session_device_ids(profile_id: str, device_ids: list[str]) -> None:
    """Refresh locks and session device list after speaker selection changes."""
    acquire_device_locks(profile_id, device_ids)
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return
        sess["device_ids"] = list(device_ids)
        sess["last_seen_at"] = time.time()


def update_session_queue(profile_id: str, song_id: str | None, queue_ids: list[str], queue_items: list[dict]) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return
        sess["queue_ids"] = list(queue_ids)
        sess["queue_items"] = [dict(i) for i in queue_items]
        if song_id is not None:
            sess["song_id"] = song_id
        sess["last_seen_at"] = time.time()


def set_session_grouped_host(profile_id: str, host_id: str | None) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if sess:
            sess["grouped_host_id"] = host_id


def session_grouped_host_id(profile_id: str) -> str | None:
    sess = get_session(profile_id)
    if sess and sess.get("grouped_host_id"):
        return sess["grouped_host_id"]
    return None


def note_media_fetch_for_session(profile_id: str, device_id: str) -> None:
    with _sessions_lock:
        sess = _playback_sessions.get(profile_id)
        if not sess:
            return
        fetched = sess.get("fetched_ids")
        if not isinstance(fetched, set):
            fetched = set()
            sess["fetched_ids"] = fetched
        fetched.add(device_id)
        sess["last_seen_at"] = time.time()


def iter_library_sessions() -> list[tuple[str, dict[str, Any]]]:
    with _sessions_lock:
        _prune_stale_sessions()
        out: list[tuple[str, dict[str, Any]]] = []
        for pid, sess in _playback_sessions.items():
            if sess.get("kind") == "library" and sess.get("song_id") and sess.get("media_base_url"):
                out.append((pid, dict(sess)))
        return out


def advance_library_session(
    profile_id: str,
    *,
    song_id: str,
    next_id: str,
    media_url: str,
    rest: list[str],
    rest_items: list[dict],
    media_base: str,
) -> bool:
    with _sessions_lock:
        live = _playback_sessions.get(profile_id)
        if not live or live.get("song_id") != song_id:
            return False
        live["song_id"] = next_id
        live["media_url"] = media_url
        live["fetched_ids"] = set()
        live["queue_ids"] = rest
        live["queue_items"] = rest_items
        live["media_base_url"] = media_base
        live["ignore_stop_until"] = time.monotonic() + 4.0
        live["last_seen_at"] = time.time()
        return True


def active_sessions_summary() -> list[dict[str, Any]]:
    with _sessions_lock:
        _prune_stale_sessions()
        rows: list[dict[str, Any]] = []
        for pid, sess in _playback_sessions.items():
            rows.append(
                {
                    "profile_id": pid,
                    "name": profile_display_name(pid),
                    "kind": sess.get("kind"),
                    "device_ids": list(sess.get("device_ids") or []),
                    "song_id": sess.get("song_id"),
                }
            )
        return rows