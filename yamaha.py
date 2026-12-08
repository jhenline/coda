"""Yamaha RX-V673 YNCA client.

Standalone input control. Not used by playback or UP2STREAM.
The receiver accepts one TCP client at a time, so each call opens a short
connection and closes it.
"""

from __future__ import annotations

import json
import os
import re
import socket
import threading
import time

HOST = "192.168.1.66"
PORT = 50000
_ROOT = os.path.dirname(os.path.abspath(__file__))
_ACTIVITIES_FILE = os.path.join(_ROOT, "yamaha_activities.json")
_REMOTE_FILE = os.path.join(_ROOT, "yamaha_remote.json")
CONNECT_TIMEOUT = 3.0
# Stop reading once the receiver goes quiet, but never wait longer than this.
READ_BUDGET = 2.0
READ_IDLE = 0.35

_LINE = re.compile(r"^@(?P<unit>[A-Za-z0-9]+):(?P<func>[A-Za-z0-9_-]+)=(?P<value>.*)$")
_INPUT_CODE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,20}$")
_lock = threading.Lock()


class YamahaError(Exception):
    """Receiver unreachable or command rejected."""


def _pop_lines(buf: bytearray) -> list[str]:
    lines: list[str] = []
    while True:
        cr = buf.find(b"\r")
        lf = buf.find(b"\n")
        if cr < 0 and lf < 0:
            return lines
        if cr < 0 or (lf >= 0 and lf < cr):
            cut = lf
        else:
            cut = cr
        raw = bytes(buf[:cut])
        drop = cut + 1
        if drop < len(buf) and buf[cut] == 13 and buf[drop] == 10:
            drop += 1
        del buf[:drop]
        text = raw.decode("utf-8", errors="replace").strip()
        if text:
            lines.append(text)


def _exchange(commands: list[str], *, require_reply: bool = True) -> list[str]:
    payload = "".join(f"{command}\r\n" for command in commands).encode("ascii")
    lines: list[str] = []
    buf = bytearray()
    try:
        with socket.create_connection((HOST, PORT), timeout=CONNECT_TIMEOUT) as sock:
            sock.settimeout(READ_IDLE)
            sock.sendall(payload)
            deadline = time.monotonic() + READ_BUDGET
            while time.monotonic() < deadline:
                try:
                    chunk = sock.recv(4096)
                except socket.timeout:
                    if lines or buf or not require_reply:
                        break
                    continue
                if not chunk:
                    break
                buf.extend(chunk)
                lines.extend(_pop_lines(buf))
    except TimeoutError as e:
        raise YamahaError("Yamaha receiver timed out") from e
    except OSError as e:
        raise YamahaError(f"Yamaha receiver unreachable: {e}") from e
    tail = bytes(buf).decode("utf-8", errors="replace").strip()
    if tail:
        lines.append(tail)
    if require_reply and not lines:
        raise YamahaError("Yamaha receiver did not respond")
    return lines


def _rows(lines: list[str]) -> list[tuple[str, str, str]]:
    parsed: list[tuple[str, str, str]] = []
    for line in lines:
        match = _LINE.match(line.strip())
        if not match:
            continue
        parsed.append((match.group("unit"), match.group("func"), match.group("value").strip()))
    return parsed


def _inputs_from(rows: list[tuple[str, str, str]]) -> list[dict]:
    inputs: list[dict] = []
    seen: set[str] = set()
    for unit, func, value in rows:
        if unit != "SYS" or not func.startswith("INPNAME"):
            continue
        code = func[len("INPNAME") :]
        if not code or not value or code in seen:
            continue
        seen.add(code)
        inputs.append({"id": code, "name": value})
    return inputs


def _value(rows: list[tuple[str, str, str]], unit: str, func: str) -> str | None:
    found = None
    for row_unit, row_func, value in rows:
        if row_unit == unit and row_func == func and value:
            found = value
    return found


VOL_MIN_DB = -80.5
VOL_MAX_DB = 16.5


def _parse_vol_db(value: str | None) -> float | None:
    text = (value or "").strip()
    if not text or text.lower() in {"mute", "---"}:
        return None
    try:
        raw = float(text)
    except ValueError:
        return None
    if abs(raw) >= 80.6:
        raw = raw / 10.0
    if raw < VOL_MIN_DB - 1 or raw > VOL_MAX_DB + 1:
        return None
    return raw


def _vol_db_to_pct(db: float) -> int:
    span = VOL_MAX_DB - VOL_MIN_DB
    return max(0, min(100, int(round((db - VOL_MIN_DB) / span * 100))))


