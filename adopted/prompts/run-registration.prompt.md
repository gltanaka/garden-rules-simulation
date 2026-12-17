# Run the existing guidelines · registration

![Inputs, outputs and dependencies of prompts/run-registration](../../.pdd/cards/adopted/prompts/run-registration.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one JSON story | CLI stdout with compact JSON trace | none | adopted-participation.eligibility, adopted-assignment.assignment, adopted-assignment.fee, adopted-enforcement.enforce |

</details>

## External ports

- `adopted-participation.eligibility`
- `adopted-assignment.assignment`
- `adopted-assignment.fee`
- `adopted-enforcement.enforce`

## Dependencies

- [adopted-participation](./adopted-participation.prompt.md)
- [adopted-assignment](./adopted-assignment.prompt.md)
- [adopted-enforcement](./adopted-enforcement.prompt.md)
- [Explicit source references](../contracts/source-references.md)

## Behavior

Read one JSON argument with case_id and facts. Call the listed ports once each via their actual target, using typed inputs as described below. Do not synthesize a mock peer response. First call participation. Feed the exact Eligibility to assignment and carry the AssignedPlot to subsequent calls. Pass date and payment facts to fee. Call enforcement with issue_kind registration and the exact RegistrationFee (including III.B.7 source target and elapsed days), and the same dates. Show fee_to_enforcement with that exact payload. Keep the late fee separate from termination eligibility. If the two thresholds produce different results, use status review. Return compact JSON with case_id, status, findings, and edges. Empty stderr. Do not add a rule or assume missing facts are false.
