import { plots, order, footprint, project, LENSES, LIFE, NAMES, HEIGHT } from './rinconada-plots.mjs';

const tau = Math.PI * 2;
const surface = (w, h) =>
  Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
function poly(c, p, fill, stroke, width = 0.5) {
  c.beginPath();
  c.moveTo(...p[0]);
  for (let j = 1; j < p.length; j++) c.lineTo(...p[j]);
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function dot(c, x, y, rx, ry, fill) {
  c.beginPath();
  c.fillStyle = fill;
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fill();
}
function box(c, x, z, w, d, h, top, left, right, base = 0) {
  const pt = (x, z, y) => {
    const [a, b] = project(x, z);
    return [a, b - y];
  };
  const a = pt(x, z, base + h),
    b = pt(x + w, z, base + h),
    f = pt(x, z + d, base + h),
    e = pt(x + w, z + d, base + h);
  const lower = ([x, y]) => [x, y + h];
  poly(c, [a, f, lower(f), lower(a)], left);
  poly(c, [f, e, lower(e), lower(f)], right);
  poly(c, [a, b, e, f], top);
}
function park(c, photo) {
  let seed = 4391;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const path = (points, color, width) =>
    poly(
      c,
      points.map((p) => project(...p)),
      null,
      color,
      width,
    );
  const tree = (x, z, size, pine) => {
    const [u, v] = project(x, z);
    c.save();
    c.translate(u, v);
    c.scale(size, size);
    dot(c, 4, 0, 10, 4, '#2d4b3b30');
    dot(c, 2, 0, 6, 2, '#1e442f44');
    c.fillStyle = '#745539';
    c.fillRect(-1, -11, 2.2, 11);
    if (pine) {
      for (let j = 0; j < 3; j++) {
        const y = -3 - j * 5,
          r = 7 - j;
        poly(
          c,
          [
            [-r, y],
            [0, y - 14],
            [r, y],
            [0, y + 2],
          ],
          ['#285b44', '#336b4e', '#46815b'][j],
        );
        poly(
          c,
          [
            [-r, y],
            [0, y - 14],
            [-1, y + 1],
          ],
          ['#528c58', '#659953', '#83a950'][j],
        );
      }
    } else {
      const k = Math.floor(rnd() * 3);
      const colors = [
        ['#366a3c', '#5d9144', '#8bb34c', '#b6d168'],
        ['#396944', '#4b8850', '#80a950', '#a1c66c'],
        ['#557232', '#809b39', '#a9bb4b', '#cbd972'],
      ][k];
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          l = i < 9 ? 6 : 3,
          dx = Math.cos(a) * l,
          dy = -10 + Math.sin(a) * l * 0.77 - (i > 8 ? 4 : 0);
        const rad = 3 + rnd() * 2.8;
        dot(c, dx, dy, rad, rad * 0.94, colors[0]);
        dot(c, dx - 0.5, dy - 1.6, rad * 0.89, rad * 0.79, colors[1]);
        if (i > 7 || dx < 0) dot(c, dx - 1, dy - 2.7, rad * 0.7, rad * 0.56, colors[2]);
        if (i > 8) dot(c, dx - 1.8, dy - 3.3, rad * 0.36, rad * 0.34, colors[3]);
      }
    }
    c.restore();
  };
  c.fillStyle = '#c1d49b';
  c.fillRect(-900, -600, 1800, 1200);
  if (photo) {
    c.save();
    c.transform(0.84, -0.48, 0.78, 0.46, 0, 0);
    c.drawImage(photo, -416, -416, 832, 832);
    c.restore();
  } else {
    for (let i = 0; i < 2300; i++) {
      const x = rnd() * 880 - 440,
        y = rnd() * 510 - 255;
      dot(c, x, y, 2 + rnd() * 19, 1 + rnd() * 7, i % 2 ? '#78995413' : '#fffec11d');
    }
    path(
      [
        [-480, -240],
        [-147, -240],
        [-147, 7],
        [-155, 152],
        [-120, 266],
        [295, 266],
      ],
      '#aeb688',
      16,
    );
    path(
      [
        [-480, -240],
        [-147, -240],
        [-147, 7],
        [-155, 152],
        [-120, 266],
        [295, 266],
      ],
      '#f1dfb4',
      13,
    );
    path(
      [
        [-262, 2],
        [-100, 2],
      ],
      '#e7cd9e',
      10,
    );
    path(
      [
        [152, -390],
        [152, 23],
        [163, 270],
      ],
      '#efdaa5',
      9,
    );
    path(
      [
        [-196, -400],
        [-196, 295],
      ],
      '#e8e3ca',
      47,
    );
    path(
      [
        [-196, -400],
        [-196, 295],
      ],
      '#a9afa0',
      41,
    );
    for (let j = -16; j < 18; j++) {
      path(
        [
          [-216, j * 14],
          [-203, j * 14],
        ],
        '#eeeecc',
        0.8,
      );
      if (rnd() < 0.42) {
        box(
          c,
          -215,
          j * 14 + 3,
          13,
          7,
          2.7,
          ['#8daba7', '#fbefe1', '#e29164', '#768597'][j & 3],
          '#535e60',
          '#3a4d53',
        );
        box(c, -212, j * 14 + 3.6, 7, 5.6, 1.8, '#e6e8da', '#8da2a1', '#546b70', 2.7);
      }
    }
    for (let i = 0; i < 4600; i++) {
      const x = rnd() * 756 - 378,
        y = rnd() * 400 - 200;
      dot(c, x, y, 0.4 + rnd() * 1.1, 0.55, i % 2 ? '#87a15f70' : '#f0f3b694');
    }
    const forest = [];
    for (let i = 0; i < 720; i++) {
      const x = rnd() * 700 - 350,
        z = rnd() * 690 - 345;
      const row = footprint[Math.min(19, Math.max(0, Math.round((z + 199) / 21)))];
      if (
        (Math.abs(z) < 244 && x >= row.firstX - 40 && x <= row.lastX + 38) ||
        Math.abs(x + 191) < 28 ||
        (Math.abs(z) < 12 && x < 0) ||
        Math.abs(x - 152) < 12 ||
        Math.abs(x + 150) < 12
      )
        continue;
      forest.push([x, z, 0.4 + 1.15 * rnd(), rnd() < 0.32]);
    }
    forest.sort((a, b) => project(...a)[1] - project(...b)[1]).forEach((args) => tree(...args));
  }
  // Shared cross aisle, garden apron and continuous low perimeter edging.
  for (const r of footprint) {
    const w = r.lastX - r.firstX + 10;
    box(c, r.firstX - 5, r.z - 15.5, w, 31, 1.4, '#b28e5e', '#896846', '#795e40');
  }
  for (const r of footprint) {
    const w = r.lastX - r.firstX + 10;
    box(c, r.firstX - 4, r.z - 14, w - 2, 28, 0.15, '#efd5a4', '#efd5a4', '#efd5a4', 1.32);
    for (let i = 0; i < 200; i++) {
      const [x, y] = project(r.firstX + rnd() * (w - 8), r.z + (rnd() - 0.5) * 23);
      dot(c, x, y - 1, 0.66, 0.4, i % 2 ? '#b9915e63' : '#fff9d3a6');
    }
  }
  for (const r of footprint) {
    for (const x of [r.firstX - 3, r.lastX + 3]) {
      for (const z of [-10, 0, 10]) box(c, x, r.z + z, 1, 1, 4.8, '#edc58a', '#936437', '#71462d');
      for (const h of [2.4, 4.1]) box(c, x, r.z - 10, 1, 20, 0.55, '#ce9967', '#916a48', '#945a32', h);
    }
  }
}
function status(p, lens) {
  if (p.life === 5) return ['#a79b85', false];
  const k =
    lens === 'skyline'
      ? p.kind
      : lens === 'fence'
        ? p.fence + 2 * p.bin
        : lens === 'ambiguity'
          ? p.life === 3
            ? 4
            : p.review
              ? 2
              : p.warning
                ? 1
                : !p.good
                  ? 3
                  : 0
          : p.life;
  return [LENSES[lens][2][k], p.review && (lens === 'lifecycle' || lens === 'ambiguity')];
}
function bed(c, p, lens, variant) {
  const [color, hatch] = status(p, lens);
  const vacant = p.life === 5 || p.life === 3;
  const corners = [
    [-8.6, -9],
    [8.6, -9],
    [8.6, 9],
    [-8.6, 9],
  ].map((a) => project(...a));
  poly(
    c,
    corners.map(([x, y]) => [x + 1.2, y - 0.3]),
    '#57372682',
  );
  box(c, -8.6, -9, 17.2, 18, 2.9, color, '#855432', '#583e27', 1.3);
  const top = corners.map(([x, y]) => [x, y - 4.2]);
  const special = !vacant && (lens !== 'lifecycle' || p.life !== 0);
  box(c, -7.1, -7.6, 14.2, 15.2, 0.38, special ? color : '#604a29', '#a17345', '#aa7e56', 4.2);
  const t = (x, z, h = 0) => {
    const [a, b] = project(x, z);
    return [a, b - 4.7 - h];
  };
  if (!vacant) {
    const foliage = [
      ['#528135', '#92c352'],
      ['#4f8234', '#b4d757'],
      ['#227449', '#64ab4e'],
      ['#467b2f', '#98be3f'],
    ];
    for (let i = 0; i < 3; i++) {
      const [shadow, leaf] = foliage[(variant + i) % 4];
      for (let j = 0; j < 4; j++) {
        const [x, y] = t(5 - i * 4.9, -5.6 + j * 3.7);
        const r = special ? 1.34 : 1.96;
        dot(c, x + 0.52, y, r * 1.23, r * 0.86, special ? '#28483182' : '#2d5426');
        dot(c, x, y - 0.72, r, r * 0.84, special && variant % 2 === 0 ? '#335a34' : shadow);
        dot(c, x - 0.38, y - 1.34, r * 0.81, r * 0.48, leaf);
        if ((variant + j + i * 5) % 5 === 2)
          dot(c, x + 0.53, y - 1.55, 0.78, 0.74, variant % 2 ? '#ff7b35' : '#ffe34c');
      }
    }
    const h = (p.height || HEIGHT[p.kind]) * (lens === 'skyline' ? 1.48 : 1.07);
    const frame = p.kind > 1 ? '#0e6255' : '#935627',
      light = p.kind > 1 ? '#47d594' : '#edbf80';
    for (const x of [-5, 5]) poly(c, [t(x, -6), t(x, -6, h)], null, frame, 1.34);
    for (const x of [-2.5, 0, 2.5]) poly(c, [t(x, -6), t(x, -6, h)], null, light, 0.43);
    for (const H of [h * 0.52, h]) poly(c, [t(-5.5, -6, H), t(5.5, -6, H)], null, light, 1.06);
    if (p.bin) {
      const [x, y] = t(4, 5);
      dot(c, x, y - 1, 2.05, 1.8, '#342619');
      dot(c, x, y - 2, 1.7, 1, '#eca153');
    }
    const rails = [
      [
        [-8, -8],
        [8, -8],
      ],
      [
        [8, -8],
        [8, 8],
      ],
      [
        [-8, -8],
        [-8, 8],
      ],
    ];
    if (p.fence)
      rails.push([
        [-8, 8],
        [8, 8],
      ]);
    for (const [a, b] of rails) {
      poly(c, [t(...a, 1.5), t(...b, 1.5)], null, p.fence ? '#f0c384' : '#ffe7aaae', p.fence ? 0.83 : 0.52);
      poly(c, [t(...a), t(...a, 2.2)], null, '#805929', 0.8);
    }
    if (hatch) {
      c.save();
      poly(c, top, '#ffbe3577');
      c.clip();
      for (let j = -25; j < 21; j += 3.8)
        poly(
          c,
          [
            [j, -14],
            [j - 9, 5],
          ],
          null,
          '#a96419',
          1.35,
        );
      c.restore();
    }
    if (special) poly(c, [...top, top[0]], null, color, 1.64);
    if (p.senior || p.unable) {
      const [x, y] = t(-5, 5, 2);
      dot(c, x, y, 2.15, 2.15, '#284c46');
      dot(c, x, y, 1.48, 1.48, 'white');
      if (p.unable) dot(c, x, y, 0.86, 0.86, '#534195');
    }
  }
}
export function decode(code) {
  return {
    life: code & 7,
    kind: (code >> 3) & 3,
    fence: (code >> 5) & 1,
    bin: (code >> 6) & 1,
    senior: !!(code & 128),
    unable: !!(code & 256),
    good: !(code & 512),
    review: !!(code & 1024),
    warning: !!(code & 2048),
    height: (code >> 12) & 15,
    original: !!(code & 65536),
    notices: (code >> 17) & 15,
    household: code >>> 21,
  };
}
export const describe = (p) =>
  p.life === 5
    ? 'Vacant'
    : p.life === 3
      ? 'Displaced'
      : LIFE[p.life] + ' · ' + p.height + ' ft ' + (p.kind > 1 ? 'PVC' : 'wood');
