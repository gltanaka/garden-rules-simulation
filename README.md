# Garden Rules Simulation

Prompt Space research comparing Palo Alto's existing community garden guidelines with the November 24, 2026 proposal. These are community garden program guidelines, not the municipal code as a whole. This is a neutral research demonstration, not legal advice or a prediction of what gardeners will do.

## Before-and-after 3D visualization

[![Aerial and paired 3D overview of the adopted and proposed garden guidelines](visualization/renders/hero-before-after-board.png)](visualization/renders/hero-before-after-board.png)

- **Comparison plates & 3D renders:** [visualization/renders/](visualization/renders/README.md) — [height elevations](visualization/renders/elevation-height-comparison.png), [plot access & upkeep plans](visualization/renders/plot-rules-matrix-plate.png), [3D overview](visualization/renders/3d-overview-before-after.png), [6 ft wood](visualization/renders/3d-case1-6ft-wood-before-after.png), [6 ft PVC](visualization/renders/3d-case4-6ft-pvc-before-after.png), [fence & compost](visualization/renders/3d-case5-fence-compost-before-after.png), and [eye-level shared pathway](visualization/renders/3d-eyelevel-pathway-before-after.png).
- **Interactive 3D WebGL viewer:** [visualization/web/](visualization/web/README.md) — offline Three.js before/after viewer with synced orbit camera, split-wipe slider, 3 ft / 5 ft / 7 ft height planes, and hosted receipt inspector (`python3 -m http.server 8000 --bind 127.0.0.1 --directory visualization`).
- **Site & aerial grounding:** [visualization/site-reference/site-grounding.md](visualization/site-reference/site-grounding.md) — Rinconada Community Garden (1213 Newell Rd / Newall Rd) winter 2025–26 Santa Clara County 3-inch aerial imagery (County of Santa Clara, Eagle View-Pictometry International Corp.) and City garden photo references.

## Prompt interface diagrams

Each prompt links to its generated SVG. Browse the [adopted cards](.pdd/cards/adopted/prompts/) or [proposed cards](.pdd/cards/proposed/prompts/) on GitHub. To regenerate locally with PDD CLI 0.2.4, run `pdd draw` from the repository root. Check the result with `pdd draw --check` and commit the cards with their prompt links.

## Sources

- [Existing guidelines, last revised in 2020](https://www.paloalto.gov/files/assets/public/v/2/community-services/parks-and-open-space/community-gardens/revised-garden-guidelines-feb-25-2020-final.docx.pdf). The November 24 staff report identifies this exact document as the existing guidelines and dates approval to May 12, 2021.
- [November 24 proposed guidelines](https://cityofpaloalto.primegov.com/api/compilemeetingattachmenthistory/historyattachment/?historyId=ce1b6b4c-04da-4944-bbd6-8081c08cadcf)
- [November 24 staff report](https://cityofpaloalto.primegov.com/api/compilemeetingattachmenthistory/historyattachment/?historyId=28dae5c5-0aea-43cc-acd3-1fe904e21bba)

## Hosted comparison (PDD 0.2.4)

The December 17, 2026 hosted runs passed seven of eight test-backed Stories and 105 of 107 checks. Adopted height had two output mismatches. The [comparison report](comparison/results.md) covers all six matched cases, the adopted walkthrough, and the additional proposal tests. It includes receipts and check counts for completed attempts.

## Earlier proposal-only runs

- [Payment and enforcement](https://runtime.promptdriven.ai/r/bd1cd8f1-038e-4af2-9abd-b629cbd00c15): 6 checks passed, with observed calls to the relevant proposal sections.
- [Height, approval, and enforcement](https://runtime.promptdriven.ai/r/a713f023-e19e-4b40-a2fc-f93813666fb4): 7 checks passed, with observed calls to the relevant proposal sections.
- [Fertilizer cross-reference](https://runtime.promptdriven.ai/r/5578acd5-b428-4389-8544-65b9c00703a2): 5 checks passed, including the actual proposal cross-reference call.

Passing checks verify the scenario and call trace, not the correctness of the guideline as law or full coverage of the proposal. In the proposal, a timely workday payment may trigger plot loss under a literal reading, and written approval does not clearly resolve the five-foot limit for a taller wooden trellis. Treat these as findings for human review.

Adopted text fidelity was checked against the indexed PDF text. The repository includes the [extraction notes](adopted/sources/README.md).
