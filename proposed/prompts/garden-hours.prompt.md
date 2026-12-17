# Garden Hours

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/garden-hours](../../.pdd/cards/proposed/prompts/garden-hours.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `get_garden` | [GardenLookup](../contracts/garden-simulation.md#gardenlookup) | [GardenProfile](../contracts/garden-simulation.md#gardenprofile) | none | none |

## Dependencies

- [Draft glossary](../contracts/garden-terminology.md)

</details>

## Evaluate this provision

Read GardenLookup as the operation argument itself. Return GardenProfile as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

III. Garden Location and Operating Hours



     Community Garden                 Address                         Garden Hours                                      Plots

     Arastradero                      687 Arastradero Rd.             Mon – Sat: Sunrise - 30 min after Sunset;         31
                                                                      Sun: 1 PM - Sunset

     Edith Johnson                    200 Waverly St.                 Sunrise - 30 min after Sunset                     38

     Eleanor Pardee                   1201 Channing Ave.              Sunrise - 30 min after Sunset                     110

     Rinconada                        1213 Newall Rd.                 Sunrise - 30 min after Sunset                     185

     Ventura                          3990 Ventura Ct.                Sunrise - 30 min after Sunset                     48



