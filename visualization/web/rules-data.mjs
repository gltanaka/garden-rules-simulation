// Static transcription of comparison/results.md, 17 Dec 2026. Indexes are
// exhibit locations. All matched fixtures actually use plot_id "A1".
export const plots = [
  {
    id: 'A1',
    label: '6′ Wood',
    name: '6 ft wood trellis',
    height: 6,
    x: -12,
    z: -10,
    summary:
      'Written approval is recorded. The trellis fits the adopted 7 ft cap. The top foot exceeds the proposed cap, and the effect of approval remains open.',
    before: [
      'unknown',
      'Undetermined (null)',
      '6/7',
      'The plot finding recognized approval and the 7 ft cap, and left overall compliance undetermined. IV.C.1–3 and IV.C.7 cover approval, grade, structural requirements, and treated wood. Enforcement cited VI.B’s warning and remedy process. The echoed plot_to_enforcement equals the reported plot finding.',
      'IV.C.1 IV.C.2 IV.C.3 IV.C.7 VI.B',
    ],
    after: [
      'review',
      'Needs human review',
      '6/6',
      'The plot_to_notices payload recorded approval under VI.C.1 and the competing 5 ft maximum under VI.C.3. Notices preserved the conflict and cited IX for a conditional remedy. Confirm what qualifies as approval by the current coordinator.',
      'VI.C.1 VI.C.3 IX',
    ],
  },
  {
    id: 'A2',
    label: '8′ Wood',
    name: '8 ft wood arbor',
    height: 8,
    x: 0,
    z: -10,
    summary:
      'The arbor exceeds the adopted cap by 1 ft and the proposed cap by 3 ft. The draft run kept the approval question open even at 8 ft.',
    before: [
      'fail',
      'Noncompliant',
      '7/7',
      'Approval was recorded and height exceeded IV.C.3’s 7 ft cap. Enforcement cited VI.B’s warning and 30-day cure process and left termination unestablished. The echoed plot_to_enforcement carries the cap and violation.',
      'IV.C.1 IV.C.3 VI.B',
    ],
    after: [
      'review',
      'Needs human review',
      '6/6',
      'The plot_to_notices payload retained both the reported approval (VI.C.1) and the 5 ft maximum (VI.C.3). Notices kept the violation unresolved under IX. The passing checks confirm routing and the edge, with no assertion for this specific outcome.',
      'VI.C.1 VI.C.3 IX',
    ],
  },
  {
    id: 'A3',
    label: '4′ Wood',
    name: '4 ft wood A-frame',
    height: 4,
    x: 12,
    z: -10,
    summary:
      'The control fits both caps. Approval was required above 3 ft under the adopted rule and is unnecessary at 4 ft under the proposal. Grade and treatment still matter.',
    before: [
      'fit',
      'Compliant on reported factors',
      '6/7',
      'Compliant on reported height, approval, shade, and safety. Overall compliance was undetermined because wood treatment, grade, and other structural requirements were unknown (IV.C.1–3, IV.C.7). The echoed plot_to_enforcement carries the qualified finding.',
      'IV.C.1 IV.C.2 IV.C.3 IV.C.7',
    ],
    after: [
      'fit',
      'Plot clear, notices review',
      '6/6',
      'plot_to_notices marked approval inapplicable below 5 ft (VI.C.1, VI.C.3). Notices cited grade, treated wood (VI.C.7), and the conditional IX process.',
      'VI.C.1 VI.C.3 VI.C.7 IX',
    ],
  },
  {
    id: 'A4',
    label: '6′ PVC',
    name: '6 ft green PVC trellis',
    height: 6,
    x: -12,
    z: 10,
    summary:
      'New PVC above 3 ft is prohibited under the adopted rule. The draft creates a written-approval route above 5 ft while retaining a general 5 ft cap.',
    before: [
      'fail',
      'Noncompliant · prohibited',
      '7/7',
      'The nominal height is below the general 7 ft cap (IV.C.3). IV.C.4 prohibits new PVC over 3 ft even with the reported approval. The echoed plot_to_enforcement carries the material violation. Enforcement cited VI.B.',
      'IV.C.3 IV.C.4 VI.B',
    ],
    after: [
      'review',
      'Needs human review',
      '6/6',
      'plot_to_notices carried the PVC-specific written approval clause (VI.C.4), general approval (VI.C.1), and the 5 ft maximum (VI.C.3). Notices preserved the competing readings under IX. The approver and grade are unverified.',
      'VI.C.4 VI.C.1 VI.C.3 IX',
    ],
  },
  {
    id: 'A5',
    label: 'Fence',
    name: 'Fence, bench & compost',
    x: 0,
    z: 10,
    summary:
      'Compare an existing low fence with an open side along the central aisle. The red outline marks the removed compost bin. The small bench stays.',
    before: [
      'illustration',
      'Existing fence · conditional',
      null,
      'New individual fences are barred. The example assumes a pre-existing fence subject to visibility, shade, stability and safety conditions. There is no gate or enclosed spigot. VI.A.7 permits a bench for sitting. No permission for the example bin is inferred.',
      'IV.C.6 VI.A.7',
    ],
    after: [
      'fail',
      'Compost bin prohibited',
      null,
      'VI.C.6 mentions written approval for enclosure and separately requires a fully open side facing a shared path. The aisle side is open, with no gate or lock. VI.D.7 prohibits compost containers. VI.C.10 allows small benches for sitting.',
      'VI.C.6 VI.D.7 VI.C.10',
    ],
  },
  {
    id: 'A6',
    label: '5′ PVC',
    name: '5 ft green PVC & potted tree',
    height: 5,
    x: 12,
    z: 10,
    summary:
      'The same new PVC trellis sits exactly at the proposed limit. The container tree is maintained at 5 ft. Explore the separate hosted fee and workday findings below.',
    before: [
      'fail',
      'New PVC prohibited',
      null,
      'At 5 ft the new structure exceeds the 3 ft PVC limit. The tree is in a container and pruned to the 5 ft maximum.',
      'IV.C.4 IV.D.5',
    ],
    after: [
      'fit',
      'PVC permitted at 5 ft',
      null,
      'VI.C.4 permits PVC up to and including 5 ft. Grade, safety and neighboring shade remain relevant. The tree stays in its container at the 5 ft limit.',
      'VI.C.4 VI.C.3 VI.D.5',
    ],
  },
];

