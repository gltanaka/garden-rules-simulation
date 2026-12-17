# Mission

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/mission](../../.pdd/cards/proposed/prompts/mission.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `describe_purpose` | [PurposeQuery](../contracts/garden-simulation.md#purposequery) | [MissionContext](../contracts/garden-simulation.md#missioncontext) | none | none |

## Dependencies

- [Draft glossary](../contracts/garden-terminology.md)

</details>

## Evaluate this provision

Read PurposeQuery as the operation argument itself. Return MissionContext as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

I. Mission

       The Palo Alto Community Gardens are places where gardeners follow organic gardening principles, concepts,
       practices, and demonstrate mutual respect for their gardening neighbors.

