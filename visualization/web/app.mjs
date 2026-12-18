import { plots, events, stories, clauses, supporting } from './rules-data.mjs';
import { createScene } from './scene.mjs';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const icons = {
  dual: 'M3 4h7v16H3zM14 4h7v16h-7z',
  wipe: 'M9 5H3v14h6M15 5h6v14h-6M12 2v20M6 10l-2 2 2 2M18 10l2 2-2 2',
  single: 'M3 4h18v16H3z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  inspect: 'M3 4h18v16H3zM14 4v16M6 9h5M6 13h3',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  label: 'M3 4v7l10 10 8-8L11 3H4zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  measure: 'M5 2h8v20H5zM5 6h4M5 10h3M5 14h4M5 18h3M19 3v18M17 5l2-2 2 2M17 19l2 2 2-2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M2 12h2M20 12h2M12 20v2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  full: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  up: 'm6 15 6-6 6 6',
  close: 'M5 5l14 14M19 5 5 19',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  arrows: 'M9 6l-6 6 6 6M15 6l6 6-6 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.4',
  walk: 'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 13l2-4 5-2 4 5 4 1M13 8l-2 6 5 3v5M11 14l-2 5-4 3',
  elevation: 'M2 20h20M5 20V6h14v14M5 11h14M9 6v14M15 6v14',
  top: 'M3 3h8v8H3zM14 3h7v8h-7zM3 14h8v7H3zM14 14h7v7h-7z',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
all('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const params = new URLSearchParams(location.search);
const presets = {
  overview: 'Overview',
  walk: 'Eye-level walk',
  elevation: 'Elevation profile',
  top: 'Top-down plan',
};
const validPresets = [...Object.keys(presets), ...plots.map((p) => p.id.toLowerCase())];
const state = {
  mode: ['before', 'after', 'wipe', 'side-by-side'].includes(params.get('mode'))
    ? params.get('mode')
    : 'side-by-side',
  preset: validPresets.includes(params.get('preset')) ? params.get('preset') : 'overview',
  labels: params.get('labels') !== '0',
  envelopes: params.get('envelopes') === '1',
  satellite: params.get('satellite') === '1',
  hud: params.get('hud') !== '0',
  levels: new Set([3, 5, 7]),
  sun: 46,
  split: 50,
};
document.body.classList.toggle('clean', !state.hud);
const panel = $('#panel'),
  drawer = $('#drawer'),
  findings = $('#findings'),
  canvas = $('#garden');
const current = () => plots.find((p) => p.id.toLowerCase() === state.preset);
const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
const dates = { before: 'Adopted 2020/2021', after: 'Proposed Nov 24, 2026' };
const tags = {};
let scene,
  selected = 'A1',
  single = 'before';
for (const side of ['before', 'after']) {
  const parent = $('#' + side + 'Labels');
  tags[side] = plots.map((p) => {
    const tag = document.createElement('button');
    tag.className = 'tag';
    tag.innerHTML = `<b class="dot ${p[side][0]}"></b>${p.id}<span class="detail">${p.label}</span>`;
    tag.title = `${p.id} · ${p.name} — ${p[side][1]}`;
    tag.setAttribute('aria-label', tag.title);
    tag.onclick = () => choose(p.id.toLowerCase());
    parent.append(tag);
    return tag;
  });
}

function drawLabels(side, project, { start, size, width, height, top, dual, stacked }) {
  const parent = $('#' + side + 'Labels');
  parent.style.clipPath = `inset(${top}px ${width - size - start}px ${stacked ? canvas.clientHeight - height - top : 0}px ${start}px)`;
  const focus = current();
  const coords = [];
  for (const [i, p] of plots.entries()) {
    const tag = tags[side][i];
    const v = project(p.x, focus === p ? (p.height || 3) + 0.45 : 1.36, p.z + (focus === p ? -2 : 4.6));
    let x = (dual ? start : 0) + ((1 + v.x) * (dual ? size : width)) / 2;
    const y = ((1 - v.y) * height) / 2;
    tag.hidden =
      !state.labels ||
      (focus && p !== focus) ||
      Math.abs(v.z) > 1 ||
      x < start ||
      x >= start + size ||
      y < 0 ||
      y > height + 20;
    if (tag.hidden) continue;
    const margin = width > 1050 ? 57 : 23;
    if (size > 2 * margin) x = Math.min(start + size - margin, Math.max(start + margin, x));
    const minY = !state.hud ? 5 : stacked ? 38 : 72;
    const py = top + Math.max(minY, y - (stacked ? 28 : 44));
    const offset = coords.some(
      ([a, b]) => Math.abs(a - x) < (width > 1050 ? 100 : 50) && Math.abs(b - py) < 32,
    )
      ? -36
      : 0;
    coords.push([x, py + offset]);
    tag.style.transform = `translate3d(${Math.round(x)}px,${Math.round(py + offset)}px,0) translateX(-50%)`;
    tag.classList.toggle('selected', focus === p);
  }
}
function update() {
  const dual = state.mode === 'side-by-side',
    wipe = state.mode === 'wipe';
  document.body.dataset.view = dual || wipe ? state.mode : 'single';
  if (!dual && !wipe) single = state.mode;
  document.body.style.setProperty('--cut', (wipe ? state.split : 50) + '%');
  $('#singleDate').textContent = dates[single];
  for (const side of ['before', 'after'])
    $('#' + side + 'Labels').hidden = !dual && !wipe && state.mode !== side;
  for (const btn of all('[data-mode]'))
    pressed(btn, [document.body.dataset.view, state.mode].includes(btn.dataset.mode));
  for (const btn of all('[data-preset]')) pressed(btn, btn.dataset.preset === state.preset);
  for (const btn of all('[data-level]')) pressed(btn, state.levels.has(+btn.dataset.level));
  pressed($('#toggleLabels'), state.labels);
  pressed($('#guides'), state.envelopes);
  $('#levels').hidden = !state.envelopes;
  $('#camera span').textContent = presets[state.preset] || 'Plot ' + current().id;
  $('#angle').textContent = state.sun + '°';
  scene?.invalidate();
}
function hidePopups() {
  for (const id of ['views', 'lighting']) $('#' + id).hidden = true;
  for (const id of ['camera', 'sun']) $('#' + id).setAttribute('aria-expanded', 'false');
}
function popup(trigger, target) {
  const show = $(target).hidden;
  hidePopups();
  if (show) {
    $(target).hidden = false;
    $(trigger).setAttribute('aria-expanded', 'true');
  }
}
function choose(preset, show = true) {
  hidePopups();
  state.preset = preset;
  const p = current();
  panel.hidden = !p || !show;
  if (p) {
    selected = p.id;
    panel.innerHTML = `<div class="line"><span class="focusTitle">${p.id} · ${p.name}</span>
      <button class="primary">Inspect case</button><button class="dismiss" aria-label="Hide summary"><i>${icon('close')}</i></button></div><p>${!p.before[2] ? '<strong>Rule illustration.</strong> ' : ''}${p.summary}</p>${p.id === 'A6' ? '<div class="shortcuts">' + events.map((item) => `<button data-event="${item.id}">${item.label}</button>`).join('') + '</div>' : ''}`;
    for (const btn of all('[data-event]')) btn.onclick = () => inspect(btn.dataset.event);
    $('#panel .primary').onclick = () => inspect(p.id);
    $('#panel .dismiss').onclick = () => (panel.hidden = true);
  }
  update();
  scene?.frame();
}
$('#presets').innerHTML = Object.entries(presets)
  .map(
    ([id, title]) =>
      `<button data-preset="${id}"><i>${icon(id === 'overview' ? 'cube' : id)}</i>${title}</button>`,
  )
  .join('');
$('#plotButtons').innerHTML = plots
  .map((p) => `<button data-preset="${p.id.toLowerCase()}">${p.id}</button>`)
  .join('');
all('[data-preset]').forEach((btn) => (btn.onclick = () => choose(btn.dataset.preset)));
all('[data-mode]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const next = btn.dataset.mode === 'single' ? single : btn.dataset.mode;
      const reframe = [state.mode, next].includes('side-by-side') && state.mode !== next;
      state.mode = next;
      update();
      if (reframe) scene.resize();
    }),
);
all('[data-level]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const h = +btn.dataset.level;
      if (state.levels.has(h)) state.levels.delete(h);
      else state.levels.add(h);
      if (!state.levels.size) {
        state.envelopes = false;
        state.levels = new Set([3, 5, 7]);
      }
      update();
    }),
);
$('#camera').onclick = () => popup('#camera', '#views');
$('#sun').onclick = () => popup('#sun', '#lighting');
$('#sunAngle').oninput = (e) => {
  state.sun = +e.target.value;
  scene.sun();
  update();
};
$('#wipe').oninput = (e) => {
  state.split = +e.target.value;
  update();
};
$('#toggleLabels').onclick = () => {
  state.labels = !state.labels;
  update();
};
$('#guides').onclick = () => {
  state.envelopes = !state.envelopes;
  update();
};
$('#zoomIn').onclick = () => scene.zoom(0.8);
$('#zoomOut').onclick = () => scene.zoom(1.25);
$('#reset').onclick = () => choose('overview');
$('#full').onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
if (!document.fullscreenEnabled) {
  $('#full').hidden = true;
  $('#full').previousElementSibling.hidden = true;
}
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.popup,#camera,#sun')) hidePopups();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !drawer.open) {
    hidePopups();
    panel.hidden = true;
  }
});
let down;
canvas.addEventListener('pointerdown', (e) => {
  down = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
});
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const p = scene.hit(e);
  if (p) choose(p.id.toLowerCase());
});
canvas.addEventListener('pointermove', (e) => {
  if (!e.buttons && scene) canvas.style.cursor = scene.hit(e) ? 'pointer' : 'grab';
});

