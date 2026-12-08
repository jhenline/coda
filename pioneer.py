"""Pioneer VSX-01TXH RS-232 client (TCP serial bridge).

One short-lived TCP session per operation; serialized with a process lock.

There is no published RS-232 sheet for the VSX-01TXH (the user manual only
documents MCACC export to a PC). This model accepts the same Pioneer ASCII
commands as the VSX-9130TXH / SC-09TX family (9600 8N1, CR-terminated).

Input select: ``NNFN`` (e.g. ``04FN`` DVD); query ``?F`` → ``FN04``.
"""

from __future__ import annotations

import json
import os
import re
import socket
import threading
import time

_ROOT = os.path.dirname(os.path.abspath(__file__))
_REMOTE_FILE = os.path.join(_ROOT, "pioneer_remote.json")

HOST = os.environ.get("PIONEER_HOST", "192.168.1.137")
PORT = int(os.environ.get("PIONEER_PORT", "23"))
CONNECT_TIMEOUT = 3.0
READ_IDLE = 0.25
READ_BUDGET = 2.0
WAKE_PAUSE = 0.5
PO_GAP = 0.12

_VOL_RE = re.compile(rb"VOL(\d+)")
_PWR_RE = re.compile(rb"PWR([01])")
_FN_RE = re.compile(rb"FN(\d+)")

_STATUS_POLL: tuple[str, ...] = ("?P\r", "?F\r", "?V\r")

# RS-232 FN codes and Pioneer factory names (2010 AVR chart + VSX-01TXH extras).
# ``receiver_name`` in the UI; customize button text in pioneer_remote.json.
# Third tuple field: shown on remote grid by default when no override.
PIONEER_INPUT_CATALOG: tuple[tuple[str, str, bool], ...] = (
    ("00", "Phono", False),
    ("01", "CD", True),
    ("02", "Tuner", False),
    ("03", "CD-R/Tape", True),
    ("04", "DVD", True),
    ("05", "TV/SAT", True),
    ("06", "SAT/CBL", False),
    ("10", "VIDEO 1", False),
    ("12", "MULTI CH IN", False),
    ("14", "VIDEO 2", False),
    ("15", "DVR/BDR", True),
    ("16", "DVR 2", True),
    ("17", "iPod/USB", True),
    ("19", "HDMI 1", True),
    ("20", "HDMI 2", True),
    ("21", "HDMI 3", True),
    ("22", "HDMI 4", False),
    ("23", "HDMI 5", False),
    ("25", "BD", True),
    ("26", "Internet Radio", False),
    ("27", "SIRIUS", False),
    ("30", "Input 30", True),
    ("31", "HDMI (cycle)", False),
    ("33", "Adapter Port", False),
)

PIONEER_INPUTS: tuple[tuple[str, str], ...] = tuple(
    (code, name) for code, name, _ in PIONEER_INPUT_CATALOG
)

_INPUT_LABELS = {code: name for code, name, _ in PIONEER_INPUT_CATALOG}

_lock = threading.Lock()

# Any serial traffic while the VSX-01TXH is in standby (even a bare ``?P``)
# powers the main zone back on. After Coda sends ``PF`` we therefore stop
# talking to the receiver and report Standby from this flag until Coda powers
# it on again. Persisted so a restart does not wake the receiver with a query.
_STANDBY_FILE = os.path.join(_ROOT, "cache", "pioneer_standby")


def _standby_assumed() -> bool:
    return os.path.isfile(_STANDBY_FILE)


def _set_standby_assumed(on: bool) -> None:
    try:
        if on:
            os.makedirs(os.path.dirname(_STANDBY_FILE), exist_ok=True)
            with open(_STANDBY_FILE, "w", encoding="utf-8") as fh:
                fh.write(f"{time.time():.0f}\n")
        elif os.path.isfile(_STANDBY_FILE):
            os.remove(_STANDBY_FILE)
    except OSError:
        pass
_last_io_at = 0.0
WAKE_COOLDOWN_SECS = 20.0


class PioneerError(Exception):
    """Receiver unreachable or command failed."""


