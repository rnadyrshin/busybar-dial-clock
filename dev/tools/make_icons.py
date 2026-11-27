#!/usr/bin/env python3
"""
Builds the app icons, Python 3 only: python3 dev/tools/make_icons.py
  icon_front_8x8.png    the dial strip: grey ticks and labels, the amber marker straight through it
  icon_back_11x11.png   the same in the single grey (#888888) the back screen expects
"""
import struct, zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "src" / "appmeta"
PAL = {"Y": (255, 176, 0), "g": (140, 140, 140), "d": (60, 60, 60), "#": (136, 136, 136)}

# 8 pixels have no middle column: the marker is two wide, in the middle two.
FRONT = [
    "...YY...",
    "g.gYYg.g",
    "...YY...",
    "dd.YY.dd",
    "dd.YY.dd",
    "...YY...",
    "g.gYYg.g",
    "...YY...",
]
BACK = [
    ".....#.....",
    "#.#.###.#.#",
    ".....#.....",
    ".....#.....",
    ".##..#..##.",
    ".##..#..##.",
    ".....#.....",
    ".....#.....",
    "#.#.###.#.#",
    ".....#.....",
    ".....#.....",
]


def png(rows, name):
    w, h = len(rows[0]), len(rows)
    raw = b"".join(b"\0" + b"".join(bytes((*PAL[c], 255)) if c in PAL else b"\0\0\0\0" for c in r) for r in rows)
    def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    (OUT / name).write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


png(FRONT, "icon_front_8x8.png")
png(BACK, "icon_back_11x11.png")
