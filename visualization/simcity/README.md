# Rinconada Garden Simulator

From the repository root, start a static HTTP server and open [the simulator](http://127.0.0.1:8000/visualization/simcity/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

There is no compilation, CDN, login or live interpreter call. Use a web server that serves `.mjs` as JavaScript. The simulator also works when only this directory is served locally. Serve the full repository for the optional aerial, 3D viewer, prompt reader and local source links. Following a hosted receipt requires network access.

## Explore

- Choose a scenario and open **Policy & assumptions** to change interpretations and rates. Running the model resets the paired sample with the same seed numbers.
- The two maps show one seed at the same month. Play or scrub the timeline. Inspect any bed, or use the plot picker to reach R-001 through R-185. Zoom and drag to pan both maps together.
- The charts summarize all runs. Click a chart to scrub, or hover to read the median and percentile bounds. The physical mix selector changes the feature. Expand **All monthly indicators** for the exact selected month and a comparison of seed values to simulated ranges.

| Query | Values | Default |
| --- | --- | --- |
| `preset` | `strict`, `clarified`, `mixed`, `high` | `mixed` |
| `year` | 1–10, end of calendar year | 5 |
| `lens` | `lifecycle`, `skyline`, `ambiguity`, `fence` | `lifecycle` |
| `runs` | 50, 200, 500 | 200 |
| `seed` | 1 through the run count | 1 |
| `hud` | 0 hides the surrounding controls, 1 shows them | 1 |

[Example capture](http://127.0.0.1:8000/visualization/simcity/?preset=strict&year=10&lens=skyline&seed=1&runs=200&hud=0). Wait for `window.__SIMCITY_READY__ === true`. The flag resets for new batches. `window.__SIMCITY_BATCH_MS__` reports worker computation time.

## Evidence and interpretation

[The v1 kernel](../../comparison/simcity-kernel.json) contains 12 hosted Story receipts, eight rule transitions, four ambiguities and editable model inputs. `kernel-loader.mjs` validates the fetched JSON and extracts the parameters. If the file is absent or incompatible it uses `kernel-snapshot.mjs`. The **Model notes** panel reports which source was used. See the [kernel evidence](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=comparison/simcity-kernel-evidence.md) and [comparison](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=comparison/results.md).

The model assumes level pathway grade for threshold comparisons. The hosted cases leave facts such as wood treatment and approver identity unresolved. Simulated households, enforcement frequencies and projected outcomes are illustrative. No legal advice or City endorsement.

The synthetic 185-plot layout follows the garden's visible taper and western cross aisle, using the draft plot count. It cannot identify actual licenses or residents. [Site reference](https://gltanaka.github.io/garden-rules-simulation/visualization/prompts/?doc=visualization/site-reference/site-grounding.md). Optional 832 ft aerial overview © County of Santa Clara, Eagle View-Pictometry International Corp. Site origin © OpenStreetMap contributors.

## Computation

- `sim-worker.mjs` hashes the seed, plot, tick and event stream into deterministic common random draws. Applicant attributes are keyed by identity. Branching and turnover do not shift future exogenous draws. Months 1–120 follow the shared tick-zero population. Bit-packed states and event logs are kept for the selected seed.
- Annual incident and illness hazards are converted to monthly probabilities. Inspection can produce one physical or maintenance notice at a time. A cure period or recovery grant spans one tick. The draft annual renewal decision uses the rolling 24-month standing flag. Two program years of notice counts are tracked separately. The additional timing references are III.A.5 / IV.4, VI.B.7 / IX.7 and the proposed Good Standing glossary.
- The strict scenario applies the deadline and printed caps. It permits a configurable risk of loss after timely workday payment. The clarified scenario allows eligible approval exceptions, a March 1 registration threshold and payment as cure. Mixed enforcement holds approval conflicts for review and samples the strict share for payment decisions. The high-delay scenario uses strict readings and quadruples both delayed-payment shares in 2031. Individual switches can hold any dispute for review.
- Confirmed submission delays are modeled independently of the missing-receipt examples. Adopted termination requires exceeding both clocks. Fixed-window forfeiture, illness relinquishment and nonrenewal are separate from formal termination. Only proposed formal termination automatically loses the deposit and delays reapplication for 36 months.
- Applicants join a dated FIFO queue. Each month's arrivals use randomized rounding. Expired offers and void starts move to the next applicant. Wait is the median of completed waits to successful assignment, excluding still-waiting households. A missing median is shown as a dash. A returning household does not restore continuous original retention.
- Percentiles interpolate sorted outcomes at each month and exclude undefined observations. They describe simulated variation under the settings. They are not statistical confidence intervals or City forecasts. Staff notices cover the trailing 12 months.

## Checks

Run `node --test visualization/simcity/sim-worker.test.mjs` from the root. The tests compare the offline snapshot with the source when present. To refresh the bundled snapshot after a reviewed v1 kernel update, run in this directory:

```sh
node --input-type=module -e "import fs from 'node:fs'; const json=fs.readFileSync('../../comparison/simcity-kernel.json','utf8'); JSON.parse(json); fs.writeFileSync('kernel-snapshot.mjs','export default '+json)"
```
