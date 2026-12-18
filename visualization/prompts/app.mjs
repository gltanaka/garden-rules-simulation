import { filters, graphs, promptPath, roman, spotlight } from './graph-data.mjs';
import { allowed, docHref, escape, github, renderMarkdown, reports } from './markdown.mjs';

const $ = (selector) => document.querySelector(selector);
const article = $('#document');
const compact = matchMedia('(max-width: 520px)');
let topic = 'all';
let selected;
let currentRequest, currentPath;

$('#filters').innerHTML = Object.entries(filters).map(([key, label]) =>
  `<button type="button" data-topic="${key}">${escape(label)}</button>`).join('');
$('#reports').innerHTML = Object.entries(reports).map(([path, label]) =>
  `<a href="${docHref(path)}">${escape(label)}</a>`).join('');

function node(graph, id, title, contents, className) {
  return `<a class="node ${className}" data-id="${id}" href="${docHref(promptPath(graph, id))}"
    aria-label="${title} · ${id}"><title>${id}.prompt.md</title>${contents}</a>`;
}

// Fan each producer out to numbered destinations. Group identical outputs
// on one line, keeping a separate clickable endpoint for each consumer.
function diagram(graph) {
  const small = compact.matches;
  const width = small ? 416 : 524;
  const box = small ? 166 : 216;
  const adopted = graph.folder === 'adopted';
  const rows = graph.sections.map(([id, title], i) => {
    const groups = new Map();
    graph.edges.forEach((edge, index) => {
      if (edge.from !== i + 1) return;
      if (!groups.has(edge.label)) groups.set(edge.label, []);
      groups.get(edge.label).push({ ...edge, index });
    });
    const lines = (small ? title.replace('Gardener Expectations', 'Gardener|Expectations')
      .replace('Notices and Violations', 'Notices and|Violations')
      .replace('Gardening Etiquette', 'Gardening|Etiquette') : title).split('|');
    const height = Math.max(44, lines.length * 20 + 18, groups.size * 24 + 8);
    return { id, lines, groups, height };
  });
  const free = (584 - rows.reduce((n, r) => n + r.height, 0)) / rows.length;
  let y = 0;
  const sections = rows.map(({ id, lines, groups, height }, i) => {
    const h = height + free;
    const cy = y + h / 2;
    y += h;
    const size = Math.min(h - 7, lines.length * 20 + (adopted ? 29 : 21));
    const text = lines.map((line, j) =>
      `<text x="${small ? 37 : 45}" y="${cy + (j - (lines.length - 1) / 2) * 20}">${line}</text>`).join('');
    const section = node(graph, id, roman[i + 1] + '. ' + lines.join(' '),
      `<rect x="2" y="${cy - size / 2}" width="${box - 2}" height="${size}" rx="6"/>
       <text class="numeral" x="${small ? 20 : 24}" y="${cy}">${roman[i + 1]}</text>${text}`, 'section');
    const links = [...groups].map(([label, edges], j) => {
      const ey = cy + (j - (groups.size - 1) / 2) * 24;
      const step = small ? 27 : 32;
      const end = width - step * edges.length - 4;
      const targets = edges.map(({ to, index }, k) => {
        const x = end + step * (k + 0.5);
        const [name, title] = graph.sections[to - 1];
        return `<a class="target" data-edge="${index}" href="${docHref(promptPath(graph, name))}"
          aria-label="${label} to ${title.replaceAll('|', ' ')}"><title>${name}.prompt.md</title>
          <rect x="${x - step / 2 + 1}" y="${ey - 10}" width="${step - 2}" height="20" rx="6"/>
          <text x="${x}" y="${ey}">${roman[to]}</text></a>`;
      }).join('');
      return `<g class="edge ${edges[0].kind}">
        <path d="M${box} ${cy} C${box + 18} ${cy} ${box + 5} ${ey} ${box + 25} ${ey} H${end - 5} m-5 -4 5 4 -5 4"/>
        <text x="${(box + end + 12) / 2}" y="${ey}">${label}</text>${targets}</g>`;
    }).join('');
    return links + section;
  }).join('');

  const routes = graph.routes.map(({ id, label, sections }, i) => {
    const x = (i % 2) * (width / 2) + 2;
    const y = 624 + Math.floor(i / 2) * 49;
    const w = adopted && i === 4 ? width - 6 : width / 2 - 6;
    const calls = sections.length === 9 ? 'I – IX' : sections.map((s) => roman[s]).join(' · ');
    return node(graph, id, label + ' route',
      `<rect x="${x}" y="${y}" width="${w}" height="43" rx="6"/>
       <text x="${x + 12}" y="${y + 14}">${label}</text>
       <text class="calls" x="${x + 12}" y="${y + 31}">${calls}</text>
       <text class="arrow" x="${x + w - 21}" y="${y + 15}">↘</text>`, 'route');
  }).join('');
  return `<section class="panel ${graph.folder}">
    <h2>${graph.title} <span>· ${graph.date}</span></h2>
    <div class="columns-head"><span>${rows.length} sections</span><span>Connection → section</span></div>
    <svg viewBox="0 0 ${width} 770" role="group" aria-label="${graph.title} prompt connections">
      ${sections}<text class="routes-label" x="3" y="605">${graph.routes.length} routes</text>${routes}
    </svg></section>`;
}

