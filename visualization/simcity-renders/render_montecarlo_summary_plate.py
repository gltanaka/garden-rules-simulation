#!/usr/bin/env python3
"""Render local Monte Carlo outputs and update the four lightweight hub previews."""
from html import escape
import json
import re
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RENDERS = HERE.parent / "renders"
KERNEL = ROOT / "comparison/simcity-kernel.json"
BOARD = HERE / "montecarlo-10yr-board.png"
sys.path.insert(0, str(RENDERS))
sys.path.insert(0, str(RENDERS / ".build/lib"))
from render_architectural_plates import INK, MUTED, PAPER, RULE, TEAL, Plate, sources, xy
from PIL import Image, ImageDraw, ImageOps

COLORS = ("#1c5242", "#b45231", "#14718b")
SCENARIOS = ("Adopted", "Strict literal", "Clarified")


def previews():
    """Use real rendered pixels for every preview. The map is extracted by the capture pass."""
    def thumbnail(name, source, box=None, size=(820, 400)):
        with Image.open(source) as image:
            cropped = image.crop(box) if box else image
            resize = ImageOps.pad if name == "plates" else ImageOps.fit
            options = {"color": PAPER} if name == "plates" else {}
            out = resize(cropped.convert("RGB"), size, method=Image.Resampling.LANCZOS, **options)
            out.save(HERE / (name + ".webp"), quality=92, method=6)

    thumbnail("viewer", RENDERS / "3d-case1-6ft-wood-before-after.png", (0, 362, 1276, 984))
    thumbnail("plates", RENDERS / "elevation-height-comparison.png", (461, 165, 1395, 563))
    thumbnail("sources", HERE.parent / "site-reference/rinconada-satellite-overview.png",
              (238, 353, 1058, 753))
    if not (HERE / "simulator.webp").exists():
        thumbnail("simulator", RENDERS / "3d-overview-before-after.png",
                  (0, 208, 1276, 1284), size=(1440, 900))


def load_kernel():
    if not KERNEL.is_file():
        return None
    data = json.loads(KERNEL.read_text())
    if data.get("schema_version") != "garden-simcity-kernel.v1":
        raise ValueError("Unsupported kernel version. Check the schema before rebuilding.")
    settings = data["default_assumptions"]
    if (data["site"]["plots"], settings["horizon_years"], settings["runs"]) != (185, 10, 200):
        raise ValueError("The kernel and published simulation dimensions differ.")
    return data


def save(p):
    # Plate.save normally writes under visualization/renders. Always save locally instead.
    image = p.im.resize(p.size, Image.Resampling.LANCZOS)
    image.save(BOARD, dpi=(240, 240), optimize=True)
    print(BOARD.name, image.size, len(p.labels), "labels checked")


def pending():
    p = Plate()
    p.header("Ten years at Rinconada", "185 plots   /   200 paired runs planned   /   Seed 1",
             "MONTE CARLO   /   STUDY DESIGN")
    p.text(66, 247, "Simulation results pending", 48, INK, "title")
    p.text(66, 320, "The comparison needs the local simulation model and the hosted case record. No trajectories are shown yet.", 30, MUTED)
    for i, (name, lines) in enumerate(zip(SCENARIOS, [
        ["Use the 2020/2021 guidelines", "as the baseline for comparison."],
        ["Test a literal reading of the", "November 24, 2026 proposal."],
        ["Change how ambiguous clauses", "apply to the same simulated plots."],
    ])):
        x = 66+i*768
        p.rect(x, 428, x+720, 438, COLORS[i])
        p.text(x, 513, name, 43, COLORS[i], "title")
        for j, line in enumerate(lines):
            p.text(x, 591+j*47, line, 32, INK, limit=710)
    p.line([(66, 757), (2334, 757)], RULE, 2)
    p.text(66, 845, "Questions behind the comparison", 44, INK, "title")
    p.text(66, 935, "VI.C.1, 3–4    Can prior approval resolve the proposed 5 ft height limit?", 31, INK, "d")
    p.text(66, 1003, "V.A.4–5, IX.8    How does the registration window interact with the one-month ground?", 31, INK, "d")
    p.text(66, 1071, "VIII.6, IX    Does payment in lieu during the cure period resolve missed workday hours?", 31, INK, "d")
    p.rect(0, 1179, 2400, 1350, INK)
    p.text(66, 1240, "HOSTED CASES   /   PDD 0.2.4 PROMPT SPACE", 23, "#bde1c8", "b")
    p.text(66, 1300, "https://github.com/gltanaka/garden-rules-simulation/blob/main/comparison/results.md", 29, PAPER)
    save(p)


