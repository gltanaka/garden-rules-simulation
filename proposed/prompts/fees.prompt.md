# Fees

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/fees](../../.pdd/cards/proposed/prompts/fees.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_fees` | [FeeRequest](../contracts/garden-simulation.md#feerequest) | [FeeStatus](../contracts/garden-simulation.md#feestatus) | none | none |

## Dependencies

- [AssignmentTerm](../contracts/garden-simulation.md#assignmentterm)
- [LicenseDisposition](../contracts/garden-simulation.md#licensedisposition)
- [Draft glossary](../contracts/garden-terminology.md)

- [Source references](../contracts/source-cross-references.md)

</details>

## Evaluate this provision

Read FeeRequest as the operation argument itself. Return FeeStatus as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

V. Fees
      A. Annual Fees

            1. Fees are established in accordance with the City’s Adopted Municipal Fee Schedule in effect at the
               time of signing.

            2. Annual fees will be prorated only for plots assigned after the first quarter of the calendar year.
               Fees are nonrefundable after the first 6 months of the calendar year.

            3. A one-time refundable deposit, in the amount established by the City’s Municipal Fee Schedule is due
               when the license is signed. The deposit will be refunded only if the plot is completely cleaned and
               weeded, and all personal property, garden structures, and fencing have been removed. The
               gardener will be allowed no more than seven calendar days to clean the plot. If a plot is deemed
               abandoned or neglected, the City will reclaim the deposit to pay for cost of cleaning, applying mulch,
               or a tarp to suppress weeds for the benefit of the next gardener.

            4. Annual garden fees must be paid in full between January 1 to February 1 through the City’s online
               payment portal. Cash payments may be submitted in person at Lucie Stern Community Center,
               Palo Alto Art Center, or Mitchell Park Community Center during normal business hours. Checks
               must be made payable to the City of Palo Alto and mailed to:


                Open Space, Parks, and Golf
                Attention: Community Garden Coordinator
                3201 East Bayshore Road, Building A
                Palo Alto, CA 94303

            5. Failure to submit full payment by the established deadline will result in immediate forfeiture of
               the assigned garden plot.

     B. Discounted Fees

            1. Discounts may not be combined. Gardeners will receive the highest discount for which they
               qualify. Deposits are not eligible for discounts.


                                                      3
              2. Senior Discount: Gardeners who are 60 years of age or older are eligible to receive a 25 percent
                 discount on the annual garden fee. Gardeners are responsible for notifying the Community
                 Gardener Coordinator of their eligibility and proving proof of age.

              3.    Fee Reduction Discount: Residents with low incomes and/or disabilities may apply for a 50
                   percent fee reduction through the City’s Fee Reduction Program. Applications are available at
                   Lucie Stern Community Center or online at www.paloalto.gov/enjoy

              4. Late Registration Discount: Gardeners who received a plot later in the year are offered prorated
                 discounts per quarter.

                       a. First quarter discount: 25 percent discount for registrations submitted April 1 through
                          June 30.

                       b. Second quarter discount: 50 percent discount for registrations submitted July 1 through
                          September 30.

                       c. Third quarter discount: 75 percent discount for registrations submitted October 1 through
                          December 31.