function highlight() {
  for (const button of $('#filters').children) {
    button.setAttribute('aria-pressed', button.dataset.topic === topic);
  }
  graphs.forEach((graph) => {
    const panel = $('.' + graph.folder);
    const active = spotlight(graph, topic, selected);
    for (const type of ['section', 'route']) {
      panel.querySelectorAll('.' + type).forEach((el, index) => {
        const on = !active || (type === 'section' ? active.sections.includes(index + 1) :
          active.routes.includes(graph.routes[index]));
        el.classList.toggle('dim', !on);
        el.setAttribute('aria-current', String(el.dataset.id === selected));
      });
    }
    for (const group of panel.querySelectorAll('.edge')) {
      let visible = false;
      for (const target of group.querySelectorAll('.target')) {
        const on = !active || active.edges.includes(graph.edges[target.dataset.edge]);
        visible ||= on;
        target.classList.toggle('dim', !on);
      }
      group.classList.toggle('dim', !visible);
      group.classList.toggle('active', active && visible);
    }
  });
}

function draw() {
  $('#graphs').innerHTML = graphs.map(diagram).join('');
  highlight();
}
$('#filters').onclick = (event) => {
  if (!event.target.dataset.topic) return;
  topic = event.target.dataset.topic;
  selected = null;
  highlight();
};
compact.addEventListener('change', draw);
draw();

async function read(path, scroll, hash) {
  currentPath = path;
  currentRequest?.abort();
  const request = new AbortController();
  currentRequest = request;
  window.__PROMPTS_READY__ = false;
  article.setAttribute('aria-busy', 'true');
  article.textContent = 'Loading document…';
  const safe = allowed(path);
  selected = safe ? path.match(/\/prompts\/([\w-]+)\.prompt\.md$/)?.[1] : null;
  if (scroll) topic = 'all';
  highlight();
  for (const tab of $('#reports').children) {
    tab.setAttribute('aria-current', String(tab.getAttribute('href') === docHref(path)));
  }
  $('#path').textContent = safe ? path : 'Unavailable document';
  $('#raw').hidden = !safe;
  $('#raw').href = github + '/raw/refs/heads/main/' + (safe ? path : '');
  try {
    if (!safe) throw new Error('Unsupported document path');
    const response = await fetch('../../' + path, { signal: request.signal });
    if (!response.ok) throw new Error('Document unavailable');
    const text = await response.text();
    if (request.signal.aborted) return;
    article.innerHTML = renderMarkdown(text, path);
    await Promise.all([...article.querySelectorAll('img')].map(async (img) => {
      try {
        await img.decode();
      } catch {
        img.replaceWith('Image unavailable — ' + img.alt);
      }
    }));
    if (request.signal.aborted) return;
    document.title = (article.querySelector('h1')?.textContent || path) + ' · Garden Rules';
    window.__PROMPTS_READY__ = true;
  } catch {
    if (request.signal.aborted) return;
    article.textContent = 'This document could not be opened. Choose a prompt or report above.';
  }
  article.setAttribute('aria-busy', 'false');
  if (scroll) {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target?.closest('details')) target.closest('details').open = true;
    $('#reader').focus({ preventScroll: true });
    (target || $('#reader')).scrollIntoView();
  }
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="?doc="]');
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(link.getAttribute('href'), location.href);
  history.replaceState(null, '', url);
  read(url.searchParams.get('doc'), true, url.hash);
});
// Anchor jumps create native history entries. A later replaceState can
// leave an earlier entry pointing to a different document.
function readLocation() {
  const doc = new URLSearchParams(location.search).get('doc');
  const path = doc ?? 'comparison/simcity-kernel-evidence.md';
  if (currentPath !== path) read(path, doc !== null || !!location.hash, location.hash);
}
window.addEventListener('popstate', readLocation);
readLocation();
