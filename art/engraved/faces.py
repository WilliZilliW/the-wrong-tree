"""Heads that show the passions, after Charles Le Brun. English engravings of about 1760.

Every face comes with lids to shut its eyes with and a jaw that drops, cut out of the same print, so that it can blink,
talk and yawn. They lie exactly on top of the face and are held by the same point."""
import cv2
import numpy as np

from cut import ink, placed, polygon, scan

# The print, the edge of the face, the eyes as (x, y, width, height), the line between the lips from corner to corner,
# and whether it is mirrored to look to the right.
FACES = {
    "calm": ("V0009321", [(2262, 690), (2330, 650), (2420, 662), (2560, 560), (2610, 520), (2700, 572), (2795, 640),
                          (2822, 760), (2835, 900), (2806, 1100), (2782, 1220), (2745, 1330), (2690, 1420), (2600, 1455),
                          (2470, 1462), (2380, 1425), (2290, 1335), (2235, 1240), (2212, 1100), (2205, 950), (2232, 800)],
             [(2425, 925, 84, 46), (2747, 905, 80, 44)],
             [(2505, 1212), (2555, 1232), (2620, 1228), (2665, 1227), (2725, 1205)], False),
    "keen": ("V0009321", [(870, 700), (950, 650), (1050, 610), (1160, 600), (1290, 640), (1310, 760), (1345, 900),
                          (1345, 1040), (1382, 1150), (1375, 1280), (1310, 1360), (1285, 1470), (1224, 1552), (1080, 1548),
                          (980, 1530), (880, 1450), (810, 1320), (800, 1150), (830, 1000), (870, 850)],
             [(1075, 1042, 78, 46), (1322, 1032, 48, 46)],
             [(1125, 1320), (1170, 1325), (1220, 1318), (1262, 1322), (1285, 1335)], False),
    "laugh": ("V0009322", [(560, 720), (640, 690), (715, 770), (800, 800), (860, 770), (900, 845), (1000, 885), (1060, 935),
                           (1080, 1050), (1062, 1200), (1090, 1300), (1040, 1430), (960, 1505), (820, 1572), (680, 1562),
                           (560, 1480), (500, 1350), (462, 1200), (460, 1000), (480, 850)],
              [(885, 1130, 92, 44), (570, 1040, 72, 46)],
              [(545, 1325), (600, 1350), (670, 1366), (740, 1362), (805, 1330)], True),
    "sad": ("V0009323", [(2290, 900), (2380, 800), (2440, 720), (2560, 640), (2680, 620), (2760, 690), (2800, 850),
                         (2840, 1000), (2800, 1150), (2720, 1320), (2620, 1460), (2480, 1535), (2370, 1500), (2270, 1400),
                         (2205, 1250), (2200, 1100), (2240, 1000)],
            [(2560, 938, 98, 48), (2800, 1035, 50, 50)],
            [(2458, 1298), (2510, 1302), (2560, 1296), (2600, 1310), (2645, 1350)], False),
    "hate": ("V0009327", [(520, 870), (640, 845), (800, 800), (940, 830), (1000, 880), (1045, 1000), (1070, 1100),
                          (1085, 1250), (1062, 1400), (985, 1500), (860, 1602), (740, 1592), (655, 1480), (615, 1330),
                          (560, 1250), (480, 1200), (460, 1080), (478, 950)],
             [(838, 1072, 92, 52), (522, 1132, 60, 44)],
             [(660, 1445), (715, 1415), (780, 1402), (850, 1410), (915, 1440)], True),
    "pain": ("V0009323", [(720, 830), (800, 765), (900, 740), (1050, 715), (1180, 715), (1225, 800), (1240, 930),
                          (1240, 1000), (1255, 1040), (1230, 1110), (1200, 1130), (1205, 1240), (1165, 1262), (1160, 1330),
                          (1125, 1400), (1100, 1480), (1040, 1550), (900, 1562), (780, 1520), (700, 1400), (655, 1250),
                          (655, 1000)],
             [(1022, 1005, 80, 50), (1215, 1050, 36, 46)],
             [(970, 1312), (1010, 1322), (1060, 1332), (1100, 1348), (1135, 1348)], False),
    "weep": ("V0009324", [(420, 750), (520, 690), (620, 660), (740, 700), (850, 760), (960, 830), (1035, 920), (1060, 1050),
                          (1030, 1200), (1000, 1330), (930, 1430), (800, 1500), (640, 1525), (520, 1480), (440, 1380),
                          (405, 1250), (385, 1100), (372, 920)],
             [(845, 1025, 100, 46), (468, 965, 70, 44)],
             [(490, 1340), (540, 1300), (595, 1285), (655, 1300), (710, 1340)], False),
    "scorn": ("V0009325", [(830, 860), (900, 800), (960, 860), (1040, 780), (1130, 800), (1180, 880), (1195, 1020),
                           (1250, 1160), (1255, 1230), (1240, 1290), (1262, 1400), (1290, 1500), (1285, 1580), (1230, 1680),
                           (1040, 1760), (900, 1720), (760, 1700), (680, 1560), (690, 1400), (770, 1330), (790, 1150),
                           (790, 980)],
              [(985, 1112, 92, 56)],
              [(1040, 1390), (1100, 1365), (1160, 1345), (1240, 1318)], False),
    "horror": ("V0009325", [(2220, 760), (2260, 640), (2400, 570), (2560, 560), (2700, 600), (2770, 740), (2800, 900),
                            (2815, 1080), (2860, 1200), (2900, 1350), (2850, 1480), (2760, 1590), (2600, 1640),
                            (2430, 1600), (2290, 1500), (2215, 1400), (2210, 1250), (2215, 1000)],
               [(2441, 1072, 90, 48), (2718, 1034, 58, 42)],
               [(2555, 1335), (2610, 1315), (2670, 1290), (2735, 1272)], False),
    "despair": ("V0009327", [(2200, 860), (2330, 760), (2480, 700), (2620, 760), (2740, 700), (2810, 800), (2850, 960),
                             (2850, 1150), (2850, 1350), (2820, 1500), (2740, 1650), (2600, 1740), (2440, 1720),
                             (2300, 1620), (2200, 1480), (2160, 1300), (2170, 1050)],
                [(2450, 1188, 102, 42), (2760, 1188, 82, 40)],
                [(2495, 1470), (2560, 1466), (2610, 1466), (2670, 1466), (2730, 1455)], False),
    "pity": ("V0009324", [(2330, 1050), (2450, 960), (2560, 940), (2700, 960), (2810, 1040), (2822, 1180), (2790, 1290),
                          (2750, 1400), (2700, 1530), (2590, 1555), (2570, 1600), (2480, 1690), (2350, 1700), (2230, 1640),
                          (2150, 1500), (2110, 1300), (2180, 1130)],
             [(2552, 1222, 92, 50)],
             [(2395, 1562), (2440, 1572), (2490, 1565), (2565, 1545)], False),
    "ache": ("V0009322", [(2040, 760), (2160, 690), (2290, 700), (2400, 780), (2440, 900), (2560, 1000), (2620, 1130),
                          (2620, 1300), (2520, 1430), (2360, 1510), (2220, 1480), (2140, 1390), (2100, 1300), (2060, 1230),
                          (2030, 1130), (2010, 960)],
             [(2208, 905, 104, 48)],
             [(2088, 1232), (2130, 1238), (2170, 1232), (2225, 1224)], True),
    "astonished": ("V0009347", [(1330, 960), (1480, 860), (1700, 790), (1930, 770), (1972, 850), (1978, 980), (1962, 1100),
                                (1990, 1290), (1945, 1350), (1935, 1420), (1928, 1500), (1925, 1590), (1890, 1720),
                                (1760, 1790), (1580, 1800), (1420, 1700), (1300, 1540), (1240, 1350), (1260, 1100)],
                   [(1592, 1052, 104, 62), (1935, 1022, 38, 52)],
                   [(1685, 1500), (1750, 1512), (1820, 1508), (1890, 1500), (1925, 1490)], False),
}
LIPS, BLUSH, WHITES = (255, 188, 170), (255, 222, 206), (255, 255, 255)
MARGIN = 420  # Room under the chin for a jaw that drops.


