"""Generate small preview thumbnails for the board and piece pickers.

Reads boards/*.webp and pieces/<set>/wn.webp, writes boards_thumbs/<key>.webp and
pieces_thumbs/<set>.webp at 96x96 so the settings grid can show every option
without shipping the full textures.

Run from the project root:  python make_thumbs.py
"""

import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SIZE = (96, 96)


def thumb(source, target):
    os.makedirs(os.path.dirname(target), exist_ok=True)
    image = Image.open(source).convert("RGBA")
    image.thumbnail(SIZE, Image.LANCZOS)
    canvas = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    canvas.paste(image, ((SIZE[0] - image.width) // 2, (SIZE[1] - image.height) // 2))
    canvas.save(target, "WEBP", quality=82, method=6)
    return os.path.getsize(target)


def main():
    boards_dir = os.path.join(HERE, "boards")
    board_thumbs = os.path.join(HERE, "boards_thumbs")
    total = 0
    for filename in sorted(os.listdir(boards_dir)):
        if filename.endswith(".webp"):
            total += thumb(os.path.join(boards_dir, filename),
                           os.path.join(board_thumbs, filename))
    print(f"board thumbs: {len(os.listdir(board_thumbs))} ({total / 1024:.1f} KB)")

    pieces_dir = os.path.join(HERE, "pieces")
    piece_thumbs = os.path.join(HERE, "pieces_thumbs")
    total = 0
    for key in sorted(os.listdir(pieces_dir)):
        knight = os.path.join(pieces_dir, key, "wn.webp")
        if os.path.exists(knight):
            total += thumb(knight, os.path.join(piece_thumbs, key + ".webp"))
    print(f"piece thumbs: {len(os.listdir(piece_thumbs))} ({total / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
