const charts = [
  [
    'retained',
    'Original gardeners retained',
    '%',
    'Share of the 185 starting households still continuously in place.',
  ],
  [
    'displaced',
    'Cumulative displacements',
    '',
    'Involuntary exits, including repeated turnover on the same plot.',
  ],
  [
    'wait',
    'Median wait to enter',
    ' yr',
    'Median completed FIFO wait for assignments to date. Empty until the first assignment.',
  ],
  [
    'unable',
    'Retention · physically unable',
    '%',
    'Continuous retention among the original households unable to do physical work.',
  ],
  ['bans', 'Three-year bans issued', '', 'Cumulative reentry restrictions following terminations.'],
  ['notices', 'Annual staff notices', '', 'Trailing 12 months of notices. Excludes late fees.'],
  ['tall', 'Physical mix', '%', 'Share of all 185 plots. Change the feature to compare structures.'],
  [
    'deposits',
    'Deposits retained',
    '',
    'Cumulative deposits lost at termination or after incomplete cleanup.',
  ],
];
const extras = { tall: 'Wood >5 ft', pvc: 'Any PVC', open: 'Open sides', compost: 'Compost bins' };
const colors = ['#196648', '#b64e2d'];
export function dateAt(t) {
  if (!t) return 'Start';
  return (
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][(t - 1) % 12] +
    ' ' +
    (2027 + Math.floor((t - 1) / 12))
  );
}
export function fmt(value, unit) {
  if (value == null || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: unit === ' yr' ? 2 : 1 }) + unit;
}
export function createCharts(container, seek) {
  let data,
    tick = 0;
  const panels = charts.map(([id, title, unit, info]) => {
    const el = document.createElement('section');
    el.className = 'chart';
    el.innerHTML = `<div class="row"><h3>${title}</h3>${
      id === 'tall'
        ? '<select aria-label="Physical feature">' +
          Object.entries(extras)
            .map(([k, v]) => '<option value="' + k + '">' + v + '</option>')
            .join('') +
          '</select>'
        : ''
    }</div>
   <div class="values"><strong></strong><strong></strong></div>
   <div class="graph"><canvas aria-label="${title}. ${info}"></canvas><div class="cursor"><i></i><i></i></div><div class="tip" hidden></div></div><p>${info}</p>`;
    container.append(el);
    const graph = el.querySelector('.graph'),
      canvas = el.querySelector('canvas'),
      tip = el.querySelector('.tip'),
      cursor = el.querySelector('.cursor');
    const panel = {
      id,
      unit,
      graph,
      canvas,
      tip,
      cursor,
      labels: el.querySelectorAll('strong'),
      dots: cursor.querySelectorAll('i'),
    };
    const select = el.querySelector('select');
    if (select)
      select.onchange = () => {
        panel.id = select.value;
        render(panel);
      };
    function target(e) {
      return Math.min(
        120,
        Math.max(0, Math.round(((e.clientX - graph.getBoundingClientRect().left - 31) / panel.w) * 120)),
      );
    }
    graph.onpointermove = (e) => {
      if (!data) return;
      const t = target(e);
      tip.innerHTML =
        '<b>' +
        dateAt(t) +
        ' · p10 / p50 / p90</b>' +
        data
          .map(
            (world, i) =>
              '<div>' +
              (i ? 'After' : 'Before') +
              ' · ' +
              world[panel.id][t].map((v) => fmt(v, unit)).join(' / ') +
              '</div>',
          )
          .join('');
      tip.hidden = false;
      tip.style.left =
        Math.min(
          graph.clientWidth - tip.offsetWidth,
          Math.max(0, e.clientX - graph.getBoundingClientRect().left - tip.offsetWidth / 2),
        ) + 'px';
    };
    graph.onpointerleave = () => (tip.hidden = true);
    graph.onclick = (e) => seek(target(e));
    new ResizeObserver(() => render(panel)).observe(graph);
    return panel;
  });
  function render(p) {
    if (!data) return;
    const { graph, canvas, id } = p,
      W = graph.clientWidth,
      H = graph.clientHeight;
    if (!W || !H) return;
    const r = Math.max(2, devicePixelRatio),
      c = canvas.getContext('2d');
    canvas.width = Math.round(W * r);
    canvas.height = Math.round(H * r);
    c.scale(r, r);
    const w = (p.w = W - 41),
      h = H - 28;
    const peak = Math.max(1, ...data.flatMap((world) => world[id].map((a) => a[2] ?? 0)));
    const step = peak < 10 ? 2 : peak < 45 ? 10 : peak < 150 ? 20 : 50;
    const max =
      p.unit === '%' && id !== 'tall' && id !== 'pvc' && id !== 'compost'
        ? 100
        : Math.ceil(peak / step) * step;
    const X = (i) => 31 + (i * w) / 120,
      Y = (p.Y = (v) => 7 + (1 - v / max) * h);
    c.font = '10.5px -apple-system, Arial, sans-serif';
    c.fillStyle = '#6c7d74';
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    for (const v of [0, max / 2, max]) {
      c.fillText(v + (p.unit === '%' ? '%' : ''), 26, Y(v));
      c.fillStyle = '#e1e6de';
      c.fillRect(31, Y(v), w, 0.8);
      c.fillStyle = '#6c7d74';
    }
    c.textAlign = 'center';
    for (const j of [0, 24, 48, 72, 96, 120]) c.fillText(j === 0 ? 'Start' : 'Y' + j / 12, X(j), H - 7);
    const series = data.map((d) => d[id]);
    for (const [i, values] of series.entries()) {
      const points = values.map((v, j) => [j, v]).filter(([, v]) => v[1] != null);
      if (!points.length) continue;
      c.beginPath();
      for (const [j, v] of points) c.lineTo(X(j), Y(v[0]));
      for (const [j, v] of points.slice().reverse()) c.lineTo(X(j), Y(v[2]));
      c.closePath();
      c.fillStyle = colors[i] + '2b';
      c.fill();
    }
    for (const [i, values] of series.entries()) {
      c.beginPath();
      for (let j = 0; j <= 120; j++) if (values[j][1] != null) c.lineTo(X(j), Y(values[j][1]));
      c.lineJoin = 'round';
      c.lineWidth = 2.25;
      c.strokeStyle = colors[i];
      c.stroke();
    }
    move(p);
  }
  function move(p) {
    if (!data || !p.Y) return;
    p.cursor.style.left = 31 + (p.w * tick) / 120 + 'px';
    for (let j = 0; j < 2; j++) {
      const v = data[j][p.id][tick][1];
      p.labels[j].textContent = fmt(v, p.unit);
      p.dots[j].hidden = v === null;
      p.dots[j].style.top = p.Y(v) - 6 + 'px';
    }
  }
  return {
    set(bands, t) {
      data = bands;
      tick = t;
      panels.forEach(render);
    },
    seek(t) {
      tick = t;
      panels.forEach(move);
    },
  };
}

