"""Cuts the painted sheets and rooms for the game: `python cut.py <folder of sheets.mjs> <folder of the paintings>`.

The outlines and the joints are those of the drawn parts, so everything still fits together. Needs numpy, opencv and
pillow."""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/art/painted")
drawn, painted = sys.argv[1:3]
WIDE, HIGH = 1920, 1080


def picture(name):
    return np.asarray(Image.open(os.path.join(painted, f"p-{name}.png")).convert("RGB")).astype(np.float32)


def alpha(name):
    return np.asarray(Image.open(os.path.join(drawn, f"{name}.png")).convert("RGBA"))[..., 3].astype(np.float32) / 255


def drawing(name):
    return np.asarray(Image.open(os.path.join(drawn, f"{name}.png")).convert("RGB")).astype(np.float32)


def recoloured(painting, original, a, spread, light, colour):
    """The painter likes brown better than purple. In broad strokes the colours go back to those of the drawing, and
    everything finer than that stays as it was painted."""
    def broad(image):
        weight = cv2.GaussianBlur(a, (0, 0), spread) + 1e-4
        return cv2.GaussianBlur(image * a[..., None], (0, 0), spread) / weight[..., None]

    lab, goal = (cv2.cvtColor(i / 255, cv2.COLOR_RGB2LAB) for i in (painting, original))
    lab += (broad(goal) - broad(lab)) * np.array([light, colour, colour], np.float32)
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255


def larger(image, sharpen):
    """To the size of the stage. What gets soft on the way is sharpened a little."""
    big = cv2.resize(image, (WIDE, HIGH), interpolation=cv2.INTER_LANCZOS4)
    return np.clip(big + (big - cv2.GaussianBlur(big, (0, 0), 1.6)) * sharpen, 0, 255)


def save(name, rgb, a=None):
    data = np.clip(rgb, 0, 255).astype(np.uint8)
    if a is not None:
        data = np.dstack([data, np.clip(a * 255, 0, 255).astype(np.uint8)])
    file = os.path.join(OUT, f"{name}.webp")
    Image.fromarray(data).save(file, quality=84, alpha_quality=92, method=6)
    return os.path.getsize(file) // 1024


os.makedirs(OUT, exist_ok=True)
layout = json.load(open(os.path.join(drawn, "layout.json")))
total = 0
for name in layout:
    a = alpha(f"mask-{name}")
    # The brush never stops exactly at the line. The edge is drawn in a little, so that no paper is left round it.
    inner = cv2.erode(a, np.ones((3, 3), np.uint8))
    soft = cv2.GaussianBlur(inner, (0, 0), 0.7)
    total += save(f"sheet-{name}", recoloured(picture(name), drawing(f"sheet-{name}"), a, 9, 0.55, 0.85), soft)
layers = {}
for name in ("meadow", "court", "waiting", "end"):
    painting = picture(name)
    whole = np.ones(painting.shape[:2], np.float32)
    big = larger(recoloured(painting, drawing(f"place-{name}"), whole, 60, 0.35, 0.35), 0.6)
    total += save(name, big)
    for file in sorted(os.listdir(drawn)):
        if not file.startswith(f"layer-{name}-"):
            continue
        a = cv2.resize(alpha(file[:-4]), (WIDE, HIGH), interpolation=cv2.INTER_CUBIC)
        ys, xs = np.where(a > 0.02)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        total += save(file[:-4], big[y0:y1, x0:x1], a[y0:y1, x0:x1])
        layers[file[6:-4]] = [x0, y0, x1 - x0, y1 - y0]
with open(os.path.join(HERE, "../../src/looks/painted/layout.json"), "w") as out:
    json.dump({"sheets": layout, "layers": layers}, out)
    out.write("\n")
print(total, "kB")
