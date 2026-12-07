#!/usr/bin/env python3
"""Refresh badge inventory and gallery from root badges/*.png."""
from pathlib import Path
import html
import json
import re
import struct

root = Path(__file__).resolve().parents[1]
assets = root / "badges"
manifest = assets / "badges.json"
gallery = root / "visuals" / "badges" / "index.html"
previous = {b["id"]: b for b in json.loads(manifest.read_text())}
entries = []
for path in sorted(assets.glob("*.png")):
    if not re.fullmatch(r"[A-Z][0-9]{2}", path.stem):
        continue
    with path.open("rb") as f:
        header = f.read(24)
    if len(header) != 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError(f"Invalid PNG: {path}")
    width, height = struct.unpack(">II", header[16:24])
    if width != height or width == 0:
        raise ValueError(f"Badge must be square: {path}")
    entries.append(previous.get(path.stem, {"id": path.stem, "alt": f"Badge {path.stem}", "provenance": "Unspecified"}))
cards = []
for b in entries:
    i = b["id"]
    alt = html.escape(b["alt"], quote=True)
    url = f"https://focused-research.now/badges/{i}.png"
    cards.append(f'<figure class="badge-item" hidden><a href="{url}"><img class="badge" src="{url}" alt="{alt}" width="112" height="112"></a><figcaption>{i}</figcaption></figure>')
page = gallery.read_text()
start, end = "<!-- BEGIN BADGES -->", "<!-- END BADGES -->"
if page.count(start) != 1 or page.count(end) != 1:
    raise ValueError("Gallery markers missing or duplicated")
before, rest = page.split(start)
_, after = rest.split(end)
gallery.write_text(before + start + "\n" + "\n".join(cards) + "\n" + end + after)
manifest.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n")
print(f"{len(entries)} badge(s) registered")
