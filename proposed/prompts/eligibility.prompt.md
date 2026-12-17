# Eligibility

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/eligibility](../../.pdd/cards/proposed/prompts/eligibility.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `check_eligibility` | [ApplicantEvidence](../contracts/garden-simulation.md#applicantevidence) | [EligibilityDecision](../contracts/garden-simulation.md#eligibilitydecision) | none | none |

## Dependencies

- [LicenseDisposition](../contracts/garden-simulation.md#licensedisposition)
- [Draft glossary](../contracts/garden-terminology.md)

- [Source references](../contracts/source-cross-references.md)

</details>

## Evaluate this provision

Read ApplicantEvidence as the operation argument itself. Return EligibilityDecision as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

II. Eligibility

       Participation is limited to Palo Alto residents who are at least 18 years old. Interested residents may email
       the Community Garden Coordinator* to be added to the applicable waiting list(s). Applicants must provide
       proof of age and residency. Residency must be verified by the City prior to the assignment of garden plot.
       The City will accept only the following documents as proof of residency:

            •     Government issued identification displaying a Palo Alto residential address (PO Boxes or Stanford
                  addresses are not accepted as proof of residency)

            •     Current rental or Lease agreement displaying a Palo Alto address

            •     Palo Alto Utilities bill, including refuse, water, electricity, or other city utility services, displaying a
                  Palo Alto address

