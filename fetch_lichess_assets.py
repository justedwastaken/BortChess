"""Replace the bundled boards and pieces with the full sets from
basedpolymer/lichess_enhancement (ressources/boards, ressources/pieces).

Downloads the repository tarball once, then:
  boards/<key>.webp            512x512
  pieces/<set>/<code>.webp      <=256px
  board_manifest.json, piece_manifest.json (readable names, unique)
  boards_thumbs/, pieces_thumbs/ via make_thumbs.py

Run from the project root:  python fetch_lichess_assets.py
"""

import io
import json
import os
import re
import tarfile
import urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TARBALL = "https://codeload.github.com/basedpolymer/lichess_enhancement/tar.gz/refs/heads/main"
CODES = ("wp", "wn", "wb", "wr", "wq", "wk", "bp", "bn", "bb", "br", "bq", "bk")
BOARD_SIZE = 512
PIECE_SIZE = 256


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BortChess-setup"})
    with urllib.request.urlopen(request, timeout=300) as response:
        return response.read()


def prettify(key):
    text = re.sub(r"[_-]+", " ", key).strip()
    text = re.sub(r"\s+", " ", text)
    return " ".join(word if word.isupper() else word.capitalize() for word in text.split())


def unique(name, used):
    base = name
    index = 2
    while name.lower() in used:
        name = f"{base} ({index})"
        index += 1
    used.add(name.lower())
    return name


def save_webp(image, target, size, square):
    os.makedirs(os.path.dirname(target), exist_ok=True)
    image = image.convert("RGBA")
    if square:
        image.thumbnail((size, size), Image.LANCZOS)
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        canvas.paste(image, ((size - image.width) // 2, (size - image.height) // 2))
        image = canvas
    else:
        image = image.resize((size, size), Image.LANCZOS)
    colors = image.convert("RGB").getcolors(maxcolors=4096)
    if colors is not None and len(colors) <= 256:
        image.save(target, "WEBP", lossless=True, method=4)
    else:
        image.save(target, "WEBP", quality=88, method=4)


def main():
    print("downloading repository tarball...")
    archive = fetch(TARBALL)
    print(f"  {len(archive) / 1024 / 1024:.1f} MB")
    members = {}
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tar:
        for member in tar.getmembers():
            if not member.isfile():
                continue
            parts = member.name.split("/")
            if len(parts) >= 4 and parts[1] == "ressources" and parts[2] in ("boards", "pieces"):
                members[(parts[2],) + tuple(parts[3:])] = member
        print(f"  {len(members)} board/piece files")

        # Boards.
        board_manifest = {}
        used = set()
        for key, member in sorted(members.items()):
            if key[0] != "boards" or len(key) != 2:
                continue
            name, ext = os.path.splitext(key[1])
            if ext.lower() not in (".webp", ".png", ".jpg", ".jpeg"):
                continue
            image = Image.open(io.BytesIO(tar.extractfile(member).read()))
            save_webp(image, os.path.join(HERE, "boards", name + ".webp"), BOARD_SIZE, False)
            board_manifest[name] = unique(prettify(name), used)
        with open(os.path.join(HERE, "board_manifest.json"), "w", encoding="utf-8") as handle:
            json.dump(dict(sorted(board_manifest.items(), key=lambda item: item[1].lower())), handle, indent=2)
        print(f"boards: {len(board_manifest)}")

        # Pieces (each set directory holds the 12 piece files).
        sets = {}
        for key, member in members.items():
            if key[0] != "pieces" or len(key) != 3:
                continue
            code, ext = os.path.splitext(key[2])
            if code in CODES and ext.lower() in (".webp", ".png", ".svg"):
                sets.setdefault(key[1], {})[code] = member
        piece_manifest = {}
        used = set()
        complete = 0
        for set_key, files in sorted(sets.items()):
            if not all(code in files for code in CODES):
                print(f"  skip incomplete set: {set_key} ({len(files)}/12)")
                continue
            for code in CODES:
                member = files[code]
                image = Image.open(io.BytesIO(tar.extractfile(member).read()))
                save_webp(image, os.path.join(HERE, "pieces", set_key, code + ".webp"), PIECE_SIZE, True)
            piece_manifest[set_key] = unique(prettify(set_key), used)
            complete += 1
        with open(os.path.join(HERE, "piece_manifest.json"), "w", encoding="utf-8") as handle:
            json.dump(dict(sorted(piece_manifest.items(), key=lambda item: item[1].lower())), handle, indent=2)
        print(f"piece sets: {complete}")

    import subprocess
    subprocess.run([sys.executable if False else "python", os.path.join(HERE, "make_thumbs.py")], check=False)


if __name__ == "__main__":
    main()
