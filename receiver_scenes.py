"""Receiver scene definitions (multi-receiver input + Yamaha sound program)."""

from __future__ import annotations

import json
import os
import re

from pioneer import _INPUT_LABELS as PIONEER_INPUT_LABELS

_ROOT = os.path.dirname(os.path.abspath(__file__))
_SCENES_FILE = os.path.join(_ROOT, "receiver_scenes.json")

DEFAULT_SCENE_IDS: tuple[str, ...] = ("up2stream", "tape")
VALID_PROGRAMS: frozenset[str] = frozenset({"2ch Stereo", "7ch Stereo"})
MAX_SCENES = 24
_SCENE_ID_RE = re.compile(r"^[a-z][a-z0-9_-]{0,31}$")


def _optional_scene_volume(raw) -> int | None:
    if raw is None or raw == "":
        return None
    if isinstance(raw, bool):
        return None
    try:
        vol = float(raw)
    except (TypeError, ValueError):
        return None
    if not vol == vol:  # NaN
        return None
    return max(0, min(100, round(vol)))


def normalize_scene_id(raw: str) -> str | None:
    sid = (raw or "").strip().lower()
    if not sid or not _SCENE_ID_RE.match(sid):
        return None
    return sid


def _default_config() -> dict:
    return {
        "scenes": [
            {
                "id": "up2stream",
                "label": "Up2Stream",
                "yamaha": {"input": "AV1"},
                "pioneer": {"input": "30"},
                "program": "2ch Stereo",
            },
            {
                "id": "tape",
                "label": "Tape",
                "yamaha": {"input": "AUDIO2"},
                "pioneer": {"input": "03"},
                "program": "2ch Stereo",
            },
        ],
        "order": list(DEFAULT_SCENE_IDS),
    }


def load_scenes() -> dict:
    """Load scene config; create defaults file if missing."""
    if not os.path.isfile(_SCENES_FILE):
        cfg = _default_config()
        save_scenes(cfg)
        return cfg
    try:
        with open(_SCENES_FILE, encoding="utf-8") as fh:
            data = json.load(fh)
    except OSError as exc:
        raise ValueError(f"Scenes file not readable: {_SCENES_FILE}") from exc
    except json.JSONDecodeError as exc:
        raise ValueError(f"Scenes file is invalid JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise ValueError("Scenes file must be a JSON object")
    return normalize_scenes(data)


def save_scenes(cfg: dict) -> None:
    normalized = normalize_scenes(cfg)
    payload = {
        "scenes": normalized["scenes"],
        "order": normalized["order"],
    }
    tmp = _SCENES_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2)
        fh.write("\n")
    os.replace(tmp, _SCENES_FILE)


def normalize_scenes(cfg: dict) -> dict:
    """Validate and return scenes + order."""
    raw_scenes = cfg.get("scenes")
    if not isinstance(raw_scenes, list):
        raise ValueError("scenes must be an array")
    if len(raw_scenes) > MAX_SCENES:
        raise ValueError(f"At most {MAX_SCENES} scenes allowed")
    by_id: dict[str, dict] = {}
    for item in raw_scenes:
        if not isinstance(item, dict):
            continue
        sid = normalize_scene_id(str(item.get("id") or ""))
        if not sid:
            raise ValueError("Each scene needs a lowercase id (letters, digits, _, -)")
        if sid in by_id:
            raise ValueError(f"Duplicate scene id: {sid}")
        label = (item.get("label") or "").strip()
        if not label:
            raise ValueError(f"Scene {sid} requires a label")
        note = (item.get("note") or "").strip()[:80]
        yamaha = item.get("yamaha")
        pioneer = item.get("pioneer")
        if not isinstance(yamaha, dict) or not isinstance(pioneer, dict):
            raise ValueError(f"Scene {sid} requires yamaha and pioneer objects")
        y_in = (yamaha.get("input") or "").strip()
        p_in = (pioneer.get("input") or "").strip()
        if not y_in:
            raise ValueError(f"Scene {sid} requires yamaha.input")
        if not p_in:
            raise ValueError(f"Scene {sid} requires pioneer.input")
        p_code = p_in.zfill(2) if p_in.isdigit() else p_in
        if p_code not in PIONEER_INPUT_LABELS:
            raise ValueError(f"Unknown Pioneer input for scene {sid}: {p_in}")
        program = (item.get("program") or "").strip()
        if program not in VALID_PROGRAMS:
            raise ValueError(f"Scene {sid} program must be 2ch Stereo or 7ch Stereo")
        zone2 = bool(yamaha.get("zone2"))
        yamaha_out: dict = {"input": y_in[:32], "zone2": zone2}
        y_vol = _optional_scene_volume(yamaha.get("volume"))
        if y_vol is not None:
            yamaha_out["volume"] = y_vol
        pioneer_out: dict = {"input": p_code}
        p_vol = _optional_scene_volume(pioneer.get("volume"))
        if p_vol is not None:
            pioneer_out["volume"] = p_vol
        by_id[sid] = {
            "id": sid,
            "label": label[:40],
            "note": note,
            "yamaha": yamaha_out,
            "pioneer": pioneer_out,
            "program": program,
        }
    if not by_id:
        raise ValueError("At least one scene is required")
    order_raw = cfg.get("order")
    order: list[str] = []
    if isinstance(order_raw, list):
        for x in order_raw:
            s = normalize_scene_id(str(x))
            if s and s in by_id and s not in order:
                order.append(s)
    for sid in by_id:
        if sid not in order:
            order.append(sid)
    scenes_out = [by_id[sid] for sid in order]
    return {"scenes": scenes_out, "order": order}


def scenes_api_payload(cfg: dict | None = None) -> dict:
    """Ordered scene list for GET /api/receiver/scenes."""
    data = normalize_scenes(cfg if cfg is not None else load_scenes())
    order = data["order"]
    by_id = {s["id"]: s for s in data["scenes"]}
    scenes = [by_id[sid] for sid in order if sid in by_id]
    return {"scenes": scenes, "order": order}