def _pct_to_vol_db(pct: int) -> float:
    span = VOL_MAX_DB - VOL_MIN_DB
    db = VOL_MIN_DB + max(0, min(100, int(pct))) / 100.0 * span
    return round(db * 2) / 2


def status() -> dict:
    """Power, current input, volume, and the input names configured on the receiver."""
    with _lock:
        lines = _exchange(
            [
                "@MAIN:PWR=?",
                "@MAIN:INP=?",
                "@MAIN:SOUNDPRG=?",
                "@MAIN:VOL=?",
                "@MAIN:MUTE=?",
                "@SYS:INPNAME=?",
            ]
        )
    rows = _rows(lines)
    power = _value(rows, "MAIN", "PWR")
    current = _value(rows, "MAIN", "INP")
    program = _value(rows, "MAIN", "SOUNDPRG")
    volume_db = _parse_vol_db(_value(rows, "MAIN", "VOL"))
    mute_raw = (_value(rows, "MAIN", "MUTE") or "").strip().lower()
    muted = mute_raw.startswith("on") or mute_raw.startswith("att")
    inputs = _inputs_from(rows)
    if current and all(item["id"].upper() != current.upper() for item in inputs):
        inputs.append({"id": current, "name": current})
    return {
        "host": HOST,
        "reachable": True,
        "power": power,
        "input": current,
        "program": program,
        "volume_db": volume_db,
        "volume": None if volume_db is None else _vol_db_to_pct(volume_db),
        "muted": muted,
        "inputs": inputs,
    }


SOUND_PROGRAMS = {
    "2ch stereo": "2ch Stereo",
    "7ch stereo": "7ch Stereo",
}


def set_program(program: str) -> dict:
    """Select 2ch Stereo or 7ch Stereo. Does not change power."""
    canonical = SOUND_PROGRAMS.get((program or "").strip().lower())
    if not canonical:
        raise ValueError("Unknown sound program")
    result: dict | None = None
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                _exchange([f"@MAIN:SOUNDPRG={canonical}"], require_reply=False)
            time.sleep(0.4)
            result = status()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.4)
            continue
        if (result.get("program") or "").lower() == canonical.lower():
            return result
        time.sleep(0.4)
    current = result.get("program") if result else None
    raise YamahaError(f"Yamaha receiver stayed on {current or 'its current program'}") from last_error


def set_mute(on: bool) -> dict:
    """Mute or unmute the main zone. Does not change power."""
    command = f"@MAIN:MUTE={'On' if on else 'Off'}"
    result: dict | None = None
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                _exchange([command], require_reply=False)
            time.sleep(0.25)
            result = status()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.3)
            continue
        if bool(result.get("muted")) == on:
            return result
        if not on and not result.get("muted"):
            return result
        time.sleep(0.3)
    raise YamahaError("Yamaha receiver did not change mute") from last_error


def set_volume(volume: int) -> dict:
    """Set main-zone volume from a 0–100 slider. Does not change power."""
    db = _pct_to_vol_db(volume)
    command = f"@MAIN:VOL={db:.1f}"
    result: dict | None = None
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                _exchange([command], require_reply=False)
            time.sleep(0.25)
            result = status()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.3)
            continue
        current = result.get("volume")
        if current is not None and abs(int(current) - max(0, min(100, int(volume)))) <= 1:
            return result
        time.sleep(0.3)
    raise YamahaError("Yamaha receiver did not change volume") from last_error


def set_power(on: bool) -> dict:
    """Turn the main zone on, or put it and Zone 2 in standby. Confirms the new state."""
    command = "@MAIN:PWR=On" if on else "@MAIN:PWR=Standby"
    result: dict | None = None
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                _exchange([command], require_reply=False)
            time.sleep(1.0 if on else 0.8)
            result = status()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.6)
            continue
        powered = (result.get("power") or "").lower() == "on"
        if powered == on:
            if not on:
                set_zone2_power(False)
            return result
        time.sleep(0.6)
    if on:
        raise YamahaError("Yamaha receiver did not power on") from last_error
    raise YamahaError("Yamaha receiver did not power off") from last_error


def _zone2_power() -> str | None:
    """Zone 2 power state (On, Standby, etc.), or None if unknown."""
    with _lock:
        lines = _exchange(["@ZONE2:PWR=?"])
    return _value(_rows(lines), "ZONE2", "PWR")