def _oval(shape, eye, grow=1.0):
    mask = np.zeros(shape, np.uint8)
    x, y, w, h = eye
    cv2.ellipse(mask, (int(x), int(y)), (int(w * grow), int(h * grow)), 0, 0, 360, 255, -1, cv2.LINE_AA)
    return mask


def _lids(grey, eyes, how, size):
    """Engraved lids: curved lines on the skin round them, a fold above and lashes below."""
    page = np.ones_like(grey)
    mask = np.zeros(grey.shape, np.uint8)
    for x, y, w, h in eyes:
        around = _oval(grey.shape, (x, y, w, h), 1.5)
        tone = float(np.clip(cv2.mean(grey, around)[0], 0.55, 0.92))
        shut = 0.30 if how == "shut" else -0.12
        lid = np.zeros(grey.shape, np.uint8)
        top = [(x + w * np.cos(a), y - h * 0.95 * np.sin(a)) for a in np.linspace(np.pi, 0, 24)]
        low = [(x + w * np.cos(a), y + h * shut * np.sin(a) + (0 if how == "shut" else -h * 0.05))
               for a in np.linspace(0, np.pi, 24)]
        cv2.fillPoly(lid, [np.array(top + low).astype(np.int32)], 255, cv2.LINE_AA)
        mask = np.maximum(mask, lid)
        step = 0.0125 * size
        for i in range(-2, int(h * 2.2 / step)):
            bow = np.array([(x + w * np.cos(a), y - h * 0.95 + i * step + h * 0.55 * (1 - np.sin(a)))
                            for a in np.linspace(np.pi, 0, 24)])
            cv2.polylines(page, [np.round(bow * 8).astype(np.int32)], False, 0.25,
                          max(2, int(round(step * (0.12 + (1 - tone) * 0.7)))), cv2.LINE_AA, 3)
        lash = np.array(low[::-1])
        cv2.polylines(page, [np.round(lash * 8).astype(np.int32)], False, 0.0, max(2, int(size * 0.011)), cv2.LINE_AA, 3)
        fold = np.array([(x + w * 0.86 * np.cos(a), y - h * 0.62 * np.sin(a)) for a in np.linspace(np.pi * 0.95, 0.15, 20)])
        cv2.polylines(page, [np.round(fold * 8).astype(np.int32)], False, 0.1, max(1, int(size * 0.005)), cv2.LINE_AA, 3)
        mask = np.maximum(mask, cv2.polylines(np.zeros_like(mask), [np.round(lash * 8).astype(np.int32)], False, 255,
                                              max(2, int(size * 0.014)), cv2.LINE_AA, 3))
    return page, mask


