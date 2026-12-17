# Proposed registration story route

![Inputs, outputs and dependencies of prompts/registration-comparison-route](../../.pdd/cards/proposed/prompts/registration-comparison-route.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one shared scenario JSON | CLI stdout compact JSON | none | garden-hours.get_garden, plot-assignment.assess_assignment, fees.assess_fees, notices.assess_enforcement |

</details>

## External ports

- `garden-hours.get_garden`
- `plot-assignment.assess_assignment`
- `fees.assess_fees`
- `notices.assess_enforcement`

## Dependencies

- [garden hours](./garden-hours.prompt.md)
- [plot assignment](./plot-assignment.prompt.md)
- [fees](./fees.prompt.md)
- [notices](./notices.prompt.md)

## Behavior

Read one fixed comparison scenario. Use the same calendar facts, not the other version's policy conclusions. Fetch garden information; pass it and the license facts to assignment. Then call fees with the exact assignment and event facts, including as_of, received_on, and the annual registration purpose. The supplied January 1 date is the existing guideline case's given billing date, not a deadline instruction for this draft. Evaluate the proposal's own payment window and use its actual clauses. Pass FeeStatus to notices unmodified, with issue_kind fee, and include the same outgoing value in edges.registration_to_notices. Retain any independent forfeiture clause and do not invent penalties or assume enforcement occurred. Distinguish the deadline date itself from after the deadline; flag ambiguity if needed. Return compact JSON, blank stderr.
