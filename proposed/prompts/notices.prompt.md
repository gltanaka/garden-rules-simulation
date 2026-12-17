# Notices

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/notices](../../.pdd/cards/proposed/prompts/notices.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_enforcement` | [EnforcementRequest](../contracts/garden-simulation.md#enforcementrequest) | [LicenseDisposition](../contracts/garden-simulation.md#licensedisposition) | none | none |

## Dependencies

- [ExpectationsOutcome](../contracts/garden-simulation.md#expectationsoutcome)
- [PlotCompliance](../contracts/garden-simulation.md#plotcompliance)
- [FeeStatus](../contracts/garden-simulation.md#feestatus)
- [ConductFinding](../contracts/garden-simulation.md#conductfinding)
- [Draft glossary](../contracts/garden-terminology.md)

- [Source references](../contracts/source-cross-references.md)
- [FertilizerListCheck](../contracts/source-cross-references.md#fertilizerlistcheck)

</details>

## Evaluate this provision

Read EnforcementRequest as the operation argument itself. Return LicenseDisposition as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. For the specific IX.6 named-list ground, consume fertilizer_list_check from VI.E. If no verified list match is supplied, do not treat that ground as established. Preserve any different nonorganic-pesticide basis as a distinct branch, with its citation. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

When given a workday result, use its payment-in-lieu status and literal source consequence as evidence; compare against the notice and remedy text here. When given a plot result, do not treat unresolved approval as a proven violation. Preserve genuinely competing outcomes and do not assume sanctions were issued.

## Verbatim City text

   IX. Notices and Violations

       When a gardener violates the community garden guidelines, policies, procedures, rules, and regulations, the City
       will notify them of their violation(s).

           • Notification #1 - The City will send notice of non-compliance by post or email; the gardener will have thirty
              (30) days to correct the situation. Failure to remedy the situation within thirty (30) days will be cause for
              cancellation of the License Agreement and termination from the garden program.

           • Notification #2 - If the previous issue was fixed within thirty (30) days, but another non-compliance has
              occurred, the gardener will receive a second notice of non-compliance by post or email. The gardener
              will have thirty (30) days to correct the situation. Again, failure to remedy the situation within thirty (30)
              days will terminate the License Agreement and termination from the garden program.

           • Notification #3 / Termination Notice- If the previous issue was fixed within thirty (30) days, but the
              gardener fails to maintain their garden according to the Community Garden Guidelines the same
              calendar year, the License Agreement will be revoked, and the plot will be assigned to the next applicant
              on the waiting list. A final termination notice will be sent to the gardener, which will include the how the
              gardener is in non-compliance.

Upon termination the gardener will have 7 days to remove their personal items. Any items remaining in the plot will
become the property of the City. Gardeners who are terminated will not receive a refund of their deposit and be barred
from rejoining the program for 3 years. The good faith judgment of the Community Garden Coordinator will be sufficient
cause for enforcement of the Community Garden Guidelines, including revocation of the license to garden.

            Additionally, the following violations will be cause for immediate termination by the City.

              1.   *Theft of tools or equipment
              2.   Theft of produce or plants
              3.   *Vandalism of tools, equipment, or City property, including but not limited to animals.
              4.   *Use of abusive or offensive language or conduct including threats, intimidation, violence, racial or
                   ethnic slurs, and sexual harassment.
              5.   *Use of alcoholic beverages o r drugs of any kind in any area of the City’s community gardens.
              6.   Use of any nonorganic pesticide or herbicides found on our Prohibited Fertilizers list
              7.   Receiving more than 4 written notices within two program years.
              8.   Failure to pay the registration fee within one month of due date.

                   *These violations will be reported to the Palo Alto Police Department


                                                             9