export const events = [
  {
    id: 'day-60',
    label: 'Registration · Day 60',
    name: 'March 2, 2027 · Day 60',
    summary:
      'January 1 billing date. No receipt date was supplied. The adopted run used two different clocks. Confirm how annual and registration fees relate and what a missing receipt establishes.',
    before: [
      'review',
      'Review',
      '9/9',
      'III.B.7’s more-than-60-days threshold was false. The VI.B.8 two-month anniversary was March 1. The rerun left the payment-dependent trigger and actual late charge unknown. fee_to_enforcement carried elapsed days, the $25 rule, and the VI.B.8 reference. The earlier run treated the missing receipt as unpaid.',
      'III.B.7 VI.B.8',
    ],
    after: [
      'review',
      'Notices review',
      '6/6',
      'registration_to_notices carries the February 1 deadline and unconfirmed payment. Fees cited the window (V.A.4) and immediate forfeiture for missing it (V.A.5). Notices separately cited IX.8’s one-month registration-fee ground and left application unresolved.',
      'V.A.4 V.A.5 IX.8',
    ],
  },
  {
    id: 'day-31',
    label: 'Registration · Day 31',
    name: 'February 1, 2027 · Day 31',
    summary:
      'January 1 billing date. No receipt date was supplied. Day 31 falls beyond the adopted 30-day late-fee threshold and on the proposed payment deadline.',
    before: [
      'unknown',
      'Undetermined',
      '7/7',
      'Neither III.B.7’s >60-day threshold nor VI.B.8’s two-month threshold was reached. fee_to_enforcement carried 31 elapsed days and a conditional $25 late fee under III.B.7. The actual charge was unknown.',
      'III.B.7 VI.B.8',
    ],
    after: [
      'review',
      'Notices review',
      '6/6',
      'The route treated February 1 as the deadline date itself. registration_to_notices carries the same deadline and unknown submission status. Fees cited V.A.4–5 and notices cited IX.8 without finding that its trigger was met.',
      'V.A.4 V.A.5 IX.8',
    ],
  },
  {
    id: 'day-20',
    label: 'Workday · Day 20',
    name: 'Payment in lieu · Day 20',
    summary:
      'Proposal-only Story. Four hours due, zero hours worked, and full payment in lieu on day 20. This payment is separate from registration fees.',
    after: [
      'review',
      'Needs human review',
      '6/6',
      'Garden hours, expectations, and notices each ran once. workday_to_notices carried the hours and payment. VIII.6 can be read literally to allow loss after timely payment, while IX’s first notice provides a 30-day cure period. Whether payment cures the issue needs human review.',
      'VIII.6 IX',
    ],
  },
];

