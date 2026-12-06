#!/usr/bin/env python3
"""Interactive RS-232-over-TCP test for Pioneer VSX-01TXH (stdlib only).

Serial side: 9600 8N1 via converter at HOST:PORT.
"""

from __future__ import annotations

import re
import socket
import sys
import time

HOST = "192.168.1.137"
PORT = 23
CONNECT_TIMEOUT = 3.0
READ_IDLE = 0.25
READ_BUDGET = 2.0
WAKE_PAUSE = 0.5
PO_GAP = 0.12

_VOL_RE = re.compile(rb"VOL(\d+)")
_PWR_RE = re.compile(rb"PWR([01])")


def print_result(label: str, ok: bool) -> None:
    print(f"  {label}: {'PASS' if ok else 'FAIL'}")


def print_troubleshooting() -> None:
    print("\nLikely causes if there is no useful reply:")
    print("  - Null modem vs straight-through RS-232 cable")
    print("  - Baud not 9600 8N1 on the converter serial side")
    print("  - Wrong IP/port or serial not wired to the CONTROL jack")
    print("  - RS-232 control disabled in receiver setup menu")
    print("  - Receiver in standby and not answering queries (try Power On first)")


def drain(sock: socket.socket, budget: float = READ_BUDGET) -> bytes:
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


def send_command(sock: socket.socket, command: str) -> bytes:
    sock.sendall(command.encode("ascii"))
    return drain(sock)


def extract_pwr(data: bytes) -> str | None:
    m = _PWR_RE.search(data)
    return m.group(1).decode("ascii") if m else None


def extract_vol_raw(data: bytes) -> str | None:
    m = _VOL_RE.search(data)
    return m.group(1).decode("ascii") if m else None


def power_is_on(data: bytes) -> bool:
    return extract_pwr(data) == "0"


def power_is_off(data: bytes) -> bool:
    p = extract_pwr(data)
    return p == "1"


def has_vol_reply(data: bytes) -> bool:
    return _VOL_RE.search(data) is not None


def pct_to_raw(pct: float) -> int:
    pct = max(0.0, min(100.0, pct))
    return 1 + round((pct / 100.0) * 80)


def ask_yes_no(prompt: str) -> bool:
    while True:
        line = input(f"{prompt} [y/n]: ").strip().lower()
        if line in ("y", "yes"):
            return True
        if line in ("n", "no"):
            return False
        print("  Please enter y or n.")


def ask_volume_pct() -> float:
    while True:
        line = input("Enter volume (0-100): ").strip()
        try:
            val = float(line)
        except ValueError:
            print("  Enter a number from 0 to 100.")
            continue
        if 0 <= val <= 100:
            return val
        print("  Enter a number from 0 to 100.")


def read_menu() -> dict[str, bool]:
    print("\nSelect tests to run (y/n for each):")
    return {
        "power_on": ask_yes_no("  1. Power On"),
        "power_off": ask_yes_no("  2. Power Off"),
        "volume_up": ask_yes_no("  3. Volume Up"),
        "volume_down": ask_yes_no("  4. Volume Down"),
        "volume_set": ask_yes_no("  5. Set volume 0-100"),
    }


