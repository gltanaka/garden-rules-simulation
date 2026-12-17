# Plot Assignment

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/plot-assignment](../../.pdd/cards/proposed/prompts/plot-assignment.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_assignment` | [AssignmentRequest](../contracts/garden-simulation.md#assignmentrequest) | [AssignmentTerm](../contracts/garden-simulation.md#assignmentterm) | none | none |

## Dependencies

- [GardenProfile](../contracts/garden-simulation.md#gardenprofile)
- [EligibilityDecision](../contracts/garden-simulation.md#eligibilitydecision)
- [LicenseDisposition](../contracts/garden-simulation.md#licensedisposition)
- [Draft glossary](../contracts/garden-terminology.md)

- [Source references](../contracts/source-cross-references.md)

</details>

## Evaluate this provision

Read AssignmentRequest as the operation argument itself. Return AssignmentTerm as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

IV. Plot Assignment

                  1. Each resident may only be assigned one garden plot. No exceptions

                  2. Available plots will be assigned on a first-come, first-served basis from the current waiting lists for
                     Johnson, Eleanor Pardee, Rinconada, Ventura and Arastradero gardens. A n applicant will have
                     three calendar days to respond to an offer. An applicant who does not respond within that period
                     will be removed from the waiting list.

                  3. A garden license will be issued to the primary gardener* for a one-year term, from January 1
                     through December 31. The City may renew the license at its discretion if the primary gardener
                     remains in good standing*. The City may require an appointment to verify eligibility before the
                     start of the calendar year.


                                                               2
            4. New gardeners must begin gardening within 3 weeks after the plot is assigned. Failure to do so will
               render the license void.

            5. Gardeners in good standing may request placement on a plot-transfer waiting list, after accepting a
               plot they consider less desirable. All plot transfers must be approved by the Community Garden
               Coordinator. Contact your Garden liaison* to be added to plot-transfer list)

            6. Gardeners may not use a vacant plot or any other area of a community garden without prior written
               approval from the current Community Garden Coordinator.

            7. A garden plot may not be transferred, traded, divided, shared, subleased, or otherwise changed
               from the plot originally assigned and licensed to the signatory gardener. Garden plots may not be
               passed from one family or household member to another. Each eligible household member must
               independently apply for and be assigned their own garden plot and may not assume or retain a
               plot previously assigned to another household member. Requests for changes must be submitted
               to the Community Garden Coordinator. Requests will be reviewed on a case-by-case basis.

