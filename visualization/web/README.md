# Rinconada garden comparison

From the repository root, serve the full repository to include the optional aerial image, prompt cards and evidence.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the comparison](http://127.0.0.1:8000/visualization/web/) or [the aerial version](http://127.0.0.1:8000/visualization/web/?satellite=1). The 3D scene also works on its own when serving only the `web` folder. Use HTTP with JavaScript MIME types for ES modules and WebGL 2 enabled. No build, login, CDN, or live simulator connection is needed. Following a hosted receipt requires internet access.

Select a plot or use the camera menu. Drag to orbit, scroll or pinch to zoom, and right-drag or pan with two fingers. In wipe mode, drag the circular handle. Use the height guides button to show foot gauges and all three levels, then toggle individual planes.

## Capture parameters

| Parameter | Values | Default |
| --- | --- | --- |
| `mode` | `side-by-side`, `wipe`, `before`, `after` | `side-by-side` |
| `preset` | `overview`, `walk`, `top`, `elevation`, `a1` through `a6` | `overview` |
| `envelopes` | `1` for 3, 5 and 7 ft guides | `0` |
| `labels` | `0` to hide plot tags | `1` |
| `hud` | `0` to hide controls and captions | `1` |
| `satellite` | `1` to load the sibling PNG with park fallback | `0` |

Wait for `window.__GARDEN_READY__ === true` before capture. Example [clean A1 comparison with gauges](http://127.0.0.1:8000/visualization/web/?mode=side-by-side&preset=a1&envelopes=1&labels=0&hud=0&satellite=0). On narrow portrait screens the synchronized views stack vertically.

## Scope and sources

- [Hosted comparison](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=comparison/results.md) and [fixed facts](../../comparison/fixed-facts.json) supply the simulated findings in `rules-data.mjs`. All matched fixtures refer to A1. The model places the four height cases at A1–A4 for comparison. A5 and A6 illustrate the [adopted](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=adopted/prompts/adopted-plot.prompt.md) and [proposed](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=proposed/prompts/plot-responsibility.prompt.md) text. The registration and workday runs are independent of those illustrations.
- `landscape.mjs` generates deterministic geometry and textures in feet. The six 10 × 16 ft plots, 2 ft paths, 4 ft aisle, level grade and sunlight are design assumptions. They do not establish actual plot boundaries, shade, wood treatment or compliance.
- `scene.mjs` shares one camera between scissored before and after renders. `aerial-worker.mjs` optionally decodes [the local aerial](../site-reference/rinconada-aerial-ground.png) at 552.96 ft square, with north along negative Z. Preserve the aerial credit when sharing clean captures. County of Santa Clara, Eagle View-Pictometry International Corp. See [site grounding](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=visualization/site-reference/site-grounding.md).
- `app.mjs` handles controls, projected labels, capture settings, and the inspector. Three.js 0.180.0 core, WebGL renderer and OrbitControls are vendored from the npm distribution under the [MIT license](vendor/LICENSE).

Advisory research demonstration. No legal advice or City endorsement.
