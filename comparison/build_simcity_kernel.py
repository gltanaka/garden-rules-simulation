#!/usr/bin/env python3
"""Build the Rinconada evidence snapshot offline. --verify-hosted reads saved PDD batches."""
import argparse
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SITE = {"name": "Rinconada", "plots": 185, "address": "1213 Newell Rd (printed Newall Rd in draft)"}
ASSUMPTIONS = {
    "disclaimer": "These editable rates and waitlist counts are illustrative assumptions. "
                  "The hosted checks provide no measurements or forecasts of gardener behavior.",
    "plots": SITE["plots"],
    "horizon_years": 10,
    "runs": 200,
    "initial_waitlist": 120,
    "annual_waitlist_arrivals": 38,
    "late_payment_feb_rate": 0.12,
    "very_late_payment_mar_rate": 0.03,
    "physically_unable_share": 0.12,
    "illness_annual_rate": 0.08,
    "illness_unrecovered_day29_share": 0.25,
    "maintenance_incident_annual_rate": 0.16,
    "inspection_detection_rate": 0.65,
    "notice_cure_30d_rate": 0.78,
    "initial_over5_wood_share": 0.28,
    "initial_existing_pvc_share": 0.14,
    "initial_enclosed_fence_share": 0.18,
    "initial_compost_bin_share": 0.22,
    "annual_structure_build_rate": 0.12,
    "voluntary_departure_annual_rate": 0.07,
}


def receipt(story, version, batch, uuid, verdict, passed, total, summary):
    return dict(id=story, version=version, story=f"{version}/user_stories/{story}.md",
                verdict=verdict, checks_passed=passed, checks_total=total,
                receipt_url=f"https://runtime.promptdriven.ai/r/{uuid}", batch=batch, summary=summary)


# One final receipt per Story. Keep the failed adopted height run and exclude superseded attempts.
RECEIPTS = [
    receipt("adopted-height", "adopted", "20261217-132225-gmwi",
            "21b53c76-8b64-45a8-925e-7dadc668b913", "failed", 26, 28,
            "The 8 ft wood and 6 ft PVC cases violated the rules. Two checks expected “complies” "
            "for wood. The interpreter returned null at 6 ft and a qualified finding at 4 ft."),
    receipt("adopted-registration", "adopted", "20261217-133553-hznk",
            "5e22b2f8-7ccd-4b30-8895-efb7d40f4246", "passed", 16, 16,
            "With no receipt date, day 31 was undetermined and day 60 required review. The $25 "
            "charge remained conditional."),
    receipt("adopted-walkthrough", "adopted", "20261217-133718-ziyl",
            "f0499d62-283b-419c-bf8b-277f043399ea", "passed", 9, 9,
            "The liaison handles the unresolved dispute, with possible coordinator escalation. "
            "Rinconada opens at sunrise and closes 30 minutes after sunset."),
    receipt("comparison-height", "proposed", "20261217-133704-x14b",
            "ef2438b7-6e15-44c4-9f7c-916da0ded76f", "passed", 24, 24,
            "The plot finding cleared 4 ft wood. Approved 6 and 8 ft wood and 6 ft PVC required "
            "review. Notices kept all four cases under review."),
    receipt("comparison-registration", "proposed", "20261217-132225-gmwi",
            "0c175b3e-f69b-4492-80b6-be6ef8929648", "passed", 12, 12,
            "Notices returned review on February 1 and March 2. Submission was unknown and the "
            "annual and registration fee provisions could differ."),
    receipt("connected-height", "proposed", "20261217-132225-gmwi",
            "6c3858f3-594c-4901-b6cb-9665257e1c0a", "passed", 7, 7,
            "The 6 ft wood approval and 5 ft limit reached notices together. Newness was unknown "
            "and the outcome stayed under review."),
    receipt("connected-workday", "proposed", "20261217-132225-gmwi",
            "fca5f1ba-096e-4e7c-994b-cc0cbecc4e6d", "passed", 6, 6,
            "Full payment on day 20 left possible loss under VIII.6 in tension with the 30-day "
            "remedy under IX."),
    receipt("fertilizer-crossref", "proposed", "20261217-133224-o38e",
            "923f0259-4705-43ee-ad8e-328e03ebc29a", "passed", 5, 5,
            "IX.6 resolved to the VI.E table. A sodium nitrate match remained unknown, so notices "
            "returned review."),
    receipt("adopted-plot-transitions", "adopted", "20261217-153805-c7nv",
            "1075ee44-2c30-45aa-960e-9321b29c0840", "passed", 14, 14,
            "New 5 ft green PVC was prohibited. No whole open side was specified for the existing "
            "fence. The personal compost bin rule was unstated."),
    receipt("proposed-plot-transitions", "proposed", "20261217-153859-erff",
            "1372d0ae-1610-4b56-af13-2776b74cc101", "passed", 14, 14,
            "New 5 ft green PVC was permitted. The fence needed one fully open side facing a "
            "shared path. The personal compost bin was prohibited."),
    receipt("adopted-lifecycle", "adopted", "20261217-153950-0xq0",
            "18ffd2a2-b69f-4230-bcfd-749388462916", "passed", 23, 23,
            "The $140 donation was allowed on day 20. Day 21 was within grace and day 29 required "
            "a coordinator decision. Revocation led to waitlist reassignment, a cleanup condition "
            "and no stated reentry duration."),
    receipt("proposed-lifecycle", "proposed", "20261217-154303-3xd5",
            "de228945-74df-435f-baeb-bcacffc5c57f", "passed", 28, 28,
            "The $140 payment was allowed but its effect required review. Day 21 was within grace "
            "and day 29 required a coordinator decision. Revocation led to waitlist reassignment, "
            "deposit loss and a three-year reentry ban."),
]


