#!/usr/bin/env python3
"""Draw the two Rinconada plates from the local comparison. Requires Pillow >= 10."""
import json
import math
import random
import re
import sys
from datetime import date
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
# Allow an isolated Pillow install without touching the system Python.
if (HERE / ".build/lib/PIL").is_dir():
    sys.path.append(str(HERE / ".build/lib"))

from PIL import Image, ImageDraw, ImageFont

ROOT = HERE.parents[1]
W, H, S = 2400, 1350, 2
PAPER, INK, MUTED = "#faf9f4", "#153d36", "#455e58"
RULE, GRID, GREEN, TEAL = "#b8c9bd", "#dee5db", "#246548", "#126e70"
OCHRE, RUST, BLUE = "#975514", "#a13528", "#385972"
STATUS = {
    "Undetermined": (BLUE, "#e2ebf2", "?"),
    "Noncompliant": (RUST, "#fae3dc", "×"),
    "Needs Human Review": (OCHRE, "#faebc9", "?"),
    "Clear on reported facts": (GREEN, "#dceee1", "✓"),
    "Plot clear · Notices review": (OCHRE, "#faebc9", "?"),
}


def sources():
    """Fail on revised case inputs, receipts or rule geometry pending editorial review."""
    report = (ROOT / "comparison/results.md").read_text()
    facts = json.loads((ROOT / "comparison/fixed-facts.json").read_text())
    heights = [c["facts"] for c in facts if c["route"] == "height"]
    fees = [c["facts"] for c in facts if c["route"] == "registration"]
    if ([(f["height_feet"], f["material"], f.get("color")) for f in heights] !=
            [(6, "wood", None), (8, "wood", None), (4, "wood", None), (6, "PVC", "green")]
            or not all(f["garden"] == "Rinconada" and f["plot_id"] == "A1" and
                       f["new_structure"] and f["prior_written_coordinator_approval"]
                       and not (f["unsafe"] or f["shades_neighbor"] or f["outside_plot"])
                       for f in heights)
            or [(f["as_of"], (date.fromisoformat(f["as_of"]) - date.fromisoformat(
                f["due_date"])).days, f["received_on"]) for f in fees] !=
                [("2027-03-02", 60, None), ("2027-02-01", 31, None)]):
        raise ValueError("Review the updated fixed case facts before drawing.")
    checks = {
        "adopted/prompts/adopted-plot.prompt.md": [
            "exceeds 3 feet in height", "must not exceed 7 feet", "existing grade",
            "exceeding 3 feet is not permitted", "No Fences are allowed",
            "pre-existing individual plot fences", "free of weeds equally"],
        "proposed/prompts/plot-responsibility.prompt.md": [
            "exceeds five feet in height requires prior approval", "existing grade",
            "may not exceed five feet", "five feet or less in height are permitted",
            "at least one fully open side", "2 feet wide", "up to 1 foot",
            "Compost containers and fermentation containers are prohibited"],
        "comparison/results.md": [
            "`null` · 6/7", "Noncompliant · 7/7", "Compliant on reported height",
            "Plot clear, notices review", "Review · 6/6", "review` · 9/9",
            "undetermined` · 7/7", "Notices `review` · 6/6", "full payment in lieu on day 20"]
    }
    for filename, excerpts in checks.items():
        content = " ".join((ROOT / filename).read_text().split())
        for phrase in excerpts:
            if phrase not in content:
                raise ValueError(f"Recheck {filename} for {phrase!r}")
    receipts = {}
    for line in report.splitlines():
        if "| [Receipt](" in line:
            name, verdict, count, link = (x.strip() for x in line.split("|")[1:5])
            url = re.fullmatch(r"\[Receipt\]\((https://runtime\.promptdriven\.ai/r/[-0-9a-f]{36})\)", link)
            receipts[name] = (count, url[1])
    return heights, receipts


@lru_cache(None)
def font(kind, size):
    mac = Path("/System/Library/Fonts")
    if (mac / "Avenir Next.ttc").exists():
        if kind == "title":
            return ImageFont.truetype(str(mac / "Supplemental/Georgia.ttf"), size*S)
        return ImageFont.truetype(str(mac / "Avenir Next.ttc"), size*S,
                                  index={"b": 0, "d": 2, "m": 5}[kind])
    name = {"title": "DejaVuSerif", "m": "DejaVuSans"}.get(kind, "DejaVuSans-Bold")
    return ImageFont.truetype(name + ".ttf", size*S)


