#!/usr/bin/env python3
"""Compose the garden overview. Run capture_3d_renders.mjs first. Requires Pillow."""
from pathlib import Path

from render_architectural_plates import HERE, INK, MUTED, PAPER, TEAL, Plate, sources
from PIL import Image, ImageStat

# The 2x capture has a 59 px title, 45 px key, two 638 x 538 px frames
# separated by 4 px, then a caption. Extract only the actual 3D scenes.
VIEWPORTS = [(0, 208, 1276, 1284), (1284, 208, 2560, 1284)]


def image_file(path: Path):
    with Image.open(path) as im:
        return im.convert("RGB")


def compose():
    _, receipts = sources()
    capture = HERE / "3d-overview-before-after.png"
    if not capture.exists():
        raise SystemExit("Run node capture_3d_renders.mjs to create the overview first.")
    overview = image_file(capture)
    if overview.size != (2560, 1440):
        raise ValueError("Unexpected overview layout. Check the capture viewport dimensions.")
    reference = HERE.parent / "site-reference"
    aerial = next((path for path in (reference / "rinconada-satellite-overview.png",
                                     reference / "rinconada-satellite-closeup.png")
                   if path.is_file()), None)
    p = Plate()
    p.header("Garden rules before and after", "Simulated findings  ·  Written approval reported for all four trellises",
             "HOSTED SIMULATIONS   /   DEC 17, 2026")
    columns = [
        (65, 725, MUTED, "Site reference" if aerial else "At pathway grade", "Palo Alto"),
        (769, 1551, INK, "Before", "Adopted 2020/2021"),
        (1553, 2335, TEAL, "After", "Proposed Nov 24, 2026"),
    ]
    for i, (left, right, color, title, date) in enumerate(columns):
        p.rect(left, 191, right, 259, color)
        p.text(left+22, 225, title, 33, PAPER, "b")
        p.text(right-22, 225, date, 26, PAPER, "d", "r")
        box = (left, 259, right, 919)
        if i:
            frame = overview.crop(VIEWPORTS[i-1])
            if min(ImageStat.Stat(frame).stddev) < 8:
                raise ValueError(f"Empty 3D viewport: {title}")
            p.paste(frame, box)
        elif aerial:
            # Keep the reference image intact, including its attribution, scale and north arrow.
            photo = image_file(aerial)
            if photo.width != photo.height:
                raise ValueError("Use a square reference to preserve its scale bar.")
            p.paste(photo, box)
        else:
            # No substitute imagery. Show the sourced dimensional comparison instead.
            p.rect(*box, "#e4eee4")
            for j, (label, words) in enumerate([
                ("7 ft", "Adopted maximum"),
                ("5 ft", "Proposed maximum"),
                ("3 ft", "Adopted limit for new PVC"),
            ]):
                y = 374 + 190*j
                p.text(110, y, label, 60, INK, "title")
                p.text(110, y+64, words, 30, INK, "d")
    p.text(65, 965, "Reading the model", 34, INK, "b")
    p.text(65, 1022, "Four cases from plot A1 appear in separate", 26, INK, "d", limit=650)
    p.text(65, 1063, "beds. Locations and shadows are illustrative.", 26, MUTED, limit=650)
    p.text(65, 1104, "Height planes above pathway grade", 25, MUTED, limit=650)
    for i, (feet, tint) in enumerate([(3, "#5de6fb"), (5, "#ffe066"), (7, "#bda9ff")]):
        x = 65 + i*217
        p.rect(x, 1137, x+56, 1153, tint, MUTED)
        p.text(x+72, 1145, f"{feet} ft", 25, INK, "b")
    details = [
        ("7 ft maximum", "IV.C.1–4",
         "6 ft wood fits the cap. Overall status is undetermined.",
         "8 ft wood and new 6 ft PVC are noncompliant.",
         "4 ft wood clears the reported factors only.",
         "Existing fences must meet conditions under IV.C.6."),
        ("5 ft maximum", "VI.C.1–4",
         "Review covers 6 ft wood, 8 ft wood and 6 ft PVC.",
         "Approval conflicts with the cap. At 4 ft, the plot",
         "is clear but notices still require review.",
         "Open side required. No compost bins (VI.C.6, VI.D.7)."),
    ]
    for (left, right, color, *_), (headline, clause, *lines) in zip(columns[1:], details):
        p.text(left+10, 965, headline, 37, color, "b")
        p.text(right-12, 965, clause, 25, color, "b", "r")
        for j, line in enumerate(lines):
            p.text(left+10, 1022+j*41, line, 26, INK if j == 0 else MUTED,
                   "d" if j == 0 else "m", limit=right-left-28)
    p.rect(0, 1190, 2400, 1350, INK)
    for x, name, story in [(65, "ADOPTED", "Adopted height"),
                           (1210, "PROPOSED", "Proposed matched height")]:
        count, url = receipts[story]
        p.text(x, 1242, f"{name} HEIGHT RECEIPT    /    {count} CHECKS PASSED", 23, "#bde1c8", "b")
        p.text(x, 1297, url, 24, PAPER, limit=1115)
    p.save("hero-before-after-board.png")


if __name__ == "__main__":
    compose()
