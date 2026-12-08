#!/usr/bin/env python3
"""Print current Pioneer main-zone input. Use with Approach A: select a source on the front panel, then run this."""

from __future__ import annotations

import json
import sys

from pioneer import PioneerError, status


def main() -> int:
    try:
        st = status(wake=False)
    except PioneerError as exc:
        print(str(exc), file=sys.stderr)
        return 1
    print(
        json.dumps(
            {
                "power": st.get("power"),
                "input": st.get("input"),
                "input_label": st.get("input_label"),
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())