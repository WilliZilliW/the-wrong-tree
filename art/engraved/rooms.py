"""The world seen from inside: a landscape of 1741, bent round the sun. `python rooms.py`.

The print is laid on a ring, once as it is and once mirrored, so that it meets itself above and below. The bend keeps
angles, so houses stay houses, only upside down when they are overhead."""
import os

import cv2
import numpy as np
from PIL import Image

from cut import INK, polygon, scan

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/art/engraved")
LAND = "V0018895"
WIDE, HIGH = 1920, 1080
LEFT, RIGHT = 100, 3010  # The picture inside the margins of the print.
TOP, BOTTOM = 110, 2240
CENTRE, REACH = (960, 300), (600, 300)
SUN = (960, 235)
ASIDE = np.radians(38)
HORIZON = 960  # The row of the print that lies on the inner edge of the ring.


def p(*points):
    """Points read from a copy of the print that is 750 wide."""
    return [(x / 0.2415, y / 0.2415) for x, y in points]


def colours(grey):
    """As if somebody had coloured the print by hand, and had not been too careful."""
    h, w = grey.shape
    wash = np.ones((h, w, 3), np.float32) * (196, 222, 226)
    washes = [
        (p((0, 262), (240, 262), (330, 255), (520, 262), (620, 255), (750, 250), (750, 600), (0, 600)), (190, 200, 128)),
        (p((248, 262), (330, 236), (395, 224), (440, 240), (512, 268), (540, 300), (400, 310), (240, 290)), (176, 186, 178)),
        (p((180, 262), (250, 262), (330, 330), (360, 352), (190, 352)), (226, 206, 148)),
        (p((20, 345), (190, 350), (360, 356), (300, 385), (20, 410)), (156, 200, 208)),
        (p((250, 352), (460, 350), (470, 372), (360, 392), (250, 388)), (232, 216, 158)),
        (p((20, 390), (170, 380), (360, 395), (540, 345), (730, 330), (730, 545), (20, 545)), (146, 178, 98)),
        (p((25, 195), (70, 188), (145, 215), (145, 340), (110, 378), (30, 382)), (122, 164, 88)),
        (p((520, 330), (730, 300), (730, 420), (600, 400), (530, 420)), (126, 164, 84)),
        (p((360, 298), (640, 262), (640, 352), (360, 352)), (244, 226, 194)),
        (p((360, 298), (405, 300), (408, 312), (362, 312)), (206, 116, 84)),
        (p((480, 292), (560, 292), (600, 296), (598, 312), (500, 312)), (206, 116, 84)),
        (p((410, 312), (480, 312), (478, 328), (412, 326)), (212, 130, 92)),
        (p((520, 318), (585, 314), (590, 330), (515, 334)), (212, 130, 92)),
    ]
    for points, colour in washes:
        a = (cv2.GaussianBlur(polygon((h, w), points), (0, 0), 14).astype(np.float32) / 255)[..., None]
        wash = wash * (1 - a) + np.array(colour, np.float32) * a
    # The two large trees stand against the sky, so only what is printed gets the colour of leaves.
    leaves = [p((80, 65), (225, 65), (298, 180), (270, 208), (215, 205), (150, 185), (90, 170)),
              p((490, 25), (732, 18), (732, 330), (650, 330), (640, 240), (560, 240), (488, 165))]
    thick = np.clip(cv2.GaussianBlur(1 - grey, (0, 0), 11) * 3.4 - 0.25, 0, 1)
    for points in leaves:
        a = (cv2.GaussianBlur(polygon((h, w), points), (0, 0), 14).astype(np.float32) / 255 * thick)[..., None]
        wash = wash * (1 - a) + np.array((126, 166, 84), np.float32) * a
    return wash


def hollow():
    grey = scan(LAND)
    wash = colours(grey)
    s = 2  # Drawn twice as large and made smaller, for clean lines.
    y, x = np.mgrid[0:HIGH * s, 0:WIDE * s].astype(np.float32) / s
    dx, dy = (x - CENTRE[0]) / REACH[0], (y - CENTRE[1]) / REACH[1]
    far = np.hypot(dx, dy)
    turn = np.arctan2(dx, -dy)  # 0 is up, and it grows to the right.
    span = RIGHT - LEFT
    # Where the print meets its mirror image is turned aside, or everything would look like a kaleidoscope.
    turn = np.mod(turn + ASIDE + np.pi, 2 * np.pi) - np.pi
    u = LEFT + span * np.abs(turn) / np.pi
    v = HORIZON + span / np.pi * np.log(np.maximum(far, 1e-3))
    v = np.where(v > BOTTOM - 20, 2 * (BOTTOM - 20) - v, v)
    mu, mv = u.astype(np.float32), np.clip(v, TOP + 20, BOTTOM - 20).astype(np.float32)
    soft = cv2.GaussianBlur(grey, (0, 0), 0.8)
    g = cv2.remap(soft, mu, mv, cv2.INTER_LINEAR)
    c = cv2.remap(wash, mu, mv, cv2.INTER_LINEAR)
    # The air: ink gets paler towards the horizon, and is gone round the sun.
    pale = np.clip((far - 0.35) / 1.5, 0, 1) ** 0.75
    g = 1 - (1 - g) * (0.16 + 0.62 * pale)
    from_sun = np.hypot((x - SUN[0]) / 430, (y - SUN[1]) / 250)
    near = np.clip((1.15 - from_sun) / 0.85, 0, 1)[..., None] ** 1.3
    g = g + (1 - g) * near[..., 0]
    c = c * (1 - near) + np.array((250, 236, 178), np.float32) * near
    haze = (np.clip(1 - (far - 0.95) / 0.9, 0, 1) * (far > 0.9))[..., None] * 0.34
    c = c * (1 - haze) + np.array((226, 232, 214), np.float32) * haze
    out = INK * (1 - g[..., None]) + c * g[..., None]
    out = cv2.resize(out, (WIDE, HIGH), interpolation=cv2.INTER_AREA)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def ground():
    """The bank in front of the same print, for the grass that people walk on. Black and white: the game colours it."""
    grey = scan(LAND)[1560:2225, 110:1960]
    # Even, so that nobody disappears against a dark bush.
    tone = cv2.GaussianBlur(grey, (0, 0), 60)
    even = np.clip(grey + (0.62 - tone) * 0.8, 0, 1)
    even = cv2.resize(even, (WIDE, 540), interpolation=cv2.INTER_AREA)
    pale = 1 - (1 - even) * np.linspace(0.42, 0.66, 540, dtype=np.float32)[:, None]
    out = INK * (1 - pale[..., None]) + 255 * pale[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    picture = hollow()
    picture.save(os.path.join(OUT, "hollow.webp"), quality=80, method=6)
    ground().save(os.path.join(OUT, "ground.webp"), quality=72, method=6)
    for name in ("hollow", "ground"):
        print(name, os.path.getsize(os.path.join(OUT, f"{name}.webp")) // 1024, "kB")