def _wide(grey, eyes, by):
    """The eyes again, larger."""
    page, mask = np.ones_like(grey), np.zeros(grey.shape, np.uint8)
    for x, y, w, h in eyes:
        m = np.array([[by, 0, x - by * x], [0, by, y - by * y]], np.float32)
        big = cv2.warpAffine(grey, m, grey.shape[::-1], flags=cv2.INTER_LINEAR, borderValue=1.0)
        own = _oval(grey.shape, (x, y, w * by * 0.98, h * by * 1.02))
        page = np.where(own > 127, big, page)
        mask = np.maximum(mask, own)
    return page, mask


def _tears(grey, eyes, size):
    page, mask = np.ones_like(grey), np.zeros(grey.shape, np.uint8)
    for x, y, w, h in eyes:
        for dx, dy, r in ((-0.35, 1.7, 0.030), (0.3, 2.9, 0.036), (-0.2, 4.4, 0.032)):
            cx, cy, r = x + dx * w, y + dy * h, r * size
            drop = [(cx, cy - r * 2.1)] + [(cx + r * np.cos(a), cy + r * np.sin(a)) for a in np.linspace(-0.5, np.pi + 0.5, 20)]
            drop = np.round(np.array(drop) * 8).astype(np.int32)
            cv2.fillPoly(mask, [drop], 255, cv2.LINE_AA, 3)
            cv2.polylines(page, [drop], True, 0.0, max(2, int(size * 0.006)), cv2.LINE_AA, 3)
            cv2.polylines(mask, [drop], True, 255, max(2, int(size * 0.006)), cv2.LINE_AA, 3)
    return page, mask


