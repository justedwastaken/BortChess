"""Improve the readable board/piece names in the manifests (and the extension's
assets.js) without re-downloading anything.

Fixes names like "White 24 7" -> "White 24/7", "April 2024 Ii" -> "April 2024 II",
"3d Wood" -> "3D Wood", "K Pop" -> "K-Pop".

Run from the project root:  python fix_names.py
"""

import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROMAN = {"ii", "iii", "iv", "vi", "vii", "viii"}
ACRONYMS = {"bcc", "gst", "wcc", "fide", "nft", "blitz", "kpop"}


def prettify(key):
    text = re.sub(r"[_-]+", " ", str(key)).strip()
    text = re.sub(r"\s+", " ", text)
    words = []
    for word in text.split(" "):
        low = word.lower()
        if not word:
            continue
        if low in ROMAN:
            words.append(low.upper())
        elif low in ACRONYMS:
            words.append(low.upper())
        elif re.match(r"^\d+[a-z]$", low):
            words.append(low.upper())          # 3d -> 3D
        elif re.match(r"^\d+d$", low):
            words.append(low.upper())
        else:
            words.append(word[:1].upper() + word[1:].lower())
    name = " ".join(words)
    name = re.sub(r"\b(\d+) 7\b", r"\1/7", name)     # 24 7 -> 24/7
    name = re.sub(r"\b(\d+) (\d+)$", r"\1/\2", name)  # trailing "X Y" -> X/Y
    name = name.replace("K Pop", "K-Pop").replace("Kpop", "K-Pop")
    return name


def unique(name, used):
    base = name
    index = 2
    while name.lower() in used:
        name = f"{base} ({index})"
        index += 1
    used.add(name.lower())
    return name


def rewrite(path):
    with open(path, encoding="utf-8") as handle:
        data = json.load(handle)
    used = set()
    result = {}
    changed = 0
    for key in sorted(data, key=lambda k: str(data[k]).lower()):
        name = unique(prettify(key), used)
        if name != data[key]:
            changed += 1
        result[key] = name
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(result, handle, indent=2)
    print(f"{os.path.basename(path)}: {len(result)} entries, {changed} renamed")
    return result


def rewrite_extension_assets(boards, pieces):
    path = os.path.join(HERE, "extension", "assets.js")
    if not os.path.exists(path):
        return
    text = (
        "// Generated from board_manifest.json / piece_manifest.json\n"
        "window.BORT_BOARDS = " + json.dumps(
            [{"value": k + ".webp", "label": v} for k, v in boards.items()], indent=2) + ";\n"
        "window.BORT_PIECES = " + json.dumps(
            [{"value": k, "label": v} for k, v in pieces.items()], indent=2) + ";\n"
    )
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)
    print("extension/assets.js updated")


if __name__ == "__main__":
    boards = rewrite(os.path.join(HERE, "board_manifest.json"))
    pieces = rewrite(os.path.join(HERE, "piece_manifest.json"))
    rewrite_extension_assets(boards, pieces)
