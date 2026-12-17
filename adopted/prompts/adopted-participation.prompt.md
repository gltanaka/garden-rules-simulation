# Existing guidelines · Section II

![Inputs, outputs and dependencies of prompts/adopted-participation](../../.pdd/cards/adopted/prompts/adopted-participation.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `eligibility` | [ApplicantEvidence](../contracts/adopted-contracts.md#applicantevidence) | [Eligibility](../contracts/adopted-contracts.md#eligibility) | none | none |

## Dependencies

- [Section-specific contracts](../contracts/adopted-contracts.md)
- [Explicit source references](../contracts/source-references.md)

</details>

## Evaluate

Read the typed operation argument. Return the operation’s JSON object directly, not a CLI wrapper. Keep unknown distinct from false. Only apply the original rules below. Each finding names the subsection and quotes its operative phrase. Return age and residency eligibility, distinguish proof supplied from proof missing, and describe a waitlist entry only when the section supports it.

## City source text

II. Participation in the Community Garden Program
Anyone 18 years or older and a Palo Alto Resident (proof of age and residency required). Interested
residents can apply by emailing the Community Garden Coordinator to be placed on the current wait
list(s).
