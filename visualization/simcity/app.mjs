import { createMaps, decode, describe } from './simcity-map.mjs';
import { plots, COUNT, LENSES } from './rinconada-plots.mjs';
import { loadKernel, resource } from './kernel-loader.mjs';
import { groups, presets, scenario, switches } from './assumptions.mjs';
import { createCharts, dateAt, indicatorsTable } from './charts.mjs';

const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const paths = {
  graph: 'M9 3h6v5H9zM2 16h7v5H2zM15 16h7v5h-7zM12 8v4M5 16v-4h14v4',
  cube: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  document: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
  tune: 'M3 7h4M11 7h10M3 17h10M17 17h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  fit: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  layers: 'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  play: 'M7 4l12 8-12 8z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M5 5l14 14M19 5 5 19',
};
const icon = (id) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}" fill="${['play', 'pause'].includes(id) ? 'currentColor' : 'none'}"/></svg>`;
all('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const params = new URLSearchParams(location.search);
const bounded = (val, min, max) => Math.max(min, Math.min(max, Math.round(+val) || min));
let preset = Object.hasOwn(presets, params.get('preset')) ? params.get('preset') : 'mixed';
let lens = Object.hasOwn(LENSES, params.get('lens')) ? params.get('lens') : 'lifecycle';
let runs = [50, 200, 500].includes(+params.get('runs')) ? +params.get('runs') : 200;
let seed = bounded(params.get('seed'), 1, runs),
  time = bounded(params.get('year') || 5, 1, 10) * 12;
let config = scenario(preset),
  result,
  kernel,
  timer,
  worker,
  photo,
  active = false;
const sheet = $('#sheet'),
  content = $('#content');
const charts = createCharts($('#charts'), seek);
const maps = createMaps(all('.park canvas'), inspect);
const options = (obj) =>
  Object.entries(obj)
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join('');
$('#preset').innerHTML = options(presets) + '<option value="custom" disabled>Custom settings</option>';
$('#lens').innerHTML = options(
  Object.fromEntries(Object.entries(LENSES).map(([id, [title]]) => [id, title])),
);
const compact = matchMedia('(max-width:565px)');
function compactOptions() {
  const labels = compact.matches
    ? {
        strict: 'Strict literal',
        clarified: 'Clarified draft',
        mixed: 'Mixed enforcement',
        high: 'High late payments',
      }
    : presets;
  for (const [id, name] of Object.entries(labels))
    $('#preset option[value="' + id + '"]').textContent = name;
  const short = {
    lifecycle: 'Lifecycle & turnover',
    skyline: 'Skyline & PVC',
    ambiguity: 'Review & notices',
    fence: 'Fence & compost',
  };
  for (const [id, [name]] of Object.entries(LENSES))
    $('#lens option[value="' + id + '"]').textContent = compact.matches ? short[id] : name;
}
compactOptions();
compact.addEventListener('change', compactOptions);
$('#preset').value = preset;
$('#lens').value = lens;
$('#runs').value = runs;
$('#seed').value = seed;
$('#seed').max = runs;
document.body.classList.toggle('clean', params.get('hud') === '0');
$('#years').innerHTML = Array.from(
  { length: 11 },
  (_, i) => `<button data-time="${i * 12}">${i ? 2026 + i : 'Start'}</button>`,
).join('');
function legend() {
  const [, names, colors] = LENSES[lens];
  $('#legend').innerHTML =
    names
      .map(
        (name, j) =>
          `<span><b class="${name === 'Review' ? 'hatch' : ''}" style="--key:${colors[j]}"></b>${name}</span>`,
      )
      .join('') +
    '<span><b class="marker"></b>Senior</span><span><b class="purple"></b>Physically unable</span>';
}
legend();
function updateTable() {
  if (!result) return;
  $('#tableTime').textContent = dateAt(time) + ' · Seed ' + seed;
  if ($('#numbers').open) $('#rows').innerHTML = indicatorsTable(result, time);
}
$('#numbers').ontoggle = updateTable;
function seek(value) {
  time = bounded(value, 0, 120);
  $('#time').value = time;
  $('#time').style.setProperty('--progress', time / 1.2 + '%');
  $('#date').textContent = dateAt(time);
  $('#year').textContent = time ? 'Year ' + Math.ceil(time / 12) + ' of 10' : 'Before rules';
  all('#years button').forEach((b, i) => b.classList.toggle('active', i === Math.ceil(time / 12)));
  if (!result) return;
  maps.set(result.worlds, time, lens);
  charts.seek(time);
  updateTable();
  for (const [i, el] of all('.stats').entries()) {
    const trail = result.worlds[i].trail;
    const count = (id) => Math.round((trail[id][time] * COUNT) / 100);
    const values =
      lens === 'fence'
        ? [
            [count('open'), 'Open side'],
            [count('compost'), 'Bins'],
            [trail.vacancies[time], 'Vacant'],
          ]
        : lens === 'skyline'
          ? [
              [count('tall'), 'Tall wood'],
              [count('pvc'), 'PVC'],
              [trail.vacancies[time], 'Vacant'],
            ]
          : lens === 'ambiguity'
            ? [
                [trail.reviews[time], 'In review'],
                [trail.notices[time], 'Notices · 12 mo'],
                [trail.standing[time], 'In standing'],
              ]
            : [
                [count('retained'), 'Retained'],
                [trail.displaced[time], 'Displacements'],
                [trail.reviews[time], 'In review'],
              ];
    el.innerHTML = values.map(([n, k]) => `<div><b>${n}</b><span>${k}</span></div>`).join('');
  }
}
function play(enable) {
  if (!enable && !timer) return;
  clearInterval(timer);
  timer = null;
  if (enable) {
    if (time === 120) seek(0);
    timer = setInterval(
      () => {
        seek(time + 1);
        if (time === 120) play(false);
      },
      1000 / +$('#speed').value,
    );
  }
  maps.playing(enable);
  $('#play').innerHTML = '<i>' + icon(enable ? 'pause' : 'play') + '</i>';
  $('#play').setAttribute('aria-label', enable ? 'Pause timeline' : 'Play timeline');
}
function run() {
  if (!kernel) return;
  play(false);
  window.__SIMCITY_READY__ = false;
  worker?.terminate();
  worker = new Worker(new URL('./sim-worker.mjs', import.meta.url), { type: 'module' });
  $('#busy').textContent = 'Simulating ' + runs + ' paired runs…';
  $('#busy').hidden = false;
  worker.onmessage = ({ data }) => {
    result = data;
    $('#batch').textContent = runs + ' paired runs · Illustrative medians';
    charts.set(data.bands, time);
    maps.resize();
    seek(time);
    $('#busy').hidden = true;
    window.__SIMCITY_BATCH_MS__ = data.ms;
    const completed = result;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (result === completed && $('#busy').hidden) window.__SIMCITY_READY__ = true;
      }),
    );
  };
  worker.onerror = () => {
    $('#busy').textContent =
      'The simulator could not start. Serve this folder over HTTP with ES modules enabled.';
  };
  worker.postMessage({ runs, seed, rules: kernel.rules, ...config });
}
function open(title, body, inspector = false) {
  play(false);
  sheet.classList.toggle('inspector', inspector);
  $('.dialogHead h2').textContent = title;
  content.innerHTML = body;
  content.scrollTop = 0;
  if (!sheet.open) sheet.showModal();
}
const link = (url, title) =>
  url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>` : '';
const receiptNames = {
  fee: 'Registration',
  height: 'Height',
  work: 'Workday',
  life: 'Lifecycle',
  plot: 'Plot rules',
};
function inspect(index) {
  if (!result || !$('#busy').hidden) return;
  const p = plots[index];
  const history = result.worlds
    .map((w, side) => {
      const snap = decode(w.states[time * COUNT + index]),
        receipts = kernel.receipts[side];
      const events = w.logs[index];
      return `<section class="${side ? 'after' : ''}"><h3>${side ? 'After · Proposed' : 'Before · Adopted'}</h3>
   <div class="summary"><b>${snap.life === 3 ? 'Displacement this month' : describe(snap)}</b>
   ${
     snap.household
       ? `<div>Household ${snap.household} · ${snap.original ? 'Original' : 'Waitlist entrant'}</div>
   <div>${snap.senior ? 'Senior · ' : ''}${snap.unable ? 'Physically unable' : 'Able to work'}</div><div>${snap.fence ? 'Enclosed' : 'Open side'} · ${snap.bin ? 'Compost bin' : 'No bin'}</div><div>${snap.notices} notices this year</div><div>${snap.good ? 'In good standing' : 'Out of good standing'}${side ? '' : ' (comparison)'}</div>`
       : ''
   }
   </div>
   <div>${Object.entries(receipts)
     .map(([k, v]) => link(v, receiptNames[k]))
     .join(' · ')}</div>
   ${events.map((e) => `<div class="event ${e.t > time ? 'next' : ''}"><time>${dateAt(e.t)}</time>${e.household ? ' · Household ' + e.household : ''}<div>${escapeText(e.text)}</div><small>${escapeText(e.refs)}</small>${link(receipts[e.route], receiptNames[e.route] + ' receipt')}</div>`).join('')}</section>`;
    })
    .join('');
  open(
    'Plot inspector · ' + p.id,
    `<div class="plotNav"><button id="previousPlot" aria-label="Previous plot"><i>${icon('back')}</i></button><select id="plotSelect" aria-label="Choose plot">${plots.map((r) => `<option value="${r.index}">${r.id}</option>`).join('')}</select><button id="nextPlot" aria-label="Next plot"><i>${icon('next')}</i></button><b>Seed ${seed} · ${dateAt(time)}</b></div>
 <p class="guide">Ten-year simulated history. Faded entries follow the selected month. Receipts document related test cases, not this synthetic household or a City decision.</p><div class="pair">${history}</div>`,
    true,
  );
  $('#plotSelect').value = index;
  $('#plotSelect').onchange = (e) => inspect(+e.target.value);
  $('#previousPlot').onclick = () => inspect((index + 184) % 185);
  $('#nextPlot').onclick = () => inspect((index + 1) % 185);
}
const escapeText = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const clausePrompts = {
  V: 'fees.prompt.md#v-a-4',
  VI: 'plot-responsibility.prompt.md#vi-c',
  VIII: 'gardener-expectations.prompt.md#viii-6',
  IX: 'notices.prompt.md',
};
function settings(draft = structuredClone(config)) {
  const { assumptions: a, mode } = draft;
  const policies = kernel.data.ambiguities
    .map(({ id, clauses }) => {
      const [name, hard, soft] = switches[id];
      const ref = escapeText(clauses.join(' · '));
      const sections = [...new Set(clauses.map((clause) => clause.split('.')[0]))];
      const links = sections.map((section, index) => {
        const anchor = section === 'IX' ? (clauses.includes('IX.8') ? '#ix-8' : '#verbatim-city-text') : '';
        return `<a href="../prompts/?doc=proposed/prompts/${clausePrompts[section]}${anchor}" target="_blank" rel="noopener">${index ? 'Notices' : 'Read clause'} ↗</a>`;
      });
      return `<div class="switch"><label for="${id}"><b>${name}</b></label><small>${ref}</small><select id="${id}" data-rule="${id}">${options({ strict: hard, clarified: soft, mixed: 'Mixed decisions', review: 'Hold for review' })}</select><small>${links.join(' · ')}</small></div>`;
    })
    .join('');
  const sliders = Object.entries(groups)
    .map(
      ([title, items], j) =>
        `<details ${j === 0 ? 'open' : ''}><summary>${title}</summary>${items.map(([id, name, , min, max, suffix = '%']) => `<label class="slider"><span class="row">${name}<output>${a[id] + suffix}</output></span><input type="range" data-param="${id}" data-unit="${suffix}" min="${min}" max="${max}" value="${a[id]}"></label>`).join('')}</details>`,
    )
    .join('');
  open(
    'Policy & assumptions',
    `<p class="guide">These editable assumptions explore possible outcomes. They are not empirical estimates or City predictions.</p>
 <h3>Prompt Space ambiguities</h3><p>The hosted cases left these questions open. Choose how to model each one.</p>
 ${policies}<h3>Behavioral assumptions</h3>
 <label class="row">Multiply late payments by four in 2031<input type="checkbox" id="shock" ${a.shock ? 'checked' : ''}></label>
 ${sliders}<div class="actions"><button id="restore">Reset preset</button><button class="primary" id="apply">Run simulation</button></div>`,
  );
  all('[data-rule]').forEach((el) => {
    el.value = mode[el.dataset.rule];
    el.onchange = () => (mode[el.dataset.rule] = el.value);
  });
  all('[data-param]').forEach(
    (el) =>
      (el.oninput = () => {
        a[el.dataset.param] = +el.value;
        el.parentNode.querySelector('output').value = el.value + el.dataset.unit;
      }),
  );
  $('#shock').onchange = (e) => (a.shock = e.target.checked);
  $('#restore').onclick = () => settings(scenario(preset, kernel.data));
  $('#apply').onclick = () => {
    config = draft;
    $('#preset').value =
      JSON.stringify(config) === JSON.stringify(scenario(preset, kernel.data)) ? preset : 'custom';
    sheet.close();
    run();
  };
}
function notes() {
  const receiptList = kernel?.receipts
    .map(
      (obj, j) =>
        `<h3>${j ? 'Proposed' : 'Adopted'} receipts</h3>` +
        Object.entries(obj)
          .map(([k, url]) => link(url, receiptNames[k]))
          .join(' · '),
    )
    .join('');
  open(
    'Model notes',
    `<p class="guide">Advisory simulation. These are synthetic scenarios without City endorsement. No legal advice or prediction of enforcement.</p>
 <h3>What the maps show</h3><p>Each map follows seed ${seed}, with 185 illustrative plots at the same month. The two maps share every random draw by plot, time and event. The grid follows the aerial taper and western crossing. Its boundaries, households and IDs are synthetic.</p>
 <p>Teal indicates a waitlist household. A red flash marks an involuntary exit. Gray indicates vacancy, including a voluntary departure. A gold rim marks a warning or fee. Amber stripes indicate a review. A purple center marks physical inability, including households that are also seniors.</p>
 <h3>What the charts show</h3><p>For each month, lines show the median across seeds 1–${runs}. Bands span the 10th to 90th percentiles of modeled outcomes. These are scenario ranges, not statistical confidence intervals. Select a chart point to move the maps.</p>
 <p>Waiting time uses actual simulated months between joining the FIFO list and successful assignment. It excludes applicants still waiting. A reapplicant starts a new wait. Retention ends at first departure. Displacements exclude voluntary exits and start failures.</p>
 <h3>Modeled decisions</h3>
 <p>Jan 1 is day zero. The February and March sliders set separate annual shares. Of February delays, 16% submit on Feb 1 and the rest later that month. Of March delays, 25% submit on day 60 and the rest on days 61–84. The shock multiplies both shares, with March counted first up to the population limit. Adopted termination requires both more than 60 days and two months. The clarified draft counts one month from Feb 1. The strict reading forfeits Feb 2. A missing receipt alone proves neither delay nor nonpayment.</p>
 <p>Starting in 2028, January evaluates the prior season’s four work hours. Physically unable households can pay $140 on day 20. The literal branch applies a separate adjustable loss probability, since the guideline says “could.” Mixed decisions use the adjustable strict share. Holds do not automatically terminate a license. Approved structures can instead remain flagged for review. An approval exception is a scenario assumption.</p>
 <p>Annual illness and incident probabilities are converted to constant monthly risks. Inspections detect incidents or one physical issue at a time. Four weeks and a 30-day cure each use one tick. The third notice with a maintenance failure revokes the license. More than four notices across two program years triggers termination, for the same violation under the adopted rule.</p>
 <p>Two notices in 24 months trigger a standing flag. The draft may decline renewal. The adopted flag is for comparison only. Draft termination carries deposit loss and a 36-month ban. The reapplication draw only puts an eligible former household at the back of the queue. A vacancy remains visible until the next month. Fixed-window forfeiture, nonrenewal and illness relinquishment are modeled separately.</p>
 <p>Initial fences are existing fences. Existing PVC can deteriorate. Other structures are judged as new. Each build draws 20% low PVC and 10% tall PVC. After the tall wood share, the remainder is short wood. The existing PVC slider sets the share of all plots at start. Annual replacement is modeled each April. New households start with an open side. Each month adds the annual applicant rate divided by twelve with randomized rounding. Offer responses take 1, 3 or 5 days (92%, 4%, 4%). Slow starts take 15–28 days.</p>
 <h3>Prompt Space evidence</h3><p>${kernel?.source || 'Loading'} · ${result ? Math.round(result.ms) + ' ms for ' + runs + ' paired runs' : ''}. The hosted interpreter tested individual cases. A receipt can pass routing checks while the underlying question stays open. Grade, wood treatment and approver identity remain unverified in the matched cases. The Monte Carlo model supplies frequencies and resolves competing readings only for comparison.</p>
 ${receiptList || ''}<h3>Eight rule transitions</h3>
 ${Object.entries(kernel?.data.transitions || {})
   .map(
     ([id, v]) =>
       `<details><summary>${escapeText(id.replaceAll('_', ' '))}</summary>${['before', 'after'].map((k) => `<p><b>${k === 'before' ? 'Adopted' : 'Proposed'} · ${escapeText(v['clauses_' + k].join(', '))}</b><br>${escapeText(v[k].summary)}</p>`).join('')}${kernel.data.receipts
         .filter(
           (r) =>
             v.receipt_ids.includes(r.id) &&
             /^https:\/\/runtime\.promptdriven\.ai\/r\/[0-9a-f-]+$/.test(r.receipt_url),
         )
         .map((r) => link(r.receipt_url, escapeText(r.id + ' · ' + r.checks_passed + '/' + r.checks_total)))
         .join('<br>')}</details>`,
   )
   .join('')}
 <h3>Sources</h3><p><a href="../prompts/?doc=comparison/simcity-kernel-evidence.md">Hosted 12-receipt evidence</a> · <a href="../prompts/?doc=comparison/results.md">Initial comparison results</a> · <a href="../prompts/?doc=visualization/site-reference/site-grounding.md">Site &amp; aerial grounding</a> · <a href="../prompts/">Before &amp; after prompt graph</a> · <a href="../simcity-renders/figures.html">Annual tables</a> · <a href="../web/">3D inspector</a></p>
 <p>OrthoImagery2026 © County of Santa Clara, Eagle View-Pictometry International Corp. Site origin © OpenStreetMap contributors.</p>`,
  );
}
$('#notes').onclick = $('#source').onclick = notes;
$('#edit').onclick = () => settings();
$('#close').onclick = () => sheet.close();
sheet.onclick = (e) => {
  if (e.target === sheet && e.clientX < sheet.getBoundingClientRect().left) sheet.close();
};
$('#find').onclick = () => inspect(0);
$('#preset').onchange = (e) => {
  preset = e.target.value;
  config = scenario(preset, kernel?.data);
  run();
};
$('#lens').onchange = (e) => {
  lens = e.target.value;
  legend();
  seek(time);
};
$('#runs').onchange = (e) => {
  runs = +e.target.value;
  $('#seed').max = runs;
  seed = Math.min(seed, runs);
  $('#seed').value = seed;
  run();
};
$('#seed').onchange = (e) => {
  seed = bounded(e.target.value, 1, runs);
  e.target.value = seed;
  run();
};
$('#time').oninput = (e) => {
  play(false);
  seek(+e.target.value);
};
all('[data-time]').forEach((b) => (b.onclick = () => seek(+b.dataset.time)));
$('#prev').onclick = () => seek(time - 1);
$('#next').onclick = () => seek(time + 1);
$('#speed').onchange = () => {
  if (timer) play(true);
};
$('#play').onclick = () => play(!timer);
for (const [id, dir] of [
  ['plus', 1],
  ['minus', -1],
  ['reset', 0],
])
  $('#' + id).onclick = () => document.body.classList.toggle('zoomed', maps.zoom(dir) > 1);
$('#aerial').onclick = async () => {
  const btn = $('#aerial');
  btn.disabled = true;
  if (!photo) photo = await resource('aerial');
  active = !!photo && !active;
  maps.aerial(active ? photo : null);
  btn.disabled = false;
  btn.setAttribute('aria-pressed', active);
  $('#credit').hidden = !active;
  if (!photo) btn.textContent = 'Aerial unavailable';
};
$('#edit').disabled = $('#notes').disabled = true;
seek(time);
kernel = await loadKernel();
config = scenario(preset, kernel.data);
$('#edit').disabled = false;
$('#notes').disabled = false;
run();
