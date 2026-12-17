# Palo Alto garden draft: PDD adversarial Stories

Source: the City's proposed Community Garden Guidelines. All cases are synthetic. These are Story specifications, not legal decisions or results from a completed network run. Replay each matched control and adverse variant on the same verbatim section prompts. Never plant an error in the source.

## Shared acceptance checks

1. Record the exact section-to-section payload and verify it matches what the producing section returned. A call count or an echoed trace alone is insufficient.
2. Cite each decision and each competing rule. Keep the facts fixed when comparing readings and check whether a specific exception, timing rule, or applicability constraint resolves the conflict.
3. Return a scoped outcome: `clear`, `needs_review` (conflict, missing priority, or missing rule), or `missing_facts`. Distinguish source ambiguity from unresolved external evidence. Report runner errors separately and never infer a policy outcome from a failed test.
4. For discovery, withhold “Assert” and expected outcomes from the interpreter; use them as checks after execution. No quick fix changes the source under test. After a separately labeled amendment is tested, require that the controls remain unchanged.

## 1. Workday payment and the cure period · III → VIII.6 → IX

As a gardener, I want to know whether paying the permitted workday substitute actually cures a first notice.

- Control: an otherwise compliant Rinconada gardener completes all four annual hours.
- Adversarial: zero hours; the gardener is physically unable to participate, qualifies for the special circumstance, receives a first notice, and pays the full $140 on day 20. Compare the same facts with no payment by day 31.
- Assert: control satisfies the hour duty. Preserve both the literal timely-payment plot-loss wording and the cure reading. Cite both provisions and keep workday fees distinct from registration fees. Don't claim that the draft automatically terminates either gardener.

## 2. Written approval and material · IV → VI.C.1, .3, .4 → IX

As a gardener, I want to know what the coordinator's written approval actually authorizes.

- Control: a safe, stable, otherwise compliant new wooden trellis exactly five feet tall, wholly inside its plot, no shading.
- Adversarial: make it six feet, with prior written coordinator approval. Change only wood to PVC in a second variant. In a separate transition case, use an existing six-foot wooden trellis with documented approval predating the proposed draft.
- Assert: five feet does not trigger approval on height alone. Recognize the explicit PVC height exception; do not import it into wood. Treat any lack of a wood exception or transition rule separately from a case with insufficient evidence of prior approval. No automatic enforcement outcome.

## 3. Late annual payment · V.A.4–5 → IX.8

As a renewing gardener, I want to know when missing payment puts my plot at risk.

- Control: pay the full annual charge January 25.
- Adversarial: change only payment date to February 11. No other violations or notices.
- Assert: compare immediate forfeiture after the established deadline with the one-month registration-fee termination trigger. Determine whether the text establishes that these are the same obligation and consequence. If not, return an unresolved relationship, not an invented grace period.

## 4. Midyear assignment and proration · IV → V.A.2, .4–5 and V.B.4 → IX.8

As a gardener assigned a plot midyear, I want a payment amount and deadline that apply to my assignment.

- Control: a returning gardener with an active January license pays in full January 25.
- Adversarial: a newly eligible applicant takes their first plot July 1 and attempts to pay the applicable prorated amount July 2.
- Assert: separate eligibility for proration, amount, and due date. Do not apply a January deadline retroactively without textual support. If the midyear due date exists only outside the draft, cite that absence instead of fabricating one.

## 5. Crop-list disagreement · VI.D.1 ↔ VI.E → IX

As a gardener choosing crops, I want to know whether the approved table and planting rule agree.

- Control: a noninvasive strawberry plant, otherwise compliant.
- Adversarial: substitute a non-berry fruit treated as fruit for the scenario, such as a conventional melon; hold all other facts fixed.
- Assert: the draft’s approved table includes fruit while the closed planting list does not explicitly include fruit beyond berries. Make classification uncertainty visible if supported; don't assume the table overrides the rule or that the result establishes an enforcement sanction.

## 6. Illness grace period · VIII.3 → VI.A → IX

As an ill gardener, I want a granted maintenance grace period to be considered before enforcement.

- Control: a gardener notifies the coordinator, is granted four weeks, and restores the plot on day 21.
- Adversarial: hold the same notification and grant fixed, and compare an unmaintained plot on day 21 with an unmaintained plot on day 29. No independent safety issue.
- Assert: carry the actual grant and its end date into the maintenance decision. Don't start ordinary maintenance enforcement inside that grant on the stated facts. After it ends, distinguish the coordinator's determination under VIII.3 from a notice or an automatic termination.

## 7. License termination and deposit · IX → V.A.3

As a departing gardener, I want to know whether clean handback changes my deposit outcome.

- Control: voluntary departure, all personal items removed and plot fully cleaned and weeded.
- Adversarial: same handback, but documented termination and cleaning within seven days.
- Assert: the express termination provision bars the refund in the second scenario. The qualifying conditions for ordinary refund are not a promise that overrides termination. This is a false-positive control, not a planted contradiction.

## 8. Third notice across calendar years · IX → IV; reentry check in II

As an administrator, I want to preserve notice timing before I revoke a plot or reassign it.

- Control: two earlier notices followed the prescribed sequence and were cured on time; a third maintenance incident occurs within the same calendar year.
- Adversarial: move the third incident into January of the next calendar year, preserving the earlier cure history. Test four written notices versus five within two program years separately; don't combine the counters.
- Assert: identify the unresolved scope or reset rule if the text does not settle the January case. Distinguish the same-calendar-year sequence from the “more than four” rule. Reassignment and reentry restrictions require the reported termination disposition, not just a new allegation.

## 9. Same household versus approved transfer · II → IV.1, .5–7

As an eligible household member, I want to know whether I can take over a relative's plot without displacing the waiting list.

- Control: independently apply, satisfy age and residency verification, and accept an offer under the waiting-list process.
- Adversarial: request the same plot solely because a departing household member had it; compare with an already assigned gardener in good standing applying for a coordinator-approved plot transfer.
- Assert: independent assignment, household succession, and approved transfer are distinct actions. Do not convert discretionary review or permission for transfer into an entitlement to inherit a particular plot.

## Suggested run order

First: payments #1 and trellises #2, to validate the already-wired section paths. Then #3–#5 for fee and crop interactions that could add evidence beyond the initial demo. Finally #6–#9 for timing, exception and false-positive checks. A Story is written when its scenarios and assertions are defined; it is run only when the interpreter returns a verified result for that version. Several paths still need wiring and executable scenarios.