const eventLinks = () =>
  events
    .map((p) => `<button class="eventLink" data-case="${p.id}">${p.label}<span>→</span></button>`)
    .join('');
function result(p, side) {
  if (!p[side]) return '';
  const [status, name, checks, text, refs] = p[side];
  const route = p.id === 'day-20' ? 'work' : events.includes(p) ? 'fee' : 'plot';
  const [edge, verdict, uuid] = stories[route][side];
  return `<section class="result">
    <div class="caseHead">${dates[side]}</div>
    <h4><b class="dot ${status}"></b>${name}</h4>
    <p>${text}</p>
    ${
      checks
        ? `<div class="line"><small>${checks} checks</small><code>${edge}</code></div>
    <div class="line"><small>Story · ${verdict}</small><a target="_blank" rel="noopener noreferrer" href="https://runtime.promptdriven.ai/r/${uuid}">Hosted receipt ↗</a></div>`
        : ''
    }
    ${side === 'after' && ['A1', 'A2'].includes(p.id) ? '<p class="note">The trace also echoes garden_to_assignment and assignment_to_plot.</p>' : ''}
    <details><summary>Clause excerpts · ${refs.split(' ').join(', ')}</summary>
      ${refs
        .split(' ')
        .map(
          (ref) =>
            `<blockquote><strong>${ref}</strong> “${clauses[ref].replace('\u0002', '-')}”</blockquote>`,
        )
        .join('')}
    </details></section>`;
}
const disclaimer =
  'Advisory research demo. No legal advice or City endorsement. Notices, cancellation and forfeiture require City action.';