def marker(p, i, x, y, r=8):
    color = COLORS[i]
    if i == 0:
        p.dot(x, y, r, color, PAPER, 2)
    elif i == 1:
        p.rect(x-r, y-r, x+r, y+r, color, PAPER, 2)
    else:
        p.polygon([(x, y-r-2), (x+r+2, y), (x, y+r+2), (x-r-2, y)], color)


def trajectories(p, series):
    """Annual medians with a 10th to 90th percentile ribbon, on a shared percent axis."""
    p.text(66, 220, "Original households still on their plots", 40, INK, "title")
    p.text(1452, 223, "Median line   /   10th–90th percentile band", 26, MUTED, "d", "r", 565)
    left, right, top, bottom = 169, 1424, 300, 647

    def xp(year):
        return left + (right-left)*year/10

    def yp(percent):
        return bottom - (bottom-top)*percent/100

    for n in range(0, 101, 20):
        y = yp(n)
        p.text(left-22, y, f"{n}%", 23, MUTED, "d", "r")
        p.line([(left, y), (right, y)], RULE if n else INK, 1.5)
    for year in range(11):
        x = xp(year)
        p.line([(x, bottom), (x, bottom+7)], MUTED, 2)
        p.text(x, bottom+32, "Start" if not year else str(year), 22, MUTED, "d", "c")
    p.text(66, bottom+32, "Year", 22, INK, "b")
    for i, vals in enumerate(series):
        if len(vals) != 11 or any(not 0 <= lo <= med <= hi <= 100 for lo, med, hi in vals):
            raise ValueError("Expected 11 annual retained household percentiles, from 0 to 100%.")
        lo = [(xp(t), yp(v[0])) for t, v in enumerate(vals)]
        hi = [(xp(t), yp(v[2])) for t, v in enumerate(vals)]
        ImageDraw.Draw(p.im, "RGBA").polygon(xy(lo + hi[::-1]), fill=COLORS[i]+"2b")
    for i, vals in enumerate(series):
        points = [(xp(t), yp(v[1])) for t, v in enumerate(vals)]
        p.line(points, COLORS[i], 4)
        for x, y in points:
            marker(p, i, x, y, 5 if i != 1 else 7)
    for i, (title, vals) in enumerate(zip(SCENARIOS, series)):
        x = 66+i*479
        p.rect(x, 726, x+448, 860, ("#e6eee4", "#f6e9de", "#e0eff0")[i], radius=7)
        marker(p, i, x+32, 760, 11)
        p.text(x+57, 760, title, 26, COLORS[i], "b")
        p.text(x+426, 760, "YEAR 10", 19, COLORS[i], "b", "r")
        p.text(x+20, 819, f"{vals[-1][1]:.1f}%", 46, COLORS[i], "b")
        p.text(x+426, 819, f"Year 5    {vals[5][1]:.1f}%", 22, MUTED, "d", "r")


def drivers(p, kernel):
    p.line([(1518, 200), (1518, 858)], RULE, 2)
    p.text(1570, 220, "Four choices under review", 40, INK, "title")
    # Describe how the presets resolve each question, separately from the hosted verdict.
    entries = [
        ("height_wood_approval", "Wood above 5 ft", "VI.C.1, VI.C.3",
         "Strict enforces the cap. Clarified accepts prior",
         "approval from the current coordinator."),
        ("pvc_over_five_approval", "PVC above 5 ft", "VI.C.1, VI.C.3, VI.C.4",
         "Strict applies the same cap. Clarified allows",
         "an exception with verified written approval."),
        ("payment_window_vs_one_month", "Registration", "V.A.4, V.A.5, IX.8",
         "Strict models forfeiture for payment after Feb 1.",
         "Clarified tests March 1 as the threshold."),
        ("workday_timely_payment", "Workday payment", "VIII.6, IX",
         "Strict keeps the risk of loss after payment on",
         "day 20. Clarified treats payment as a cure."),
    ]
    questions = {q["id"]: q for q in kernel["ambiguities"]} if kernel else {}
    for j, (key, title, cite, a, b) in enumerate(entries):
        if kernel:
            if questions[key]["default_option"] != "review":
                raise ValueError(f"Recheck the default disposition of {key}.")
            cite = ", ".join(questions[key]["clauses"])
        y = 302+j*148
        p.text(1570, y, title, 29, TEAL, "b")
        p.text(2335, y, cite, 22, MUTED, "b", "r", 425)
        p.text(1570, y+46, a, 27, INK, limit=765)
        p.text(1570, y+83, b, 27, INK, limit=765)
        if j < len(entries)-1:
            p.line([(1570, y+116), (2335, y+116)], RULE, 1.5)