export function createMaps(canvases, onPick) {
  let playing = false,
    pulse = 0,
    worlds,
    tick = 0,
    lens = 'lifecycle',
    hover = -1,
    photo = null,
    zoom = 1,
    dx = 0,
    dy = 0,
    drag;
  const sprites = new Map();
  const views = canvases.map((canvas, side) => ({
    canvas,
    side,
    c: canvas.getContext('2d', { alpha: false }),
    back: null,
  }));
  function resize() {
    sprites.clear();
    for (const v of views) {
      const { width: w, height: h } = v.canvas.getBoundingClientRect();
      const d = Math.max(1.5, Math.min(window.devicePixelRatio || 1, 2.5));
      v.w = w;
      v.h = h;
      v.d = d;
      v.canvas.width = Math.round(w * d);
      v.canvas.height = Math.round(h * d);
      v.scale = Math.min(w / 548, (h - 18) / 279) * zoom;
      v.ox = w * (0.5 + dx);
      v.oy = h * (0.53 + dy);
      if (v.side === 1 && views[0].w === w && views[0].h === h) {
        v.back = views[0].back;
        continue;
      }
      v.back = surface(v.canvas.width, v.canvas.height);
      const bg = v.back.getContext('2d');
      bg.setTransform(v.scale * d, 0, 0, v.scale * d, v.ox * d, v.oy * d);
      park(bg, photo);
    }
    draw();
  }
  function draw() {
    if (!worlds) return;
    for (const v of views) {
      if (!v.back) continue;
      const { c, scale, d, ox, oy } = v,
        s = d * scale,
        states = worlds[v.side].states;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(v.back, 0, 0);
      c.setTransform(s, 0, 0, s, ox * d, oy * d);
      for (const plot of order) {
        const code = states[tick * 185 + plot.index],
          variant = plot.index % 7;
        const [x, y] = project(plot.x, plot.z);
        const key = (code & 65535) * 8 + variant;
        let tile = sprites.get(key);
        if (!tile) {
          const ratio = zoom > 1.7 ? 4 : 2.5;
          tile = surface(36 * ratio, 32 * ratio);
          const g = tile.getContext('2d');
          g.setTransform(ratio, 0, 0, ratio, 18 * ratio, 22 * ratio);
          bed(g, decode(code), lens, variant);
          sprites.set(key, tile);
        }
        c.drawImage(tile, x - 18, y - 22, 36, 32);
        if ((code & 7) === 3) {
          if (playing) dot(c, x, y - 7, 7 + pulse, 7 + pulse, '#ed002849');
          dot(c, x, y - 7, 5.5, 5.5, '#c71946');
          dot(c, x, y - 7, 3, 3, '#fff8e6');
        }
      }
      if (hover >= 0) {
        const { x, z } = plots[hover];
        const outline = [
          [-9, -9],
          [9, -9],
          [9, 9],
          [-9, 9],
          [-9, -9],
        ].map(([a, b]) => {
          const [u, v] = project(x + a, z + b);
          return [u, v - 4];
        });
        poly(c, outline, '#fff4a14a', '#17362d', 3.4);
        poly(c, outline, null, 'white', 2);
      }
    }
  }
  let panning = false;
  function requestPan() {
    if (panning) return;
    panning = true;
    requestAnimationFrame(() => {
      resize();
      panning = false;
    });
  }
  function pos(v, e) {
    const r = v.canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    const u = (x - v.ox) / v.scale,
      b = (y - v.oy) / v.scale + 4;
    const east = (0.46 * u - 0.78 * b) / 0.7608,
      south = (0.48 * u + 0.84 * b) / 0.7608;
    const index = plots.findIndex((p) => Math.abs(p.x - east) < 9.5 && Math.abs(p.z - south) < 10.2);
    return { index, x, y };
  }
  function tip(v, index, x, y) {
    const el = v.canvas.nextElementSibling;
    el.hidden = index < 0;
    if (index >= 0) {
      const p = decode(worlds[v.side].states[tick * 185 + index]);
      el.textContent = plots[index].id + ' · ' + describe(p);
      el.style.left = Math.max(5, Math.min(v.w - el.offsetWidth - 5, x + 12)) + 'px';
      el.style.top = (y < 52 ? y + 16 : y - 42) + 'px';
    }
  }
  for (const v of views) {
    const a = v.canvas;
    a.onpointerdown = (e) => {
      drag = { x: e.clientX, y: e.clientY, dx, dy };
      a.setPointerCapture(e.pointerId);
    };
    a.onpointermove = (e) => {
      if (!worlds) return;
      if (drag && zoom > 1) {
        dx = Math.min(0.45 * zoom, Math.max(-0.45 * zoom, drag.dx + (e.clientX - drag.x) / v.w));
        dy = Math.min(0.45 * zoom, Math.max(-0.45 * zoom, drag.dy + (e.clientY - drag.y) / v.h));
        requestPan();
        return;
      }
      const { index, x, y } = pos(v, e);
      a.style.cursor = index >= 0 ? 'pointer' : zoom > 1 ? 'grab' : 'default';
      if (index !== hover) {
        hover = index;
        draw();
      }
      tip(v, index, x, y);
    };
    a.onpointerup = (e) => {
      if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) {
        const { index } = pos(v, e);
        if (index >= 0 && worlds) onPick(index);
      }
      drag = null;
    };
    a.onpointercancel = () => (drag = null);
    a.onpointerleave = () => {
      hover = -1;
      tip(v, -1);
      draw();
    };
  }
  function animate(now) {
    if (!playing) return;
    pulse = 1.5 + 1.5 * Math.cos(now * 0.018);
    draw();
    requestAnimationFrame(animate);
  }
  const observer = new ResizeObserver(resize);
  for (const v of views) observer.observe(v.canvas);
  return {
    set(data, time, mode) {
      if (mode !== lens) {
        lens = mode;
        sprites.clear();
      }
      if (worlds !== data) {
        worlds = data;
        hover = -1;
        sprites.clear();
      }
      tick = time;
      for (const v of views) tip(v, -1);
      draw();
    },
    playing(enabled) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (enabled && !playing) requestAnimationFrame(animate);
      playing = enabled;
      if (!enabled) draw();
    },
    zoom(dir) {
      zoom = dir === 0 ? 1 : Math.min(3, Math.max(1, zoom + dir * 0.5));
      if (zoom === 1) dx = dy = 0;
      resize();
      return zoom;
    },
    aerial(img) {
      photo = img;
      resize();
    },
    resize,
  };
}