def xy(points):
    return [(round(x*S), round(y*S)) for x, y in points]


class Plate:
    """Logical coordinates are final pixels. Rasterize at double resolution for clean edges."""
    def __init__(self, width=W, height=H):
        self.size = (width, height)
        self.im = Image.new("RGB", (width*S, height*S), PAPER)
        self.d = ImageDraw.Draw(self.im)
        self.labels = []

    def line(self, points, color, w=1):
        self.d.line(xy(points), color, max(1, round(w*S)), joint="curve")

    def rect(self, x, y, r, b, color, edge=None, w=1, radius=0):
        self.d.rounded_rectangle(xy([(x, y), (r, b)]), round(radius*S),
                                 fill=color, outline=edge, width=round(w*S))

    def dot(self, x, y, r, color, edge=None, w=1):
        self.d.ellipse(xy([(x-r, y-r), (x+r, y+r)]), color, edge, round(w*S))

    def polygon(self, points, color):
        self.d.polygon(xy(points), color)

    def dash(self, x, y, end, color, width=1.5, on=10, gap=7):
        while x < end:
            self.line([(x, y), (min(end, x+on), y)], color, width)
            x += on + gap

    def text(self, x, y, msg, size, color=INK, kind="m", align="l", limit=None):
        # Anchor to the actual optical center vertically, including ascenders/descenders.
        while True:
            f = font(kind, size)
            left, top, right, bottom = self.d.textbbox((0, 0), msg, font=f)
            if not limit or right-left <= limit*S:
                break
            size -= 1
            if size < 16:
                raise ValueError(f"Label too wide: {msg}")
        x0 = round(x*S - {"l": left, "c": (left+right)/2, "r": right}[align])
        y0 = round(y*S - (top+bottom)/2)
        box = (x0+left, y0+top, x0+right, y0+bottom)
        if not (0 <= box[0] < box[2] <= self.im.width and 0 <= box[1] < box[3] <= self.im.height):
            raise ValueError(f"Out of bounds: {msg}")
        for (a, b, c, d), other in self.labels:
            if max(a, box[0]) < min(c, box[2]) and max(b, box[1]) < min(d, box[3]):
                raise ValueError(f"Text collision: {msg} / {other}")
        self.labels.append((box, msg))
        self.d.text((x0, y0), msg, font=f, fill=color)

    def paste(self, img, box):
        self.im.paste(img.resize(((box[2]-box[0])*S, (box[3]-box[1])*S),
                                 Image.Resampling.LANCZOS), (box[0]*S, box[1]*S))

    def save(self, name):
        result = self.im.resize(self.size, Image.Resampling.LANCZOS)
        result.save(HERE / name, dpi=(240, 240), optimize=True)
        print(f"{name}   {self.size}   {len(self.labels)} labels checked")

    def header(self, title, subtitle, number):
        self.rect(0, 0, W, 9, INK)
        self.text(66, 47, "RINCONADA COMMUNITY GARDEN     /     PALO ALTO", 22, TEAL, "b")
        self.text(66, 109, title, 60, INK, "title", limit=1480)
        self.text(2335, 47, number, 22, TEAL, "b", "r")
        self.text(2335, 112, subtitle, 24, MUTED, "d", "r", 885)
        self.line([(65, 162), (2335, 162)], INK, 2)


def leaf(p, x, y, angle, length, width, color):
    co, si = math.cos(angle), math.sin(angle)

    def point(u, v):
        return (x+length*u*co-width*v*si, y+length*u*si+width*v*co)

    p.polygon([point(u, v) for u, v in ((0, 0), (.22, -.75), (.53, -1),
               (.77, -.66), (1, 0), (.72, .62), (.41, .9), (.16, .55))], color)
    p.line([point(0, 0), point(.76, -.07)], "#e1dba1", .6)


