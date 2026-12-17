# Rinconada Community Garden · visual reference

Use one site and the same reported structure heights in both views. The comparison illustrates simulated findings. It does not reconstruct past conditions or establish City action.

## Locate and scale the scene

**37.44500065° N, 122.13790245° W** is the midpoint of the bounding box of [OpenStreetMap way 23741668 v5](https://www.openstreetmap.org/way/23741668/history/5) ([geometry](https://api.openstreetmap.org/api/0.6/way/23741668/full.json), [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright)). The garden lies east of the library ([Mapcarta](https://mapcarta.com/W23741668)). [City records, item 15](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/reports/city-manager-reports-cmrs/year-archive/2018/id-9114.pdf#page=76) give **1213 Newell Road**. The [program page](https://www.paloalto.gov/Departments/Community-Services/Parks-Open-Space-Golf-Division/Community-Gardens) uses Newell Street. [Draft III](../../proposed/prompts/garden-hours.prompt.md) prints Newall Rd. and **185 plots**. Both the [2023](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/agendas-minutes/parks-and-recreation-commission/agendas-minutes/2023-agendas-and-minutes/4-apr/prc_community-garden-program-update_april-2023.pdf#page=4) and [2024](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/agendas-minutes/parks-and-recreation-commission/agendas-minutes/2024-agendas-and-minutes/10/prc_community-garden-program-update-presentation_10.22.24.pdf#page=4) City updates listed 195. Use the draft count for the scenarios.

| North-up image | Pixels | ft/px | m/px | Side in feet |
|---|---:|---:|---:|---:|
| [Overview](rinconada-satellite-overview.png) | 1280² | 0.65 | 0.19812 | 832 |
| [North-central detail](rinconada-satellite-closeup.png) | 1024² | 0.17 | 0.051816 | 174.08 |
| [Clean ground plane](rinconada-aerial-ground.png) | 2048² | 0.27 | 0.082296 | 552.96 |

**Aerial credit** · County of Santa Clara, Eagle View-Pictometry International Corp. [OrthoImagery2026](https://maps.santaclaracounty.gov/image/rest/services/Imagery/OrthoImagery2026/ImageServer?f=pjson) · [catalog query](https://maps.santaclaracounty.gov/image/rest/services/Imagery/OrthoImagery2026/ImageServer/query?geometry=-122.1379,37.445&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=Name,LowPS,Category&returnGeometry=false&f=json) · [County item and use notes](https://maps.santaclaracounty.gov/portal/home/item.html?id=5c17ee86512d4a54ada4dd6c9686c630). The 3-inch survey ran Nov 26, 2025 to Jan 11, 2026. Local flight date unknown. The detail view, 49 ft north of center, is oversampled.

Drape the four-tile mosaic once on a **168.542208 m square** centered at the origin. X points east, Y up and Z south. Preserve the credit. [JSON](site-profile.json) gives export URLs, hashes and transforms. Model scale uses separate east and north Web Mercator corrections at the origin. Expect positional uncertainty, baked-in trees and shadows.

## What to model

The grid runs roughly north–south and narrows around its edges. A cross aisle opens toward the western parking area. Homes lie east. Keep a sunny core with deep perimeter shade. [Rinconada Park](https://www.paloalto.gov/Departments/Community-Services/Parks-Open-Space-Golf-Division/Neighborhood-Parks/Rinconada-Park) documents live oaks and redwoods nearby. Individual tree species at the garden edge are uncertain.

The City reports variable sizes. Two visible growing areas span about **21 × 15 ft** and **12 × 24 ft**. Three clear path spans (15, 23 and 27 detail pixels) measure **2.6, 3.9 and 4.6 ft**. One southwest bed measures **8 × 4.5 ft**. See JSON for endpoints. Boundaries are obscured in places. A 12 × 24 ft model with 3 ft side aisles and a 4.5 ft shared aisle is illustrative. A1 dimensions are unknown.

| Public reference | Visual evidence |
|---|---|
| [City of Palo Alto, October 2024, pp. 12–15](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/agendas-minutes/parks-and-recreation-commission/agendas-minutes/2024-agendas-and-minutes/10/prc_community-garden-program-update-presentation_10.22.24.pdf#page=12) | Low gray-brown plank edges, dark soil, coarse tan chips, low mesh tunnel, open support grid, orange flowers, capped stake and tall blooms. Cloud-filtered light. The dark ribbed container’s purpose is unclear. |
| [City of Palo Alto, May 2023, pp. 3 and 7](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/agendas-minutes/parks-and-recreation-commission/agendas-minutes/2023-agendas-and-minutes/4-apr/prc_community-garden-program-update_april-2023.pdf#page=3) | Timber entrance, green sign, decorative flowers, wire infill, concrete walk and chips. City supplies chips and compost. Distinguish site access from plot gates. |
| [Gino De Grandis, H-16 portrait](https://punchmagazine.com/wp-content/uploads/gino-GDG_5251.jpg) in [Silas Valentino, PUNCH, 2021](https://punchmagazine.com/garden-party/) | Pale and green wire tomato cages, stakes, corn and hose spray in sun. The article places a memorial bench at Eleanor Pardee. |
| [Atherton garden review, PDF p. 14, Google Maps screenshots](https://www.athertonca.gov/DocumentCenter/View/8931/5c-Community-Garden-project-review-and-recommendation-to-explore-further-5_5_21#page=14) | Low rectangles, dry path, upright supports and an elbow pipe. Photographer credits unclear. |

[City comparison photos, pp. 12–15](https://www.cityofpaloalto.org/files/assets/public/v/1/agendas-minutes-reports/agendas-minutes/parks-and-recreation-commission/agendas-minutes/2024-agendas-and-minutes/10/prc_community-garden-program-update-presentation_10.22.24.pdf#page=12) show Arastradero’s orange pipe frame and hose connection, Edith Johnson’s yellow J23 marker, Eleanor Pardee’s irises, chip path and open grids, and Ventura’s deeper plank bed with a red V28 marker. Gravel, pipe material, arch frequency, spigot locations, benches and plot gates remain unverified at Rinconada. Green PVC is a fixture fact. Photos linked only.

## What changes between views

Read [adopted IV](../../adopted/prompts/adopted-plot.prompt.md) against [proposed VI](../../proposed/prompts/plot-responsibility.prompt.md). All [six fixtures](../../comparison/fixed-facts.json) use Rinconada A1. The four height cases report new structures, prior written approval, no adjacent shade, no encroachment and no unsafe condition. Grade and wood treatment remain unverified. Measure from **surrounding path grade**, including any bed rise.

| Reported structure | Adopted 2020/2021 · [height receipt](https://runtime.promptdriven.ai/r/21b53c76-8b64-45a8-925e-7dadc668b913) | Proposed Nov 24, 2026 · [height receipt](https://runtime.promptdriven.ai/r/ef2438b7-6e15-44c4-9f7c-916da0ded76f) |
|---|---|---|
| 6 ft wood | Within 7 ft cap, overall `null` · 6/7 | 1 ft over cap, approval conflict, review · 6/6 |
| 8 ft wood | 1 ft over, noncompliant · 7/7 | 3 ft over, approval conflict, review · 6/6 |
| 4 ft wood | Reported factors comply, overall unknown · 6/7 | Plot clear, approval unnecessary, notices review · 6/6 |
| 6 ft green PVC | Above PVC limit, noncompliant · 7/7 | Written approval and cap conflict, review · 6/6 |

- **Structures, C.1–5 and C.7** · Cap 7 → 5 ft. Prior approval for new structures above 3 → 5 ft. New PVC above 3 ft is barred before. After, PVC through 5 ft is permitted. Above 5 ft, written approval from the current coordinator competes with the cap. Both retain existing PVC until deterioration, bar neighboring shade, chemical treatment and concrete footings, and recommend unpainted wood. Draft explicitly bars pressure treatment.
- **Access, C.6** · Adopted bars new individual fences. Existing fences remain conditional. Draft allows nonrestrictive sections, bars gates, locks and enclosed spigots, and requires one entire side open to a shared path. Its written-approval clause for enclosure leaves a conflict.
- **Objects** · IV.C.9 covers Green Waste disposal without authorizing plot bins. Draft VI.D.7 bars compost and fermentation containers. Sitting benches remain possible under adopted VI.A.7 and draft VI.C.10, which specifies small seating. Container trees and bushes stay at or below 5 ft under D.5.
- **Aisles and water** · Both require wheelbarrow clearance, contained plantings, Y/T connectors on shared spigots and unobstructed paths. Draft VI.A.5 divides maintenance equally. Its 2 ft example sets no numeric minimum. Fence and bin illustrations have no matched receipt.

## Non-spatial results

[Hosted comparison](../../comparison/results.md) · December 17, 2026 · 105/107 assertions. Both misses tested the literal word `complies`. Passing routing checks do not settle outcomes.

[Adopted registration rerun](https://runtime.promptdriven.ai/r/5e22b2f8-7ccd-4b30-8895-efb7d40f4246) and [draft registration](https://runtime.promptdriven.ai/r/0c175b3e-f69b-4492-80b6-be6ef8929648) use missing receipt dates. On February 1 (day 31), adopted returned undetermined and draft review on deadline day. On March 2 (day 60), both returned review. [Adopted III.B.7](../../adopted/prompts/adopted-assignment.prompt.md) uses >30 days for a conditional $25 fee and >60 for referral. [VI.B.8](../../adopted/prompts/adopted-enforcement.prompt.md) uses two months, March 1 here. The [initial run](https://runtime.promptdriven.ai/r/e03a22d5-3e7e-4ea7-b122-b58f46add918) assumed nonpayment in March. The rerun left it unknown. [Draft V.A.4–5](../../proposed/prompts/fees.prompt.md) pairs the January 1–February 1 window with immediate forfeiture for missed submission. [IX.8](../../proposed/prompts/notices.prompt.md) separately uses one month for registration fees. Neither submission nor actual forfeiture follows from a missing receipt alone.

[Draft-only workday receipt](https://runtime.promptdriven.ai/r/fca5f1ba-096e-4e7c-994b-cc0cbecc4e6d) · review, 6/6. Four hours due, zero worked, full payment in lieu on day 20. [VIII.6](../../proposed/prompts/gardener-expectations.prompt.md) links possible loss to payment within 30 days, while IX gives 30 days to cure after first notice. The effect remains unresolved. No physical change or City action follows from these simulations.
