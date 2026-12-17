# Garden height Story route

Evaluate the specific issue using the source section prompts. This route adds no ordinance rules.

**In short**
- Carry the case facts and each actual downstream result.
- Return the enforcement result and cited edge payload.

![Inputs, outputs and dependencies of prompts/garden-height-route](../../.pdd/cards/proposed/prompts/garden-height-route.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one story JSON | CLI stdout with decision and edges | none | garden-hours.get_garden, plot-assignment.assess_assignment, plot-responsibility.assess_plot, notices.assess_enforcement |

## External ports

- `garden-hours.get_garden`
- `plot-assignment.assess_assignment`
- `plot-responsibility.assess_plot`
- `notices.assess_enforcement`

## Dependencies

- [garden-hours](./garden-hours.prompt.md)
- [plot-assignment](./plot-assignment.prompt.md)
- [plot-responsibility](./plot-responsibility.prompt.md)
- [notices](./notices.prompt.md)
- [Source references](../contracts/source-cross-references.md)

</details>

## Route the case

Read one JSON argument. Call garden-hours.get_garden with garden_name. Pass the garden lookup result and case license facts to plot-assignment.assess_assignment. Pass the resulting AssignmentTerm and case structure facts to plot-responsibility.assess_plot. Pass the exact PlotCompliance as plot with issue_kind plot to notices.assess_enforcement. Echo the value under edges.plot_to_notices.
Use the peer operation names as resolved by the host, never a guessed target or generic port wrapper. Do not invent a peer output. Do not turn an unknown fact into a false condition. Write one compact JSON object with case_id, edges, decision, and decision.status copied to top-level status. Empty stderr. Do not edit the rule text.