def _jaw(grey, face, mouth, drop, size, teeth):
    """The part under the lips, moved down, and the dark that is behind it."""
    h, w = grey.shape
    (ax, ay), (bx, by) = mouth[0], mouth[-1]
    out = (bx - ax) * 0.10
    below = [(bx + out * 1.6, h), (ax - out * 1.6, h)]
    region = np.minimum(face, polygon(grey.shape, [(ax - out, ay), *mouth, (bx + out, by), *below]))
    m = np.array([[1, 0, 0], [0, 1, drop]], np.float32)
    moved = cv2.warpAffine(grey, m, (w, h), borderValue=1.0)
    moved_mask = cv2.warpAffine(region, m, (w, h))
    middle = ((ax + bx) / 2, (ay + by) / 2)
    hole = polygon(grey.shape, [(ax - out, ay), *mouth, (bx + out, by), (bx + out, by + drop + 4),
                                *[(x, y + drop + 4) for x, y in reversed(mouth)], (ax - out, ay + drop + 4)])
    page = np.full_like(grey, 0.0)
    if teeth:
        long = min(drop * 0.36, size * 0.055)
        row = polygon(grey.shape, [*mouth[0:], *[(x * 0.9 + middle[0] * 0.1, y + long) for x, y in reversed(mouth)]])
        page = np.where(row > 127, 1.0, page)
        for i in range(1, 7):
            x = ax + (bx - ax) * i / 7
            cv2.line(page, (int(x), int(min(ay, by) - 20)), (int(x), int(max(ay, by) + long + 20)), 0.0,
                     max(2, int(size * 0.004)), cv2.LINE_AA)
        cv2.polylines(page, [np.round(np.array(mouth) * 8).astype(np.int32)], False, 0.0, max(2, int(size * 0.008)),
                      cv2.LINE_AA, 3)
        page = np.where((row > 127) | (hole <= 127), page, 0.0)
    page = np.where(moved_mask > 127, moved, page)
    edge = cv2.morphologyEx(moved_mask, cv2.MORPH_GRADIENT, np.ones((3, 3)))
    page = np.where(edge > 127, page * 0.35, page)
    return page, np.maximum(hole, moved_mask)


def _stuffed(grey, face, mouth, eyes, size):
    """A mouth that is full: both cheeks blown up."""
    h, w = grey.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    mx, my = grey.dtype.type(np.mean([p[0] for p in mouth])), np.mean([p[1] for p in mouth])
    shift_x, shift_y = np.zeros_like(gx), np.zeros_like(gy)
    for side in (-1, 1):
        cx, cy, r = mx + side * size * 0.20, my - size * 0.02, size * 0.34
        dx, dy = gx - cx, gy - cy
        far = np.sqrt(dx * dx + dy * dy) / r
        pull = np.where(far < 1, 0.52 * (1 - far) ** 1.0, 0)
        shift_x -= dx * pull
        shift_y -= dy * pull
    warp = lambda a: cv2.remap(a, (gx + shift_x).astype(np.float32), (gy + shift_y).astype(np.float32), cv2.INTER_LINEAR)
    return warp(grey), warp(face)


