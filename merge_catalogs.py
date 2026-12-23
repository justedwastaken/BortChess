"""Merge the previous board/piece catalog (GiorgioMegrelli) into the current one
(lichess_enhancement), dropping exact duplicates by content hash.

Reads the old assets from git history, writes the union into boards/ and pieces/,
rewrites both manifests (unique readable names, new names kept) and refreshes the
thumbnails + extension asset list.

Run from the project root:  python merge_catalogs.py
"""

import hashlib
import io
import json
import os
import subprocess
import tarfile

HERE = os.path.dirname(os.path.abspath(__file__))
CODES = ("wp", "wn", "wb", "wr", "wq", "wk", "bp", "bn", "bb", "br", "bq", "bk")
OLD_COMMIT = subprocess.run(
    ["git", "rev-parse", "145e4ee^"], cwd=HERE, capture_output=True, text=True
).stdout.strip()


def git(*args):
    return subprocess.run(["git"] + list(args), cwd=HERE, capture_output=True, check=True).stdout


def unique(name, used):
    base = name
    index = 2
    while name.lower() in used:
        name = f"{base} ({index})"
        index += 1
    used.add(name.lower())
    return name


def merge_folder(folder, old_manifest, kind):
    """Return the merged manifest; copy non-duplicate old files into folder/."""
    manifest_path = os.path.join(HERE, kind + "_manifest.json")
    current = json.load(open(manifest_path, encoding="utf-8"))

    if kind == "board":
        entries = {key: [os.path.join(folder, key + ".webp")] for key in current}
        def content(key, files):
            return b"".join(open(f, "rb").read() for f in files)
    else:
        entries = {key: [os.path.join(folder, key, code + ".webp") for code in CODES] for key in current}
        def content(key, files):
            return b"".join(open(f, "rb").read() for f in files if os.path.exists(f))

    hashes = {}
    for key, files in entries.items():
        if all(os.path.exists(f) for f in files):
            hashes[hashlib.sha256(content(key, files)).hexdigest()] = key

    added = duplicates = 0
    for key, name in sorted(old_manifest.items()):
        if kind == "board":
            old_files = [f"boards/{key}.webp"]
        else:
            old_files = [f"pieces/{key}/{code}.webp" for code in CODES]
        blobs = []
        for path in old_files:
            try:
                blobs.append(git("show", f"{OLD_COMMIT}:{path}"))
            except subprocess.CalledProcessError:
                blobs = []
                break
        if not blobs:
            continue
        digest = hashlib.sha256(b"".join(blobs)).hexdigest()
        if digest in hashes:
            duplicates += 1
            continue
        hashes[digest] = key
        if kind == "board":
            with open(os.path.join(folder, key + ".webp"), "wb") as handle:
                handle.write(blobs[0])
        else:
            os.makedirs(os.path.join(folder, key), exist_ok=True)
            for code, blob in zip(CODES, blobs):
                with open(os.path.join(folder, key, code + ".webp"), "wb") as handle:
                    handle.write(blob)
        current[key] = name
        added += 1

    used = set()
    merged = {}
    for key in sorted(current, key=lambda k: str(current[k]).lower()):
        merged[key] = unique(str(current[key]), used)
    json.dump(merged, open(manifest_path, "w", encoding="utf-8"), indent=2)
    print(f"{kind}s: {len(entries)} current + {added} merged ({duplicates} duplicates skipped) = {len(merged)}")
    return merged


def main():
    old_boards = json.loads(git("show", f"{OLD_COMMIT}:board_manifest.json").decode("utf-8"))
    old_pieces = json.loads(git("show", f"{OLD_COMMIT}:piece_manifest.json").decode("utf-8"))
    print(f"old catalog: {len(old_boards)} boards, {len(old_pieces)} piece sets")

    merge_folder(os.path.join(HERE, "boards"), old_boards, "board")
    merge_folder(os.path.join(HERE, "pieces"), old_pieces, "piece")

    subprocess.run(["python", os.path.join(HERE, "make_thumbs.py")], check=False)

    # Refresh the extension's theme list and zip.
    boards = json.load(open(os.path.join(HERE, "board_manifest.json"), encoding="utf-8"))
    pieces = json.load(open(os.path.join(HERE, "piece_manifest.json"), encoding="utf-8"))
    extension = os.path.join(HERE, "extension")
    with open(os.path.join(extension, "assets.js"), "w", encoding="utf-8") as handle:
        handle.write("// Generated from board_manifest.json / piece_manifest.json\n")
        handle.write("window.BORT_BOARDS = " + json.dumps(
            [{"value": k + ".webp", "label": v} for k, v in boards.items()], indent=2) + ";\n")
        handle.write("window.BORT_PIECES = " + json.dumps(
            [{"value": k, "label": v} for k, v in pieces.items()], indent=2) + ";\n")
    print("extension assets.js rewritten")


if __name__ == "__main__":
    main()