def set_zone2_power(on: bool) -> dict:
    """Turn Zone 2 on, or put it in standby. Confirms the new state."""
    command = "@ZONE2:PWR=On" if on else "@ZONE2:PWR=Standby"
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                _exchange([command], require_reply=False)
            time.sleep(1.0 if on else 0.8)
            power = _zone2_power()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.6)
            continue
        powered = (power or "").lower() == "on"
        if powered == on:
            return {"zone2_power": power}
        time.sleep(0.6)
    if on:
        raise YamahaError("Yamaha Zone 2 did not power on") from last_error
    raise YamahaError("Yamaha Zone 2 did not power off") from last_error


def _resolve_input_id(code_or_name: str, state: dict) -> str:
    raw = (code_or_name or "").strip()
    if not raw:
        raise ValueError("Unknown input")
    known = {item["id"].upper(): item["id"] for item in state.get("inputs") or []}
    canonical = known.get(raw.upper())
    if canonical:
        return canonical
    lowered = raw.lower()
    for item in state.get("inputs") or []:
        if (item.get("name") or "").strip().lower() == lowered:
            cid = item.get("id")
            if cid:
                return str(cid)
    raise ValueError(f"Unknown input: {raw}")


def set_input(code: str) -> dict:
    """Select a main-zone input. Powers the zone on first when it is in standby."""
    current = status()
    canonical = _resolve_input_id(code, current)
    power = (current.get("power") or "").lower()
    woke = False
    result = current
    last_error: Exception | None = None
    for _attempt in range(4):
        try:
            with _lock:
                if power != "on" and not woke:
                    # The RX-V673 accepts power-on from standby and sends no reply.
                    _exchange(["@MAIN:PWR=On"], require_reply=False)
                    woke = True
                    time.sleep(1.0)
                lines = _exchange([f"@MAIN:INP={canonical}"], require_reply=False)
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.8)
            continue
        reported = _value(_rows(lines), "MAIN", "INP")
        try:
            result = status()
        except YamahaError as exc:
            last_error = exc
            time.sleep(0.8)
            continue
        powered = (result.get("power") or "").lower() == "on"
        selected = (result.get("input") or "").upper() == canonical.upper()
        if powered and selected:
            if reported:
                result["input"] = reported
            return result
        time.sleep(0.8)
    if (result.get("power") or "").lower() != "on":
        raise YamahaError("Yamaha receiver did not power on") from last_error
    raise YamahaError(f"Yamaha receiver stayed on {result.get('input')}")


def _four_stream_input_id(state: dict) -> str | None:
    for item in state.get("inputs") or []:
        if (item.get("name") or "").strip() == "4Stream":
            raw = item.get("id")
            if raw:
                return str(raw)
    return None


def _input_display_name(state: dict) -> str | None:
    current = (state.get("input") or "").upper()
    if not current:
        return None
    for inp in state.get("inputs") or []:
        if (inp.get("id") or "").upper() == current:
            return inp.get("name") or inp.get("id")
    return state.get("input")


def _default_remote_config() -> dict:
    return {"inputs": {}, "order": []}


def _migrate_activities_to_remote_config() -> dict | None:
    if not os.path.isfile(_ACTIVITIES_FILE):
        return None
    try:
        activities = load_activities()
        state = status()
    except (YamahaError, ValueError):
        return None
    inputs: dict[str, dict] = {}
    order: list[str] = []
    for act in activities:
        if act.get("power") is False:
            continue
        raw_input = act.get("input")
        if raw_input is None or not str(raw_input).strip():
            continue
        try:
            iid = _resolve_input_id(str(raw_input), state)
        except ValueError:
            continue
        entry: dict = {"label": act.get("label"), "visible": True}
        if act.get("volume") is not None:
            entry["volume"] = int(act["volume"])
        inputs[iid] = entry
        if iid not in order:
            order.append(iid)
    if not inputs:
        return None
    return {"inputs": inputs, "order": order}