def transition(before, after, clauses_before, clauses_after, receipt_ids, ambiguity_id=None):
    return dict(before=before, after=after, clauses_before=clauses_before, clauses_after=clauses_after,
                receipt_ids=receipt_ids, ambiguity_id=ambiguity_id)


HEIGHT = ["adopted-height", "comparison-height"]
PLOT = ["adopted-plot-transitions", "proposed-plot-transitions"]
LIFE = ["adopted-lifecycle", "proposed-lifecycle"]

# Keep the hosted result field names for the five new cases. The summaries give their scope.
WORK = dict(hours_due=4, rate_usd_per_hour=35, physically_unable=True, special_circumstances=True,
            hours_worked=0, payment_allowed=True, payment_day=20, payment_usd=140, cure_days=30)
ILLNESS = dict(notification_required=True, grace_weeks=4, day21="within_grace",
               day29="coordinator_decision", automatic_relinquishment=False)
NOTICE = dict(cure_days=30, second_cure_days=30, maintenance_notice_number=3,
              same_calendar_year=True, prior_timely_cures=2, revoked=True,
              reassignment="next_waitlisted", cleanup_days=7, removal_days=7,
              renewal="discretionary_good_standing")
PVC = dict(existing_may_remain=True, replace_on_deterioration=True, test_height_ft=5,
           test_new=True, test_written_approval=False)

