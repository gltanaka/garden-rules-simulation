# Proposed guidelines · work, recovery and loss of a plot

Follow one gardener through a workday payment, an illness interval or a third notice.

**In short**
- Read one fixed case at a time.
- Carry actual findings between sections.
- Keep missing evidence and conflicts visible.

![Inputs, outputs and dependencies of prompts/garden-lifecycle-route](../../.pdd/cards/proposed/prompts/garden-lifecycle-route.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess` | JSON object with case_id and facts | JSON findings, citations and edges | none | `garden-hours.get_garden`, `gardener-expectations.assess_expectations`, `plot-responsibility.assess_plot`, `notices.assess_enforcement`, `plot-assignment.assess_assignment`, `fees.assess_fees` |

## External ports

- `garden-hours.get_garden`
- `gardener-expectations.assess_expectations`
- `plot-responsibility.assess_plot`
- `notices.assess_enforcement`
- `plot-assignment.assess_assignment`
- `fees.assess_fees`

## Dependencies

- [garden-hours](./garden-hours.prompt.md)
- [gardener-expectations](./gardener-expectations.prompt.md)
- [plot-responsibility](./plot-responsibility.prompt.md)
- [notices](./notices.prompt.md)
- [plot-assignment](./plot-assignment.prompt.md)
- [fees](./fees.prompt.md)

</details>

## Trace the case

### `assess`

Use only the indicated host-resolved operations. Read the argument directly. Return one JSON record with `case_id`, the fields below, `citations` (flat array of individual section labels, without quotes from the text), and `edges` (actual peer outputs keyed by handoff). Keep short operative quotes in the peer findings. Do not invent a peer result or a City action. Carry the supplied assignment as the license context. Include the original facts with each typed request for details outside its standard fields. Use null for unknowns. Derive all classifications from the cited sections and actual findings. Preserve competing readings in `uncertainties`.

Use only the branch selected by the facts. Call each listed operation once per branch unless a checkpoint repeats it. Keep unrelated registration payments unknown.

**Payment after a notice.** Call `garden-hours.get_garden` with garden_name. Supply its result, work_hours_completed from annual_work_hours, payment_in_lieu_paid from workday_fees_paid_in_full, inability, special circumstances, and days_after_notice to `gardener-expectations.assess_expectations`. Pass that exact result as workday, issue_kind workday, notice_stage and elapsed_days to `notices.assess_enforcement`. Compare VIII.6 verbatim with IX, preserving any competing consequences. Echo both results in `edges.workday` and `edges.enforcement`. Report `hours_due` (annual obligation), `rate_usd_per_hour`, `payment_allowed` (boolean eligibility), `payment_day` and `payment_effect` (`donation_allowed` for an available contribution without a competing paid-loss reading, `review` if consequences compete, `unavailable` if ineligible). Distinguish payment from hours worked.

**Illness checkpoints.** Call `garden-hours.get_garden` once. At each checkpoint call `gardener-expectations.assess_expectations` with the garden and maintenance_facts including notification, granted interval, as_of and elapsed days. Forward its exact maintenance_exception into `plot-responsibility.assess_plot` with the assignment and current maintenance facts. Send that exact plot result and checkpoint facts to `notices.assess_enforcement` with issue_kind plot. Trace VIII.3 through VI.A and IX. Keep each checkpoint separate in `edges.checkpoints` in date order with all its peer results. Report `grace_weeks` and the classifications `day21` and `day29` using `within_grace`, `coordinator_decision` (decision pending), `relinquished` (established) or `review`. A missing disposition stays unknown.

**Third maintenance notice.** Call `plot-responsibility.assess_plot` with assignment and maintenance evidence. Send that exact plot finding to `notices.assess_enforcement` with issue_kind plot, notice stage, full notice history, prior cures and revocation facts. Forward its disposition to `plot-assignment.assess_assignment` for IV.2–3 and to `fees.assess_fees` as departure with returned assignment and deposit_facts. Compare V.A.3 cleanup conditions with IX termination wording. Keep renewal separate from any reentry restriction. Echo each peer result under `edges` using the section role. Report `revoked` (boolean), `reassignment` (`next_waitlisted` for the next applicant or null if unknown), `cleanup_days` (calendar limit), `cure_days` (first notice), `reentry_ban_years` (explicit duration or null if none stated), and `deposit_rule` (`termination_nonrefund` if explicitly barred on termination, `cleanup_conditional` for a general cleanup condition only, or `review` if indeterminate). Preserve any distinct readings in uncertainties. A general condition alone cannot establish an actual refund.
