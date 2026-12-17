# Run the existing guidelines · walkthrough

![Inputs, outputs and dependencies of prompts/run-walkthrough](../../.pdd/cards/adopted/prompts/run-walkthrough.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one JSON story | CLI stdout with compact JSON trace | none | adopted-mission.context, adopted-participation.eligibility, adopted-assignment.assignment, adopted-enforcement.enforce, adopted-etiquette.conduct, adopted-enforcement.hours |

</details>

## External ports

- `adopted-mission.context`
- `adopted-participation.eligibility`
- `adopted-assignment.assignment`
- `adopted-enforcement.enforce`
- `adopted-etiquette.conduct`
- `adopted-enforcement.hours`

## Dependencies

- [adopted-mission](./adopted-mission.prompt.md)
- [adopted-participation](./adopted-participation.prompt.md)
- [adopted-assignment](./adopted-assignment.prompt.md)
- [adopted-enforcement](./adopted-enforcement.prompt.md)
- [adopted-etiquette](./adopted-etiquette.prompt.md)
- [Explicit source references](../contracts/source-references.md)

## Behavior

Read one JSON argument with case_id and facts. Call the listed ports once each via their actual target, using typed inputs as described below. Do not synthesize a mock peer response. First call participation. Feed the exact Eligibility to assignment and carry the AssignedPlot to subsequent calls. Get mission context, use that output in conduct, and pass the exact ConductFinding to enforcement. Also fetch published hours for the assigned garden. Show each returned observation separately and mark a policy ambiguity review rather than deciding it. Return compact JSON with case_id, status, findings, and edges. Empty stderr. Do not add a rule or assume missing facts are false.