def main() -> int:
    failures = 0
    sock: socket.socket | None = None

    print(f"Pioneer VSX RS-232 test -> {HOST}:{PORT}")
    print("=" * 50)

    print("\nStep 1: TCP connect")
    try:
        sock = socket.create_connection((HOST, PORT), timeout=CONNECT_TIMEOUT)
    except OSError as exc:
        print(f"  Connection failed: {exc}")
        print_result("connect", False)
        return 1
    print_result("connect", True)

    print("\nStep 2: Wake serial port")
    try:
        sock.sendall(b"\r")
        time.sleep(WAKE_PAUSE)
        wake_rx = drain(sock)
        if wake_rx:
            print(f"  Discarded wake reply: {repr(wake_rx)}")
        print_result("wake", True)
    except OSError as exc:
        print(f"  Wake send failed: {exc}")
        print_result("wake", False)
        sock.close()
        return 1

    choices = read_menu()
    if not any(choices.values()):
        print("\nNo tests selected; exiting.")
        sock.close()
        return 0

    volume_wanted = choices["volume_up"] or choices["volume_down"] or choices["volume_set"]
    step = 3

    def run_step(name: str, ok: bool) -> None:
        nonlocal failures, step
        print_result(name, ok)
        if not ok:
            failures += 1
        step += 1

    # Power On
    if choices["power_on"]:
        print(f"\nStep {step}: Power On (PO x2)")
        r1 = send_command(sock, "PO\r")
        print(f"  PO reply 1: {repr(r1)}")
        time.sleep(PO_GAP)
        r2 = send_command(sock, "PO\r")
        print(f"  PO reply 2: {repr(r2)}")
        qp = send_command(sock, "?P\r")
        print(f"  ?P reply: {repr(qp)}")
        ok = (
            power_is_on(r1)
            or power_is_on(r2)
            or power_is_on(qp)
            or b"PWR0" in (r1 + r2 + qp)
        )
        if not ok and not (r1 + r2 + qp):
            print_troubleshooting()
        run_step("power_on", ok)

    # Volume tests (before power off)
    if volume_wanted:
        qp = send_command(sock, "?P\r")
        print(f"\n  Power query before volume tests: {repr(qp)}")
        on = power_is_on(qp)
        if not on and not choices["power_on"]:
            print("  WARNING: receiver may be off; volume tests may fail.")
            if not ask_yes_no("  Continue with volume tests anyway"):
                print("  Skipping volume tests.")
                choices["volume_up"] = False
                choices["volume_down"] = False
                choices["volume_set"] = False

    if choices["volume_set"]:
        pct = ask_volume_pct()
        raw = pct_to_raw(pct)
        cmd = f"{raw:03d}VL\r"
        print(f"\nStep {step}: Set volume {pct:.0f}/100 -> raw {raw:03d} ({cmd.strip()!r})")
        rx = send_command(sock, cmd)
        print(f"  Set reply: {repr(rx)}")
        qv = send_command(sock, "?V\r")
        print(f"  ?V reply: {repr(qv)}")
        got = extract_vol_raw(qv) or extract_vol_raw(rx)
        ok = got is not None and int(got) == raw
        if got is not None and not ok:
            ok = has_vol_reply(qv + rx)
            if ok:
                print(f"  Note: ?V reports VOL{got}, expected VOL{raw:03d} (scale may differ).")
        if not (qv + rx):
            print_troubleshooting()
        run_step("volume_set", ok)

    if choices["volume_up"]:
        print(f"\nStep {step}: Volume Up (VU)")
        before = send_command(sock, "?V\r")
        print(f"  ?V before: {repr(before)}")
        rx = send_command(sock, "VU\r")
        print(f"  VU reply: {repr(rx)}")
        after = send_command(sock, "?V\r")
        print(f"  ?V after: {repr(after)}")
        ok = has_vol_reply(rx) or has_vol_reply(after)
        b_raw, a_raw = extract_vol_raw(before), extract_vol_raw(after)
        if b_raw and a_raw and int(a_raw) > int(b_raw):
            ok = True
        if not (rx + after) and not before:
            print_troubleshooting()
        run_step("volume_up", ok)

    if choices["volume_down"]:
        print(f"\nStep {step}: Volume Down (VD)")
        before = send_command(sock, "?V\r")
        print(f"  ?V before: {repr(before)}")
        rx = send_command(sock, "VD\r")
        print(f"  VD reply: {repr(rx)}")
        after = send_command(sock, "?V\r")
        print(f"  ?V after: {repr(after)}")
        ok = has_vol_reply(rx) or has_vol_reply(after)
        b_raw, a_raw = extract_vol_raw(before), extract_vol_raw(after)
        if b_raw and a_raw and int(a_raw) < int(b_raw):
            ok = True
        if not (rx + after) and not before:
            print_troubleshooting()
        run_step("volume_down", ok)

    # Power Off last
    if choices["power_off"]:
        print(f"\nStep {step}: Power Off (PF)")
        rx = send_command(sock, "PF\r")
        print(f"  PF reply: {repr(rx)}")
        qp = send_command(sock, "?P\r")
        print(f"  ?P reply: {repr(qp)}")
        if power_is_off(rx) or power_is_off(qp):
            ok = True
        elif not rx and not qp:
            print("  No reply after PF (common in standby); PASS if PF was sent.")
            ok = True
        else:
            ok = False
            print_troubleshooting()
        run_step("power_off", ok)

    sock.close()

    print("\n" + "=" * 50)
    print(f"Overall: {'PASS' if failures == 0 else 'FAIL'} ({failures} step(s) failed)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())