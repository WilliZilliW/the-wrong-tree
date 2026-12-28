"""Cuts figures out of old engravings, as one would with scissors.

A cut is a rough polygon round a part of a print. The edge then finds the engraved shape by itself. What comes out is
black ink on white paper: the game washes it with colour, and puts a rim of paper round it."""
import os
import urllib.request

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = os.path.join(HERE, "sources")
WELLCOME = "https://iiif.wellcomecollection.org/image/{}/full/full/0/default.jpg"
HERBAL = "https://archive.org/download/gri_33125014246561/page/n{}_w2400.jpg"
INK = np.array([44, 28, 22], np.float32)
WHITE = (255, 255, 255)
DENSITY = 2.0
_prints = {}


def scan(name):
    """A whole print in grey, with the stains of the paper evened out: 0 is ink and 1 is paper."""
    if name in _prints:
        return _prints[name]
    file = os.path.join(SOURCES, name + ".jpg")
    if not os.path.exists(file):
        os.makedirs(SOURCES, exist_ok=True)
        address = HERBAL.format(name[4:]) if name.startswith("gri_") else WELLCOME.format(name)
        ask = urllib.request.Request(address, headers={"User-Agent": "art-build/1.0"})
        with urllib.request.urlopen(ask, timeout=90) as answer, open(file, "wb") as out:
            out.write(answer.read())
    grey = cv2.imread(file, cv2.IMREAD_GRAYSCALE).astype(np.float32)
    small = cv2.resize(grey, None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA)
    paper = cv2.dilate(small, np.ones((9, 9)))
    paper = cv2.GaussianBlur(paper, (0, 0), 14)
    paper = cv2.resize(paper, (grey.shape[1], grey.shape[0]), interpolation=cv2.INTER_CUBIC)
    even = np.clip(grey / np.maximum(paper, 1), 0, 1)
    even = np.clip((even - 0.16) / 0.74, 0, 1)
    _prints[name] = even
    return even


def polygon(shape, points):
    mask = np.zeros(shape, np.uint8)
    cv2.fillPoly(mask, [np.round(np.array(points)).astype(np.int32)], 255, lineType=cv2.LINE_AA)
    return mask


