# Palo Alto garden draft: section dependency map

Model these edges as distinct PDD interfaces. Keep every source section and the shared glossary verbatim; this map describes data flow, not new ordinance text. A thematic dependency is not itself legal priority. No global evaluate(CaseFacts, prior) interface.

| Producer → consumer | Typed edge | Why the text needs it |
|---|---|---|
| II Eligibility → IV Assignment | EligibilityDecision: proof of age, age threshold, residency verification, evidence kind, outstanding proof, source | II requires residency verification before assignment; IV can reverify eligibility for renewal. |
| III Garden registry → IV, VI, VIII | GardenProfile: site ID, address, published hours, plot count | Names identify the waiting lists, site-specific plot restrictions and work obligations. Published capacity is not vacancy. |
| IV Assignment → V Fees | AssignmentTerm: license holder role, site and plot, date assigned, license state, original vs transfer | V prorates annual fees based on assignment timing; IV supplies the assignment. |
| IV Assignment → VI Plot duties, VIII Expectations | LicensedPlot: plot identity, site, holder role, assignment date, scoped plot/area | VI and VIII apply duties to the licensed plot and/or specific gardens. |
| I Mission → VI Plot duties, VII Etiquette | MissionContext: organic practice and respect, non-dispositive | Thematic context only; the mission does not independently decide eligibility or sanctions. |
| VI Maintenance ↔ VIII Illness and absence | MaintenanceFinding; MaintenanceException: notice, grace dates and coordinator disposition | VIII.3–4 may change when or how the VI duty applies. Retain raw maintenance finding; evaluate the exception separately before sending a case to enforcement. |
| V Fees → IX Notices | FeeObligation: fee label, source, due date, payment state, possible immediate forfeiture trigger | V.A.4–5 and IX.8 use different labels and timing; IX must verify whether the obligations are the same rather than assuming they are. |
| VI Plot duties → IX Notices | PlotComplianceFinding: site/plot, requirement, exception/approval, substantive result, citation | Unresolved height/approval or crop rules must not silently become proven violations. |
| VII Etiquette → IX Notices | ConductFinding: actor, conduct category, source and uncertainty | IX separately identifies conduct that may trigger immediate termination. |
| VIII Expectations → IX Notices | WorkdayStatus: site scope; hours due, credited, or remaining; payment-in-lieu applicability, amount, paid date, notice date; literal §VIII.6 consequence | IX applies its own cure timeline and determines whether this workday result permits a clear enforcement outcome. Do not flatten literal consequence into a boolean. |
| IX Notices → IV Assignment and II Eligibility | LicenseDisposition: notice stage, cure status, revocation, reassignment and reentry restriction | IX.3 sends a revoked plot back to the next applicant; IX's three-year reentry restriction must inform future eligibility/assignment without circular evaluation of the same event. |
| IX Notices → V Fees | DepositDisposition: ordinary departure or termination, citation, timing | IX bars a refund on termination even when the cleaning condition in V.A.3 is met. |

Facts flow in event order: assignment to obligations to enforcement to a later assignment or renewal. Section-specific contracts carry only required fields and citations; a shared provenance envelope is fine. Route no missing facts as false. First two end-to-end Stories: workday payment on day 20 and six-foot wood with written approval, each paired with a clear control. Assert consumed edge fields and conflicting outcome separately from the mere number of calls.
