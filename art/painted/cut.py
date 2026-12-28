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
# What the painter made up. Eyes that nobody asked for (the game draws the faces) are painted over: x, y, radius.
MADE_UP = {"bull": [(278, 148, 26), (374, 148, 14)]}
# A twig that turned into a root becomes the twig of the other hand, seen in a mirror. The drawings are mirrored too.
MIRRORED = {f"{who}/far-hand/plain": f"{who}/near-hand/plain" for who in ("sloe", "elder", "beech")}
MIRRORED["fir/near-hand/plain"] = "fir/far-hand/plain"
# It would not believe in a white tree. Here the colours are those of the drawing, and only the strokes are painted.
STROKES_ONLY = "birch/"


def picture(name):
    return np.asarray(Image.open(os.path.join(painted, f"p-{name}.webp")).convert("RGB")).astype(np.float32)


def alpha(name):
    return np.asarray(Image.open(os.path.join(drawn, f"{name}.png")).convert("RGBA"))[..., 3].astype(np.float32) / 255


def drawing(name):
    return np.asarray(Image.open(os.path.join(drawn, f"{name}.png")).convert("RGB")).astype(np.float32)


def mended(name, painting, sheet):
    mask = np.zeros(painting.shape[:2], np.uint8)
    for x, y, r in MADE_UP.get(name, []):
        cv2.circle(mask, (x, y), r, 255, -1)
    if mask.any():
        filled = cv2.inpaint(painting.astype(np.uint8), mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
        # The filling is smooth. The grain comes from the paint beside it.
        grain = painting - cv2.GaussianBlur(painting, (0, 0), 3)
        grain = np.roll(grain, (62, 38), (0, 1))
        soft = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 1.5)[..., None]
        painting = painting * (1 - soft) + (filled + grain * 0.8) * soft
    boxes = {}
    for part in sheet["parts"]:
        (x, y), (w, h) = part["at"], (round(side * sheet["scale"]) for side in part["size"])
        boxes[part["names"][0]] = (slice(y, y + h), slice(x, x + w))
    for wrong, right in MIRRORED.items():
        if wrong in boxes:
            painting[boxes[wrong]] = painting[boxes[right]][:, ::-1]
    return painting


def recoloured(painting, original, a, spread, light, colour):
    """The painter likes brown better than purple. In broad strokes the colours go back to those of the drawing, and
    everything finer than that stays as it was painted."""
    def broad(image):
        weight = cv2.GaussianBlur(a, (0, 0), spread) + 1e-4
        return cv2.GaussianBlur(image * a[..., None], (0, 0), spread) / weight[..., None]

    lab, goal = (cv2.cvtColor(i / 255, cv2.COLOR_RGB2LAB) for i in (painting, original))
    lab += (broad(goal) - broad(lab)) * np.array([light, colour, colour], np.float32)
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255


def to_the_edge(painting):
    """A painter leaves bare paper round a picture. Where it does, the paint beside it is stretched over the edge."""
    colour = painting.max(2) - painting.min(2)
    bare = [side.mean() < inside.mean() * 0.7 for side, inside in (
        (colour[:, :4], colour[:, 24:40]), (colour[:, -4:], colour[:, -40:-24]))]
    if not any(bare):
        return painting
    high, wide = painting.shape[:2]

    def stretched(size, first, last, over=130):
        at = np.arange(size, dtype=np.float32)
        return at + first * np.clip(1 - at / over, 0, 1) ** 2 - last * np.clip(1 - (size - 1 - at) / over, 0, 1) ** 2

    xs, ys = np.meshgrid(stretched(wide, 18, 18), stretched(high, 9, 9))
    return np.clip(cv2.remap(painting, xs, ys, cv2.INTER_CUBIC), 0, 255)


def no_bare_paper(painting, original):
    """Where the painter has forgotten to paint, there is a white patch. It gets the colour of the drawing as a wash."""
    lab, goal = (cv2.cvtColor(i / 255, cv2.COLOR_RGB2LAB) for i in (painting, original))
    broad, there = (cv2.GaussianBlur(i, (0, 0), 7) for i in (lab, goal))
    bare = np.clip((broad[..., :1] - there[..., :1] - 16) / 12, 0, 1)
    lab += (there - broad) * cv2.GaussianBlur(bare, (0, 0), 5)[..., None] * 0.75
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255


def strokes_only(painting, original, sheet):
    done = painting.copy()
    for part in sheet["parts"]:
        if not part["names"][0].startswith(STROKES_ONLY) or "crown" in part["names"][0]:
            continue
        (x, y), (w, h) = part["at"], (round(side * sheet["scale"]) for side in part["size"])
        box = (slice(y, y + h), slice(x, x + w))
        grey = painting[box].mean(2, keepdims=True)
        broad = cv2.GaussianBlur(grey, (0, 0), 6)[..., None]
        done[box] = np.clip(original[box] * np.clip((grey + 20) / (broad + 20), 0.55, 1.25), 0, 255)
    return done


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
    painting = mended(name, picture(name), layout[name])
    # The brush never stops exactly at the line. The edge is drawn in a little, so that no paper is left round it.
    inner = cv2.erode(a, np.ones((3, 3), np.uint8))
    soft = cv2.GaussianBlur(inner, (0, 0), 0.7)
    original = drawing(f"sheet-{name}")
    done = recoloured(painting, original, a, 9, 0.55, 0.85)
    if name == "four":
        kept = strokes_only(painting, original, layout[name])
        mine = np.any(kept != painting, axis=2, keepdims=True)
        done = np.where(mine, kept, done)
    total += save(f"sheet-{name}", done, soft)
layers = {}
for name in ("meadow", "court", "waiting", "end"):
    painting = no_bare_paper(to_the_edge(picture(name)), drawing(f"place-{name}"))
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