def board(p, x, y, end, bottom, rng):
    p.rect(x, y, end, bottom, "#c38a54", "#694c35", 1.2)
    p.line([(x+1, bottom-1), (x+1, y+1), (end-1, y+1)], "#f0c08c", 1.5)
    horiz = end-x > bottom-y
    for i in range(14):
        a, b = sorted((rng.random(), rng.random()))
        f = rng.uniform(.19, .84)
        if horiz:
            start = x+a*(end-x), y+f*(bottom-y)
            stop = x+b*(end-x), y+f*(bottom-y)+.7
        else:
            start = x+f*(end-x), y+a*(bottom-y)
            stop = x+f*(end-x)+.7, y+b*(bottom-y)
        p.line([start, stop], rng.choice(["#a46840", "#dca675"]), .65)


def trellis(p, x, grade, feet, pvc, unit):
    rng = random.Random(31+feet+pvc)
    top, half = grade-feet*unit, 2.55*unit
    left, right = x-half, x+half
    for a in range(1, 8):
        k = left+(right-left)*a/8
        p.line([(k, top+7), (k, grade-13)], "#8d8775", 1)
    for y in range(top+22, grade-12, 19):
        p.line([(left, y), (right, y)], "#8d8775", 1)
    if pvc:
        for a in [left, right]:
            p.rect(a-5, top+5, a+5, grade-1, "#246448", "#13422f")
            p.rect(a-3, top+8, a-1, grade-1, "#74a783")
        for y in (grade-15, top+6):
            p.rect(left, y-5, right, y+5, "#296946", "#184c33")
            p.line([(left, y-2), (right, y-2)], "#77b28d", 2)
            for a in (left, right):
                p.rect(a-7, y-6, a+7, y+10, "#337855", "#18482f", 1.5, 3)
                p.line([(a-4, y-3), (a+4, y-3)], "#82ba89", 1.5)
    else:
        for a, sign in ((left, 1), (right, -1)):
            p.line([(a, top+47), (a+sign*42, top+5)], "#7f5434", 9)
            p.line([(a, top+47), (a+sign*42, top+5)], "#d19a60", 6)
            board(p, a-6, top+2, a+6, grade-1, rng)
        for y in (top, grade-19):
            board(p, left-13, y, right+13, y+11, rng)
            for a in (left, right):
                p.dot(a, y+5.5, 2.4, "#574738")
                p.dot(a-.5, y+5, 1, "#ded2bc")
    greens = ["#68843f", "#4a793e", "#35693a", "#8b9e4e", "#3b5a32"]
    for i, offset in enumerate((-.79, -.45, .08, .61, .84)):
        height = (grade-top-14)*[.73, .43, .26, .86, .52][i]
        last = (x+half*offset, grade)
        for j in range(1, int(height), 9):
            a, b = x+half*offset+math.sin(j/17+i)*10, grade-j
            p.line([last, (a, b)], "#3d673a", 2)
            last = (a, b)
            sign = (-1)**(j//9)
            leaf(p, a, b, rng.uniform(-.8, -.12) if sign > 0 else rng.uniform(3.3, 4),
                 rng.uniform(13, 24), rng.uniform(4, 8), rng.choice(greens))
            if rng.random() < .18 and j > 13:
                p.dot(a+7*sign, b+5, 5, "#c8522f", "#a64622")
                p.dot(a+6*sign, b+3, 1.6, "#f4aa5a")
    for i in range(53):
        a = rng.uniform(left-20, right+20)
        leaf(p, a, grade-1, rng.uniform(-2.9, -.22), rng.uniform(6, 24),
             rng.uniform(2, 6), rng.choice(greens))


def badge(p, x, y, label):
    fg, bg, symbol = STATUS[label]
    width = min(446, font("b", 23).getlength(label)/S+76)
    p.rect(x-width/2, y-22, x+width/2, y+22, bg, radius=22)
    p.dot(x-width/2+25, y, 13, fg)
    if symbol == "✓":
        p.line([(x-width/2+18, y), (x-width/2+23, y+5), (x-width/2+32, y-5)], PAPER, 3)
    else:
        p.text(x-width/2+25, y, symbol, 20, PAPER, "b", "c")
    p.text(x+14, y, label, 23, fg, "b", "c", width-55)


FINDINGS = [
    [("Undetermined", "6 ft fits the cap. The run returned null.", "Grade and wood treatment unknown."),
     ("Noncompliant", "8 ft exceeds the 7 ft maximum.", "Approval did not override IV.C.3."),
     ("Clear on reported facts", "Height, approval, shade and safety pass.", "Overall compliance undetermined."),
     ("Noncompliant", "New PVC above 3 ft is prohibited", "even with approval (IV.C.4).")],
    [("Needs Human Review", "Approval conflicts with the 5 ft cap.", "Verify the current approver and grade."),
     ("Needs Human Review", "8 ft exceeds both caps. The draft run", "left the approval conflict unresolved."),
     ("Plot clear · Notices review", "No approval needed at 4 ft. Notices", "flag grade and treated wood (VI.C.7)."),
     ("Needs Human Review", "Written approval under VI.C.4 conflicts", "with the 5 ft maximum in VI.C.3.")],
]


def elevation(heights, receipts):
    p = Plate()
    p.header("Trellis height and material", "Four new structures on plot A1  ·  Written approval reported",
             "01   /   ELEVATIONS")
    start, step, unit = 459, 469, 35
    centers = [start+step*(i+.5) for i in range(4)]
    p.text(66, 201, "PATHWAY GRADE  /  FT", 22, MUTED, "b")
    for i, (x, f) in enumerate(zip(centers, heights)):
        name = "green PVC" if f.get("color") else f["material"]
        p.text(x, 201, f"{i+1:02d}     {f['height_feet']} ft {name}", 29, INK, "b", "c")
    for row, base in enumerate([552, 1033]):
        accent = TEAL if row else INK
        y0 = base-9*unit
        p.rect(65, y0, 373, base, "#e3eee8" if row else "#e8ece4")
        p.rect(65, y0, 72, base, accent)
        labels = ["After", "Proposed", "Nov 24, 2026", "VI.C.1–4", "5 ft maximum",
                  "Approval above 5 ft", "PVC allowed to 5 ft"] if row else [
                  "Before", "Adopted", "2020/2021", "IV.C.1–4", "7 ft maximum",
                  "Approval above 3 ft", "New PVC up to 3 ft"]
        for j, (offset, size) in enumerate(zip((40, 95, 133, 181, 223, 258, 290),
                                               (45, 32, 28, 22, 25, 23, 23))):
            p.text(94, y0+offset, labels[j], size, accent, "b" if j in (0, 3, 4) else "d", limit=262)
        p.line([(94, y0+157), (342, y0+157)], RULE, 1.5)
        p.rect(start, y0, 2335, base, "#f4f5ee")
        for i, (x, f) in enumerate(zip(centers, heights)):
            ft, pvc = f["height_feet"], f["material"] == "PVC"
            cap = 5 if row else (3 if pvc else 7)
            top = base-ft*unit
            if ft > cap:
                p.rect(x-135, top, x+135, base-cap*unit, "#f8e9c9" if row else "#f6ded5")
            for level in range(10):
                y = base-level*unit
                if level in (3, 5, 7):
                    color = (OCHRE if row else RUST) if level == cap else "#98a9a0"
                    p.dash(start+step*i, y, start+step*(i+1), color, 2.5 if level == cap else 1.5)
                else:
                    p.line([(start+i*step, y), (start+(i+1)*step, y)], GRID)
                if not i:
                    p.text(start-19, y, str(level), 21, INK if level in (0, 3, 5, 7) else MUTED,
                           "b" if level in (0, 3, 5, 7) else "m", "r")
            if i:
                p.line([(start+i*step, y0), (start+i*step, base)], RULE)
            trellis(p, x, base, ft, pvc, unit)
            dim = x+154
            p.line([(dim, top), (dim, base)], INK, 1.6)
            for y in (top, base):
                p.line([(dim-9, y), (dim+9, y)], INK, 1.5)
                p.line([(dim-5, y+5), (dim+5, y-5)], INK, 2)
            p.rect(dim+9, top-15, dim+75, top+15, "#f4f5ee")
            p.text(dim+16, top, f"{ft} ft", 22, INK, "b", limit=57)
            status, a, b = FINDINGS[row][i]
            badge(p, x, base+43, status)
            p.text(x, base+89, a, 22, INK, "d", "c", step-22)
            p.text(x, base+120, b, 22, MUTED, "m", "c", step-22)
        p.line([(start, base), (2335, base)], INK, 3)
        for x in range(start+9, 2335, 12):
            p.line([(x, base+2), (x-6, base+8)], "#9c9076", 1)
        p.text(66, base+45, "HOSTED CHECKS", 19, MUTED, "b")
        story = "Proposed matched height" if row else "Adopted height"
        count = receipts[story][0]
        p.text(66, base+88, f"{count} passed", 28, accent, "b")
        if not row:
            p.text(66, base+121, "Two output checks failed.", 21, MUTED)
            p.line([(65, 695), (2335, 695)], RULE, 2)
    p.rect(0, 1190, W, H, INK)
    p.text(65, 1225, "Tint shows height above the applicable cap. Heights are drawn from pathway grade for comparison. Actual grade was not verified.", 24, PAPER, "d")
    for x, title, story in [(65, "ADOPTED", "Adopted height"), (1210, "PROPOSED", "Proposed matched height")]:
        p.text(x, 1271, f"{title}   /   HOSTED HEIGHT RECEIPT", 19, "#addabd", "b")
        p.text(x, 1310, receipts[story][1], 23, PAPER, limit=1110)
    p.save("elevation-height-comparison.png")


def pin(p, x, y, n, color):
    p.dot(x, y, 20, color, PAPER, 2.5)
    p.text(x, y, str(n), 22, PAPER, "b", "c")


def garden_bed(p, x, y, cols, rows, rng):
    end, bottom = x+cols*57+12, y+rows*57+12
    p.rect(x+5, y+7, end+5, bottom+7, "#b6a589", radius=3)
    p.rect(x, y, end, bottom, "#cea878", "#896642", 2, 3)
    p.rect(x+6, y+6, end-6, bottom-6, "#84684a", "#675038", 1.5)
    for i in range(cols*rows*60):
        a, b = rng.uniform(x+7, end-7), rng.uniform(y+7, bottom-7)
        p.dot(a, b, rng.uniform(.6, 1.9), rng.choice(["#ac9169", "#604e37", "#907557"]))
    for i in range(cols):
        for j in range(rows):
            a, b = x+34.5+57*i+rng.uniform(-3, 3), y+34.5+57*j+rng.uniform(-3, 3)
            p.dot(a+3, b+4, 19, "#5f5433")
            greens = (["#577e47", "#32705b", "#91ac65", "#478255"] if i % 2
                      else ["#526734", "#94a946", "#a0ac52", "#7f9345"])
            for k in range(15):
                length = rng.uniform(20, 29)*(1-k/23)
                leaf(p, a, b, k*2.4+j, length, length*.4, rng.choice(greens))
            if (i+j) % 3 == 1:
                for k in range(3):
                    p.dot(a+7*math.cos(2.1*k), b+7*math.sin(2.1*k),
                          4.8, "#e7893c" if i % 2 else "#ce512d", "#913922")
            else:
                p.dot(a, b, 5, "#c8cb7a")


def fence(p, x, y, end, bottom):
    p.line([(x+3, y+5), (end+3, bottom+5)], "#9d9277", 9)
    p.line([(x, y), (end, bottom)], "#644932", 8)
    p.line([(x, y), (end, bottom)], "#cc9864", 4)
    steps = round(math.hypot(end-x, bottom-y)/89)
    for j in range(steps+1):
        a, b = x+(end-x)*j/steps, y+(bottom-y)*j/steps
        p.rect(a-7, b-7, a+7, b+7, "#b58550", "#684831", 1.5)
        p.dot(a, b, 2, "#644932")


def plan(p, x, draft):
    # A schematic crop. The 2 ft example spans exactly 112 pixels, split at 56.
    color = TEAL if draft else INK
    rng = random.Random(551)
    end, y, edge = x+560, 279, 755
    p.rect(x, y, end, edge, "#e3d9bf")
    for _ in range(2600):
        p.dot(rng.uniform(x+1, end-1), rng.uniform(y+1, edge-1),
              rng.uniform(.4, 1.5), rng.choice(["#c2b295", "#eee6d2", "#d1c5a9"]))
    garden_bed(p, x+34, y+47, 5, 3, rng)
    garden_bed(p, x+34, y+272, 4, 2, rng)
    garden_bed(p, x+377, y+47, 2, 4, rng)
    # A top view of a green pipe frame, with the height given in the keyed notes.
    p.rect(x+57, y+132, x+302, y+145, "#205339", radius=5)
    p.line([(x+62, y+136), (x+296, y+136)], "#7bb080", 3)
    for a in (x+60, x+298):
        p.dot(a, y+138, 10, "#28644d", "#154735", 2)
        p.dot(a, y+138, 5, "#a6b6a1")
    cx, cy = x+441, y+373
    if not draft:
        p.dot(cx+4, cy+6, 47, "#aca489")
        p.dot(cx, cy, 47, "#565444", "#393f35", 2)
        p.dot(cx, cy, 40, "#797a65", "#b5b49a", 1.5)
        for j in range(-2, 3):
            p.line([(cx-27, cy+j*10), (cx+27, cy+j*10)], "#585946", 3)
        p.rect(cx-16, cy-6, cx+16, cy+6, "#373d31", radius=3)
    else:
        for i in range(0, 360, 18):
            p.d.arc(xy([(cx-45, cy-45), (cx+45, cy+45)]), i, i+10, RUST, 2*S)
        p.line([(cx-32, cy+32), (cx+32, cy-32)], RUST, 5)
    for a in [x+8, end-8]:
        fence(p, a, y+8, a, edge-8)
    fence(p, x+8, y+8, end-8, y+8)
    if draft:
        p.dash(x+18, edge-3, end-18, TEAL, 3)
        for a in (x+168, x+314):
            p.line([(a, edge+30), (a, edge-42)], TEAL, 5)
            p.polygon([(a-11, edge-35), (a+11, edge-35), (a, edge-55)], TEAL)
    else:
        fence(p, x+8, edge-8, end-8, edge-8)
    # Render the path behind the access arrows, leaving all signage in open areas.
    p.rect(x, edge, end, edge+112, "#e4e5de")
    if draft:
        p.rect(x, edge, end, edge+56, "#cbe2d3")
        p.rect(x, edge+56, end, edge+112, "#dbe6ec")
        p.dash(x, edge+56, end, MUTED)
        for a in (x+168, x+314):
            p.line([(a, edge), (a, edge+30)], TEAL, 5)
        p.text(x+411, edge+28, "1 ft  ·  plot side", 20, INK, "b", "c", 155)
        p.text(x+411, edge+84, "1 ft  ·  neighbor", 20, BLUE, "b", "c", 163)
    else:
        p.text(x+271, edge+56, "SHARED PATHWAY", 21, MUTED, "b", "c")
    p.line([(x, edge+112), (end, edge+112)], MUTED, 2)
    p.line([(x+27, edge), (x+27, edge+112)], INK, 2)
    for yy in (edge, edge+112):
        p.line([(x+17, yy+1), (x+37, yy+1)], INK, 2)
        p.line([(x+22, yy+6), (x+32, yy-4)], INK, 1.5)
    p.rect(x+41, edge+38, x+97, edge+74, PAPER, radius=5)
    p.text(x+69, edge+56, "2 ft", 21, INK, "b", "c")
    for i, (a, b) in enumerate([(x+239, edge-12), (cx+44, cy-30),
                                (x+181, y+138), (x+129, edge+56)]):
        pin(p, a, b, i+1, color)
    p.text(x, 902, "PLAN   /   ILLUSTRATIVE PLOT", 18, MUTED, "b")
    for j in range(2):
        p.rect(end-181+56*j, 897, end-125+56*j, 907, INK if j == 0 else PAPER, INK)
    p.text(end-56, 902, "2 ft", 19, MUTED, "b")


NOTES = [
    [
        ("Fence   /   IV.C.6", "No new perimeter fences. The enclosed",
         "example shows an existing fence, subject",
         "to conditions. No gates or enclosed taps."),
        ("Compost   /   IV.C.9", "The adopted plot section addresses",
         "green waste disposal. It does not explicitly",
         "authorize or ban a personal compost bin."),
        ("New green PVC   /   IV.C.4", "A 5 ft structure exceeds the 3 ft PVC",
         "limit. Approval does not lift that ban.",
         "Permitted PVC must be a neutral color."),
        ("Shared path   /   IV.A.4–5", "Neighbors share weeding equally. Keep",
         "paths wide enough for a full wheelbarrow.",
         "No numeric width is specified here."),
    ],
    [
        ("Open side   /   VI.C.6", "Keep one full side open to a shared path.",
         "Enclosure needs current coordinator",
         "approval in writing. The open-side rule remains."),
        ("Compost   /   VI.D.7", "Compost and fermentation containers",
         "are prohibited in the garden because",
         "they attract rodents."),
        ("New green PVC   /   VI.C.4", "A 5 ft structure is permitted. Above 5 ft,",
         "written approval language conflicts with",
         "the general maximum in VI.C.3."),
        ("Shared path   /   VI.A.5", "Maintain the adjacent half. For a 2 ft path,",
         "each side clears up to 1 ft of weeds and",
         "clutter. Allow a loaded wheelbarrow through."),
    ],
]


def matrix(receipts):
    p = Plate()
    p.header("Plot access and upkeep", "Rule illustrations  ·  The 2 ft path is an example, not a minimum.",
             "02   /   PLOT PLANS")
    p.line([(1200, 186), (1200, 921)], RULE, 2)
    for draft, x in enumerate((65, 1235)):
        color = TEAL if draft else INK
        p.text(x, 218, "After" if draft else "Before", 46, color, "title")
        p.text(x+173, 222, "Proposed Nov 24, 2026" if draft else "Adopted 2020/2021", 28, color, "d")
        plan(p, x, draft)
        for i, (title, *lines) in enumerate(NOTES[draft]):
            pos, yy = x+608, 299+i*163
            pin(p, pos, yy, i+1, color)
            p.text(pos+33, yy, title, 26, color, "b", limit=460)
            for j, msg in enumerate(lines):
                p.text(pos-13, yy+46+j*32, msg, 22, INK, "m", limit=503)
            if i != 3:
                p.line([(pos-13, yy+139), (x+1099, yy+139)], RULE)
    p.rect(0, 948, W, H, INK)
    p.text(65, 1000, "Hosted simulations", 38, PAPER, "title")
    p.text(2335, 1000, "Registration cases lack receipt dates. Workday is proposal-only. Checks count assertions.", 23, "#d2e9dc", "d", "r", 1760)
    stories = [
        ("Adopted registration · operation counters", "Adopted registration", "III.B.7  /  VI.B.8",
         "Feb 1, day 31  ·  Undetermined", "Mar 2, day 60  ·  Review on rerun",
         "Payment and the actual $25 charge remain unknown."),
        ("Proposed matched registration", "Proposed registration", "V.A.4–5  /  IX.8",
         "Feb 1, day 31  ·  Review on the deadline", "Mar 2, day 60  ·  Review after the deadline",
         "The Jan 1–Feb 1 window and one-month ground differ."),
        ("Proposed connected workday", "Proposed workday", "VIII.6  /  IX",
         "4 hours due, none worked  ·  Review", "Full payment in lieu on day 20",
         "Does payment cure the issue within 30 days?"),
    ]
    for i, (story, name, cite, a, b, c) in enumerate(stories):
        x = 65+i*772
        count, url = receipts[story]
        p.line([(x, 1041), (x+726, 1041)], "#658b7a", 1.5)
        p.text(x, 1081, name, 30, PAPER, "b", limit=465)
        p.text(x+725, 1081, cite, 22, "#addabd", "b", "r", 245)
        for j, msg in enumerate((a, b, c)):
            p.text(x, 1133+j*37, msg, 24, PAPER, "d" if j < 2 else "m", limit=730)
        p.text(x, 1262, f"HOSTED RECEIPT   /   {count} CHECKS PASSED", 19, "#addabd", "b")
        p.text(x, 1305, url, 21, PAPER, limit=735)
    p.save("plot-rules-matrix-plate.png")


if __name__ == "__main__":
    height_cases, reports = sources()
    elevation(height_cases, reports)
    matrix(reports)
