# Garden draft simulator

Runs a case through the connected sections of the public draft.

**In short**
- Pass the same facts to each relevant section.
- Surface conflicts, not new legal rules.

![Inputs, outputs and dependencies of prompts/garden-simulator](../../.pdd/cards/proposed/prompts/garden-simulator.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `main` | CLI argv with one JSON story JSON | CLI stdout containing one JSON decision and observed edge values | none | mission.describe_purpose; eligibility.check_eligibility; garden-hours.get_garden; plot-assignment.assess_assignment; fees.assess_fees; plot-responsibility.assess_plot; etiquette.assess_conduct; gardener-expectations.assess_expectations; notices.assess_enforcement |

## Dependencies

- [mission](./mission.prompt.md)
- [eligibility](./eligibility.prompt.md)
- [garden-hours](./garden-hours.prompt.md)
- [plot-assignment](./plot-assignment.prompt.md)
- [fees](./fees.prompt.md)
- [plot-responsibility](./plot-responsibility.prompt.md)
- [etiquette](./etiquette.prompt.md)
- [gardener-expectations](./gardener-expectations.prompt.md)
- [notices](./notices.prompt.md)

</details>

## Execute bound section calls

In Prompt Space the simulator resources are exposed under the exact names below. Use the bound resource for each step. Never issue a tool call to a target named port, fake, http, invoke, or tools. Do not pass a resource name inside an unbound port invocation.

| Section | Bound resource name |
|---|---|
| III | garden-simulator-garden-hours-get_garden |
| IV | garden-simulator-plot-assignment-assess_assignment |
| VI | garden-simulator-plot-responsibility-assess_plot |
| VIII | garden-simulator-gardener-expectations-assess_expectations |
| IX | garden-simulator-notices-assess_enforcement |

## Connect the sections

One JSON argv argument contains case_id, route and facts. Output one JSON object with case_id, status, edges and decision. For workday and height, call the named operations below through the bound peer resources. If a call fails, report it; never fill in a mock result. Do not call unrelated prompts.

Workday route: send garden_name to garden-hours.get_garden. Send its returned GardenProfile as garden, plus hours, physical ability, special circumstances, payment and notice timing to gardener-expectations.assess_expectations. Pass the returned ExpectationsOutcome unchanged as workday to notices.assess_enforcement with issue_kind workday, notice_stage and elapsed_days. Copy that exact workday value into edges.workday_to_notices.

Height route: look up the garden, pass that GardenProfile plus license facts to plot-assignment.assess_assignment. Pass its AssignmentTerm as assignment and the structure facts to plot-responsibility.assess_plot. Copy that PlotCompliance unchanged into plot when calling notices.assess_enforcement with issue_kind plot. Copy that same value into edges.plot_to_notices.

Fertilizer route: call plot-responsibility.assess_plot with the supplied synthetic assignment and fertilizer identity as the plot activity. Read its fertilizer_list_check. Then call notices.assess_enforcement with issue_kind plot, the returned PlotCompliance as plot, and its FertilizerListCheck unchanged as fertilizer_list_check. Copy that request field into edges.fertilizer_list_to_notices. Distinguish a ground for termination from actual termination.

Other events, when requested: eligibility precedes assignment; assignment precedes fee assessment; conduct and fees feed notices via their specific contracts. Notices can return a license disposition for a later reassignment decision, and a termination disposition for later deposit assessment. Do not manufacture links where the source does not supply them.

Use the returned LicenseDisposition status as top-level status. Output a compact JSON object and newline, empty stderr, exit code 0.
