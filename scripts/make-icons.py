#!/usr/bin/env python3
"""Generate app icons (pink background + white heart) as PNGs, stdlib only.

The GitHub connector used to push this repo only carries UTF-8 text files,
so the binary icons are generated here at build time instead of committed.
"""
import math
import os
import struct
import zlib


def png_bytes(width, height, pixel):
    rows = []
    for y in range(height):
        row = bytearray(b"\x00")
        for x in range(width):
            row += bytes(pixel(x, y, width, height))
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)  # RGB
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw, 6))
        + chunk(b"IEND", b"")
    )


def heart_pixel(x, y, w, h):
    # normalized coords, heart centered slightly above middle
    nx = (x / w - 0.5) * 3.4
    ny = (0.46 - y / h) * 3.4
    # classic heart implicit curve
    v = (nx * nx + ny * ny - 1) ** 3 - nx * nx * ny ** 3
    if v <= 0:
        return (255, 255, 255)
    # soft pink vertical gradient background
    t = y / h
    return (255, int(143 + 40 * t), int(171 + 30 * t))


def solid_pixel(rgb):
    return lambda x, y, w, h: rgb


def main():
    os.makedirs("assets", exist_ok=True)
    targets = [
        ("assets/icon.png", 1024, heart_pixel),
        ("assets/splash-icon.png", 1024, heart_pixel),
        ("assets/android-icon-foreground.png", 1024, heart_pixel),
        ("assets/android-icon-background.png", 1024, solid_pixel((255, 229, 236))),
        ("assets/android-icon-monochrome.png", 1024, heart_pixel),
        ("assets/favicon.png", 256, heart_pixel),
    ]
    for path, size, pixel in targets:
        with open(path, "wb") as f:
            f.write(png_bytes(size, size, pixel))
        print("wrote", path)


if __name__ == "__main__":
    main()