def draw_receipts(p, records):
    p.rect(0, 913, 2400, 1350, INK)
    p.text(65, 958, "HOSTED PROMPT SPACE RECEIPTS    /    PDD 0.2.4", 23, "#bde1c8", "b")
    p.text(2335, 958, "Receipts document case tests. The scenarios illustrate assumptions about enforcement.", 24, PAPER, "d", "r", 1470)
    if not records:
        p.text(65, 1060, "Hosted receipts pending.", 28, PAPER)
        return
    cols = 2 if len(records) <= 12 else 3
    rows = (len(records)+cols-1)//cols
    if rows > 9:
        raise ValueError("Receipt list requires a larger board.")
    width, height = 2295//cols, 337//rows
    for index, (title, url) in enumerate(records):
        x = 65 + (index % cols)*width
        y = 991 + (index // cols)*height
        p.line([(x, y), (x+width-38, y)], "#557d6e", 1.5)
        if rows <= 6:
            p.text(x, y+height*.27, title, min(22, int(height*.35)), "#bde1c8", "b", limit=width-42)
            p.text(x, y+height*.71, url, 21, PAPER, limit=width-42)
        else:
            p.text(x, y+height/2, url, 22, PAPER, limit=width-42)


def summary(series, records, kernel):
    p = Plate()
    p.header("Ten years at Rinconada", "185 plots    /    200 paired runs    /    2020/2021 rules vs. Nov 24, 2026 draft",
             "PROVISIONAL MODEL   /   NEW RECEIPTS PENDING" if kernel is None else "MONTE CARLO   /   2027–2036")
    trajectories(p, series)
    drivers(p, kernel)
    draw_receipts(p, records)
    save(p)


def receipt_links(kernel):
    """Pair the matched cases first and include every other v1 receipt in file order."""
    if kernel is None:
        _, existing = sources()
        names = ["Adopted height", "Proposed matched height", "Adopted registration · operation counters",
                 "Proposed matched registration", "Proposed connected workday"]
        return [(name, existing[name][1]) for name in names]
    records = []
    pairs = ["adopted-height", "comparison-height", "adopted-registration", "comparison-registration",
             "adopted-plot-transitions", "proposed-plot-transitions", "adopted-lifecycle", "proposed-lifecycle"]
    rank = {name: i for i, name in enumerate(pairs)}
    for item in sorted(kernel["receipts"], key=lambda row: rank.get(row["id"], len(pairs))):
        url = item["receipt_url"]
        if not re.fullmatch(r"https://runtime\.promptdriven\.ai/r/[a-f0-9-]{36}", url):
            raise ValueError(f"Unexpected receipt URL for {item['id']}")
        title = item["id"].removeprefix(item["version"] + "-").replace("-", " ")
        title = title.replace("comparison ", "matched ").replace("crossref", "cross-reference")
        checks = f"{item['checks_passed']}/{item['checks_total']} checks"
        label = f"{item['version'].capitalize()} {title}  ·  {checks}"
        records.append((label, url))
    if len({url for _, url in records}) != len(records) or not records:
        raise ValueError("Expected a distinct hosted URL for each Story.")
    return records


def write_tables(series, records, provisional):
    """Provide selectable numbers and clickable links alongside the flat PNG."""
    links = "\n".join(f'<li><a href="{escape(url)}">{escape(label)}</a></li>' for label, url in records)
    shots = [
        ("simcity-year5-strict-vs-adopted.png", "Year 5 · Strict"),
        ("simcity-year10-strict-vs-adopted.png", "Year 10 · Strict"),
        ("simcity-year10-clarified-vs-adopted.png", "Year 10 · Clarified"),
        ("simcity-skyline-lens.png", "Year 10 · Skyline"),
    ]
    views = ' '.join(f'<a href="{file}">{title}</a>' for file, title in shots if (HERE/file).is_file())
    rows = []
    if series:
        for year, values in enumerate(zip(*series)):
            cells = ''.join(f'<td><b>{med:.1f}%</b> <small>{lo:.1f}–{hi:.1f}%</small></td>'
                            for lo, med, hi in values)
            rows.append(f'<tr><th scope="row">{year or "Start"}</th>{cells}</tr>')
    statement = ("Provisional model. New hosted receipts are pending. The links below cover earlier cases."
                 if provisional else "The model uses the simulator’s default rates. The kernel documents individual case tests and four unresolved questions.")
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ten-year figures and receipts · Garden Rules</title>
<style>
body{{border-top:6px solid #153d36;margin:0;background:#faf9f4;color:#153d36;font:16px/1.55 'Avenir Next',system-ui,sans-serif}}
main{{width:min(92%,1040px);margin:32px auto 72px}}
h1,h2{{font:normal clamp(34px,5vw,60px)/1.12 Georgia,serif;letter-spacing:-.04em;margin:32px 0 16px}}
h2{{font-size:32px}}a{{font-weight:600;color:#126e70;text-underline-offset:4px}}nav{{display:flex;gap:14px 28px;flex-wrap:wrap}}
table{{margin-top:20px;width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums}}
th,td{{padding:9px 6px;border-bottom:1px solid #becdc3}}th:first-child{{text-align:left}}
thead{{background:#e5ede4}}small{{color:#455e58;margin-left:8px;white-space:nowrap}}
ul{{padding-left:1.4em;columns:2}}li{{break-inside:avoid;margin-bottom:7px}}
@media(max-width:800px){{small{{display:block;margin:0}}ul{{columns:1}}th,td{{padding:7px 2px;font-size:clamp(12px,3vw,16px)}}}}
</style></head><body><main>
<nav><a href="../">← Garden Rules</a><a href="montecarlo-10yr-board.png">Summary board</a><a href="#receipts">Hosted receipts</a></nav>
<h1>Ten years at Rinconada</h1>
<p>Each column shows the share of the 185 original households still continuously on their plots. The bold figure is the median across 200 runs. The range covers the 10th to 90th percentiles. All scenarios use the same random events.</p>
<p>{statement}</p>
<nav>{views}</nav>
<table><thead><tr><th scope="col">Year</th><th scope="col">Adopted</th><th scope="col">Strict literal</th><th scope="col">Clarified</th></tr></thead>
<tbody>{''.join(rows) or '<tr><td colspan="4">Simulation results pending</td></tr>'}</tbody></table>
<h2 id="receipts">Hosted Prompt Space receipts</h2>
<p>Case checks do not establish probabilities of enforcement. These are illustrative simulations, with no City endorsement.</p>
<ul>{links}</ul>
<nav><a href="https://github.com/gltanaka/garden-rules-simulation/blob/main/comparison/results.md">Read the comparison report</a><a href="https://github.com/gltanaka/garden-rules-simulation/blob/main/comparison/simcity-kernel-evidence.md">Review the four open questions</a></nav>
</main></body></html>
"""
    (HERE / "figures.html").write_text(html)


def main():
    previews()
    kernel = load_kernel()
    worker = HERE.parent / "simcity"
    if not all((worker / file).exists() for file in (
            "sim-worker.mjs", "assumptions.mjs", "kernel-loader.mjs", "rinconada-plots.mjs")):
        pending()
        write_tables(None, receipt_links(kernel), kernel is None)
        return
    result = subprocess.run(["node", str(HERE / "simulation_series.mjs")], check=True,
                            text=True, stdout=subprocess.PIPE, cwd=HERE, timeout=120)
    data = json.loads(result.stdout)
    records = receipt_links(kernel)
    summary(data["series"], records, kernel)
    write_tables(data["series"], records, kernel is None)
    print("Hosted receipts:", len(records))
    print("Median retention at year 10:", [round(arm[10][1], 2) for arm in data["series"]])


if __name__ == "__main__":
    main()