TRANSITIONS = {
    "height_wood": transition(
        dict(summary="New wood over 3 ft needs prior approval. The 7 ft cap still excludes "
                     "8 ft. At 4 and 6 ft, missing grade and treatment facts limit the finding.",
             measurement="existing_pathway_grade", new_approval_above_ft=3, max_height_ft=7,
             approved_4ft="qualified", approved_6ft=None, approved_8ft="noncompliant"),
        dict(summary="New wood over 5 ft needs prior approval from the current coordinator. "
                     "The separate 5 ft cap left approved 6 and 8 ft cases under review. "
                     "At 4 ft the plot cleared, but notices still required review.",
             measurement="existing_pathway_grade", new_approval_above_ft=5, max_height_ft=5,
             approved_4ft="plot_clear_notices_review", approved_6ft="review", approved_8ft="review"),
        ["IV.C.1", "IV.C.2", "IV.C.3", "IV.C.7"], ["VI.C.1", "VI.C.2", "VI.C.3", "VI.C.7"],
        HEIGHT + ["connected-height"], "height_wood_approval"),
    "height_pvc": transition(
        dict(PVC, summary="New PVC over 3 ft is prohibited, including 5 ft without approval and "
                          "6 ft with approval. Existing PVC may stay until deterioration.",
             pvc_limit_ft=3, pvc_rule="prohibited", approved_6ft="prohibited",
             general_max_height_ft=7, approval_exception=False),
        dict(PVC, summary="New green PVC at 5 ft is permitted without approval. Above 5 ft, "
                          "written approval from the current coordinator conflicts with the cap. "
                          "Existing PVC still needs replacement when it deteriorates.",
             pvc_limit_ft=5, pvc_rule="permitted", approved_6ft="review",
             general_max_height_ft=5, approval_exception=True, written_approval_above_ft=5),
        ["IV.C.1", "IV.C.3", "IV.C.4"], ["VI.C.1", "VI.C.3", "VI.C.4"],
        HEIGHT + PLOT, "pvc_over_five_approval"),
    "fence_open_side": transition(
        dict(summary="New individual plot fences are barred. Qualifying existing fences have "
                     "no specified whole-side opening. Gates and enclosed spigots are barred.",
             open_side_required=False, minimum_open_sides=None, new_fence_allowed=False),
        dict(summary="The existing enclosure without approval needs one whole side open to a "
                     "shared path. The written enclosure exception leaves the separate access "
                     "requirement unresolved for approved enclosures.",
             open_side_required=True, minimum_open_sides=1, faces_shared_path=True,
             unobstructed=True, approved_enclosure_access="review"),
        ["IV.C.6"], ["VI.C.6"], PLOT),
    "compost_bin": transition(
        dict(summary="The shared Green Waste disposal rule leaves personal bins unaddressed. "
                     "Silence establishes no permission.", compost_rule="unstated"),
        dict(summary="Personal compost and fermentation containers are prohibited. Shared "
                     "Green Waste disposal is a separate issue.", compost_rule="prohibited"),
        ["IV.C.9"], ["VI.D.7", "VI.C.9(a)"], PLOT),
    "annual_payment": transition(
        dict(summary="Full payment is due within 30 days. A $25 charge applies beyond 30 days. "
                     "The referral beyond 60 days differs from two calendar months. With a January 1 "
                     "due date, March 2 is day 60 and March 1 is the two-month anniversary.",
             payment_days=30, late_fee_after_days=30, late_fee_usd=25, referral_after_days=60,
             registration_termination_months=2, missing_receipt_day31="undetermined",
             missing_receipt_day60="review"),
        dict(summary="The January 1–February 1 annual window specifies immediate forfeiture for "
                     "missing full submission. IX.8 separately allows termination if the registration "
                     "fee remains unpaid a month after its due date. Missing receipt dates proved "
                     "neither outcome.",
             window_start_mm_dd="01-01", deadline_mm_dd="02-01", deadline_inclusive=True,
             missed_window="immediate_forfeiture", registration_termination_months=1,
             annual_equals_registration=None, missing_receipt_day31="review", missing_receipt_day60="review"),
        ["III.B.6", "III.B.7", "VI.B.8"], ["V.A.4", "V.A.5", "IX.8"],
        ["adopted-registration", "comparison-registration"], "payment_window_vs_one_month"),
    "workday_in_lieu": transition(
        dict(WORK, summary="With physical inability and special circumstances, the day-20 "
                           "$140 donation is allowed for four hours at $35 each. Hours worked stay zero.",
             payment_effect="donation_allowed"),
        dict(WORK, summary="The same payment is allowed at Rinconada. VIII.6 ties timely payment "
                           "to possible loss while IX allows 30 days to cure. The effect needs review.",
             payment_effect="review", paid_loss_window_days=30),
        ["VI.A.1", "VI.B"], ["VIII.6", "IX"], LIFE + ["connected-workday"], "workday_timely_payment"),
    "illness_grace": transition(
        dict(ILLNESS, summary="After notification the coordinator may grant four weeks. With the "
                              "grant, day 21 is within grace. On day 29 continued nonmaintenance "
                              "requires a coordinator decision.", grant="discretionary"),
        dict(ILLNESS, summary="After notification the draft allows up to four additional weeks. "
                              "With four weeks granted the same checkpoints apply. Day 29 alone "
                              "does not establish relinquishment.", grant="up_to_four_weeks"),
        ["VI.A.4"], ["VIII.3", "VI.A", "IX"], LIFE),
    "notice_escalation": transition(
        dict(NOTICE, summary="Notices one and two allow 30 days each. After two cures, recorded "
                             "revocation at the third same-year maintenance notice sends the plot to "
                             "the next applicant. Day-7 cleanup meets a deposit condition. Termination "
                             "bars a fee refund. No reentry duration is stated.",
             deposit_rule="cleanup_conditional", reentry_ban_years=None, offer_response_days=2),
        dict(NOTICE, summary="The same cures, third notice and recorded revocation lead to the next "
                             "applicant. Despite full cleanup by day 7, IX bars a deposit refund "
                             "on termination and bars reentry for three years.",
             deposit_rule="termination_nonrefund", reentry_ban_years=3, offer_response_days=3),
        ["VI.B", "III.A.2", "III.A.3", "III.B.3"], ["IX", "IV.2", "IV.3", "V.A.3"], LIFE),
}


