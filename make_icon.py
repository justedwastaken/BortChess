"""Generate the Bort Chess.com icon in the Bort theme (bortmc.de / mail.bortmc.de).

Deep navy-violet tile with a purple ambient glow and a chess knight filled with
the Bort blue -> purple gradient (#7cc2ff -> #a78bfa), matching the Bort logo.

Writes:
  chesscom.ico        multi-size Windows icon (16/24/32/48/64/128/256)
  installer_logo.png  256px logo drawn inside the installer window

Run from anywhere:  python make_icon.py
"""

import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SIZE = 256
SS = 4  # supersample factor: draw at 1024px, then scale down for smooth edges

RESAMPLE = getattr(Image, "Resampling", Image).LANCZOS

# Bort palette (bortmc.de + mail.bortmc.de).
BG_TOP = (33, 16, 68)      # #211044 ambient top glow
BG_MID = (16, 13, 37)      # #100d25
BG_BOTTOM = (9, 8, 23)     # #090817
BLUE = (124, 194, 255)     # #7cc2ff
PURPLE = (167, 139, 250)   # #a78bfa
RIM = (159, 119, 255, 60)  # rgba(159,119,255,.24)


def _knight_font(px):
    for candidate in (
        "C:/Windows/Fonts/seguisym.ttf",
        "C:/Windows/Fonts/seguisym.ttc",
        "C:/Windows/Fonts/arialbd.ttf",
    ):
        try:
            return ImageFont.truetype(candidate, px)
        except OSError:
            continue
    return ImageFont.load_default()


def _vertical_gradient(n, stops):
    """1px column interpolating through (position, color) stops, stretched."""
    column = Image.new("RGB", (1, n))
    px = column.load()
    for y in range(n):
        t = y / (n - 1)
        for i in range(len(stops) - 1):
            p0, c0 = stops[i]
            p1, c1 = stops[i + 1]
            if p0 <= t <= p1:
                f = (t - p0) / (p1 - p0) if p1 > p0 else 0
                px[0, y] = tuple(round(c0[k] + (c1[k] - c0[k]) * f) for k in range(3))
                break
    return column


def _diagonal_gradient(n, start, end):
    """Square gradient running from the top-left colour to the bottom-right."""
    small = Image.new("RGB", (2, 2))
    small.putpixel((0, 0), start)
    small.putpixel((1, 0), tuple((start[k] + end[k]) // 2 for k in range(3)))
    small.putpixel((0, 1), tuple((start[k] + end[k]) // 2 for k in range(3)))
    small.putpixel((1, 1), end)
    return small.resize((n, n), Image.Resampling.BILINEAR)


def render_master():
    n = SIZE * SS

    # Tile: rounded square with the site's radial "ambient" glow at the top.
    column = _vertical_gradient(n, [(0.0, BG_TOP), (0.34, BG_MID), (0.72, BG_BOTTOM), (1.0, BG_BOTTOM)])
    tile = column.resize((n, n), Image.Resampling.NEAREST).convert("RGBA")

    glow = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-n * 0.25, -n * 0.55, n * 1.25, n * 0.45), fill=(126, 53, 255, 120))
    glow = glow.filter(ImageFilter.GaussianBlur(90 * SS / 4))
    tile.alpha_composite(glow)

    mask = Image.new("L", (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), radius=58 * SS, fill=255)
    image = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    image.paste(tile, (0, 0), mask)

    draw = ImageDraw.Draw(image, "RGBA")
    draw.rounded_rectangle(
        (2 * SS, 2 * SS, n - 1 - 2 * SS, n - 1 - 2 * SS),
        radius=56 * SS,
        outline=RIM,
        width=3 * SS,
    )

    # Knight glyph as a mask: soft purple glow behind, blue->purple fill on top.
    font = _knight_font(208 * SS)
    cx, cy = n / 2, n / 2 - 8 * SS
    glyph = Image.new("L", (n, n), 0)
    ImageDraw.Draw(glyph).text((cx, cy), "\u265e", font=font, fill=255, anchor="mm")

    halo = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    halo.paste((167, 139, 250, 190), (0, 0), glyph)
    halo = halo.filter(ImageFilter.GaussianBlur(18 * SS))
    image.alpha_composite(halo)

    gradient = _diagonal_gradient(n, BLUE, PURPLE).convert("RGBA")
    image.paste(gradient, (0, 0), glyph)
    return image.resize((SIZE, SIZE), RESAMPLE)


def main():
    master = render_master()
    ico_path = os.path.join(HERE, "chesscom.ico")
    logo_path = os.path.join(HERE, "installer_logo.png")
    master.save(ico_path, format="ICO", sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
    master.save(logo_path, format="PNG")
    print("icon written:   ", ico_path)
    print("logo written:   ", logo_path)


if __name__ == "__main__":
    main()