def _drain(sock: socket.socket, budget: float = READ_BUDGET) -> bytes:
    sock.settimeout(READ_IDLE)
    chunks: list[bytes] = []
    deadline = time.monotonic() + budget
    idle_deadline = deadline
    while time.monotonic() < idle_deadline:
        try:
            data = sock.recv(4096)
        except socket.timeout:
            if chunks:
                break
            continue
        if not data:
            break
        chunks.append(data)
        idle_deadline = min(time.monotonic() + READ_IDLE, deadline)
    return b"".join(chunks)


def _wake(sock: socket.socket) -> None:
    sock.sendall(b"\r")
    time.sleep(WAKE_PAUSE)
    _drain(sock)


def _needs_wake() -> bool:
    return time.monotonic() - _last_io_at > WAKE_COOLDOWN_SECS


def _exchange(commands: list[str], *, wake: bool | None = None) -> bytes:
    global _last_io_at
    if wake is None:
        wake = _needs_wake()
    out = bytearray()
    try:
        with socket.create_connection((HOST, PORT), timeout=CONNECT_TIMEOUT) as sock:
            if wake:
                _wake(sock)
            for index, command in enumerate(commands):
                if index:
                    time.sleep(0.1)
                sock.sendall(command.encode("ascii"))
                out.extend(_drain(sock))
    except OSError as exc:
        raise PioneerError(f"Pioneer receiver unreachable: {exc}") from exc
    _last_io_at = time.monotonic()
    return bytes(out)


def _pwr_on(data: bytes) -> bool:
    m = _PWR_RE.search(data)
    return m is not None and m.group(1) == b"0"


def _pwr_off(data: bytes) -> bool:
    m = _PWR_RE.search(data)
    return m is not None and m.group(1) == b"1"


def inputs_catalog() -> list[dict[str, str]]:
    return [{"id": code, "label": label} for code, label in PIONEER_INPUTS]


def _input_code(data: bytes) -> str | None:
    matches = _FN_RE.findall(data)
    if not matches:
        return None
    return matches[-1].decode("ascii")


def input_label(code: str | None) -> str | None:
    if not code:
        return None
    return _INPUT_LABELS.get(code.zfill(2)[-2:], code)


def _vol_raw(data: bytes) -> int | None:
    m = _VOL_RE.search(data)
    if not m:
        return None
    try:
        return int(m.group(1))
    except ValueError:
        return None


# VSX-01TXH-style scale: raw 1 ≈ −80 dB, raw 81 ≈ 0 dB (see raw_to_db).
VOL_RAW_MIN = 1
VOL_RAW_REF = 81


def pct_to_raw(pct: float) -> int:
    pct = max(0.0, min(100.0, pct))
    span = VOL_RAW_REF - VOL_RAW_MIN
    return VOL_RAW_MIN + round((pct / 100.0) * span)


def raw_to_pct(raw: int) -> int:
    raw = max(VOL_RAW_MIN, raw)
    span = VOL_RAW_REF - VOL_RAW_MIN
    if raw <= VOL_RAW_REF:
        return max(0, min(100, round((raw - VOL_RAW_MIN) / span * 100)))
    return 100


def raw_to_db(raw: int) -> float:
    """Approximate main-zone dB for TXH-era receivers (e.g. VOL49 → −32 dB)."""
    return float(raw - 81)


def pct_to_db(pct: float) -> float:
    return raw_to_db(pct_to_raw(pct))


def _status_from_data(data: bytes) -> dict:
    power = _power_label(data)
    raw = _vol_raw(data)
    volume = raw_to_pct(raw) if raw is not None else None
    inp = _input_code(data)
    return {
        "host": HOST,
        "port": PORT,
        "reachable": True,
        "power": power,
        "volume": volume,
        "volume_raw": raw,
        "volume_db": raw_to_db(raw) if raw is not None else None,
        "input": inp,
        "input_label": input_label(inp),
        "inputs": inputs_catalog(),
    }


def _power_label(data: bytes) -> str | None:
    if _pwr_on(data):
        return "On"
    if _pwr_off(data):
        return "Standby"
    # Volume replies omit PWR; if we have a level the main zone is on.
    if _vol_raw(data) is not None:
        return "On"
    return None


def status(*, wake: bool = False) -> dict:
    """Query power, input, and volume. May raise PioneerError if the TCP bridge is down.

    No wake CR by default: on the VSX-01TXH a bare CR while in standby powers the
    main zone back on, so a status refresh right after ``PF`` undid the power-off.
    Once Coda has powered it off, no query is sent at all (see ``_standby_assumed``).
    """
    if _standby_assumed():
        return _standby_status()
    with _lock:
        data = _exchange(list(_STATUS_POLL), wake=wake)
    return _status_from_data(data)


