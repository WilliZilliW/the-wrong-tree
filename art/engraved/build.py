"""Cuts everything out and packs it on sheets for the game: `python build.py`.

Needs opencv-python-headless, numpy and pillow. The old prints are fetched into `sources/`, which is not kept in git."""
import json
import os

import cv2
from PIL import Image

from prints import everything

cv2.setNumThreads(2)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/art/engraved")
SIDE = 2048
GAP = 4


def pack(made):
    """Rows on square sheets, the tallest first."""
    sheets, place = [], {}
    x = y = row = 0
    page = None
    for name, drawing in sorted(made.items(), key=lambda item: -item[1]["image"].height):
        image = drawing["image"]
        w, h = image.width + GAP, image.height + GAP
        if page is None or (x + w > SIDE and y + row + h > SIDE):
            page = Image.new("RGBA", (SIDE, SIDE), (0, 0, 0, 0))
            sheets.append(page)
            x = y = row = 0
        if x + w > SIDE:
            x, y, row = 0, y + row, 0
        page.paste(image, (x, y))
        place[name] = [len(sheets) - 1, x, y, image.width, image.height, *[round(v, 1) for v in drawing["joint"]]]
        x += w
        row = max(row, h)
    return sheets, place


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    made, marks = everything()
    sheets, place = pack(made)
    for i, sheet in enumerate(sheets):
        box = sheet.getbbox()
        sheet.crop((0, 0, SIDE, box[3])).save(os.path.join(OUT, f"figures-{i}.webp"), quality=82, alpha_quality=90, method=6)
    density = next(iter(made.values()))["density"]
    with open(os.path.join(HERE, "../../src/looks/engraved/prints.json"), "w") as out:
        json.dump({"density": density, "sheets": len(sheets), "marks": marks, "prints": dict(sorted(place.items()))}, out)
        out.write("\n")
    print(len(made), "prints on", len(sheets), "sheets")