def branch(key, label, clauses, *choices):
    source = TRANSITIONS[key]
    options = [dict(id="review", label="Keep under review",
                    summary="Leave the contested consequence undecided pending clarification.")]
    options.extend(dict(id=code, label=name, summary=description) for code, name, description in choices)
    return dict(id=source["ambiguity_id"], label=label, clauses=clauses,
                receipt_ids=source["receipt_ids"], options=options, default_option="review")


AMBIGUITIES = [
    branch("annual_payment", "Annual payment window and registration deadline", ["V.A.4", "V.A.5", "IX.8"],
           ("window", "Apply the annual deadline",
            "Model forfeiture after February 1 for confirmed failure to submit full annual payment. "
            "Treat the registration ground separately."),
           ("one_month", "Use one calendar month",
            "Assume the same fee and a February 1 due date. Use March 1 as the registration "
            "threshold in the scenario. This extension is an interpretation.")),
    branch("height_wood", "Approved wood above 5 ft", ["VI.C.1", "VI.C.3"],
           ("cap", "Apply the cap", "Treat 5 ft as binding even with prior approval."),
           ("approval", "Allow an exception", "Accept verified prior approval from the current "
            "coordinator above 5 ft. Keep the other structural requirements.")),
    branch("workday_in_lieu", "Timely payment in lieu of work", ["VIII.6", "IX"],
           ("possible_loss", "Retain possible loss", "Keep loss possible after timely payment "
            "under the literal wording. No automatic revocation follows."),
           ("cure", "Accept payment as cure", "Treat full, eligible payment within 30 days of "
            "the first notice as a remedy.")),
    branch("height_pvc", "Written approval for new PVC above 5 ft", ["VI.C.1", "VI.C.3", "VI.C.4"],
           ("cap", "Apply the general cap", "Apply 5 ft even with written approval."),
           ("approval", "Apply the PVC exception", "Allow new PVC above 5 ft with verified prior "
            "written approval from the current coordinator, subject to other requirements.")),
]