def silhouette(grey, rough, blur=5, level=0.93, close=13, holes=0):
    """What is printed inside the rough polygon, without the empty paper round it. `holes` keeps gaps larger than that."""
    soft = cv2.GaussianBlur(grey, (0, 0), blur)
    printed = ((soft < level) & (rough > 127)).astype(np.uint8) * 255
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close))
    printed = cv2.morphologyEx(printed, cv2.MORPH_CLOSE, kernel)
    contours, tree = cv2.findContours(printed, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    if not contours:
        return rough
    largest = max(range(len(contours)), key=lambda i: cv2.contourArea(contours[i]))
    filled = np.zeros_like(printed)
    cv2.drawContours(filled, contours, largest, 255, -1)
    if holes:
        for i, contour in enumerate(contours):
            if tree[0][i][3] == largest and cv2.contourArea(contour) > holes:
                cv2.drawContours(filled, contours, i, 0, -1)
    return filled


def ink(grey, colours=(), soft=3):
    """Ink on white paper. `colours` are (polygon mask, colour), washed over each other in this order."""
    h, w = grey.shape
    wash = np.ones((h, w, 3), np.float32) * 255
    for mask, colour in colours:
        a = (cv2.GaussianBlur(mask, (0, 0), soft).astype(np.float32) / 255)[..., None]
        wash = wash * (1 - a) + np.array(colour, np.float32) * a
    g = grey[..., None]
    return INK * (1 - g) + wash * g


def placed(rgba, joint, units, angle=0.0, flip=False, density=DENSITY):
    """Turns, scales and mirrors a drawing round its joint. `angle` is in radians."""
    s = units * density
    cos, sin = np.cos(-angle) * s, np.sin(-angle) * s
    turn = np.array([[cos, -sin], [sin, cos]], np.float32)
    if flip:
        turn[0] *= -1
    h, w = rgba.shape[:2]
    corners = (np.array([[0, 0], [w, 0], [0, h], [w, h]], np.float32) - joint) @ turn.T
    low, high = corners.min(0) - 2, corners.max(0) + 2
    size = np.ceil(high - low).astype(int)
    move = -low - turn @ np.array(joint, np.float32)
    pre = rgba.astype(np.float32).copy()
    pre[..., :3] *= pre[..., 3:] / 255
    # Averaged first, so that fine lines become grey instead of noise.
    if s < 1:
        pre = cv2.GaussianBlur(pre, (0, 0), 0.4 / s)
    out = cv2.warpAffine(pre, np.column_stack([turn, move]), tuple(int(n) for n in size), flags=cv2.INTER_CUBIC)
    alpha = np.clip(out[..., 3], 0, 255)
    colour = np.clip(out[..., :3] / np.maximum(alpha, 1)[..., None] * 255, 0, 255)
    ys, xs = np.where(alpha > 4)
    a, b, c, d = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    image = np.dstack([colour, alpha])[c:d, a:b].astype(np.uint8)
    return {"image": Image.fromarray(image, "RGBA"), "joint": [float(-low[0] - a), float(-low[1] - c)],
            "density": density}


def cut(name, points, up, joint, units, washes=(), flip=False, edge="print", density=DENSITY, contrast=1.0, blur=5,
        level=0.93, close=13, end=None, holes=0, grow=0, lift=0.0):
    """One part of a puppet.

    points: rough polygon in the pixels of the print. joint: the point that it turns round.
    up: a point straight above the joint when the puppet stands still, or `end`: one straight below it.
    units: how many units of the stage there are in one pixel of the print. lift: how much paler the ink is."""
    grey = scan(name)
    points = np.array(points, np.float32)
    x0, y0 = np.maximum(points.min(0).astype(int) - 40, 0)
    x1, y1 = points.max(0).astype(int) + 40
    grey = grey[y0:y1, x0:x1]
    rough = polygon(grey.shape, points - (x0, y0))
    mask = rough if edge == "scissors" else silhouette(grey, rough, blur, level, close, holes)
    if grow:
        mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow * 2 + 1, grow * 2 + 1)))
    if contrast != 1:
        grey = np.clip(1 - (1 - grey) * contrast, 0, 1)
    grey = grey * (1 - lift) + lift
    painted = ink(grey, [(polygon(grey.shape, np.array(p, np.float32) - (x0, y0)), c) for p, c in washes])
    rgba = np.dstack([painted, mask.astype(np.float32)])
    at = np.array([joint[0] - x0, joint[1] - y0], np.float32)
    way = np.array(up if end is None else end, np.float32) - joint
    angle = np.arctan2(way[0], -way[1]) if end is None else np.arctan2(-way[0], way[1])
    return placed(rgba, at, units, angle, flip, density)


def glued(under, over, at, turn=0, behind=False):
    """Two cuts in one. `at` is where the joint of the other one lies, in units from the joint of the first one."""
    d = under["density"]
    a = over["image"]
    m = cv2.getRotationMatrix2D(tuple(over["joint"]), turn, 1)
    reach = int(max(a.size) * 1.5)
    m[:, 2] += reach - np.array(over["joint"])
    pre = np.asarray(a).astype(np.float32).copy()
    pre[..., :3] *= pre[..., 3:] / 255
    big = cv2.warpAffine(pre, m, (reach * 2, reach * 2), flags=cv2.INTER_CUBIC)
    alpha = np.clip(big[..., 3:], 0, 255)
    big = np.dstack([np.clip(big[..., :3] / np.maximum(alpha, 1) * 255, 0, 255), alpha]).astype(np.uint8)
    other = Image.fromarray(big, "RGBA")
    x = under["joint"][0] + at[0] * d - reach
    y = under["joint"][1] + at[1] * d - reach
    w, h = under["image"].size
    low = (int(min(0, x)) - 1, int(min(0, y)) - 1)
    high = (int(max(w, x + reach * 2)) + 1, int(max(h, y + reach * 2)) + 1)
    page = Image.new("RGBA", (high[0] - low[0], high[1] - low[1]), (0, 0, 0, 0))
    layers = [(under["image"], (-low[0], -low[1])), (other, (round(x) - low[0], round(y) - low[1]))]
    for image, spot in reversed(layers) if behind else layers:
        page.alpha_composite(image, spot)
    box = page.getbbox()
    return {"image": page.crop(box), "joint": [under["joint"][0] - low[0] - box[0], under["joint"][1] - low[1] - box[1]],
            "density": d}
