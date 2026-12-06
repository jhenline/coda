"""Pioneer VSX-01TXH RS-232 client (TCP serial bridge).

One short-lived TCP session per operation; serialized with a process lock.

There is no published RS-232 sheet for the VSX-01TXH (the user manual only
documents MCACC export to a PC). This model accepts the same Pioneer ASCII
commands as the VSX-9130TXH / SC-09TX family (9600 8N1, CR-terminated).

Input select: ``NNFN`` (e.g. ``04FN`` DVD); query ``?F`` → ``FN04``.
"""

from __future__ import annotations

import os
import re
import socket
import threading
import time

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

# VSX-01TXH: verified on hardware (omit unsupported generic-list inputs).
# Coda button labels; RS-232 codes from ?F after NNFN.
PIONEER_INPUTS: tuple[tuple[str, str], ...] = (
    ("01", "CD Changer"),
    ("16", "Tascam 1"),
    ("30", "Up2Stream"),
    ("04", "Minidisc"),
    ("03", "Zone 2 In"),
)

_INPUT_LABELS = {code: label for code, label in PIONEER_INPUTS}

_lock = threading.Lock()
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


def status(*, wake: bool = True) -> dict:
    """Query power, input, and volume. May raise PioneerError if the TCP bridge is down."""
    with _lock:
        data = _exchange(list(_STATUS_POLL), wake=wake)
    return _status_from_data(data)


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
            _exchange(["PO\r"], wake=True)
            time.sleep(PO_GAP)
            data = _exchange(["PO\r", *_STATUS_POLL], wake=False)
        else:
            data = _exchange(["PF\r"], wake=False)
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
    if _pwr_off(data):
        pass
    return {
        **base,
        "power": "Standby",
        "volume": None,
        "volume_raw": None,
        "volume_db": None,
        "input": None,
        "input_label": None,
        "inputs": inputs_catalog(),
    }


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

