"""Fetch chess.com board textures from the public GiorgioMegrelli repo and
prepare them for embedding in the Bort Chess.com shell.

Source: https://github.com/GiorgioMegrelli/chess.com-boards-and-pieces (v2.x)

For every boards/*.png it downloads the image, downsizes it to 512x512 and
writes boards/<key>.webp (palette-preserving for flat boards, lossy for
textures), plus board_manifest.json mapping key -> readable name.

Run from the project root:  python fetch_boards.py
"""

import io
import json
import os
import urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "boards")
MANIFEST = os.path.join(HERE, "board_manifest.json")
RAW = "https://raw.githubusercontent.com/GiorgioMegrelli/chess.com-boards-and-pieces/v2.x"
CONFIG_URL = RAW + "/default-config.json"
TEXTURE_SIZE = 512


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BortChess-setup"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()


def readable_names():
    try:
        config = json.loads(fetch(CONFIG_URL))
        collections = config.get("boards", {}).get("collections", {})
        return {key: str(value.get("readable_name") or key) for key, value in collections.items()}
    except Exception as error:  # noqa: BLE001
        print("config unavailable, using file names:", error)
        return {}


def prettify(key):
    return key.replace("_", " ").replace("-", " ").title()


def board_files():
    listing = json.loads(fetch(
        "https://api.github.com/repos/GiorgioMegrelli/chess.com-boards-and-pieces/contents/boards?ref=v2.x"
    ))
    return sorted(item["name"] for item in listing if item["name"].lower().endswith(".png"))


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    names = readable_names()
    manifest = {}
    total = 0
    for filename in board_files():
        key = os.path.splitext(filename)[0]
        raw = fetch(RAW + "/boards/" + filename)
        image = Image.open(io.BytesIO(raw)).convert("RGBA")
        image = image.resize((TEXTURE_SIZE, TEXTURE_SIZE), Image.LANCZOS)
        target = os.path.join(OUT_DIR, key + ".webp")
        # Flat/limited-palette boards stay lossless; textures go lossy.
        colors = image.convert("RGB").getcolors(maxcolors=4096)
        if colors is not None and len(colors) <= 256:
            image.save(target, "WEBP", lossless=True, method=6)
        else:
            image.convert("RGB").save(target, "WEBP", quality=88, method=6)
        size = os.path.getsize(target)
        total += size
        manifest[key] = names.get(key, prettify(key))
        print(f"  {key:14} {manifest[key]:22} {size / 1024:6.1f} KB")
    ordered = dict(sorted(manifest.items(), key=lambda item: item[1].lower()))
    with open(MANIFEST, "w", encoding="utf-8") as handle:
        json.dump(ordered, handle, indent=2)
    print(f"boards: {len(manifest)}  total: {total / 1024 / 1024:.2f} MB -> {OUT_DIR}")
    print("manifest:", MANIFEST)


if __name__ == "__main__":
    main()
