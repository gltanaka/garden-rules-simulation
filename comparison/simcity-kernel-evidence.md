# Rinconada garden rule evidence

185 plots · 1213 Newell Rd (printed Newall Rd in draft) · [Kernel](simcity-kernel.json) · 2026-12-17T23:48:27Z

**11 of 12 Stories passed, with 184/186 checks.** The adopted height Story missed two literal output checks. A passing Story can still return review. The hosted interpreter classified supplied facts and took no City action.

## What changes

Before uses the adopted 2020/2021 rules. After uses the November 24, 2026 proposal. The [matched cases](fixed-facts.json) supply the original height and billing facts. The four new Stories add the PVC boundary, enclosure, bin and lifecycle cases.

The lifecycle checks cover returned values and peer call counts. They leave the exact handoff payloads and citation lists untested. The clause references below also draw on the corresponding section prompts.

| Transition | Before | After | Hosted evidence |
|---|---|---|---|
| `height_wood` | New wood over 3 ft needs prior approval. The 7 ft cap still excludes 8 ft. At 4 and 6 ft, missing grade and treatment facts limit the finding. (IV.C.1, IV.C.2, IV.C.3, IV.C.7) | New wood over 5 ft needs prior approval from the current coordinator. The separate 5 ft cap left approved 6 and 8 ft cases under review. At 4 ft the plot cleared, but notices still required review. (VI.C.1, VI.C.2, VI.C.3, VI.C.7) | [adopted-height](https://runtime.promptdriven.ai/r/21b53c76-8b64-45a8-925e-7dadc668b913) · [comparison-height](https://runtime.promptdriven.ai/r/ef2438b7-6e15-44c4-9f7c-916da0ded76f) · [connected-height](https://runtime.promptdriven.ai/r/6c3858f3-594c-4901-b6cb-9665257e1c0a) |
| `height_pvc` | New PVC over 3 ft is prohibited, including 5 ft without approval and 6 ft with approval. Existing PVC may stay until deterioration. (IV.C.1, IV.C.3, IV.C.4) | New green PVC at 5 ft is permitted without approval. Above 5 ft, written approval from the current coordinator conflicts with the cap. Existing PVC still needs replacement when it deteriorates. (VI.C.1, VI.C.3, VI.C.4) | [adopted-height](https://runtime.promptdriven.ai/r/21b53c76-8b64-45a8-925e-7dadc668b913) · [comparison-height](https://runtime.promptdriven.ai/r/ef2438b7-6e15-44c4-9f7c-916da0ded76f) · [adopted-plot-transitions](https://runtime.promptdriven.ai/r/1075ee44-2c30-45aa-960e-9321b29c0840) · [proposed-plot-transitions](https://runtime.promptdriven.ai/r/1372d0ae-1610-4b56-af13-2776b74cc101) |
| `fence_open_side` | New individual plot fences are barred. Qualifying existing fences have no specified whole-side opening. Gates and enclosed spigots are barred. (IV.C.6) | The existing enclosure without approval needs one whole side open to a shared path. The written enclosure exception leaves the separate access requirement unresolved for approved enclosures. (VI.C.6) | [adopted-plot-transitions](https://runtime.promptdriven.ai/r/1075ee44-2c30-45aa-960e-9321b29c0840) · [proposed-plot-transitions](https://runtime.promptdriven.ai/r/1372d0ae-1610-4b56-af13-2776b74cc101) |
| `compost_bin` | The shared Green Waste disposal rule leaves personal bins unaddressed. Silence establishes no permission. (IV.C.9) | Personal compost and fermentation containers are prohibited. Shared Green Waste disposal is a separate issue. (VI.D.7, VI.C.9(a)) | [adopted-plot-transitions](https://runtime.promptdriven.ai/r/1075ee44-2c30-45aa-960e-9321b29c0840) · [proposed-plot-transitions](https://runtime.promptdriven.ai/r/1372d0ae-1610-4b56-af13-2776b74cc101) |
| `annual_payment` | Full payment is due within 30 days. A $25 charge applies beyond 30 days. The referral beyond 60 days differs from two calendar months. With a January 1 due date, March 2 is day 60 and March 1 is the two-month anniversary. (III.B.6, III.B.7, VI.B.8) | The January 1–February 1 annual window specifies immediate forfeiture for missing full submission. IX.8 separately allows termination if the registration fee remains unpaid a month after its due date. Missing receipt dates proved neither outcome. (V.A.4, V.A.5, IX.8) | [adopted-registration](https://runtime.promptdriven.ai/r/5e22b2f8-7ccd-4b30-8895-efb7d40f4246) · [comparison-registration](https://runtime.promptdriven.ai/r/0c175b3e-f69b-4492-80b6-be6ef8929648) |
| `workday_in_lieu` | With physical inability and special circumstances, the day-20 $140 donation is allowed for four hours at $35 each. Hours worked stay zero. (VI.A.1, VI.B) | The same payment is allowed at Rinconada. VIII.6 ties timely payment to possible loss while IX allows 30 days to cure. The effect needs review. (VIII.6, IX) | [adopted-lifecycle](https://runtime.promptdriven.ai/r/18ffd2a2-b69f-4230-bcfd-749388462916) · [proposed-lifecycle](https://runtime.promptdriven.ai/r/de228945-74df-435f-baeb-bcacffc5c57f) · [connected-workday](https://runtime.promptdriven.ai/r/fca5f1ba-096e-4e7c-994b-cc0cbecc4e6d) |
| `illness_grace` | After notification the coordinator may grant four weeks. With the grant, day 21 is within grace. On day 29 continued nonmaintenance requires a coordinator decision. (VI.A.4) | After notification the draft allows up to four additional weeks. With four weeks granted the same checkpoints apply. Day 29 alone does not establish relinquishment. (VIII.3, VI.A, IX) | [adopted-lifecycle](https://runtime.promptdriven.ai/r/18ffd2a2-b69f-4230-bcfd-749388462916) · [proposed-lifecycle](https://runtime.promptdriven.ai/r/de228945-74df-435f-baeb-bcacffc5c57f) |
| `notice_escalation` | Notices one and two allow 30 days each. After two cures, recorded revocation at the third same-year maintenance notice sends the plot to the next applicant. Day-7 cleanup meets a deposit condition. Termination bars a fee refund. No reentry duration is stated. (VI.B, III.A.2, III.A.3, III.B.3) | The same cures, third notice and recorded revocation lead to the next applicant. Despite full cleanup by day 7, IX bars a deposit refund on termination and bars reentry for three years. (IX, IV.2, IV.3, V.A.3) | [adopted-lifecycle](https://runtime.promptdriven.ai/r/18ffd2a2-b69f-4230-bcfd-749388462916) · [proposed-lifecycle](https://runtime.promptdriven.ai/r/de228945-74df-435f-baeb-bcacffc5c57f) |

## Four open questions

Every branch defaults to **review**. The other options are scenario choices. No choice establishes an actual sanction. A missing receipt date leaves payment unknown.

### Annual payment window and registration deadline · V.A.4, V.A.5, IX.8

- **Apply the annual deadline** — Model forfeiture after February 1 for confirmed failure to submit full annual payment. Treat the registration ground separately.
- **Use one calendar month** — Assume the same fee and a February 1 due date. Use March 1 as the registration threshold in the scenario. This extension is an interpretation.

### Approved wood above 5 ft · VI.C.1, VI.C.3

- **Apply the cap** — Treat 5 ft as binding even with prior approval.
- **Allow an exception** — Accept verified prior approval from the current coordinator above 5 ft. Keep the other structural requirements.

### Timely payment in lieu of work · VIII.6, IX

- **Retain possible loss** — Keep loss possible after timely payment under the literal wording. No automatic revocation follows.
- **Accept payment as cure** — Treat full, eligible payment within 30 days of the first notice as a remedy.

### Written approval for new PVC above 5 ft · VI.C.1, VI.C.3, VI.C.4

- **Apply the general cap** — Apply 5 ft even with written approval.
- **Apply the PVC exception** — Allow new PVC above 5 ft with verified prior written approval from the current coordinator, subject to other requirements.

## Hosted receipts

Each Story links to its local criteria. Each verdict links to its final hosted report. The [earlier comparison](results.md) also records superseded attempts. The walkthrough and fertilizer checks provide context and do not set transition thresholds.

| Story | Verdict | Checks | Batch | Observed outcome |
|---|---|---:|---|---|
| [adopted-height](../adopted/user_stories/adopted-height.md) | [failed](https://runtime.promptdriven.ai/r/21b53c76-8b64-45a8-925e-7dadc668b913) | 26/28 | `20261217-132225-gmwi` | The 8 ft wood and 6 ft PVC cases violated the rules. Two checks expected “complies” for wood. The interpreter returned null at 6 ft and a qualified finding at 4 ft. |
| [adopted-registration](../adopted/user_stories/adopted-registration.md) | [passed](https://runtime.promptdriven.ai/r/5e22b2f8-7ccd-4b30-8895-efb7d40f4246) | 16/16 | `20261217-133553-hznk` | With no receipt date, day 31 was undetermined and day 60 required review. The $25 charge remained conditional. |
| [adopted-walkthrough](../adopted/user_stories/adopted-walkthrough.md) | [passed](https://runtime.promptdriven.ai/r/f0499d62-283b-419c-bf8b-277f043399ea) | 9/9 | `20261217-133718-ziyl` | The liaison handles the unresolved dispute, with possible coordinator escalation. Rinconada opens at sunrise and closes 30 minutes after sunset. |
| [comparison-height](../proposed/user_stories/comparison-height.md) | [passed](https://runtime.promptdriven.ai/r/ef2438b7-6e15-44c4-9f7c-916da0ded76f) | 24/24 | `20261217-133704-x14b` | The plot finding cleared 4 ft wood. Approved 6 and 8 ft wood and 6 ft PVC required review. Notices kept all four cases under review. |
| [comparison-registration](../proposed/user_stories/comparison-registration.md) | [passed](https://runtime.promptdriven.ai/r/0c175b3e-f69b-4492-80b6-be6ef8929648) | 12/12 | `20261217-132225-gmwi` | Notices returned review on February 1 and March 2. Submission was unknown and the annual and registration fee provisions could differ. |
| [connected-height](../proposed/user_stories/connected-height.md) | [passed](https://runtime.promptdriven.ai/r/6c3858f3-594c-4901-b6cb-9665257e1c0a) | 7/7 | `20261217-132225-gmwi` | The 6 ft wood approval and 5 ft limit reached notices together. Newness was unknown and the outcome stayed under review. |
| [connected-workday](../proposed/user_stories/connected-workday.md) | [passed](https://runtime.promptdriven.ai/r/fca5f1ba-096e-4e7c-994b-cc0cbecc4e6d) | 6/6 | `20261217-132225-gmwi` | Full payment on day 20 left possible loss under VIII.6 in tension with the 30-day remedy under IX. |
| [fertilizer-crossref](../proposed/user_stories/fertilizer-crossref.md) | [passed](https://runtime.promptdriven.ai/r/923f0259-4705-43ee-ad8e-328e03ebc29a) | 5/5 | `20261217-133224-o38e` | IX.6 resolved to the VI.E table. A sodium nitrate match remained unknown, so notices returned review. |
| [adopted-plot-transitions](../adopted/user_stories/adopted-plot-transitions.md) | [passed](https://runtime.promptdriven.ai/r/1075ee44-2c30-45aa-960e-9321b29c0840) | 14/14 | `20261217-153805-c7nv` | New 5 ft green PVC was prohibited. No whole open side was specified for the existing fence. The personal compost bin rule was unstated. |
| [proposed-plot-transitions](../proposed/user_stories/proposed-plot-transitions.md) | [passed](https://runtime.promptdriven.ai/r/1372d0ae-1610-4b56-af13-2776b74cc101) | 14/14 | `20261217-153859-erff` | New 5 ft green PVC was permitted. The fence needed one fully open side facing a shared path. The personal compost bin was prohibited. |
| [adopted-lifecycle](../adopted/user_stories/adopted-lifecycle.md) | [passed](https://runtime.promptdriven.ai/r/18ffd2a2-b69f-4230-bcfd-749388462916) | 23/23 | `20261217-153950-0xq0` | The $140 donation was allowed on day 20. Day 21 was within grace and day 29 required a coordinator decision. Revocation led to waitlist reassignment, a cleanup condition and no stated reentry duration. |
| [proposed-lifecycle](../proposed/user_stories/proposed-lifecycle.md) | [passed](https://runtime.promptdriven.ai/r/de228945-74df-435f-baeb-bcacffc5c57f) | 28/28 | `20261217-154303-3xd5` | The $140 payment was allowed but its effect required review. Day 21 was within grace and day 29 required a coordinator decision. Revocation led to waitlist reassignment, deposit loss and a three-year reentry ban. |

## Using the snapshot

These editable rates and waitlist counts are illustrative assumptions. The hosted checks provide no measurements or forecasts of gardener behavior.

Edit `default_assumptions` in a scenario copy of the JSON. For persistent changes, edit `ASSUMPTIONS` in the [builder](build_simcity_kernel.py). Null values preserve unknown findings or unstated limits. The workday and notice fields describe the tested cases, including two timely cures and a recorded revocation.

Run `python3 comparison/build_simcity_kernel.py` from the repository root to regenerate both files offline. Add `--check` to check the snapshot without writing. Add `--verify-hosted` to compare all receipt metadata and the new reported parameters using saved PDD batches. Inspect one trace with `pdd test --read <batch> --json --details`.
