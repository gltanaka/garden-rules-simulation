# Existing guidelines contracts

Types carry facts, not policy. Unknowns use JSON null; unknown is never false. Each citation records the original section and source phrase. Return syntactically valid JSON. Do not coerce calendar months to days. Fee and workday donations are distinct.

### MissionRequest

| Field | Type | Rules |
|---|---|---|
| topic | text or null | Preserve unknown facts |

### MissionContext

| Field | Type | Rules |
|---|---|---|
| purpose | text or null | Preserve unknown facts |
| organic_practice | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### ApplicantEvidence

| Field | Type | Rules |
|---|---|---|
| age_years | integer or null | Preserve unknown facts |
| residency_proof | bool or null | Preserve unknown facts |
| city | text or null | Preserve unknown facts |

### Eligibility

| Field | Type | Rules |
|---|---|---|
| age_eligible | bool or null | Preserve unknown facts |
| residency_verified | bool or null | Preserve unknown facts |
| status | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### AssignmentRequest

| Field | Type | Rules |
|---|---|---|
| eligibility | Eligibility or null | Preserve unknown facts |
| facts | record or null | Preserve unknown facts |
| prior_disposition | EnforcementFinding or null | Preserve unknown facts |

### AssignedPlot

| Field | Type | Rules |
|---|---|---|
| plot_id | text or null | Preserve unknown facts |
| garden | text or null | Preserve unknown facts |
| effective_date | date or null | Preserve unknown facts |
| license_status | text or null | Preserve unknown facts |
| license_role | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### FeeRequest

| Field | Type | Rules |
|---|---|---|
| license | AssignedPlot or null | Preserve unknown facts |
| due_date | date or null | Preserve unknown facts |
| as_of | date or null | Preserve unknown facts |
| received_on | date or null | Preserve unknown facts |
| amount_paid | money or null | Preserve unknown facts |

### RegistrationFee

| Field | Type | Rules |
|---|---|---|
| fee_kind | text or null | Preserve unknown facts |
| days_elapsed | integer or null | Preserve unknown facts |
| late_fee_dollars | money or null | Preserve unknown facts |
| annual_fee_unknown | bool or null | Preserve unknown facts |
| trigger_after_days | integer or null | Preserve unknown facts |
| referenced_section | text or null | Preserve unknown facts |
| cited_threshold | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### StructureRequest

| Field | Type | Rules |
|---|---|---|
| license | AssignedPlot or null | Preserve unknown facts |
| height_feet | number or null | Preserve unknown facts |
| material | text or null | Preserve unknown facts |
| new_structure | bool or null | Preserve unknown facts |
| prior_written_coordinator_approval | bool or null | Preserve unknown facts |
| shades_neighbor | bool or null | Preserve unknown facts |
| outside_plot | bool or null | Preserve unknown facts |
| unsafe | bool or null | Preserve unknown facts |

### PlotFinding

| Field | Type | Rules |
|---|---|---|
| status | text or null | Preserve unknown facts |
| approval_required | bool or null | Preserve unknown facts |
| approval_applies | bool or null | Preserve unknown facts |
| applicable_cap_feet | number or null | Preserve unknown facts |
| material_rule | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### ConductRequest

| Field | Type | Rules |
|---|---|---|
| incident | record or null | Preserve unknown facts |
| mission | MissionContext or null | Preserve unknown facts |

### ConductFinding

| Field | Type | Rules |
|---|---|---|
| status | text or null | Preserve unknown facts |
| escalation | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### EnforcementRequest

| Field | Type | Rules |
|---|---|---|
| license | AssignedPlot or null | Preserve unknown facts |
| issue_kind | text or null | Preserve unknown facts |
| plot | PlotFinding or null | Preserve unknown facts |
| registration | RegistrationFee or null | Preserve unknown facts |
| workday | WorkdayFinding or null | Preserve unknown facts |
| conduct | ConductFinding or null | Preserve unknown facts |
| due_date | date or null | Preserve unknown facts |
| as_of | date or null | Preserve unknown facts |
| notice_count | integer or null | Preserve unknown facts |
| remedy_elapsed_days | integer or null | Preserve unknown facts |

### EnforcementFinding

| Field | Type | Rules |
|---|---|---|
| status | text or null | Preserve unknown facts |
| threshold_days_triggered | bool or null | Preserve unknown facts |
| threshold_months_triggered | bool or null | Preserve unknown facts |
| late_fee_dollars | money or null | Preserve unknown facts |
| competing_readings | array or null | Preserve unknown facts |
| next_assignment_action | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### WorkdayRequest

| Field | Type | Rules |
|---|---|---|
| license | AssignedPlot or null | Preserve unknown facts |
| hours_worked | number or null | Preserve unknown facts |
| physically_unable | bool or null | Preserve unknown facts |
| special_circumstances | bool or null | Preserve unknown facts |
| donation_received | money or null | Preserve unknown facts |

### WorkdayFinding

| Field | Type | Rules |
|---|---|---|
| status | text or null | Preserve unknown facts |
| hours_due | number or null | Preserve unknown facts |
| workday_donation_dollars | money or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |

### GardenHoursRequest

| Field | Type | Rules |
|---|---|---|
| garden | text or null | Preserve unknown facts |

### GardenHours

| Field | Type | Rules |
|---|---|---|
| garden | text or null | Preserve unknown facts |
| days | text or null | Preserve unknown facts |
| opens | text or null | Preserve unknown facts |
| closes | text or null | Preserve unknown facts |
| citations | array or null | Preserve unknown facts |
