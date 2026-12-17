# Existing guidelines · Section III

![Inputs, outputs and dependencies of prompts/adopted-assignment](../../.pdd/cards/adopted/prompts/adopted-assignment.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assignment` | [AssignmentRequest](../contracts/adopted-contracts.md#assignmentrequest) | [AssignedPlot](../contracts/adopted-contracts.md#assignedplot) | none | none |
| `fee` | [FeeRequest](../contracts/adopted-contracts.md#feerequest) | [RegistrationFee](../contracts/adopted-contracts.md#registrationfee) | none | none |

## Dependencies

- [Section-specific contracts](../contracts/adopted-contracts.md)
- [Explicit source references](../contracts/source-references.md)

</details>

## Evaluate

Read the typed operation argument. Return the operation’s JSON object directly, not a CLI wrapper. Keep unknown distinct from false. Only apply the original rules below. Each finding names the subsection and quotes its operative phrase. Return the effective plot and license facts, including approval if given as a scenario fact and the waiting-list consequence if relevant. Do not infer good standing from lack of data.
For `fee`, return late fee applicability, elapsed days, and the exact III.B.7 pointer to the receiving section and item. The municipal fee schedule is external and its registration amount remains unknown unless supplied. Do not decide license termination here.

## City source text

III. Plot Assignment and Fees
A. Plot Assignment
1. One garden plot per resident. Proof of residency required
2. Available plots will be assigned based on a first served basis for the current waiting lists for Johnson,
Eleanor, Rinconada, Ventura and Arastradero gardens. The wait list applicant will have 2 calendar
days to respond or they will be removed from the waiting list.
3. A license to garden will be issued on a year-to-year basis from January 1 to December 31 to the
Primary Gardener. The City may, at its discretion, renew the license with the Primary Gardener if
they remain in good standing throughout the year. Special appointments may be required to
determine eligibility prior to the beginning of the calendar year.
4. If a non-English speaking gardener, you must provide a contact name, email and phone number for
interpretation purposes.
5. New Gardeners must begin gardening within two weeks of the date they are assigned their plot, or
their license becomes void.
6. Gardeners may get on a transfer waiting list after acquiring a less desirable plot after being in good
standing.
7. No Gardener may use a vacant plot or other area in the gardens without the prior written approval
from the Community Garden Coordinator.
8. No garden plot shall be transferred, traded, divided, shared, or subleased, or otherwise changed
from the original plot assigned and licensed to the signatory Gardener. If any change is desired, it
must be made through the Community Garden Coordinator.
B. Fees
1. Fees are based on the adopted Municipal Fee schedule at the time of signing.
2. Annual Fees will only be prorated if acquiring a plot after the first quarter of the calendar year.
Fees are non-refundable after 6 months of the calendar year.
3. A onetime refundable deposit based on the Municipal Fee schedule will be required upon signing.
The deposit is refundable only if the garden plot is completely cleaned and weeded, including all
personal items, garden structures and fencing removed. A time limit of no more than 7 calendar
days will be provided for cleaning of the plot. In the event the plot is determined abandoned or
neglected the deposit will be used to cover the cost of having the plot cleared, mulched, or tarped
to retard weeds for the benefit of the next Gardener.
4. Any gardener who is 60 years of age or older is eligible to receive a 25% discount on the annual
garden fee. The Gardener is responsible for informing the Community Gardener Coordinator that
he or she is eligible to receive the discount and must provide proof of age.
5. Low income and/or disabled residents may apply for a fee reduction 25%-50% through the City’s
Fee Reduction Program. Applications are available at Lucie Stern Community Center or in the
Enjoy! Catalog. *No combining discounts. Only one will be applied to annual garden fee.
6. Full payment of the total annual garden fee is to be paid within 30 days from the due date. Checks
payable to the City of Palo Alto or credit cards form supplied by City mailed to Attention
Community Garden Coordinator, 3201 East Bayshore Road – Palo Alto, CA 94303. Paying with
cash or any other form of payment is accepted at any Palo Alto Community Center.
7. A late fee of $25 will be assessed if more than 30 days late from the due date. If more than 60
days late see # 8 under terminations.
