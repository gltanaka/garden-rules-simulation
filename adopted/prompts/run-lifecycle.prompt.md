# Adopted guidelines · work, recovery and loss of a plot

Follow one gardener through a workday payment, an illness interval or a third notice.

**In short**
- Read one fixed case at a time.
- Carry actual findings between sections.
- Keep missing evidence and conflicts visible.

![Inputs, outputs and dependencies of prompts/run-lifecycle](../../.pdd/cards/adopted/prompts/run-lifecycle.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess` | JSON object with case_id and facts | JSON findings, citations and edges | none | `adopted-enforcement.workday`, `adopted-enforcement.enforce`, `adopted-assignment.assignment`, `adopted-assignment.fee` |

## External ports

- `adopted-enforcement.workday`
- `adopted-enforcement.enforce`
- `adopted-assignment.assignment`
- `adopted-assignment.fee`

## Dependencies

- [adopted-enforcement](./adopted-enforcement.prompt.md)
- [adopted-assignment](./adopted-assignment.prompt.md)

</details>

## Trace the case

### `assess`

Use only the indicated host-resolved operations. Read the argument directly. Return one JSON record with `case_id`, the fields below, `citations` (flat array of individual section labels, without quotes from the text), and `edges` (actual peer outputs keyed by handoff). Keep short operative quotes in the peer findings. Do not invent a peer result or a City action. Carry the supplied assignment as the license context. Include the original facts with each typed request for details outside its standard fields. Use null for unknowns. Derive all classifications from the cited sections and actual findings. Preserve competing readings in `uncertainties`.

Use only the branch selected by the facts. Call each listed operation once per branch unless a checkpoint repeats it. Keep unrelated registration payments unknown.

**Payment after a notice.** Call `adopted-enforcement.workday` with hours_worked from annual_work_hours, inability, special circumstances and donation_received from workday_payment_dollars. Pass the exact WorkdayFinding as workday to `adopted-enforcement.enforce` with issue_kind workday, notice_count and remedy_elapsed_days. Compare VI.A.1 and VI.B. Echo both results in `edges.workday` and `edges.enforcement`. Report `hours_due` (annual obligation), `rate_usd_per_hour`, `payment_allowed` (boolean eligibility), `payment_day` and `payment_effect` (`donation_allowed` for an available contribution without a competing paid-loss reading, `review` if consequences compete, `unavailable` if ineligible). Distinguish payment from hours worked.

**Illness checkpoints.** For each checkpoint call `adopted-enforcement.enforce` with issue_kind illness, notification, granted interval, elapsed days, as_of and maintenance evidence under VI.A.4. Keep each checkpoint separate in `edges.checkpoints` in date order with all its peer results. Report `grace_weeks` and the classifications `day21` and `day29` using `within_grace`, `coordinator_decision` (decision pending), `relinquished` (established) or `review`. A missing disposition stays unknown.

**Third maintenance notice.** Call `adopted-enforcement.enforce` with issue_kind maintenance, notice_count, prior cures, current failure and revocation evidence. Send its exact finding as prior_disposition to `adopted-assignment.assignment` for the waiting-list consequence. Pass the resulting license, disposition and deposit_facts to `adopted-assignment.fee` asking specifically for III.B.3 cleanup and deposit terms. Keep VI.B fees separate from the deposit. Echo each peer result under `edges` using the section role. Report `revoked` (boolean), `reassignment` (`next_waitlisted` for the next applicant or null if unknown), `cleanup_days` (calendar limit), `cure_days` (first notice), `reentry_ban_years` (explicit duration or null if none stated), and `deposit_rule` (`termination_nonrefund` if explicitly barred on termination, `cleanup_conditional` for a general cleanup condition only, or `review` if indeterminate). Preserve any distinct readings in uncertainties. A general condition alone cannot establish an actual refund.
