"""Fetch chess.com sound sets from basedpolymer/lichess_enhancement into sounds/.

Writes sounds/<set>/{move,capture,check}.mp3 and sounds_manifest.json.
Run from the project root:  python fetch_sounds.py
"""
import json
import os
import re
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "sounds")
MANIFEST = os.path.join(HERE, "sounds_manifest.json")
RAW = "https://raw.githubusercontent.com/basedpolymer/lichess_enhancement/main/ressources/sounds"
API = "https://api.github.com/repos/basedpolymer/lichess_enhancement/contents/ressources/sounds"


def get(url, binary=False):
    request = urllib.request.Request(url, headers={"User-Agent": "BortChess-setup"})
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read()
    return data if binary else json.loads(data)


def prettify(key):
    text = re.sub(r"[_-]+", " ", key).strip()
    return " ".join(word if word.isupper() else word.capitalize() for word in text.split())


def main():
    os.makedirs(OUT, exist_ok=True)
    entries = get(API)
    manifest = {}
    for entry in entries:
        if entry["type"] != "dir":
            continue
        key = entry["name"]
        files = get(entry["url"])
        names = {item["name"]: item for item in files if item["type"] == "file"}
        picked = {}
        for kind in ("move", "capture", "check"):
            for candidate in (kind + ".mp3", kind + ".ogg", kind + ".wav", kind + ".webm"):
                if candidate in names:
                    picked[kind] = candidate
                    break
        if not picked:
            continue
        target = os.path.join(OUT, key)
        os.makedirs(target, exist_ok=True)
        for kind, filename in picked.items():
            ext = os.path.splitext(filename)[1]
            data = get(f"{RAW}/{key}/{urllib.parse.quote(filename)}", binary=True)
            with open(os.path.join(target, kind + ext), "wb") as handle:
                handle.write(data)
            time.sleep(0.05)
        manifest[key] = prettify(key)
        print(f"  {key:22} {', '.join(sorted(picked))}")
    ordered = dict(sorted(manifest.items(), key=lambda item: item[1].lower()))
    with open(MANIFEST, "w", encoding="utf-8") as handle:
        json.dump(ordered, handle, indent=2)
    total = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs)
    print(f"sets: {len(manifest)}  total: {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