// The selected trajectory and the cross-seed distribution answer different
// questions. Retain both even for indicators outside the eight fan charts.
const indicators = [
  ['retained', 'Original households retained', '%'],
  ['unable', 'Physically unable retained', '%'],
  ['displaced', 'Displacements to date'],
  ['voluntary', 'Voluntary departures to date'],
  ['queue', 'Waiting applicants'],
  ['wait', 'Median completed wait', ' yr'],
  ['vacancies', 'Vacant plots'],
  ['notices', 'Notices in past 12 months'],
  ['reviews', 'Under review'],
  ['standing', 'Meeting standing indicator'],
  ['fees', 'Late fees assessed to date'],
  ['bans', 'Bans issued to date'],
  ['activeBans', 'Active bans'],
  ['deposits', 'Deposits retained to date'],
  ['tall', 'Wood over 5 ft', '%'],
  ['pvc', 'All PVC', '%'],
  ['open', 'Open side', '%'],
  ['compost', 'Compost bins', '%'],
];
export function indicatorsTable(data, t) {
  return indicators
    .map(([k, name, unit = '']) => {
      const values = [
        ...data.worlds.map((w) => fmt(w.trail[k][t], unit)),
        ...data.bands.map((w) => w[k][t].map((v) => fmt(v, unit)).join(' / ')),
      ];
      return (
        '<tr><th scope="row">' + name + '</th>' + values.map((x) => '<td>' + x + '</td>').join('') + '</tr>'
      );
    })
    .join('');
}
