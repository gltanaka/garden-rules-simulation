# Rinconada Monte Carlo comparisons

[![Ten years of simulated retention across three readings](montecarlo-10yr-board.png)](montecarlo-10yr-board.png)

[Garden Rules hub](../index.html) · [Interactive simulator](../simcity/) · [Annual figures and clickable receipts](figures.html)

## Reading the board

The starting population is 185 synthetic households. Retention counts households continuously on their original plots. A replacement household can occupy a plot after the original household leaves. Retention therefore differs from occupancy.

- **Green circles** show the adopted 2020/2021 baseline.
- **Rust squares** show a strict literal reading of the November 24, 2026 proposal.
- **Blue diamonds** show the clarified proposal. This scenario accepts qualifying approval for taller structures, applies the modeled one-month payment extension and treats timely workday payment as a cure.

The lines connect annual medians over 200 matched runs. The bands span the 10th through 90th percentiles of simulated retention at each year end. The tables show the same annual data to one decimal place. The model uses the same random event inputs across readings. Household characteristics, behavior, inspection rates and enforcement choices are assumptions. Hosted Prompt Space receipts document individual case responses. They do not estimate those rates, validate forecasts or establish City action.

## Reading the captures

- [Year 5, strict versus adopted](simcity-year5-strict-vs-adopted.png) and [year 10, strict versus adopted](simcity-year10-strict-vs-adopted.png) show turnover under the same reading at two dates.
- [Year 10, clarified versus adopted](simcity-year10-clarified-vs-adopted.png) changes the four interpretation switches while preserving the baseline.
- [Year 10, skyline](simcity-skyline-lens.png) compares the 7 ft and 5 ft general caps. The added print key counts occupied plots with 4–5 ft PVC from the displayed seed, at the start and at month 120.

Each map shows seed 1, one simulated garden. The fan charts summarize all 200 runs. The map and the charts can differ. Locations are illustrative. The [site notes](../site-reference/site-grounding.md) explain the reference imagery and its limits.

## Rebuild

Run from this directory on macOS with Node 22.4+ and Google Chrome. Set `CHROME_PATH` to select a different executable. The Python script uses the existing `../renders/.build/lib` Pillow installation or a system Pillow. If neither is present, install Pillow into this directory and set `PYTHONPATH` as below.

```sh
mkdir -p .check
TMPDIR="$PWD/.check" /opt/homebrew/bin/python3 -m pip install --no-cache-dir --target .check/lib 'Pillow>=10'
export PYTHONPATH="$PWD/.check/lib"
```

```sh
node --check capture_simcity_renders.mjs
node capture_simcity_renders.mjs
/opt/homebrew/bin/python3 -B render_montecarlo_summary_plate.py
node capture_simcity_renders.mjs --check-hub
```

The capture script starts a temporary loopback server with the repository subpath used on GitHub Pages. It opens an isolated Chrome profile, waits for `window.__SIMCITY_READY__ === true`, checks the controls, maps and fans, then captures the complete page at 2× device scale. It checks that the years and retention medians in the browser agree with the summary model. The four PNGs are staged until every capture succeeds. The server and profile are removed on exit. Use `--preview-only` to rebuild just the hub’s year-five map from the same model.

The Python script calls [simulation_series.mjs](simulation_series.mjs) to run the simulator worker for strict and clarified defaults. It verifies that their adopted distributions agree. It also builds the figures page, reads receipt URLs from [the kernel](../../comparison/simcity-kernel.json), and generates the remaining hub previews. When the kernel is absent, the board labels model results provisional and uses earlier [hosted case receipts](../../comparison/results.md). Without the worker, it shows only the study design. Run the Python step again after the capture pass to link all available PNGs.

The hub check opens the landing page at 320, 390, 820, 1024 and 1440 CSS pixels, decodes thumbnails, checks local URLs and anchors, and detects overflow and intersecting text. It also tests the figures page at phone and desktop widths. Screenshots go to the ignored `.check/` directory.