def check_fixture(item, hosted=None):
    """Cross-check the new scalar findings against the written assertions and optional trace."""
    story = item["id"]
    fixture = ROOT / item["version"] / "tests" / f"{story}.json"
    steps = json.loads(fixture.read_text(encoding="utf-8"))["steps"]
    if sum(len(g) for s in steps for g in s["checks"].values()) != item["checks_total"]:
        raise ValueError(f"Assertion count changed for {story}")
    if story not in PLOT + LIFE:
        return
    by_case = {
        "five-foot-pvc-new": ["height_pvc"],
        "enclosed-fence-and-compost": ["fence_open_side", "compost_bin"],
        "workday-payment-day20": ["workday_in_lieu"],
        "illness-grace-day21-vs-day29": ["illness_grace"],
        "third-notice-revocation-deposit": ["notice_escalation"],
    }
    side = "before" if item["version"] == "adopted" else "after"
    for step in steps:
        case = step["id"]
        params = {k: v for key in by_case[case] for k, v in TRANSITIONS[key][side].items()}
        params["case_id"] = case
        for group in step["checks"].values():
            for target, pointer, operator, expected in group:
                if target != "result" or operator != "=":
                    continue
                field = pointer[1:]
                if params[field] != expected or (hosted is not None and hosted[case][field] != expected):
                    raise ValueError(f"{story} {case} disagrees on {field}")


def verify_hosted():
    """Compare pinned receipts and reported step fields without dispatching a test."""
    batches = {}
    for item in RECEIPTS:
        batch = item["batch"]
        if batch not in batches:
            # The original mixed batch also contains unresolved submissions and exits nonzero.
            run = subprocess.run(["pdd", "test", "--read", batch, "--json", "--details"],
                                 cwd=ROOT, text=True, stdout=subprocess.PIPE)
            report = json.loads(run.stdout)
            if report["batch"] != batch:
                raise ValueError(f"Unexpected batch for {batch}")
            batches[batch] = {row["story"]: row for row in report["rows"]}
        story = item["id"]
        row = batches[batch][story]
        if (row["report_url"] != item["receipt_url"] or row["state"] != item["verdict"]
                or row["checks"] != dict(passed=item["checks_passed"], total=item["checks_total"])):
            raise ValueError(f"Receipt mismatch for {story}")
        check_fixture(item, {s["step_id"]: s["result"] for s in row["step_details"]})


def validate():
    ids = {r["id"] for r in RECEIPTS}
    if len(RECEIPTS) != 12 or len(ids) != 12 or len({r["receipt_url"] for r in RECEIPTS}) != 12:
        raise ValueError("Expected twelve distinct final receipts")
    for r in RECEIPTS:
        if not (ROOT / r["story"]).is_file() or not 0 <= r["checks_passed"] <= r["checks_total"]:
            raise ValueError(f"Invalid receipt for {r['id']}")
        check_fixture(r)
    branches = {b["id"] for b in AMBIGUITIES}
    if len(branches) != 4 or branches != {t["ambiguity_id"] for t in TRANSITIONS.values()} - {None}:
        raise ValueError("Check transition ambiguity references")
    for b in AMBIGUITIES:
        if b["default_option"] not in {o["id"] for o in b["options"]}:
            raise ValueError(f"Unknown default for {b['id']}")
    for t in [*TRANSITIONS.values(), *AMBIGUITIES]:
        if not t["receipt_ids"] or set(t["receipt_ids"]) - ids:
            raise ValueError(f"Invalid receipt references {t['receipt_ids']}")