def _standby_status() -> dict:
    return {
        "host": HOST,
        "port": PORT,
        "reachable": True,
        "power": "Standby",
        "power_assumed": True,
        "volume": None,
        "volume_raw": None,
        "volume_db": None,
        "input": None,
        "input_label": None,
        "inputs": inputs_catalog(),
    }


def _ensure_main_zone_on(*, wake: bool = False) -> None:
    """Raise if the main zone is in standby/off (used before input/volume commands)."""
    data = _exchange(["?P\r"], wake=wake)
    if _pwr_on(data):
        return
    if _pwr_off(data):
        raise PioneerError("Pioneer receiver must be on — use Power first")
    if _vol_raw(data) is not None:
        return
    raise PioneerError("Pioneer receiver must be on — use Power first")


def set_power(on: bool) -> dict:
    with _lock:
        if on:
            _set_standby_assumed(False)
            _exchange(["PO\r"], wake=True)
            time.sleep(PO_GAP)
            data = _exchange(["PO\r", *_STATUS_POLL], wake=False)
        else:
            data = _exchange(["PF\r"], wake=False)
            _set_standby_assumed(True)
            time.sleep(0.2)
    base = {
        "host": HOST,
        "port": PORT,
        "reachable": True,
    }
    if on:
        if not _pwr_on(data):
            raise PioneerError("Pioneer receiver did not power on")
        return {**base, **_status_from_data(data)}
    return _standby_status()


def set_input(input_id: str) -> dict:
    digits = re.sub(r"\D", "", input_id or "")
    if not digits:
        raise PioneerError("Invalid Pioneer input code")
    code = digits.zfill(2)[-2:]
    if code not in _INPUT_LABELS:
        raise PioneerError(f"Unknown Pioneer input code {code}")
    with _lock:
        _ensure_main_zone_on(wake=False)
        data = _exchange([f"{code}FN\r", *_STATUS_POLL], wake=False)
    st = _status_from_data(data)
    got = _input_code(data)
    if got is None or got.zfill(2) != code.zfill(2):
        raise PioneerError(f"Pioneer receiver did not switch to input {code}")
    return st


def set_volume(volume: int) -> dict:
    pct = max(0, min(100, int(volume)))
    raw = pct_to_raw(pct)
    with _lock:
        _ensure_main_zone_on(wake=False)
        data = _exchange([f"{raw:03d}VL\r", "?V\r"], wake=False)
    st = _status_from_data(data)
    if _pwr_off(data):
        raise PioneerError("Pioneer receiver must be on to set volume")
    if st.get("volume") is None:
        raise PioneerError("Pioneer receiver did not report volume")
    return st


def nudge_volume(delta: int) -> dict:
    """One or more ``VU`` / ``VD`` steps (0.5 dB each on the Pioneer scale)."""
    steps = int(delta)
    if steps == 0:
        return status(wake=False)
    if abs(steps) > 15:
        raise PioneerError("delta must be between -15 and 15")
    cmd = "VU\r" if steps > 0 else "VD\r"
    commands = [cmd] * abs(steps)
    commands.append("?V\r")
    with _lock:
        _ensure_main_zone_on(wake=False)
        data = _exchange(commands, wake=False)
    st = _status_from_data(data)
    if st.get("volume") is None:
        raise PioneerError("Pioneer receiver did not report volume")
    return st


def _default_remote_config() -> dict:
    order = [code for code, _, _ in PIONEER_INPUT_CATALOG]
    inputs = {
        code: {"visible": visible}
        for code, _, visible in PIONEER_INPUT_CATALOG
        if not visible
    }
    return {"inputs": inputs, "order": order}


