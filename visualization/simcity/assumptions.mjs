import { bundled } from './kernel-loader.mjs';
// Percentages and counts below are inputs for sensitivity analysis.
// None is estimated from the hosted checks or a City population sample.
export const groups = {
  'Household & enrollment': [
    ['unable', 'Physically unable to work', 16, 1, 60],
    ['senior', 'Senior households', 30, 0, 80],
    ['exit', 'Annual voluntary departure', 3, 0, 20],
    ['queue', 'Initial waiting applicants', 105, 0, 280, ' people'],
    ['queueAge', 'Oldest initial application', 5, 0, 15, ' yr'],
    ['arrivals', 'New applicants per year', 21, 0, 96, ' people'],
    ['reapply', 'Reapply when eligible', 18, 0, 100],
    ['slowStart', 'Delayed start after offer', 4, 0, 40],
  ],
  'Registration & workdays': [
    ['late', 'Payment delayed to February', 12, 0, 50],
    ['veryLate', 'Payment delayed to March', 3, 0, 40],
    ['workLoss', 'Loss if literal workday risk applies', 50, 0, 100],
    ['payInLieu', 'Day-20 payment if unable', 45, 0, 100],
    ['missWork', 'Other annual workday shortfall', 6, 0, 50],
    ['cleanupFail', 'Incomplete cleanup on exit', 12, 0, 100],
  ],
  'Care & enforcement': [
    ['inspect', 'Inspection detection', 65, 0, 100],
    ['maintenance', 'Annual maintenance incident', 16, 0, 100],
    ['cure', 'Correction within 30 days', 78, 0, 100],
    ['illness', 'Annual illness', 8, 0, 80],
    ['unrecovered', 'Still ill at day 29', 25, 0, 100],
    ['grace', 'Adopted recovery grant', 85, 0, 100],
    ['relinquish', 'Relinquishment if unrecovered', 30, 0, 100],
    ['nonrenew', 'Draft nonrenewal if out of standing', 15, 0, 100],
    ['strictShare', 'Strict share in mixed decisions', 40, 0, 100],
  ],
  'Garden structures': [
    ['tall', 'Tall wood among all plots', 28, 0, 50],
    ['approval', 'Prior written approval', 83, 0, 100],
    ['legacy', 'Initial plots with existing PVC', 14, 0, 30],
    ['build', 'Annual trellis replacement', 12, 0, 100],
    ['deteriorate', 'PVC deterioration per inspection', 4, 0, 100],
    ['enclosed', 'Pre-existing enclosed fences', 31, 0, 100],
    ['bins', 'Compost bin at move-in', 24, 0, 100],
  ],
};
const extra = Object.fromEntries(
  Object.values(groups)
    .flat()
    .map(([id, , n]) => [id, n]),
);
const params = {
  late: 'late_payment_feb_rate',
  veryLate: 'very_late_payment_mar_rate',
  unable: 'physically_unable_share',
  illness: 'illness_annual_rate',
  unrecovered: 'illness_unrecovered_day29_share',
  maintenance: 'maintenance_incident_annual_rate',
  inspect: 'inspection_detection_rate',
  cure: 'notice_cure_30d_rate',
  tall: 'initial_over5_wood_share',
  legacy: 'initial_existing_pvc_share',
  enclosed: 'initial_enclosed_fence_share',
  bins: 'initial_compost_bin_share',
  build: 'annual_structure_build_rate',
  exit: 'voluntary_departure_annual_rate',
};
export function defaults(kernel) {
  const raw = kernel.default_assumptions;
  const a = { ...extra, queue: raw.initial_waitlist, arrivals: raw.annual_waitlist_arrivals };
  for (const [name, k] of Object.entries(params)) a[name] = +(raw[k] * 100).toFixed(4);
  return a;
}
export const switches = {
  payment_window_vs_one_month: ['Late payment', 'Feb 2 forfeiture', 'One-month extension', 'V.A.5 · IX.8'],
  workday_timely_payment: ['Timely workday payment', 'Risk of plot loss', 'Accept as cure', 'VIII.6 · IX'],
  height_wood_approval: [
    'Approved wood above 5 ft',
    'Apply 5 ft cap',
    'Accept approval',
    'VI.C.1 · VI.C.3',
  ],
  pvc_over_five_approval: [
    'Approved PVC above 5 ft',
    'Apply 5 ft cap',
    'Accept approval',
    'VI.C.3 · VI.C.4',
  ],
};
export const presets = {
  strict: 'Strict literal reading',
  clarified: 'Clarified / harmonized draft',
  mixed: 'Mixed enforcement',
  high: 'High late-payment year',
};
export function scenario(preset, kernel = bundled.data) {
  return {
    assumptions: { ...defaults(kernel), shock: preset === 'high' },
    mode: Object.fromEntries(
      Object.keys(switches).map((id) => [
        id,
        preset === 'high' ? 'strict' : preset === 'mixed' && id.includes('approval') ? 'review' : preset,
      ]),
    ),
  };
}