def evidence(kernel):
    passed = sum(r["checks_passed"] for r in RECEIPTS)
    total = sum(r["checks_total"] for r in RECEIPTS)
    stories = sum(r["verdict"] == "passed" for r in RECEIPTS)
    lines = [
        "# Rinconada garden rule evidence", "",
        f"{SITE['plots']} plots · {SITE['address']} · [Kernel](simcity-kernel.json) · {kernel['generated_at']}", "",
        f"**{stories} of {len(RECEIPTS)} Stories passed, with {passed}/{total} checks.** "
        "The adopted height Story missed two literal output checks. A passing Story can still "
        "return review. The hosted interpreter classified supplied facts and took no City action.", "",
        "## What changes", "",
        "Before uses the adopted 2020/2021 rules. After uses the November 24, 2026 proposal. "
        "The [matched cases](fixed-facts.json) supply the original height and billing facts. "
        "The four new Stories add the PVC boundary, enclosure, bin and lifecycle cases.", "",
        "The lifecycle checks cover returned values and peer call counts. They leave the exact "
        "handoff payloads and citation lists untested. The clause references below also draw "
        "on the corresponding section prompts.", "",
        "| Transition | Before | After | Hosted evidence |",
        "|---|---|---|---|",
    ]
    links = {r["id"]: f"[{r['id']}]({r['receipt_url']})" for r in RECEIPTS}
    for key, t in TRANSITIONS.items():
        before = f"{t['before']['summary']} ({', '.join(t['clauses_before'])})"
        after = f"{t['after']['summary']} ({', '.join(t['clauses_after'])})"
        refs = " · ".join(links[i] for i in t["receipt_ids"])
        lines.append(f"| `{key}` | {before} | {after} | {refs} |")
    lines += [
        "", "## Four open questions", "",
        "Every branch defaults to **review**. The other options are scenario choices. "
        "No choice establishes an actual sanction. A missing receipt date leaves payment unknown.", "",
    ]
    for b in AMBIGUITIES:
        lines += [f"### {b['label']} · {', '.join(b['clauses'])}", ""]
        for opt in b["options"]:
            if opt["id"] != "review":
                lines.append(f"- **{opt['label']}** — {opt['summary']}")
        lines.append("")
    lines += [
        "## Hosted receipts", "",
        "Each Story links to its local criteria. Each verdict links to its final hosted report. "
        "The [earlier comparison](results.md) also records superseded attempts. The walkthrough "
        "and fertilizer checks provide context and do not set transition thresholds.", "",
        "| Story | Verdict | Checks | Batch | Observed outcome |",
        "|---|---|---:|---|---|",
    ]
    for r in RECEIPTS:
        lines.append(f"| [{r['id']}](../{r['story']}) | [{r['verdict']}]({r['receipt_url']}) | "
                     f"{r['checks_passed']}/{r['checks_total']} | `{r['batch']}` | {r['summary']} |")
    lines += [
        "", "## Using the snapshot", "",
        ASSUMPTIONS["disclaimer"], "",
        "Edit `default_assumptions` in a scenario copy of the JSON. For persistent changes, edit "
        "`ASSUMPTIONS` in the [builder](build_simcity_kernel.py). Null values preserve unknown "
        "findings or unstated limits. The workday and notice fields describe the tested cases, "
        "including two timely cures and a recorded revocation.", "",
        "Run `python3 comparison/build_simcity_kernel.py` from the repository root to regenerate "
        "both files offline. Add `--check` to check the snapshot without writing. Add "
        "`--verify-hosted` to compare all receipt metadata and the new reported parameters using "
        "saved PDD batches. Inspect one trace with `pdd test --read <batch> --json --details`.", "",
    ]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check both outputs without writing")
    parser.add_argument("--verify-hosted", action="store_true", help="Read saved PDD results")
    args = parser.parse_args()
    validate()
    if args.verify_hosted:
        verify_hosted()
    path = HERE / "simcity-kernel.json"
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if args.check:
        generated = json.loads(path.read_text())["generated_at"]
        datetime.strptime(generated, "%Y-%m-%dT%H:%M:%SZ")
    kernel = dict(schema_version="garden-simcity-kernel.v1", generated_at=generated, site=SITE,
                  receipts=RECEIPTS, transitions=TRANSITIONS, ambiguities=AMBIGUITIES,
                  default_assumptions=ASSUMPTIONS)
    outputs = {path: json.dumps(kernel, indent=2, ensure_ascii=False) + "\n",
               HERE / "simcity-kernel-evidence.md": evidence(kernel)}
    for output, content in outputs.items():
        if args.check:
            if output.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Stale output: {output.name}")
        else:
            output.write_text(content, encoding="utf-8")
    print("Checked" if args.check else "Built", "12 receipts, 8 transitions, 4 ambiguities")


if __name__ == "__main__":
    main()
