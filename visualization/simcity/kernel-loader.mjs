import snapshot from './kernel-snapshot.mjs';

export function resource(name) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./resource-worker.mjs', import.meta.url), { type: 'module' });
    const finish = (value) => {
      worker.terminate();
      resolve(value);
    };
    worker.onmessage = (e) => finish(e.data);
    worker.onerror = () => finish(null);
    worker.postMessage(name);
  }).catch(() => null);
}

const sources = [
  {
    height: 'adopted-height',
    fee: 'adopted-registration',
    life: 'adopted-lifecycle',
    plot: 'adopted-plot-transitions',
  },
  {
    height: 'comparison-height',
    fee: 'comparison-registration',
    work: 'connected-workday',
    life: 'proposed-lifecycle',
    plot: 'proposed-plot-transitions',
  },
];
// Normalize the v1 evidence once, outside the inner Monte Carlo loop.
export function adapt(data) {
  if (
    data.schema_version !== snapshot.schema_version ||
    data.site.plots !== 185 ||
    data.default_assumptions.horizon_years !== 10
  )
    throw Error('Incompatible evidence');
  const lookup = new Map(data.receipts.map((r) => [r.id, r.receipt_url]));
  if (
    data.ambiguities.length !== 4 ||
    snapshot.ambiguities.some((a) => !data.ambiguities.some((b) => a.id === b.id))
  )
    throw Error('Missing policy switch');
  for (const id of Object.keys(snapshot.transitions)) {
    const entry = data.transitions[id];
    for (const side of ['before', 'after']) {
      for (const [key, val] of Object.entries(snapshot.transitions[id][side])) {
        if (val !== null && typeof entry[side][key] !== typeof val)
          throw Error('Missing field ' + id + '.' + key);
      }
    }
  }
  for (const [k, v] of Object.entries(snapshot.default_assumptions)) {
    if (typeof v === 'number' && !Number.isFinite(data.default_assumptions[k]))
      throw Error('Missing assumption ' + k);
  }
  const receipts = sources.map((obj) =>
    Object.fromEntries(
      Object.entries(obj).map(([k, id]) => {
        const url = lookup.get(id);
        if (!/^https:\/\/runtime\.promptdriven\.ai\/r\/[0-9a-f-]+$/.test(url))
          throw Error('Unknown receipt');
        return [k, url];
      }),
    ),
  );
  const rules = ['before', 'after'].map((side, i) => {
    const {
      height_wood: w,
      height_pvc: v,
      fence_open_side: f,
      compost_bin: b,
      annual_payment: p,
      workday_in_lieu: d,
      illness_grace: h,
      notice_escalation: n,
    } = Object.fromEntries(Object.entries(data.transitions).map(([k, o]) => [k, o[side]]));
    const refs = Object.fromEntries(
      Object.entries(data.transitions).map(([k, o]) => [k, o['clauses_' + side].join(' · ')]),
    );
    const deadline = i
      ? (Date.parse('2027-' + p.deadline_mm_dd) - Date.parse('2027-' + p.window_start_mm_dd)) / 86400000
      : null;
    return {
      height: w.max_height_ft,
      pvc: v.pvc_limit_ft,
      approval: w.new_approval_above_ft,
      legacy: v.existing_may_remain,
      deteriorate: v.replace_on_deterioration,
      exception: v.approval_exception,
      ban: (n.reentry_ban_years ?? 0) * 12,
      loseDeposit: n.deposit_rule === 'termination_nonrefund',
      deadline,
      forfeitTermination: false,
      late: p.late_fee_after_days,
      maxLate: p.referral_after_days,
      fee: p.late_fee_usd,
      months: p.registration_termination_months,
      weeks: h.grace_weeks,
      discretionary: h.grant === 'discretionary',
      hours: d.hours_due,
      rate: d.rate_usd_per_hour,
      paymentDay: d.payment_day,
      allowDonation: d.payment_allowed,
      lossDays: d.paid_loss_window_days,
      third: n.maintenance_notice_number,
      cure: n.cure_days,
      secondCure: n.second_cure_days,
      cleanup: n.cleanup_days,
      responseDays: n.offer_response_days,
      open: f.open_side_required,
      bins: b.compost_rule === 'prohibited',
      refs,
      // Additional text-only fields from III.A.5 / IV.4, VI.B.7 / IX.7 and the draft glossary.
      repeat: 4,
      startDays: i ? 21 : 14,
      window: 24,
    };
  });
  return { rules, receipts, data };
}
export const bundled = adapt(snapshot);
export const rules = bundled.rules;
export async function loadKernel() {
  const remote = await resource('kernel');
  if (remote) {
    try {
      return { ...adapt(remote), source: 'Repository kernel' };
    } catch {
      /* retain the pinned v1 evidence */
    }
  }
  return { ...bundled, source: 'Bundled rule snapshot' };
}
