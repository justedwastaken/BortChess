"""Trim transparent margins and normalize every piece image to a 256 canvas."""

import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SIZE = 256
FILL = 236
CODES = ("wp", "wn", "wb", "wr", "wq", "wk", "bp", "bn", "bb", "br", "bq", "bk")
changed = 0


def normalize(path):
    global changed
    image = Image.open(path).convert("RGBA")
    box = image.getbbox()  # bounding box of non-transparent pixels
    if not box:
        return
    cropped = image.crop(box)
    scale = min(FILL / max(cropped.width, cropped.height), 2.5)
    new_size = (max(1, round(cropped.width * scale)), max(1, round(cropped.height * scale)))
    resized = cropped.resize(new_size, Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(resized, ((SIZE - new_size[0]) // 2, (SIZE - new_size[1]) // 2), resized)
    colors = canvas.convert("RGB").getcolors(maxcolors=4096)
    if colors is not None and len(colors) <= 256:
        canvas.save(path, "WEBP", lossless=True, method=6)
    else:
        canvas.save(path, "WEBP", quality=92, method=6)
    changed += 1


for key in sorted(os.listdir("pieces")):
    folder = os.path.join("pieces", key)
    if not os.path.isdir(folder):
        continue
    for code in CODES:
        path = os.path.join(folder, code + ".webp")
        if os.path.exists(path):
            normalize(path)

print("normalized pieces:", changed)