def face(name, tall, frame=None, stuffed=False):
    """All the drawings of one face: plain, lids, eyes and jaws. As tall as asked, held by its middle.

    frame: another face that this one is laid on, eye on eye and mouth on mouth."""
    print_, points, eyes, mouth, flip = FACES[name]
    grey = scan(print_)
    points = np.array(points, np.float32)
    x0, y0 = np.maximum(points.min(0).astype(int) - 60, 0)
    x1, y1 = points.max(0).astype(int) + (60, MARGIN)
    page = np.ones((y1 - y0, x1 - x0), np.float32)
    part = grey[y0:y1, x0:x1]
    page[:part.shape[0], :part.shape[1]] = part
    size = float(points[:, 1].max() - points[:, 1].min())
    mask = polygon(page.shape, points - (x0, y0))
    eyes = [(x - x0, y - y0, w, h) for x, y, w, h in eyes]
    mouth = [(x - x0, y - y0) for x, y in mouth]
    if stuffed:
        page, mask = _stuffed(page, mask, mouth, eyes, size)
    lips = np.zeros(page.shape, np.uint8)
    cv2.polylines(lips, [np.array(mouth).astype(np.int32)], False, 255, int(size * 0.075), cv2.LINE_AA)
    glow = np.zeros(page.shape, np.uint8)
    for x, y, w, h in eyes[:1]:
        cv2.circle(glow, (int(x), int(y + size * 0.20)), int(size * 0.10), 255, -1, cv2.LINE_AA)
    glow = cv2.GaussianBlur(glow, (0, 0), size * 0.05)
    whites = np.zeros(page.shape, np.uint8)
    for eye in eyes:
        whites = np.maximum(whites, _oval(page.shape, eye, 0.72))
    washes = [(glow, BLUSH), (lips, LIPS)]
    middle = (points.min(0) + points.max(0)) / 2 - (x0, y0)
    units, joint, angle = tall / size, middle, 0.0
    if frame:
        units, joint = _aligned(name, frame, tall)
        joint = joint - (x0, y0)

    def out(grey_, mask_, colours):
        return placed(np.dstack([ink(grey_, colours, size * 0.008), mask_.astype(np.float32)]), joint, units, angle, flip)

    # The edge of a face is soft, so that it grows out of what it lies on.
    soft = cv2.GaussianBlur(cv2.erode(mask, np.ones((9, 9))), (0, 0), size * 0.007)
    made = {"plain": out(page, soft, washes)}
    for how in ("shut", "half"):
        made["eyes-" + how] = out(*_lids(page, eyes, how, size), [])
    made["eyes-wide"] = out(*_wide(page, eyes, 1.42), [])
    made["eyes-weep"] = out(*_tears(page, eyes, size), [(np.full(page.shape, 255, np.uint8), (176, 220, 240))])
    for how, drop, teeth in (("a", 0.075, True), ("o", 0.045, False), ("yawn", 0.21, True)):
        down = np.array([[1, 0, 0], [0, 1, drop * size]], np.float32)
        low = cv2.warpAffine(lips, down, page.shape[::-1])
        made["mouth-" + how] = out(*_jaw(page, mask, mouth, drop * size, size, teeth), [(low, LIPS)])
    return made


def _aligned(name, frame, tall):
    """So that one eye and the mouth fall where they are in the other face."""
    def marks(n):
        _, points, eyes, mouth, flip = FACES[n]
        ys = [p[1] for p in points]
        return (np.array(eyes[0][:2], np.float32), np.mean(np.array(mouth, np.float32), 0), max(ys) - min(ys),
                (np.array(points, np.float32).min(0) + np.array(points, np.float32).max(0)) / 2, flip)
    eye, lip, _, _, flip = marks(name)
    eye2, lip2, size2, middle2, _ = marks(frame)
    units = tall / size2 * abs(lip2[1] - eye2[1]) / abs(lip[1] - eye[1])
    # The point in this print that lies on the middle of the other face.
    scale = tall / size2 / units
    back = (middle2 - (eye2 + lip2) / 2) * scale
    if flip:
        back[0] *= -1
    return units, (eye + lip) / 2 + back
