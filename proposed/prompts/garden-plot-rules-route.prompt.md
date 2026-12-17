# Proposed guidelines · trellises, fences and compost

Separate the material rule, access to a plot and disposal rules from any possible notice.

**In short**
- Read one fixed case at a time.
- Carry actual findings between sections.
- Keep missing evidence and conflicts visible.

![Inputs, outputs and dependencies of prompts/garden-plot-rules-route](../../.pdd/cards/proposed/prompts/garden-plot-rules-route.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess` | JSON object with case_id and facts | JSON findings, citations and edges | none | `plot-responsibility.assess_plot`, `notices.assess_enforcement` |

## External ports

- `plot-responsibility.assess_plot`
- `notices.assess_enforcement`

## Dependencies

- [plot-responsibility](./plot-responsibility.prompt.md)
- [notices](./notices.prompt.md)

</details>

## Trace the case

### `assess`

Use only the indicated host-resolved operations. Read the argument directly. Return one JSON record with `case_id`, the fields below, `citations` (flat array of individual section labels, without quotes from the text), and `edges` (actual peer outputs keyed by handoff). Keep short operative quotes in the peer findings. Do not invent a peer result or a City action. Carry the supplied assignment as the license context. Include the original facts with each typed request for details outside its standard fields. Use null for unknowns. Derive all classifications from the cited sections and actual findings. Preserve competing readings in `uncertainties`.

Call `plot-responsibility.assess_plot` once with the assignment and all facts as structure_or_maintenance_facts. Ask for a separate finding and clause for each object present, including any existing-fence conditions, and distinguish a personal container from disposal in shared Green Waste. Forward that exact finding as `plot` with issue_kind `plot` and any notice facts to `notices.assess_enforcement` once. Echo it in `edges.plot_to_notices` and return the latter operation's response as `decision`.

For a trellis, report `pvc_rule` as `permitted`, `prohibited` or `review` on the specific material, newness, height and approval facts. Include the inclusive threshold in feet as `pvc_limit_ft`. Separate this narrow finding from general compliance. Include VI.C.4 in citations.

For a fence and container, report `open_side_required` as a boolean indicating an explicit whole-side requirement, `minimum_open_sides` as the stated number or null, and `fence_finding` with any approval exception and access conflict. Report `compost_rule` as `prohibited`, `permitted`, `unstated` for silence on personal containers, or `review` for a conflict. Examine and cite VI.C.6 and VI.D.7 separately. Do not infer permission from silence.
