#!/usr/bin/env python3
"""Check the built site before it ships.

Every local asset the home page references has to exist, and the files Pages
needs at the root have to be there. Catches a build copied without its media.
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
REQUIRED = ["index.html", "_headers", "robots.txt", "manifest.webmanifest"]

def main() -> int:
    missing_required = [f for f in REQUIRED if not (ROOT / f).exists()]
    for f in missing_required:
        print(f"missing required file: {f}")

    html = (ROOT / "index.html").read_text(encoding="utf-8", errors="replace")
    refs = set()
    for attr in ("src", "href"):
        for m in re.finditer(attr + r'="(/[^"#?]+)"', html):
            ref = m.group(1)
            if ref.startswith("//"):
                continue
            refs.add(ref)

    missing_refs = []
    for ref in sorted(refs):
        path = ROOT / ref.lstrip("/")
        if not path.exists():
            missing_refs.append(ref)
    for ref in missing_refs:
        print(f"missing asset referenced by index.html: {ref}")

    print(f"checked {len(refs)} local references, {len(missing_required)} required files missing, "
          f"{len(missing_refs)} broken references")
    return 1 if (missing_required or missing_refs) else 0

if __name__ == "__main__":
    sys.exit(main())
