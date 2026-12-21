"""Fetch chess.com piece sets from the public GiorgioMegrelli repo and prepare
them for embedding in the Bort Chess.com shell.

Source: https://github.com/GiorgioMegrelli/chess.com-boards-and-pieces (v2.x)

For every pieces/<set>/*.png it downloads the 12 pieces, downsizes them to
256x256 and writes pieces/<set>/<code>.webp, plus piece_manifest.json mapping
set key -> readable name.

Run from the project root:  python fetch_pieces.py
"""

import io
import json
import os
import urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "pieces")
MANIFEST = os.path.join(HERE, "piece_manifest.json")
RAW = "https://raw.githubusercontent.com/GiorgioMegrelli/chess.com-boards-and-pieces/v2.x"
CONFIG_URL = RAW + "/default-config.json"
CODES = ("wp", "wn", "wb", "wr", "wq", "wk", "bp", "bn", "bb", "br", "bq", "bk")
SIZE = 256


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BortChess-setup"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()


def readable_names():
    try:
        config = json.loads(fetch(CONFIG_URL))
        collections = config.get("pieces", {}).get("collections", {})
        return {key: str(value.get("readable_name") or key) for key, value in collections.items()}
    except Exception as error:  # noqa: BLE001
        print("config unavailable, using file names:", error)
        return {}


def prettify(key):
    return key.replace("_", " ").replace("-", " ").title()


def piece_sets():
    listing = json.loads(fetch(
        "https://api.github.com/repos/GiorgioMegrelli/chess.com-boards-and-pieces/contents/pieces?ref=v2.x"
    ))
    return sorted(item["name"] for item in listing if item["type"] == "dir")


def main():
    names = readable_names()
    manifest = {}
    total = 0
    for key in piece_sets():
        target_dir = os.path.join(OUT_DIR, key)
        os.makedirs(target_dir, exist_ok=True)
        set_size = 0
        for code in CODES:
            raw = fetch(f"{RAW}/pieces/{key}/{code}.png")
            image = Image.open(io.BytesIO(raw)).convert("RGBA")
            image.thumbnail((SIZE, SIZE), Image.LANCZOS)
            target = os.path.join(target_dir, code + ".webp")
            colors = image.convert("RGB").getcolors(maxcolors=4096)
            if colors is not None and len(colors) <= 256:
                image.save(target, "WEBP", lossless=True, method=6)
            else:
                image.save(target, "WEBP", quality=90, method=6)
            set_size += os.path.getsize(target)
        total += set_size
        manifest[key] = names.get(key, prettify(key))
        print(f"  {key:16} {manifest[key]:24} {set_size / 1024:6.1f} KB")
    ordered = dict(sorted(manifest.items(), key=lambda item: item[1].lower()))
    with open(MANIFEST, "w", encoding="utf-8") as handle:
        json.dump(ordered, handle, indent=2)
    print(f"sets: {len(manifest)}  total: {total / 1024:.1f} KB -> {OUT_DIR}")
    print("manifest:", MANIFEST)


if __name__ == "__main__":
    main()
