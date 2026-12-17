# Etiquette

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/etiquette](../../.pdd/cards/proposed/prompts/etiquette.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_conduct` | [ConductRequest](../contracts/garden-simulation.md#conductrequest) | [ConductFinding](../contracts/garden-simulation.md#conductfinding) | none | none |

## Dependencies

- [MissionContext](../contracts/garden-simulation.md#missioncontext)
- [Draft glossary](../contracts/garden-terminology.md)

</details>

## Evaluate this provision

Read ConductRequest as the operation argument itself. Return ConductFinding as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

VII. Gardening Etiquette

             1. Gardeners and their guests must conduct themselves safely and treat other gardeners and
                members of the public with respect and courtesy. Any use of abusive or offensive conduct
                including but not limited to threats, intimidation, violence, racial or ethnic slurs and sexual
                harassment towards fellow gardeners, garden liaisons, staff, or the public, are grounds for
                termination from the program.
             2. Gardeners who have disputes with another gardener should first make a reasonable effort to
                resolve the matter directly. If the matter remains unresolved the gardener should contact the
                garden liaison for assistance. The garden liaison should consult with the Community Garden
                Coordinator if the issue cannot be resolved.
             3. Children must be supervised while in the garden. The supervising gardener is responsible for the
                conduct and safety of any children in their care and shall be responsible for any damage to City
                property, garden infrastructure, or another gardener’s property resulting from the actions of an
                unsupervised child.
             4. Gardeners must avoid spraying or watering neighboring gardeners’ plants, as this can contribute to
                the spread of plant diseases.
             5. Vehicles at garden locations with road access must observe a five mile per hour speed limit for the
                safety of gardeners and garden visitors.
             6. Dogs are prohibited within all fenced areas at garden locations, unless they are a service dog, in
                which case they must remain on leash at all times.

