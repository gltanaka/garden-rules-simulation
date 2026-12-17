# Gardener Expectations

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/gardener-expectations](../../.pdd/cards/proposed/prompts/gardener-expectations.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_expectations` | [ExpectationsRequest](../contracts/garden-simulation.md#expectationsrequest) | [ExpectationsOutcome](../contracts/garden-simulation.md#expectationsoutcome) | none | none |

## Dependencies

- [GardenProfile](../contracts/garden-simulation.md#gardenprofile)
- [MaintenanceException](../contracts/garden-simulation.md#maintenanceexception)
- [Draft glossary](../contracts/garden-terminology.md)

</details>

## Evaluate this provision

Read ExpectationsRequest as the operation argument itself. Return ExpectationsOutcome as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

Keep annual work-hour payment separate from any registration fee. Evaluate site scope, record payment and notice timing exactly as received, and report the literal local consequence, even if it seems reversed.

## Verbatim City text

VIII.      Gardener Expectations

             1. Wheelbarrows must be emptied and returned to the designated storage area for each garden.
                Gardeners must keep the area around the Green Waste bins clean, Full wheelbarrows and other
                debris may not be left in this area.

             2. Gardeners must report graffiti, theft, vandalism, and violations of these guidelines to the
                Community Garden Coordinator. After 5:00 p.m. or on weekends, gardeners should contact the
                Palo Alo Police Department’s non-emergency number at 650-329-2413.

             3. If illness prevents a gardener from maintaining the plot, the gardener must notify the
                Community Garden Coordinator. The Gardener will be allowed up to an additional four weeks to
                recover before having to maintain the plot. If the plot remains unmaintained at the end of four-
                week grace period, the Community Garden Coordinator will determine whether the Gardener
                must relinquish the plot.

             4. Gardeners who foresee being away from the garden for longer than two weeks must make
                special arrangements to have their plot maintained while they are gone. The Community Garden
                Coordinator must be notified of this arrangement.

             5. Gardeners are responsible for ensuring that their email address and other contact information
                remain current in the online registration portal as E-mails are the City’s primary method of
                communication.

             6. Rinconada and Eleanor Pardee Gardeners Only: Gardeners must complete four (4) hours of
                annual work to maintain common garden areas. Workdays will be scheduled throughout the year,
                and gardeners may attend any scheduled workdays to complete this requirement. Gardeners may
                bring family or friends to complete these hours on their behalf. In special circumstances, a
                gardener who is unable to participate physically may contribute to the City’s gardens account by
                paying $35 per hour in lieu of physically participating. Contributions will be used to purchase

                                                       8
       needed garden supplies or obtain maintenance services. Gardeners that fail to complete the required community
       work hours for the year are subject to a Notice on Non-Compliance at the beginning of the next season, which
       could lead to loss of garden plot if workday fees paid within 30 days of the notice.

                   7. Eleanor Pardee Gardeners Only: Gardeners are expected to put out the recycling and garbage
                      bins on Center Drive according to the schedule. The Gardener list rotates about every 1.5 years.
                      Gardeners with disabilities that prevent them from safely performing bin duty may request an
                      exemption from this requirement. Gardeners may buy out of bin duty for an additional 1-hour at a
                      workday or $35. Carts go out Sunday afternoon before 4 pm standard time or 6 pm daylight time.
                      Failure to do so during your turn adds 1 workday hour owed by the gardener and a notice of non-
                      compliance will be sent to the gardener. Gardeners may change their bin date with 2 weeks’
                      notice. Please reach out to your Garden Liaison to confirm your bin date.


