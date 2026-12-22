"""Lens glow and vignette, the same for stills and film frames.  post.py IN OUT [WIDTH]"""
import sys

import numpy as np
from PIL import Image, ImageFilter


def grade(im):
    w, h = im.size
    a = np.asarray(im.convert("RGB")).astype(float) / 255
    bright = np.clip((a.max(2, keepdims=True) - 0.8) / 0.2, 0, 1) * a
    src = Image.fromarray((bright * 255).astype("uint8"))
    glow = sum(np.asarray(src.filter(ImageFilter.GaussianBlur(w * r))).astype(float) / 255 * k
               for r, k in ((0.004, 0.22), (0.014, 0.2), (0.04, 0.16)))
    out = 1 - (1 - a) * (1 - np.clip(glow, 0, 1))
    y, x = np.mgrid[0:h, 0:w]
    out *= 1 - 0.75 * (((x / w - 0.5) ** 2 + (y / h - 0.5) ** 2)[..., None])
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8"))


if __name__ == "__main__":
    im = grade(Image.open(sys.argv[1]))
    if len(sys.argv) > 3:
        width = int(sys.argv[3])
        im = im.resize((width, im.height * width // im.width), Image.LANCZOS)
    im.save(sys.argv[2], quality=88, method=6) if sys.argv[2].endswith(".webp") else im.save(sys.argv[2])
