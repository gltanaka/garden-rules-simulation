# Section-specific messages

These shapes carry source facts, not additional law. Every output includes citations (source section and a short exact passage). The literal rule stays in its owning prompt.

## Messages

### PurposeQuery

| Field | Type | Req | Rules |
|---|---|---|---|
| requested_topic | text | yes | Explicit unknown where allowed |

### MissionContext

| Field | Type | Req | Rules |
|---|---|---|---|
| organic_practice | text | yes | Explicit unknown where allowed |
| mutual_respect | text | yes | Explicit unknown where allowed |
| authority | context_only | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### ApplicantEvidence

| Field | Type | Req | Rules |
|---|---|---|---|
| age_years | integer or unknown | yes | Explicit unknown where allowed |
| residency_evidence | record or unknown | yes | Explicit unknown where allowed |
| city_verified | boolean or unknown | yes | Explicit unknown where allowed |
| prior_reentry_restriction | LicenseDisposition or unknown | yes | Explicit unknown where allowed |

### EligibilityDecision

| Field | Type | Req | Rules |
|---|---|---|---|
| age_eligible | boolean or unknown | yes | Explicit unknown where allowed |
| residency_verified | boolean or unknown | yes | Explicit unknown where allowed |
| eligibility_status | eligible/ineligible/review | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### GardenLookup

| Field | Type | Req | Rules |
|---|---|---|---|
| garden_name | text | yes | Explicit unknown where allowed |

### GardenProfile

| Field | Type | Req | Rules |
|---|---|---|---|
| garden_name | text | yes | Explicit unknown where allowed |
| address | text | yes | Explicit unknown where allowed |
| published_hours | text | yes | Explicit unknown where allowed |
| published_plot_count | integer or unknown | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### AssignmentRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| garden | GardenProfile | yes | Explicit unknown where allowed |
| application_eligibility | EligibilityDecision or unknown | yes | Explicit unknown where allowed |
| license_facts | record | yes | Explicit unknown where allowed |
| prior_disposition | LicenseDisposition or unknown | yes | Explicit unknown where allowed |

### AssignmentTerm

| Field | Type | Req | Rules |
|---|---|---|---|
| garden_name | text | yes | Explicit unknown where allowed |
| plot_id | text or unknown | yes | Explicit unknown where allowed |
| assignment_date | date or unknown | yes | Explicit unknown where allowed |
| license_status | text | yes | Explicit unknown where allowed |
| holder_role | text or unknown | yes | Explicit unknown where allowed |
| waiting_list_action | text or unknown | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### FeeRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| assignment | AssignmentTerm | yes | Explicit unknown where allowed |
| payment_events | array or unknown | yes | Explicit unknown where allowed |
| departure | LicenseDisposition or unknown | yes | Explicit unknown where allowed |
| deposit_facts | record or unknown | yes | Explicit unknown where allowed |

### FeeStatus

| Field | Type | Req | Rules |
|---|---|---|---|
| obligation_label | text | yes | Explicit unknown where allowed |
| due_date | date or unknown | yes | Explicit unknown where allowed |
| payment_status | text | yes | Explicit unknown where allowed |
| consequence | text or unknown | yes | Explicit unknown where allowed |
| deposit_treatment | text or unknown | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### PlotRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| assignment | AssignmentTerm | yes | Explicit unknown where allowed |
| structure_or_maintenance_facts | record | yes | Explicit unknown where allowed |
| maintenance_exception | MaintenanceException or unknown | yes | Explicit unknown where allowed |

### PlotCompliance

| Field | Type | Req | Rules |
|---|---|---|---|
| decision | clear/review/not_applicable | yes | Explicit unknown where allowed |
| approval_applies | boolean or unknown | yes | Explicit unknown where allowed |
| competing_rules | array | yes | Explicit unknown where allowed |
| other_unknowns | array | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |
| fertilizer_list_check | [FertilizerListCheck](source-cross-references.md#fertilizerlistcheck) or absent | conditional | Carry the explicit IX.6-to-VI.E link for named-list scenarios only |


### ConductRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| incident | record | yes | Explicit unknown where allowed |
| actor_role | text or unknown | yes | Explicit unknown where allowed |
| mission_context | MissionContext or unknown | yes | Explicit unknown where allowed |

### ConductFinding

| Field | Type | Req | Rules |
|---|---|---|---|
| conduct_category | text or unknown | yes | Explicit unknown where allowed |
| implicated_provision | text or unknown | yes | Explicit unknown where allowed |
| decision | clear/review/not_applicable | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### ExpectationsRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| garden | GardenProfile | yes | Explicit unknown where allowed |
| work_hours_completed | integer or unknown | yes | Explicit unknown where allowed |
| payment_in_lieu_paid | boolean or unknown | yes | Explicit unknown where allowed |
| days_after_notice | integer or unknown | yes | Explicit unknown where allowed |
| physically_unable | boolean or unknown | yes | Explicit unknown where allowed |
| special_circumstances | boolean or unknown | yes | Explicit unknown where allowed |
| maintenance_facts | record or unknown | yes | Explicit unknown where allowed |

### ExpectationsOutcome

| Field | Type | Req | Rules |
|---|---|---|---|
| annual_work_hours_due | integer or unknown | yes | Explicit unknown where allowed |
| work_hours_completed | integer or unknown | yes | Explicit unknown where allowed |
| payment_in_lieu_allowed | boolean or unknown | yes | Explicit unknown where allowed |
| payment_in_lieu_paid | boolean or unknown | yes | Explicit unknown where allowed |
| days_after_notice | integer or unknown | yes | Explicit unknown where allowed |
| source_consequence | text | yes | Explicit unknown where allowed |
| maintenance_exception | MaintenanceException or unknown | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### EnforcementRequest

| Field | Type | Req | Rules |
|---|---|---|---|
| issue_kind | workday/plot/fee/conduct | yes | Explicit unknown where allowed |
| notice_stage | integer or unknown | yes | Explicit unknown where allowed |
| elapsed_days | integer or unknown | yes | Explicit unknown where allowed |
| workday | ExpectationsOutcome or absent | yes | Explicit unknown where allowed |
| plot | PlotCompliance or absent | yes | Explicit unknown where allowed |
| fee | FeeStatus or absent | yes | Explicit unknown where allowed |
| conduct | ConductFinding or absent | yes | Explicit unknown where allowed |
| fertilizer_list_check | [FertilizerListCheck](source-cross-references.md#fertilizerlistcheck) or absent | conditional | Carry the explicit IX.6-to-VI.E link for named-list scenarios only |


### LicenseDisposition

| Field | Type | Req | Rules |
|---|---|---|---|
| status | clear/review/not_applicable | yes | Explicit unknown where allowed |
| cure_or_sanction | text | yes | Explicit unknown where allowed |
| competing_outcomes | array | yes | Explicit unknown where allowed |
| reassignment | text or unknown | yes | Explicit unknown where allowed |
| reentry_restriction | text or unknown | yes | Explicit unknown where allowed |
| citations | array | yes | Explicit unknown where allowed |

### MaintenanceException

| Field | Type | Req | Rules |
|---|---|---|---|
| notified_coordinator | boolean or unknown | yes | Explicit unknown where allowed |
| grace_end | date or unknown | yes | Explicit unknown where allowed |
| coordinator_disposition | text or unknown | yes | Explicit unknown where allowed |
