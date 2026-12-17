# Rinconada comparison plates

[![Aerial and paired 3D overview of the adopted and proposed garden guidelines](hero-before-after-board.png)](hero-before-after-board.png)

[Height elevations](elevation-height-comparison.png) · [Plot plans and hosted cases](plot-rules-matrix-plate.png) · [3D overview](3d-overview-before-after.png) · [6 ft wood](3d-case1-6ft-wood-before-after.png) · [6 ft PVC](3d-case4-6ft-pvc-before-after.png) · [Fence and compost](3d-case5-fence-compost-before-after.png) · [Shared pathway](3d-eyelevel-pathway-before-after.png)

## Rebuild

Run in this directory with Python 3.10+, Pillow, Node 22.4+ and Chrome. The Python drawings use Avenir Next and Georgia on macOS, with DejaVu Sans and Serif as fallbacks. For a directory-local Pillow installation, run the first two commands once.

```sh
mkdir -p .build
TMPDIR="$PWD/.build" python3 -m pip install --no-cache-dir --target .build/lib 'Pillow>=10'
python3 render_architectural_plates.py
node capture_3d_renders.mjs
python3 compose_hero_board.py
```

The first script works independently of the web scene. It reads [fixed facts](../../comparison/fixed-facts.json) and [hosted checks and receipt URLs](../../comparison/results.md), verifies selected wording in the [adopted](../../adopted/prompts/adopted-plot.prompt.md) and [proposed](../../proposed/prompts/plot-responsibility.prompt.md) rules, and checks label bounds. Review the summaries when the source text changes.

The capture script serves the local visualization directory on a temporary loopback port and uses an isolated Chrome profile. Set `CHROME_PATH` to override the macOS executable. Each pair uses the same camera preset in two frames so each side can display its own planes. The script waits for both readiness signals and verifies height control states before capturing at 2× device scale. The compositor uses the full [credited aerial](../site-reference/rinconada-satellite-overview.png) when available. If both aerial references are absent, it displays a height key instead.

## Reading the drawings

The 2400 × 1350 elevations use 35 pixels per foot from pathway grade. Reported heights are exact on that scale. Widths, planting and structural details are illustrative. The plan uses 56 pixels per foot for the proposed 2 ft example, with two equal 1 ft maintenance strips. The example sets no minimum width. The 3D exhibits separate four matched cases that all use plot A1. The fence, compost and 5 ft PVC examples illustrate text provisions. Only the height, registration and workday findings shown here have hosted receipts. Check counts describe test assertions. The simulations do not establish City action.