function inspect(id) {
  selected = id;
  hidePopups();
  const p = [...plots, ...events].find((p) => p.id === id);
  const matched = plots.indexOf(p) >= 0 && plots.indexOf(p) < 4;
  const event = events.includes(p);
  const heading = matched
    ? `Matched case ${plots.indexOf(p) + 1} · ${p.id}`
    : event
      ? 'Hosted findings · ' + p.id
      : 'Rule illustration · ' + p?.id;
  const body = p
    ? `
    <div class="eyebrow">${heading}</div><h3>${p.name}</h3><p>${p.summary}</p>
    ${matched ? '<p class="note">New structure with prior written coordinator approval. No reported neighboring shade, encroachment or safety issue. The model assumes level grade for display.</p>' : ''}
    ${!matched && !event ? '<p class="note">Illustration from the plot prompts. There is no hosted finding or check count for this layout.</p>' : ''}
    ${id === 'A6' || event ? eventLinks() : ''}
    ${result(p, 'before')}${result(p, 'after')}
    ${matched ? '<p class="note">The adopted height Story missed two literal “complies” matches, on the 6 ft and 4 ft wood cases. All four calls and the handoff passed in both. Checks measure written assertions, not legal correctness.</p>' : ''}
    <button class="eventLink" data-case="about">About this comparison <span>→</span></button>`
    : `
    <div class="eyebrow">About the model</div><h3>Six plots at Rinconada</h3>
    <p>Drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. Select a plot for a closer view. In wipe mode, drag the center handle.</p>
    <p>One model unit equals one foot. Six illustrative 10 × 16 ft plots share 2 ft paths and a 4 ft wheelbarrow aisle. Heights start at pathway grade. The layout and sun angle are illustrative, without surveyed plot positions.</p>
    <p>Proposal III lists 185 plots at 1213 Newall Rd. and hours from sunrise to 30 minutes after sunset. Local mapping also uses Newell Road.</p>
    <p>${state.satellite ? 'Aerial imagery © County of Santa Clara, Eagle View-Pictometry International Corp. · OrthoImagery2026. Site reference © OpenStreetMap contributors.' : 'The model uses a procedural park surround.'}</p>
    <h3>Reading the findings</h3>
    <p>Prompt Space hosted runs · December 17, 2026 · PDD 0.2.4. Seven of eight final Stories passed, with 105 of 107 checks. See the <a href="../prompts/?doc=comparison/results.md">initial comparison</a> and <a href="../../comparison/fixed-facts.json">fixed facts</a>. Clause excerpts come from the adopted and proposed prompts.</p>
    <p>The matched fixtures all use the ID A1. Here A1–A4 represent the four height cases. A5 and A6 illustrate clauses without hosted verdicts. Registration and workday findings are separate from the displayed structures.</p>
    <p>Green marks only the displayed limit. Blue marks an undetermined overall finding. Amber marks an approval conflict for review. Red marks a violation or prohibited feature. Gray identifies an existing fence subject to conditions.</p>
    ${eventLinks()}
    <h3>Other hosted Stories</h3>
    ${supporting.map(([title, checks, id, body]) => `<section class="result"><h4>${title}</h4><p>${body}</p><div class="line"><small>${checks}</small><a href="https://runtime.promptdriven.ai/r/${id}" target="_blank" rel="noopener noreferrer">Hosted receipt ↗</a></div></section>`).join('')}`;
  $('#caseNav').innerHTML = [...plots.map((p) => p.id), 'about']
    .map(
      (key) =>
        `<button data-case="${key}" aria-pressed="${key === id}">${key === 'about' ? 'About' : key}</button>`,
    )
    .join('');
  findings.innerHTML = body + `<p class="note">${disclaimer}</p>`;
  findings.scrollTop = 0;
  if (!drawer.open) drawer.showModal();
}
drawer.onclick = (e) => {
  const btn = e.target.closest('[data-case]');
  if (btn) inspect(btn.dataset.case);
  if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) drawer.close();
};
$('#inspect').onclick = () => inspect(current()?.id || selected);
$('#about').onclick = () => inspect('about');
$('#close').onclick = () => drawer.close();

choose(state.preset, false);
try {
  scene = await createScene(canvas, state, drawLabels);
  if (state.satellite) {
    const credit = document.createElement('span');
    credit.className = 'hud credit';
    credit.textContent = 'Aerial © County of Santa Clara, Eagle View-Pictometry International Corp.';
    $('#stage').append(credit);
  }
  $('#loading').remove();
  requestAnimationFrame(() => {
    window.__GARDEN_READY__ = true;
  });
} catch (error) {
  $('#loading').textContent = 'Unable to start the garden. Check that WebGL 2 is enabled.';
  console.error(error);
}
