# Run the existing guidelines · height

![Inputs, outputs and dependencies of prompts/run-height](../../.pdd/cards/adopted/prompts/run-height.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one JSON story | CLI stdout with compact JSON trace | none | adopted-participation.eligibility, adopted-assignment.assignment, adopted-plot.plot, adopted-enforcement.enforce |

</details>

## External ports

- `adopted-participation.eligibility`
- `adopted-assignment.assignment`
- `adopted-plot.plot`
- `adopted-enforcement.enforce`

## Dependencies

- [adopted-participation](./adopted-participation.prompt.md)
- [adopted-assignment](./adopted-assignment.prompt.md)
- [adopted-plot](./adopted-plot.prompt.md)
- [adopted-enforcement](./adopted-enforcement.prompt.md)
- [Explicit source references](../contracts/source-references.md)

## Behavior

Read one JSON argument with case_id and facts. Call the listed ports once each via their actual target, using typed inputs as described below. Do not synthesize a mock peer response. First call participation. Feed the exact Eligibility to assignment and carry the AssignedPlot to subsequent calls. Pass structure facts and the assignment to plot. Call enforcement with issue_kind plot and the exact PlotFinding. Show plot_to_enforcement with that exact payload. Report plot.status as the scenario status, not an actual licensing action. Return compact JSON with case_id, status, findings, and edges. Empty stderr. Do not add a rule or assume missing facts are false.