def load_remote_config() -> dict:
    """Button overrides (labels, visibility, default volume, order)."""
    if not os.path.isfile(_REMOTE_FILE):
        return _default_remote_config()
    try:
        with open(_REMOTE_FILE, encoding="utf-8") as fh:
            data = json.load(fh)
    except OSError as exc:
        raise PioneerError(f"Remote config not readable: {_REMOTE_FILE}") from exc
    except json.JSONDecodeError as exc:
        raise PioneerError(f"Remote config is invalid JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise PioneerError("Remote config must be a JSON object")
    inputs = data.get("inputs")
    order = data.get("order")
    if inputs is not None and not isinstance(inputs, dict):
        raise PioneerError("Remote config inputs must be an object")
    if order is not None and not isinstance(order, list):
        raise PioneerError("Remote config order must be an array")
    return {
        "inputs": inputs if isinstance(inputs, dict) else {},
        "order": [str(x) for x in order] if isinstance(order, list) else [],
    }


def save_remote_config(cfg: dict) -> None:
    inputs = cfg.get("inputs")
    order = cfg.get("order")
    if not isinstance(inputs, dict):
        raise ValueError("inputs must be an object")
    if not isinstance(order, list):
        raise ValueError("order must be an array")
    payload = {
        "inputs": inputs,
        "order": [str(x) for x in order],
    }
    tmp = _REMOTE_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2)
        fh.write("\n")
    os.replace(tmp, _REMOTE_FILE)


def _norm_input_id(code: str | None) -> str:
    if not code:
        return ""
    digits = re.sub(r"\D", "", code)
    if not digits:
        return ""
    return digits.zfill(2)[-2:]


def _merge_remote_layout(state: dict, cfg: dict) -> dict:
    overrides = cfg.get("inputs") or {}
    order: list[str] = list(cfg.get("order") or [])
    current = _norm_input_id(state.get("input"))
    all_inputs: list[dict] = []
    for code, receiver_name, default_visible in PIONEER_INPUT_CATALOG:
        iid = _norm_input_id(code)
        ov = overrides.get(iid) if isinstance(overrides.get(iid), dict) else {}
        if overrides.get(code) and not ov:
            ov = overrides.get(code) if isinstance(overrides.get(code), dict) else {}
        custom_label = (ov.get("label") or "").strip()
        label = custom_label or receiver_name
        if "visible" in ov:
            visible = bool(ov["visible"])
        else:
            visible = default_visible
        vol = ov.get("volume")
        entry = {
            "id": iid,
            "receiver_name": receiver_name,
            "label": label,
            "visible": bool(visible),
            "volume": int(vol) if vol is not None else None,
            "selected": iid == current,
        }
        all_inputs.append(entry)
    if order:
        rank = {_norm_input_id(iid): idx for idx, iid in enumerate(order)}

        def sort_key(item: dict) -> tuple:
            iid = item["id"]
            if iid in rank:
                return (0, rank[iid])
            return (1, item["label"].lower())

        all_inputs.sort(key=sort_key)
    visible_buttons = [item for item in all_inputs if item["visible"]]
    selected_label = None
    for item in all_inputs:
        if item["selected"]:
            selected_label = item["label"]
            break
    return {
        **state,
        "buttons": visible_buttons,
        "all_inputs": all_inputs,
        "input_name": selected_label or state.get("input_label"),
        "config": {"inputs": overrides, "order": order},
    }


def remote_layout() -> dict:
    """Merged remote: live status plus button metadata."""
    cfg = load_remote_config()
    state = status()
    return _merge_remote_layout(state, cfg)


def remote_layout_from_config(cfg: dict) -> dict:
    """Merged layout without querying the receiver (unreachable / offline UI)."""
    state = {
        "host": HOST,
        "port": PORT,
        "reachable": False,
        "power": None,
        "volume": None,
        "volume_raw": None,
        "volume_db": None,
        "input": None,
        "input_label": None,
    }
    return _merge_remote_layout(state, cfg)


def select_remote_input(input_id: str, volume: int | None = None) -> dict:
    """Power on, select input, apply optional default volume from arg or config."""
    code = _norm_input_id(input_id)
    if not code or code not in _INPUT_LABELS:
        raise ValueError("Unknown input")
    cfg = load_remote_config()
    ov = cfg.get("inputs", {}).get(code, {})
    if not isinstance(ov, dict):
        ov = {}
    vol = volume if volume is not None else ov.get("volume")
    st = status(wake=False)
    if (st.get("power") or "").lower() != "on":
        st = set_power(True)
    st = set_input(code)
    if vol is not None:
        st = set_volume(int(vol))
    return _merge_remote_layout(st, cfg)

