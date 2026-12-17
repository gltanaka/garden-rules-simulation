# Existing guidelines · Section VI

![Inputs, outputs and dependencies of prompts/adopted-enforcement](../../.pdd/cards/adopted/prompts/adopted-enforcement.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `enforce` | [EnforcementRequest](../contracts/adopted-contracts.md#enforcementrequest) | [EnforcementFinding](../contracts/adopted-contracts.md#enforcementfinding) | none | none |
| `workday` | [WorkdayRequest](../contracts/adopted-contracts.md#workdayrequest) | [WorkdayFinding](../contracts/adopted-contracts.md#workdayfinding) | none | none |
| `hours` | [GardenHoursRequest](../contracts/adopted-contracts.md#gardenhoursrequest) | [GardenHours](../contracts/adopted-contracts.md#gardenhours) | none | none |

## Dependencies

- [Section-specific contracts](../contracts/adopted-contracts.md)
- [Explicit source references](../contracts/source-references.md)

</details>

## Evaluate

Read the typed operation argument. Return the operation’s JSON object directly, not a CLI wrapper. Keep unknown distinct from false. Only apply the original rules below. Each finding names the subsection and quotes its operative phrase. Use the exact peer evidence. Identify the applicable ordinary remedy or immediate-termination item, without assuming an outcome if provisions disagree or triggering facts are missing. For fee cases, compare actual elapsed days and elapsed calendar months, not a fixed month length. Flag inconsistent threshold readings rather than choosing one. A source text that may allow termination does not establish termination happened.
For `workday`, distinguish hours actually worked from a workday donation, and never treat that payment as an annual registration fee. For `hours`, return the specific garden’s published bounds, leaving actual sunset and weather as inputs.

## City source text

VI. Gardener Expectations, Notices and Violations
A. Gardener Expectations
1. Gardeners are required to attend 4 hours a year towards cleanup of the common areas.
Scheduled workdays will be assigned throughout the year and each gardener can attend
any of the workdays to complete their 4 hours. You may bring family, friends, or hire
someone to complete these 4 hours a year. In special circumstances you may contribute to
the Gardens Account by donating $35/hour if you are unable to physically participate in these workdays.
The donations will be used to make purchases towards items needed in the garden or to hire someone
for maintenance needs. Gardeners who avoid doing their share of community garden work are subject to
a written warning and loss of their garden plot.
2. Gardeners are highly encouraged to attend an Informational Garden Meeting (dates to be determined).
3. Gardeners are required to notify the Community Garden Coordinator of any graffiti, theft, vandalism, rule
violations. After 5pm or on weekends, gardeners should contact the non-emergency number at 650-329-
2413.
4. In the event of illness, the Gardener must notify the Community Garden Coordinator. The
Gardener may be provided 4 weeks for recovery. If at the end of 4 weeks the plot has not
been maintained the Community Garden Coordinator will determine whether the Gardener
will have to give up the plot.
5. If the Gardener foresees being away from the garden longer than 2 weeks, they must make
special arrangements to have their plot maintained while they are gone. The Community Garden
Coordinator must be notified of this arrangement.
6. No dogs except service dogs are allowed within the fenced area of garden locations.
7. No BBQ’s or patio furniture are allowed in the individual plots. A chair or bench for sitting purposes is
allowed.
8. Garden Location hours:
 Johnson, Eleanor, Rinconada, and Ventura hours: Monday – Sunday, Sunrise to 30 minutes
 after sunset
 Arastradero Garden hours: Monday – Saturday, Sunrise to 30 minutes after Sunset.
 Sunday – 1pm to 30 minutes after sunset.
The PACRC (church) may at time to time request no parking and limit garden activities on Special
 Days. Gardeners will be notified when this occurs.
B. Notices and Violations
Violation of any Community Garden Guideline will subject the gardener to a written warning.
If a gardener receives a written notice of non-compliance, he/she will have thirty (30) days
to correct t he situation. Failure to remedy the situation within thirty (30 days will be cause for
cancellation of the License Agreement. If the gardener receives a second written notice of noncompliance within the same calendar year, the gardener will have thirty (30) days to correct the
situation. Again, failure to remedy the situation within thirty (30) days will terminate the License
Agreement. If a gardener fails to maintain their garden according to established garden maintenance
standards and receives a third notice within the same calendar year, the License Agreement will be
revoked, and the plot will be assigned to the next applicant on the waiting list.
 The Gardener will have 7 days to remove their personal items. Any items remaining in the plot will
 become the property of the City. Gardeners who are terminated will not receive a
 refund of their fees. The good faith judgment of the Community Garden Coordinator will be
 sufficient cause for enforcement of the Community Garden Guidelines, including revocation of the
 license to garden.
 The following violations will be cause for immediate termination by the City.
1. *Theft of tools and equipment
2. Theft of produce and plants
3. *Vandalism of tools, equipment and City Property, including but not limited to animals.
4. *The use of foul language and offensive behavior including but not limited to threats, intimidation,
violence, racial/ethnic slurs and sexual harassment.
5. *The use of alcoholic beverages and drugs of any kind in any area of the City’s Community
Gardens.
6. The use of nonorganic pesticides and herbicides such as Roundup.
7. Receiving more than 4 written notices for the same violation within two program years.
8. Failure to pay registration fee within two months of due date.
*These violations will be reported to the Palo Alto Police Department
