# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "pillow", "scipy"]
# ///
"""GYSA is a box of tissues. You pull one out, and it is a GIF. This draws the box, the basket and the icons.

Run: uv run art/gysa.py
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image

from critter import Drawing, rgb

ROOT = Path(__file__).resolve().parents[1]
INK, YELLOW, PINK = "#231c22", "#fbca1f", "#ff6fa3"
BOX = (INK, "#d99a12", YELLOW, "#ffe37a")
SIDE = (INK, "#b87a10", "#dda01a", "#eebb3c")
TISSUE = ("#6a6284", "#cfcbe6", "#f6f4ff", "#ffffff")
P = {"K": INK, "W": "#ffffff", "p": "#ff9a6a", "h": PINK, "H": "#ffc0d8", "d": "#c43a72"}
HEART = [".dd.dd.", "dHhdhhd", "dhhhhhd", ".dhhhd.", "..dhd..", "...d..."]
W, H = 48, 46


def paper(d, s, top, tip, y, sway):
    d.part(s().poly([(18.6, top - 1.6), (15 + sway * 2, y + 7), (18 + sway * 4, y + 5), (tip - 3, y - 1), (tip + 1, y + 3.6), (tip + 6, y), (32 + sway * 3, y + 6.4), (35.6 + sway * 2, y + 6), (32.2, top - 1.6)], 1.2), TISSUE, dark=-.2)
    d.part(s().limb([(tip, y + 5), (25 + sway * 2, top - 8), (24, top - 3)], [.5, .8, .5]), (TISSUE[1],) * 4, line=False)


def box(eyes="open", sway=0.0, up=0.0, squash=0.0, heart=0, tissue=True, more=0, look=0):
    """sway: where the tissue leans. up: how far somebody has pulled it. squash: the box takes a breath."""
    d = Drawing(W, H + more)
    s = d.shape
    if more:
        d.move(0, more)
    top = 21 + squash
    tip = 25 + sway * 5
    for x, r in ((16, 2.4), (32, 2.4)):
        d.part(s().oval(x, 43, r + .8, 1.8), (INK, "#8a5a10", "#b87a10", "#d99a12"))
    d.part(s().poly([(39, top - 1), (43, top - 5), (43, 38), (39, 42)], .4), SIDE, depth=.4)
    d.part(s().poly([(8, top), (12, top - 5), (43, top - 5), (39.6, top)], .4), (INK, YELLOW, "#ffe37a", "#fff3b4"), depth=.3)
    d.part(s().oval(25.4, top - 2.4, 9, 1.7), (INK,) * 4, line=False)
    y = top - 14 - up
    if tissue:
        paper(d, s, top, tip, y, sway)
    d.part(s().poly([(8, top), (40, top), (40, 42), (8, 42)], 1.4), BOX, depth=.5)
    ey = int(round(top + 7))
    if eyes == "open":
        rows = ["KWK", "KKK", "KKK", ".K."]
    elif eyes == "up":
        rows = ["WWK", "KKK", "KKK", ".K."]
    elif eyes == "glad":
        rows = [".K.", "K.K", "...", "..."]
    elif eyes == "oh":
        rows = ["K..", ".K.", "K..", "..."]
    else:
        rows = ["...", "...", "K.K", ".K."]
    d.dots(rows, 14 + look, ey, P)
    d.dots([q[::-1] for q in rows] if eyes == "oh" else rows, 31 + look, ey, P)
    d.dots(["K..K", ".KK."] if eyes != "glad" else ["KKKK", "KhhK", ".KK."], 22 + look, ey + 3, P)
    d.dots(["pp"], 11, ey + 5, P)
    d.dots(["pp"], 35, ey + 5, P)
    if heart:
        d.dots(HEART, 1 if heart == 1 else 2, 6 - 2 * heart, P)
    return d.px


MORE = 8  # rows over the box, for a tissue that is pulled
FACES = (("open", 0), ("open", -1), ("open", 1), ("up", 0), ("glad", 0), ("shut", 0), ("oh", 0))
PULLS = ((None, 0), (-1, 0), (0, 0), (1, 0), (0, 3), (0, 6), (0, 9), (0, 12))


def sheet():
    """Every face of the box, with every tissue. popup.js picks one."""
    rows = [np.concatenate([box(eyes, sway or 0, up, tissue=sway is not None, more=MORE, look=look) for sway, up in PULLS], 1) for eyes, look in FACES]
    return np.concatenate(rows, 0)


def basket(front):
    d = Drawing(26, 24)
    s, wood = d.shape, ("#5a3a22", "#a8703a", "#cf9450", "#ecbd7c")
    if not front:
        d.part(s().oval(13, 5, 11.4, 3.4), ("#5a3a22", "#6e4726", "#7d532e", "#7d532e"))
        return d.px
    d.part(s().poly([(1.8, 5), (24.2, 5), (21, 22), (5, 22)], 1.4), wood)
    for y in (10, 14, 18):
        d.part(s().limb([(3.4 + (y - 5) * .18, y), (22.6 - (y - 5) * .18, y)], [.5, .5]), (wood[1],) * 4, line=False)
    for x in (8, 13, 18):
        d.part(s().limb([(x + (13 - x) * -.16, 7), (x, 21)], [.5, .5]), (wood[1],) * 4, line=False)
    d.part(s().limb([(1.8, 5.4), (7, 7.6), (13, 8.3), (19, 7.6), (24.2, 5.4)], [1.1] * 5), wood)
    return d.px


def ball():
    d = Drawing(13, 12)
    s = d.shape
    d.part(s().poly([(2, 6), (3.4, 2.6), (6, 1.6), (9.6, 2), (11.4, 5), (10.6, 8.6), (7.4, 10.4), (3.6, 9.4)], .8), TISSUE, dark=-.2)
    d.part(s().limb([(4, 5), (6.4, 6.2), (9, 4.4)], [.4, .6, .4]), (TISSUE[1],) * 4, line=False)
    d.part(s().limb([(5, 8.6), (6.4, 6.2)], [.4, .4]), (TISSUE[1],) * 4, line=False)
    return d.px


def big(a, k):
    return a.repeat(k, 0).repeat(k, 1)


def icon():
    n = 56
    a, r = np.zeros((n, n, 4), np.uint8), 11
    yy, xx = np.mgrid[0:n, 0:n]
    dx, dy = np.maximum(np.maximum(r - xx, xx - (n - 1 - r)), 0), np.maximum(np.maximum(r - yy, yy - (n - 1 - r)), 0)
    a[dx * dx + dy * dy <= r * r + 2] = (*rgb(PINK), 255)
    b = box("glad", .2)
    m = b[..., 3] > 0
    a[6:6 + H, 3:3 + W][m] = b[m]
    return a


def small():
    """For 16 pixels: only the face and a corner of paper. By hand."""
    c = {".": (0, 0, 0, 0), "K": (*rgb(INK), 255), "y": (*rgb(YELLOW), 255), "Y": (*rgb("#ffe37a"), 255), "o": (*rgb("#d99a12"), 255), "w": (255, 255, 255, 255), "l": (*rgb("#6a6284"), 255), "p": (*rgb(PINK), 255)}
    art = ["......ll........", ".....lwwl.ll....", "....lwwwwlwwl...", "...lwwwwwwwwwl..", "...lwwwwwwwwl...", ".KKKKKKKKKKKKKK.", ".KYYYYYYYYYYYYK.", ".KYyyyyyyyyyyoK.", ".KYyKKyyyyKKyoK.", ".KYyKKyyyyKKyoK.", ".KYyyyyKKyyyyoK.", ".KYppyyyyyyppoK.", ".KyyyyyyyyyyyoK.", ".KooooooooooooK.".replace(" ", "o"), ".KKKKKKKKKKKKKK.", "..KK........KK.."]
    return np.array([[c[q] for q in row[:16]] for row in art], np.uint8)


def main():
    save = lambda a, p: Image.fromarray(a).save(ROOT / p)  # noqa: E731
    save(sheet(), "popup/box.png"), save(basket(False), "popup/basket-back.png"), save(basket(True), "popup/basket.png"), save(ball(), "popup/ball.png")
    a = icon()
    save(small(), "icons/16.png"), save(big(small(), 2), "icons/32.png")
    Image.fromarray(big(a, 6)).resize((48, 48), Image.LANCZOS).save(ROOT / "icons" / "48.png")
    Image.fromarray(big(a, 8)).resize((128, 128), Image.LANCZOS).save(ROOT / "icons" / "128.png")
    save(big(a, 9), "branding/icon.png")


if __name__ == "__main__":
    main()