def load_remote_config() -> dict:
    """Living-room button overrides (labels, visibility, default volume, order)."""
    if not os.path.isfile(_REMOTE_FILE):
        migrated = _migrate_activities_to_remote_config()
        if migrated:
            save_remote_config(migrated)
            return migrated
        return _default_remote_config()
    try:
        with open(_REMOTE_FILE, encoding="utf-8") as fh:
            data = json.load(fh)
    except OSError as exc:
        raise YamahaError(f"Remote config not readable: {_REMOTE_FILE}") from exc
    except json.JSONDecodeError as exc:
        raise YamahaError(f"Remote config is invalid JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise YamahaError("Remote config must be a JSON object")
    inputs = data.get("inputs")
    order = data.get("order")
    if inputs is not None and not isinstance(inputs, dict):
        raise YamahaError("Remote config inputs must be an object")
    if order is not None and not isinstance(order, list):
        raise YamahaError("Remote config order must be an array")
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


def _merge_remote_layout(state: dict, cfg: dict) -> dict:
    overrides = cfg.get("inputs") or {}
    order: list[str] = list(cfg.get("order") or [])
    current = (state.get("input") or "").upper()
    all_inputs: list[dict] = []
    for inp in state.get("inputs") or []:
        iid = inp.get("id")
        if not iid:
            continue
        iid = str(iid)
        ov = overrides.get(iid) if isinstance(overrides.get(iid), dict) else {}
        receiver_name = (inp.get("name") or iid).strip()
        custom_label = (ov.get("label") or "").strip()
        label = custom_label or receiver_name
        visible = ov.get("visible") if "visible" in ov else True
        vol = ov.get("volume")
        entry = {
            "id": iid,
            "receiver_name": receiver_name,
            "label": label,
            "visible": bool(visible),
            "volume": int(vol) if vol is not None else None,
            "selected": iid.upper() == current,
        }
        all_inputs.append(entry)
    if order:
        rank = {iid: idx for idx, iid in enumerate(order)}

        def sort_key(item: dict) -> tuple:
            iid = item["id"]
            if iid in rank:
                return (0, rank[iid])
            return (1, item["label"].lower())

        all_inputs.sort(key=sort_key)
    else:
        all_inputs.sort(key=lambda item: item["label"].lower())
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
        "input_name": selected_label or _input_display_name(state),
        "config": {"inputs": overrides, "order": order},
    }


def remote_layout() -> dict:
    """Merged living-room remote: live receiver status plus button metadata."""
    cfg = load_remote_config()
    state = status()
    return _merge_remote_layout(state, cfg)


def select_remote_input(input_id: str, volume: int | None = None) -> dict:
    """Power on, select input, apply optional default volume from arg or config."""
    code = (input_id or "").strip()
    if not code:
        raise ValueError("Unknown input")
    cfg = load_remote_config()
    ov = cfg.get("inputs", {}).get(code, {})
    if not isinstance(ov, dict):
        ov = {}
    vol = volume if volume is not None else ov.get("volume")
    state = set_input(code)
    if vol is not None:
        state = set_volume(int(vol))
    return state


def load_activities() -> list[dict]:
    """Configured living-room activity buttons (id, label, input, volume, program, power)."""
    try:
        with open(_ACTIVITIES_FILE, encoding="utf-8") as fh:
            data = json.load(fh)
    except OSError as exc:
        raise YamahaError(f"Activities file not readable: {_ACTIVITIES_FILE}") from exc
    except json.JSONDecodeError as exc:
        raise YamahaError(f"Activities file is invalid JSON: {exc}") from exc
    activities = data.get("activities")
    if not isinstance(activities, list):
        raise YamahaError("Activities file must contain an activities array")
    out: list[dict] = []
    for item in activities:
        if not isinstance(item, dict):
            continue
        aid = (item.get("id") or "").strip()
        label = (item.get("label") or "").strip()
        if not aid or not label:
            continue
        out.append({**item, "id": aid, "label": label})
    return out


def apply_activity(activity_id: str) -> dict:
    """Run a configured activity: power, input, volume, and optional sound program."""
    aid = (activity_id or "").strip()
    if not aid:
        raise ValueError("Unknown activity")
    activity = next((item for item in load_activities() if item["id"] == aid), None)
    if not activity:
        raise ValueError("Unknown activity")

    if activity.get("power") is False:
        return set_power(False)

    state = status()
    if (state.get("power") or "").lower() != "on":
        state = set_power(True)

    raw_input = activity.get("input")
    if raw_input is not None and str(raw_input).strip():
        inp = _resolve_input_id(str(raw_input), state)
        state = set_input(inp)

    if "volume" in activity and activity.get("volume") is not None:
        state = set_volume(int(activity["volume"]))

    raw_program = activity.get("program")
    if raw_program is not None and str(raw_program).strip():
        state = set_program(str(raw_program))

    return state


def prepare_for_house_streaming() -> dict:
    """Power on, select 4Stream, set 2ch Stereo for house UP2STREAM output."""
    current = status()
    if (current.get("power") or "").lower() != "on":
        current = set_power(True)

    stream_in = _four_stream_input_id(current)
    if stream_in and (current.get("input") or "").upper() != stream_in.upper():
        current = set_input(stream_in)

    canonical_2ch = SOUND_PROGRAMS["2ch stereo"]
    if (current.get("program") or "").lower() != canonical_2ch.lower():
        current = set_program("2ch stereo")

    return current