// Story checks are distinct from per-case checks and substantive verdicts.
export const stories = {
  plot: {
    before: ['plot_to_enforcement', 'Failed · 26/28', '21b53c76-8b64-45a8-925e-7dadc668b913'],
    after: ['plot_to_notices', 'Passed · 24/24', 'ef2438b7-6e15-44c4-9f7c-916da0ded76f'],
  },
  fee: {
    before: ['fee_to_enforcement', 'Passed · 16/16', '5e22b2f8-7ccd-4b30-8895-efb7d40f4246'],
    after: ['registration_to_notices', 'Passed · 12/12', '0c175b3e-f69b-4492-80b6-be6ef8929648'],
  },
  work: { after: ['workday_to_notices', 'Passed · 6/6', 'fca5f1ba-096e-4e7c-994b-cc0cbecc4e6d'] },
};

// Verbatim excerpts, with line wraps collapsed, from the corresponding
// adopted/prompts and proposed/prompts sections. No inferred hosted outcomes.
export const clauses = {
  'IV.C.1':
    'Any new garden structure, including a trellis, arbor, etc., which exceeds 3 feet in height must be pre\u0002approved by the Community Garden Coordinator.',
  'IV.C.2':
    'All trellises and other structures must be functional, orderly, safe, and contribute to the community garden’s overall visual continuity.',
  'IV.C.3':
    'All trellises or other garden structures must not exceed 7 feet in height and must not cause shade on any neighboring plot.',
  'IV.C.4': 'Any new PVC trellis or structure exceeding 3 feet is not permitted.',
  'IV.C.6':
    'No Fences are allowed around individual plots in any garden locations. Any pre-existing individual plot fences will be allowed but must meet the following conditions:',
  'IV.C.7': 'No chemically treated wood allowed.',
  'IV.D.5':
    'Trees of any kind or bushes are not allowed, the exception would be that they are in containers and pruned so they are not more than 5 ft high.',
  'VI.C.1':
    'Any new structure, including a trellis or archway, that exceeds five feet in height requires prior approval from the current Community Garden Coordinator.',
  'VI.C.2': 'Must not shade any adjacent plot.',
  'VI.C.3':
    'Trellises or other garden structures may not exceed five feet in height or shade any neighboring plot.',
  'VI.C.4':
    'PVC Trellises or other PVC structures five feet or less in height are permitted. PVC structures exceeding five feet are not permitted unless approved by the current Community Garden Coordinator in writing.',
  'VI.C.6':
    'Fully enclosed or fenced off* plots are prohibited unless approved in writing by the current Community Garden Coordinator. All garden plots must maintain at least one fully open side facing a shared pathway free of fencing, gates, or other barriers to allow unobstructed access to City staff if needed.',
  'VI.C.7': 'Chemically treated wood and pressure treated wood are prohibited.',
  'VI.C.10': 'Small benches or chairs for sitting purposes are allowed.',
  'VI.D.5':
    'Trees of any kind or bushes are prohibited, unless grown in containers and maintained at no more than 5 feet in height.',
  'VI.D.7':
    'Compost containers and fermentation containers are prohibited in the garden as they attract rodents.',
  'III.B.7':
    'A late fee of $25 will be assessed if more than 30 days late from the due date. If more than 60 days late see # 8 under terminations.',
  'VI.A.7': 'A chair or bench for sitting purposes is allowed.',
  'VI.B': 'Violation of any Community Garden Guideline will subject the gardener to a written warning.',
  'VI.B.8': 'Failure to pay registration fee within two months of due date.',
  'V.A.4':
    'Annual garden fees must be paid in full between January 1 to February 1 through the City’s online payment portal.',
  'V.A.5':
    'Failure to submit full payment by the established deadline will result in immediate forfeiture of the assigned garden plot.',
  'IX.8': 'Failure to pay the registration fee within one month of due date.',
  'VIII.6': 'could lead to loss of garden plot if workday fees paid within 30 days of the notice.',
  IX: 'the gardener will have thirty (30) days to correct the situation.',
};

// Additional final Stories reported outside the matched comparisons.
export const supporting = [
  [
    'Adopted walkthrough',
    'Passed · 9/9',
    'f0499d62-283b-419c-bf8b-277f043399ea',
    'V.2 referred the unresolved dispute to the garden liaison. VI.A.8 reported the Rinconada hours. Violation and termination remained unestablished.',
  ],
  [
    'Proposed connected height',
    'Passed · 7/7',
    '6c3858f3-594c-4901-b6cb-9665257e1c0a',
    'Review. This separate 6 ft wood fixture leaves newness unknown. The plot_to_notices handoff preserved the VI.C.1 and VI.C.3 conflict.',
  ],
  [
    'Proposed fertilizer cross-reference',
    'Passed · 5/5',
    '923f0259-4705-43ee-ad8e-328e03ebc29a',
    'Review after a wiring repair. The fertilizer_list_to_notices handoff resolved the IX.6 reference to VI.E. The sodium-nitrate match remained unknown.',
  ],
];
