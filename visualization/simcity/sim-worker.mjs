// One index per seed/plot/tick/channel. Conditional branches never consume a
// shared PRNG stream, so a termination cannot shift later shocks in either arm.
import { COUNT } from './rinconada-plots.mjs';
export const TICKS = 120;
export const metrics = [
  'retained',
  'displaced',
  'bans',
  'wait',
  'unable',
  'tall',
  'pvc',
  'open',
  'compost',
  'notices',
  'standing',
  'deposits',
  'queue',
  'vacancies',
  'reviews',
  'fees',
  'activeBans',
  'voluntary',
];
const hash = (x) => {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
};
const uniform = (x) => hash(x) / 4294967296;
const pct = (a, b) => (b ? (100 * a) / b : NaN);
const cutoff = (p) => Math.round((p * 65536) / 100);
const label = ['wood', 'wood', 'green PVC', 'green PVC'];
const reasons = ['', 'Maintenance', 'Trellis', 'Fence', 'Compost bin', 'Workday'];
const STANDING = 'IV.3 · Good Standing (glossary)';
function medianWait(hist, n) {
  if (!n) return NaN;
  const low = (n - 1) >> 1,
    high = n >> 1;
  let sum = 0,
    a = -1;
  for (let i = 0; i < hist.length; i++) {
    sum += hist[i];
    if (a < 0 && sum > low) a = i;
    if (sum > high) return (a + i) / 24;
  }
}
function home(key, id, a, original, t) {
  const u = uniform(key + 1),
    kind = u < 0.2 ? 2 : u < 0.3 ? 3 : u < 0.3 + a.tall / 100 ? 1 : 0;
  const height = [
    4 + (hash(key + 11) & 1),
    6 + (hash(key + 11) % 3 === 0 ? 1 : 0),
    4 + (hash(key + 11) & 1),
    6,
  ][kind];
  return {
    id,
    original,
    kind,
    height,
    senior: uniform(key + 2) < a.senior / 100,
    unable: uniform(key + 3) < a.unable / 100,
    approved: uniform(key + 4) < a.approval / 100,
    fence: original && uniform(key + 5) < a.enclosed / 100 ? 1 : 0,
    bin: uniform(key + 6) < a.bins / 100 ? 1 : 0,
    joined: t,
    last: -100,
    second: -100,
    count: 0,
    prev: 0,
    prevTypes: 0,
    types: 0,
    warning: 0,
    ill: 0,
    review: 0,
    held: false,
    heldFee: false,
    heldWork: false,
    pending: 0,
    due: 0,
    delay: 0,
    report: false,
    cleared: false,
    standing: true,
    legacy: original && kind >= 2 && uniform(key + 7) < a.legacy / 30,
  };
}
function simulate(seed, draft, a, rule, mode, record, series, offset) {
  const base = Math.imul(seed, 0x9e3779b1),
    people = [],
    list = [],
    waits = new Uint16Array(512);
  const returns = Array.from({ length: TICKS + 1 }, () => []);
  const flags = new Int16Array(COUNT);
  flags.fill(-100);
  const states = record ? new Uint32Array(COUNT * (TICKS + 1)) : null;
  const logs = record ? Array.from({ length: COUNT }, () => []) : null;
  const trail = record ? Object.fromEntries(metrics.map((k) => [k, []])) : null;
  let initialUnable = 0,
    displaced = 0,
    bans = 0,
    deposits = 0,
    feeCount = 0,
    voluntary = 0,
    head = 0,
    accepted = 0,
    active = 0,
    notices = 0;
  const ending = new Int16Array(180),
    staff = new Int16Array(121);
  const monthly = (rate) => cutoff(100 * (1 - (1 - rate / 100) ** (1 / 12)));
  const inspection = cutoff(a.inspect),
    incident = monthly(a.maintenance),
    illness = monthly(a.illness),
    fix = cutoff(a.cure),
    unrecovered = cutoff(a.unrecovered);
  const deadlines = Array.from({ length: 10 }, (_, j) => {
    const year = 2027 + j;
    return (Date.UTC(year, (draft ? 1 : 0) + rule.months, 1) - Date.UTC(year, 0, 1)) / 86400000;
  });
  const assign = draft ? 'IV.2' : 'III.A.2',
    enforce = draft ? 'IX' : 'VI.B',
    work = draft ? 'VIII.6' : 'VI.A.1',
    health = draft ? 'VIII.3' : 'VI.A.4';
  const upkeep = draft ? 'VI.A.2–5' : 'IV.A.2–5',
    deposit = draft ? 'V.A.3' : 'III.B.3';
  const tallRef = rule.refs.height_wood;
  const pvcRef = rule.refs.height_pvc;
  const height = rule.height,
    pvc = rule.pvc;
  const strict = (key, k) =>
    mode[key] === 'strict' || (mode[key] === 'mixed' && uniform(k) < a.strictShare / 100);
  let t = 0,
    i = 0,
    p = null,
    key = 0,
    month = 0;
  function log(text, refs = '', route = '') {
    if (!route) route = /VI\.C\.6|VI\.D\.7|IV\.C\.6/.test(refs) ? 'plot' : 'life';
    if (route === 'work' && !draft) route = 'life';
    if (route === 'height' && p?.kind >= 2 && p.height === 5) route = 'plot';
    logs[i].push({ t, text, refs, route, household: p?.id });
  }
  for (i = 0; i < COUNT; i++) {
    p = home(hash(base + i), i + 1, a, true, 0);
    if (!rule.legacy) p.legacy = false;
    if (p.unable) initialUnable++;
    people.push(p);
    if (record)
      log(
        'Original household · ' +
          p.height +
          ' ft ' +
          label[p.kind] +
          (p.legacy ? ' · existing PVC' : p.approved ? ' · approval reported' : ' · no prior approval'),
        p.kind > 1 ? pvcRef : tallRef,
        'height',
      );
  }
  // FIFO. Negative dates represent existing applicants' time already served.
  for (let n = 0; n < a.queue; n++)
    list.push({ id: COUNT + 1 + n, arrival: -Math.round(a.queueAge * 12 * (1 - n / a.queue)) });
  function leave(reason, ref, route = '', termination = true, vol = false) {
    if (record) log(reason, ref, route);
    if (vol) voluntary++;
    else displaced++;
    if (termination && draft && rule.ban) {
      bans++;
      active++;
      ending[t + rule.ban]++;
      if (record)
        log('Three-year reentry ban begins. Eligibility returns in ' + rule.ban + ' months.', 'IX');
    }
    if (termination && rule.loseDeposit) {
      deposits++;
      if (record)
        log('Deposit forfeited on termination despite the usual cleanup provision.', 'IX · V.A.3');
    } else if (uniform(key + 0x1212) < a.cleanupFail / 100) {
      deposits++;
      if (record) log('Deposit retained after unsuccessful cleanup.', deposit);
    } else if (record)
      log('Cleanup completed within ' + rule.cleanup + ' days. Deposit returned.', deposit);
    const back = t + Math.max(1, termination ? rule.ban : 0);
    if (back <= TICKS && uniform(key + 0x4701) < a.reapply / 100) returns[back].push(p.id);
    if (!vol) flags[i] = t;
    people[i] = null;
    p = null;
  }
  function fill() {
    while (head < list.length) {
      const next = list[head++],
        k = next.id <= COUNT ? hash(base + next.id - 1) : hash(base + next.id * 271);
      const response = uniform(k + next.arrival + 128);
      const day = response < 0.92 ? 1 : response < 0.96 ? 3 : 5;
      if (day > rule.responseDays) {
        if (record) log('Waitlist offer expired without a timely response.', assign);
        continue;
      }
      const wait = t - next.arrival;
      p = people[i] = home(k, next.id, a, false, t);
      if (record)
        log(
          'Assigned from the waitlist after ' +
            (wait / 12).toFixed(2) +
            ' years. ' +
            p.height +
            ' ft ' +
            label[p.kind] +
            '.',
          assign,
        );
      if (uniform(k + next.arrival + 917) < a.slowStart / 100) {
        const days = 15 + (hash(k + 8) % 14);
        if (days > rule.startDays) {
          if (record)
            log(
              'License void. Start after ' + days + ' days exceeded the ' + rule.startDays + '-day window.',
              draft ? 'IV.4' : 'III.A.5',
            );
          people[i] = null;
          p = null;
          continue;
        }
      }
      waits[wait]++;
      accepted++;
      return;
    }
  }
  function notice(type, ref, route = '') {
    notices++;
    staff[t]++;
    p.count++;
    p.second = p.last;
    p.last = t;
    p.warning = t;
    p.types += 1 << (type * 4);
    const cureDays = p.count === 2 ? rule.secondCure : rule.cure;
    if (record)
      log(
        reasons[type] +
          ' notice ' +
          p.count +
          ' this calendar year. ' +
          (p.count >= rule.third && type === 1
            ? 'Maintenance revocation threshold reached.'
            : cureDays + ' days to remedy.'),
        ref + ' · ' + enforce,
        route,
      );
    const across = draft ? p.prev + p.count : ((p.prevTypes + p.types) >> (type * 4)) & 15;
    if (across > rule.repeat) {
      leave('Repeated notice threshold exceeded in two program years.', enforce + '.7');
    } else if (p.count >= rule.third && type === 1) {
      leave('Third notice with a maintenance failure in the same calendar year. License revoked.', enforce);
    } else {
      p.pending = type;
      p.due = t + Math.ceil(cureDays / 30);
    }
  }
  function cure() {
    const type = p.pending;
    const ref =
      type === 2
        ? p.kind > 1
          ? pvcRef
          : tallRef
        : type === 3
          ? 'VI.C.6'
          : type === 4
            ? 'VI.D.7'
            : type === 5
              ? work
              : upkeep;
    if ((hash(key + 7351) & 65535) >= fix) {
      leave(
        reasons[type] + ' issue remained after the cure period. License terminated.',
        ref + ' · ' + enforce,
        type === 2 ? 'height' : type === 5 ? 'work' : '',
      );
      return;
    }
    if (type === 2) {
      p.kind = p.kind >= 2 && pvc >= 5 ? 2 : 0;
      p.height = Math.min(5, height);
      p.approved = true;
      p.cleared = true;
      p.held = false;
    }
    if (type === 3) p.fence = 0;
    if (type === 4) p.bin = 0;
    if (record)
      log(
        reasons[type] +
          ' issue corrected' +
          (type === 2 ? ' · ' + p.height + ' ft ' + label[p.kind] : '') +
          '.',
        ref + ' · ' + enforce,
      );
    p.pending = 0;
  }
  function payment() {
    const factor = a.shock && t === 50 ? 4 : 1;
    const u = uniform(key + 341);
    if (u >= Math.min(1, ((a.late + a.veryLate) * factor) / 100)) return;
    // Delay is known in this synthetic population. February 1 is inclusive.
    const q = uniform(key + 949);
    const marchDay = 59 + ((2027 + Math.floor((t - 1) / 12)) % 4 === 0 ? 1 : 0);
    const delay =
      u < (a.veryLate * factor) / 100
        ? q < 0.25
          ? 60
          : 61 + (hash(key + 353) % 24)
        : q < 0.16
          ? 31
          : 32 + (hash(key + 351) % (marchDay - 32));
    p.delay = delay;
    if (!draft) {
      if (delay > rule.late) {
        feeCount++;
        p.warning = t;
        if (record)
          log(
            'Modeled submission day ' +
              delay +
              '. $' +
              rule.fee +
              ' late fee above ' +
              rule.late +
              ' days.',
            'III.B.7',
            'fee',
          );
      }
    } else if (delay > rule.deadline) {
      if (record)
        log(
          'Payment after February 1. The window and one-month ground conflict.',
          'V.A.4 · V.A.5 · IX.8',
          'fee',
        );
      if (mode.payment_window_vs_one_month === 'review') {
        p.heldFee = true;
        p.delay = 0;
        if (record)
          log('Contested consequence held for review without forfeiture.', rule.refs.annual_payment, 'fee');
      } else if (strict('payment_window_vs_one_month', key + 140)) {
        leave(
          'February 2 forfeiture under the fixed-window reading.',
          'V.A.5',
          'fee',
          rule.forfeitTermination,
        );
      } else {
        p.review = t;
        if (record)
          log('One-month interpretation applied from February 1. Review in March.', 'IX.8', 'fee');
      }
    } else if (record) log('Submission on February 1 meets the payment window.', 'V.A.4', 'fee');
  }
  function march() {
    const days = deadlines[Math.floor((t - 1) / 12)];
    if (!draft && p.delay > rule.maxLate && p.delay > days) {
      leave('Unpaid beyond both the day and calendar-month thresholds.', 'III.B.7 · VI.B.8', 'fee');
    } else if (draft && p.delay > days) {
      leave('Payment missed the modeled one-month extension.', 'IX.8', 'fee');
    } else if (!draft && p.delay > days) {
      p.review = t + 1;
      if (record)
        log(
          'Two months elapsed but the day threshold was not exceeded. Review without termination.',
          'III.B.7 · VI.B.8',
          'fee',
        );
    } else if (record) log('Paid within the modeled grace period.', draft ? 'IX.8' : 'III.B.7', 'fee');
    if (p) p.delay = 0;
  }
  function workday() {
    const pay = rule.allowDonation && p.unable && uniform(key + 170) < a.payInLieu / 100;
    if (pay) {
      if (draft) {
        notice(5, work, 'work');
        if (!p) return;
        p.pending = 0;
        if (record)
          log(
            'Zero hours worked. Full $' +
              rule.hours * rule.rate +
              ' payment on day ' +
              rule.paymentDay +
              ' after notice.',
            'VIII.6 · IX',
            'work',
          );
        if (mode.workday_timely_payment === 'review') {
          p.heldWork = true;
          if (record)
            log('Payment effect held for review. No loss inferred.', rule.refs.workday_in_lieu, 'work');
        } else if (rule.paymentDay <= rule.lossDays && strict('workday_timely_payment', key + 793)) {
          if (uniform(key + 794) >= a.workLoss / 100) {
            if (record)
              log(
                'Timely-payment loss risk considered. No loss applied.',
                rule.refs.workday_in_lieu,
                'work',
              );
            return;
          }
          leave(
            'Timely payment treated as grounds for loss under the literal reading.',
            'VIII.6 · IX',
            'work',
          );
        } else if (record) log('Timely payment accepted as the remedy.', 'VIII.6 · IX', 'work');
      } else if (record)
        log('Donation of $' + rule.hours * rule.rate + ' accepted for ' + rule.hours + ' hours.', work);
    } else if (uniform(key + 171) < a.missWork / 100) {
      notice(5, work, draft ? 'work' : '');
    } else if (record) log(rule.hours + ' hours completed by household or helpers.', work);
  }
  function inspect() {
    if (rule.deteriorate && p.legacy && uniform(key + 511) < a.deteriorate / 100) {
      p.legacy = false;
      p.cleared = false;
      if (record)
        log(
          'Existing PVC deteriorated. Replacement judged under current limits.',
          draft ? 'VI.C.4' : 'IV.C.4',
          'height',
        );
    }
    if (!p.legacy && !p.cleared) {
      const plastic = p.kind > 1,
        ref = plastic ? pvcRef : tallRef;
      const needApproval = p.height > rule.approval && !p.approved;
      const oversize = p.height > height || (plastic && p.height > pvc);
      if (draft && oversize && p.approved && (!plastic || rule.exception)) {
        const toggle = plastic ? 'pvc_over_five_approval' : 'height_wood_approval';
        if (record && !p.report)
          log(
            'Written approval competes with the printed cap. Related hosted cases require review.',
            ref,
            'height',
          );
        p.report = true;
        if (mode[toggle] === 'review') {
          p.held = true;
        } else if (strict(toggle, key + 211)) {
          notice(2, ref, 'height');
          return;
        } else {
          p.cleared = true;
          if (record) log('Approval accepted as an exception in this scenario.', ref, 'height');
        }
      } else if (oversize || needApproval) {
        notice(2, ref, 'height');
        return;
      } else p.cleared = true;
    }
    if (p.fence && rule.open) {
      notice(3, 'VI.C.6');
      return;
    }
    if (p.bin && rule.bins) notice(4, 'VI.D.7');
  }
  for (t = 0; t <= TICKS; t++) {
    month = (t - 1) % 12;
    if (t) {
      active -= ending[t];
      if (t > 12) notices -= staff[t - 12];
      const lambda = a.arrivals / 12;
      const n = Math.floor(lambda) + (uniform(base + t * 104729) < lambda % 1 ? 1 : 0);
      for (let j = 0; j < n; j++) list.push({ id: 500 + (t - 1) * 10 + j, arrival: t });
      for (const id of returns[t]) list.push({ id, arrival: t });
    }
    let kept = 0,
      keptUnable = 0,
      tall = 0,
      plastic = 0,
      open = 0,
      bins = 0,
      good = 0,
      empty = 0,
      reviews = 0;
    for (i = 0; i < COUNT; i++) {
      p = people[i];
      if (t) {
        key = hash(base + Math.imul(t, 0x45d9f3b) + i * 101);
        if (!p) fill();
        else {
          if (month === 0) {
            p.prev = p.count;
            p.prevTypes = p.types;
            p.count = 0;
            p.types = 0;
          }
          if (p.pending && t >= p.due) cure();
          if (p && month === 1 && p.joined < t - 1) payment();
          if (p && month === 2 && p.delay) march();
          if (p && month === 0 && t > 1 && !p.pending) workday();
          if (p) {
            // April replacements are drawn from the same structure proposal in both arms.
            if (month === 3 && !p.pending && uniform(key + 193) < a.build / 100) {
              const proposal = home(hash(key + 305), p.id, a, false, t);
              p.kind = proposal.kind;
              p.height = proposal.height;
              p.approved = proposal.approved;
              p.legacy = p.report = p.cleared = p.held = false;
              if (record)
                log(
                  'New ' +
                    p.height +
                    ' ft ' +
                    label[p.kind] +
                    ' trellis. ' +
                    (p.approved ? 'Approval reported.' : 'No prior approval.'),
                  p.kind > 1 ? pvcRef : tallRef,
                  'height',
                );
            }
            const draws = hash(key + 31),
              check = hash(key + 77);
            if (p.ill && p.ill <= t) {
              p.ill = 0;
              if (check >>> 16 < unrecovered) {
                if (uniform(key + 222) < a.relinquish / 100)
                  leave(
                    'Coordinator required relinquishment after four weeks without maintenance.',
                    health,
                    '',
                    false,
                  );
                else if (record) log('Coordinator allowed more recovery time.', health);
              } else if (record) log('Maintenance resumed during recovery.', health);
            }
            if (p && !p.ill && draws >>> 16 < illness) {
              if (!rule.discretionary || uniform(key + 406) < a.grace / 100) {
                p.ill = t + Math.ceil((rule.weeks * 7) / 30);
                if (record) log('Illness reported. Four-week recovery period granted.', health);
              } else if (record) log('Discretionary recovery period not granted.', health);
            }
            if (p && !p.pending && (check & 65535) < inspection) {
              if (!p.ill && (draws & 65535) < incident) notice(1, upkeep);
              else inspect();
            }
          }
          if (p && month === 11) {
            if (uniform(key + 61) < a.exit / 100)
              leave('Voluntary departure at year end.', draft ? 'IV.3' : 'III.A.3', '', false, true);
            else if (draft && t - p.second < rule.window && uniform(key + 62) < a.nonrenew / 100)
              leave('Discretionary nonrenewal after loss of good standing.', STANDING, '', false);
          }
        }
      }
      let code = 5;
      if (p) {
        const standing = t - p.second >= rule.window;
        if (record && standing !== p.standing)
          log(
            standing ? 'Good standing restored.' : 'More than one notice in 24 months.',
            draft ? STANDING : 'Comparison indicator only',
          );
        p.standing = standing;
        const review = p.held || p.heldFee || p.heldWork || (p.review >= t && t > 0),
          warning = p.pending || (p.warning > 0 && p.warning >= t - 1);
        const life = review ? 2 : warning ? 1 : !p.original ? 4 : 0;
        kept += +p.original;
        keptUnable += +(p.original && p.unable);
        tall += +(p.kind === 1);
        plastic += +(p.kind >= 2);
        open += 1 - p.fence;
        bins += p.bin;
        good += +standing;
        reviews += +review;
        if (record)
          code =
            life |
            (p.kind << 3) |
            (p.fence << 5) |
            (p.bin << 6) |
            (p.senior << 7) |
            (p.unable << 8) |
            (!standing << 9) |
            (!!review << 10) |
            (!!warning << 11) |
            (p.height << 12) |
            (p.original << 16) |
            (p.count << 17) |
            (p.id << 21);
      } else empty++;
      if (record) states[t * COUNT + i] = flags[i] === t ? (code & ~7) | 3 : code;
    }
    const values = [
      pct(kept, COUNT),
      displaced,
      bans,
      medianWait(waits, accepted),
      pct(keptUnable, initialUnable),
      pct(tall, COUNT),
      pct(plastic, COUNT),
      pct(open, COUNT),
      pct(bins, COUNT),
      notices,
      good,
      deposits,
      list.length - head,
      empty,
      reviews,
      feeCount,
      active,
      voluntary,
    ];
    for (let j = 0; j < metrics.length; j++) {
      series[j][t][offset] = values[j];
      if (record) trail[metrics[j]].push(values[j]);
    }
  }
  return record ? { states, logs, trail } : null;
}
function quantile(a, q, n) {
  const i = q * (n - 1),
    lo = Math.floor(i);
  return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo);
}
export function batch({ runs, seed, assumptions, mode, rules }) {
  const start = performance.now(),
    worlds = [],
    bands = [];
  for (let side = 0; side < 2; side++) {
    const samples = metrics.map(() => Array.from({ length: TICKS + 1 }, () => new Float64Array(runs)));
    for (let s = 1; s <= runs; s++) {
      const result = simulate(s, side, assumptions, rules[side], mode, s === seed, samples, s - 1);
      if (result) worlds.push(result);
    }
    bands.push(
      Object.fromEntries(
        metrics.map((metric, j) => [
          metric,
          samples[j].map((a) => {
            a.sort();
            let n = a.length;
            while (n && Number.isNaN(a[n - 1])) n--;
            return n ? [quantile(a, 0.1, n), quantile(a, 0.5, n), quantile(a, 0.9, n)] : [null, null, null];
          }),
        ]),
      ),
    );
  }
  return { worlds, bands, ms: performance.now() - start };
}
if (typeof self !== 'undefined' && typeof document === 'undefined') {
  self.onmessage = ({ data }) => {
    const result = batch(data);
    self.postMessage(
      result,
      result.worlds.map((w) => w.states.buffer),
    );
  };
}
