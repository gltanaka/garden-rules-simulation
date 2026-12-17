// All distances, including pipe diameters and bed depths, are in feet.
// A deterministic seed keeps the garden identical across views and captures.
import * as T from 'three';
import { plots } from './rules-data.mjs';
const PI = Math.PI,
  TAU = PI * 2;
const V = (x, y, z) => new T.Vector3(x, y, z);
const axis = V(0, 1, 0);
const cube = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(1, 1, 1, 10);
const globe = new T.IcosahedronGeometry(1, 1),
  bud = new T.IcosahedronGeometry(1, 0);
const pot = new T.CylinderGeometry(1, 0.73, 1, 24);
const flat = new T.PlaneGeometry();
const ring = new T.TorusGeometry(1, 0.065, 8, 36);
const blade = new T.BufferGeometry();
// Cupped, arching leaf with a raised central vein, its root at local (0,0,0).
const positions = [],
  indices = [],
  colors = [];
for (let i = 0; i <= 6; i++) {
  const t = i / 6,
    w = 0.5 * Math.sin(PI * t) ** 0.75;
  for (let j = -1; j <= 1; j++) {
    positions.push(j * w, Math.sin(t * 2.55) * 0.42 - 0.15 * t + (j === 0 ? 0.17 : 0.03) * w, t);
    const k = (0.52 + 0.47 * t) * (j === 0 ? 1.18 : 1);
    colors.push(k, k, k);
  }
  if (i > 0) for (let j = i * 3; j < i * 3 + 2; j++) indices.push(j - 3, j, j + 1, j - 3, j + 1, j - 2);
}
blade.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
blade.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
blade.setIndex(indices);
blade.computeVertexNormals();

function texture(size, draw, repeat = 1, width = size) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}
function fade(ctx, x, y, rx, ry, rgb, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, 'rgba(' + rgb + ',' + strength + ')');
  grad.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function landscape(scene) {
  let seed = 18347;
  function r(a = 0, b = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + ((b - a) * seed) / 4294967296;
  }
  const pick = (arr) => arr[Math.floor(r(0, arr.length))];
  const lit = (options) => new T.MeshStandardMaterial({ roughness: 0.91, ...options });
  const plain = lit(),
    foliage = lit({ vertexColors: true, side: T.DoubleSide });
  const metal = lit({ roughness: 0.4, metalness: 0.42 });
  const wood = lit({
    map: texture(512, (ctx, n) => {
      ctx.fillStyle = '#ecd6b5';
      ctx.fillRect(0, 0, n, n);
      // Long fibres and occasional knots, along the unit box's x axis.
      for (let i = 0; i < 1500; i++) {
        const x = r(-250, 510),
          y = r(0, n),
          len = r(15, 620);
        ctx.strokeStyle = pick(['#fff5dc44', '#84562d38', '#67442130', '#fff6e944']);
        ctx.lineWidth = r(0.5, 4);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + len * 0.4, y + r(-8, 8), x + len, y + r(-3, 3));
        ctx.stroke();
      }
      for (let i = 0; i < 5; i++) fade(ctx, r(5, 505), r(8, 501), r(4, 12), r(7, 24), '71,39,18', 0.7);
    }),
  });
  function earth(type, repeat) {
    const grass = type === 'grass',
      soil = type === 'soil';
    const base = grass ? '#8c974d' : soil ? '#4f3828' : '#c69c71';
    const flecks = grass
      ? ['#d5c477', '#b1b856', '#627838', '#556533']
      : soil
        ? ['#2a1d18', '#936342', '#302315', '#c59466']
        : ['#785032', '#a06c40', '#fff3be', '#f2c48a', '#905d3b'];
    return lit({
      map: texture(
        1024,
        (ctx, n) => {
          ctx.fillStyle = base;
          ctx.fillRect(0, 0, n, n);
          for (let i = 0; i < 420; i++) {
            fade(
              ctx,
              r(0, n),
              r(0, n),
              r(4, 110),
              r(4, 100),
              pick(['66,48,21', '255,235,166']),
              r(0.03, 0.23),
            );
          }
          for (let i = 0; i < 92000; i++) {
            ctx.strokeStyle = pick(flecks);
            ctx.globalAlpha = r(0.18, 0.78);
            const a = r(0, TAU),
              l = r(1, soil ? 8 : 14),
              x = r(0, n),
              y = r(0, n);
            ctx.lineWidth = r(0.6, grass ? 2.5 : 4);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
            ctx.stroke();
          }
        },
        repeat,
      ),
    });
  }
  const mulch = earth('mulch', 3.5),
    soil = earth('soil', 1),
    grass = earth('grass', 26);
  const ao = new T.MeshBasicMaterial({
    map: texture(128, (c) => fade(c, 64, 64, 64, 64, '28,15,6', 0.77)),
    transparent: true,
    depthWrite: false,
  });
  const groups = {};
  for (const key of ['common', 'before', 'after', 'guides', 'h3', 'h5', 'h7']) {
    groups[key] = new T.Group();
    scene.add(groups[key]);
  }
  let layer = 'common';
  const batches = new Map(),
    transform = new T.Object3D();
  function put(geo, mat, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const key = layer + '-' + geo.id + '-' + mat.id;
    if (!batches.has(key)) batches.set(key, { layer, geo, mat, matrices: [], colors: [] });
    const batch = batches.get(key);
    transform.position.set(x, y, z);
    if (rx?.isQuaternion) transform.quaternion.copy(rx);
    else transform.rotation.set(rx, ry, rz, 'YXZ');
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batch.matrices.push(transform.matrix.clone());
    batch.colors.push(new T.Color(color));
  }
  const box = (x, y, z, w, h, d, c, m = plain, angle = 0) => put(cube, m, c, x, y, z, w, h, d, 0, angle);
  const board = (x, y, z, w, h, d, c = pick(['#d4a071', '#daa87d', '#c38f64', '#e1ad82']), angle = 0) =>
    box(x, y, z, w, h, d, c, wood, angle);
  const post = (x, y, z, w, h, d = w, c = '#c99769') =>
    put(cube, wood, c, x, y, z, h, w, d, 0, 0, PI / 2);
  const ball = (x, y, z, w, h, d, c, geo = globe) => put(geo, plain, c, x, y, z, w, h, d, 0, r(0, TAU));
  const cyl = (x, y, z, rad, h, c, m = plain) => put(rod, m, c, x, y, z, rad, h, rad);
  function line(x, y, z, X, Y, Z, rad, c, m = plain, square = false) {
    const dir = V(X - x, Y - y, Z - z),
      len = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(axis, dir.normalize());
    put(square ? cube : rod, m, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, rad, len, rad, q);
  }
  const shade = (x, y, z, w, d) => put(flat, ao, 0xffffff, x, y, z, w, d, 1, -PI / 2);
  const leaf = (x, y, z, w, len, a, tilt, c, roll = 0) =>
    put(blade, foliage, c, x, y, z, w, len, len, tilt, a, roll);
  const green = ['#457728', '#58932a', '#87ac37', '#a4bc3a', '#68972e', '#38762b'];
  const sage = ['#628947', '#709e65', '#87a855', '#4b814a', '#80a348'];
  const wine = ['#77303c', '#954647', '#773646', '#5f2739'];
  const dark = ['#1f5522', '#37662b', '#518129', '#437321', '#689128'];
  const reds = ['#d93213', '#fa5320', '#ed3f12', '#ff941d'];
  function rosette(x, y, z, s, palette = green) {
    shade(x, y + 0.016, z, s * 2.6, s * 2.6);
    for (let i = 0; i < 18; i++) {
      const t = i / 18,
        l = s * r(0.75, 1.13) * (1 - t * 0.48);
      leaf(
        x,
        y + 0.03 + t * 0.12,
        z,
        l * r(0.55, 0.88),
        l,
        i * 2.4 + r(-0.2, 0.2),
        0.02 - t * 1.39,
        pick(palette),
        r(-0.38, 0.38),
      );
    }
  }
  function herbs(x, y, z, s) {
    shade(x, y + 0.013, z, s * 2, s * 2);
    for (let i = 0; i < 25; i++) {
      const a = r(0, TAU);
      leaf(
        x + r(-0.16, 0.16),
        y,
        z + r(-0.16, 0.16),
        s * r(0.055, 0.13),
        s * r(0.65, 1.4),
        a,
        r(-1.36, -0.3),
        pick(sage),
      );
    }
  }
  function flower(x, y, z, h, s, petals) {
    const X = x + r(-0.17, 0.17),
      Z = z + r(-0.14, 0.14);
    line(x, y, z, X, y + h, Z, s * 0.077, '#587322');
    for (let i = 1; i < 7; i++)
      leaf(
        x + ((X - x) * i) / 7,
        y + (h * i) / 8,
        z + ((Z - z) * i) / 7,
        s * 0.8,
        s * 1.25,
        i * 2.41,
        r(-0.64, 0.1),
        pick(green),
      );
    const rot = r(-0.75, 0.75),
      incline = r(0.32, 1);
    const q = new T.Quaternion().setFromEuler(new T.Euler(-incline, rot, 0, 'YXZ'));
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * TAU;
      const point = V(Math.sin(a) * s * 0.68, Math.cos(a) * s * 0.68, 0).applyQuaternion(q);
      const turn = q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -a));
      put(
        bud,
        plain,
        petals,
        X + point.x,
        y + h + point.y,
        Z + point.z,
        s * 0.21,
        s * 0.52,
        s * 0.14,
        turn,
      );
    }
    put(globe, plain, '#562d10', X, y + h, Z, s * 0.49, s * 0.49, s * 0.23, q);
  }
  function vine(x, z, h, fruit = true, lean = 0) {
    const n = Math.ceil(h * 2.4);
    let px = x,
      py = 0.6,
      pz = z;
    shade(x, 0.69, z, 2, 2);
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        X = x + Math.sin(i * 1.6 + x * 0.81) * 0.23,
        Y = 0.65 + (h - 0.65) * t,
        Z = z + Math.cos(i * 1.3) * 0.14 + t * lean;
      line(px, py, pz, X, Y, Z, 0.028, '#497329');
      px = X;
      py = Y;
      pz = Z;
      const a = i * 2.41;
      for (let j = 0; j < 5; j++) {
        const k = a + j * 1.23,
          len = r(0.36, 0.85);
        leaf(X, Y, Z, len * 0.52, len, k, r(-0.6, 0.42), pick(green), r(-0.25, 0.25));
        leaf(
          X + Math.sin(k) * len * 0.44,
          Y + 0.09,
          Z + Math.cos(k) * len * 0.44,
          len * 0.33,
          len * 0.58,
          k + 0.83,
          0.13,
          pick(dark),
        );
      }
      if (fruit && i % 3 === 2) {
        for (let j = 0; j < (i % 2 ? 3 : 2); j++) {
          const dx = X + Math.sin(a + j) * 0.26,
            dz = Z + 0.39 + Math.cos(a + j) * 0.19,
            dy = Y - 0.12 * j;
          ball(dx, dy, dz, 0.138, 0.126, 0.138, pick(reds));
          ball(dx, dy + 0.112, dz, 0.081, 0.036, 0.098, '#4c7426', bud);
        }
      }
    }
  }
  function container(x, z, s) {
    shade(x, 0.028, z, s * 3.2, s * 3.2);
    put(pot, plain, '#bd6239', x, s * 0.66, z, s, s * 1.3, s);
    cyl(x, s * 1.23, z, s * 1.07, s * 0.25, '#d77b4f');
    cyl(x, s * 1.37, z, s * 0.92, 0.05, '#513628');
  }
  function potted(x, z, tree) {
    const s = tree ? 0.92 : 0.66;
    container(x, z, s);
    cyl(x, 2, z, tree ? 0.113 : 0.054, 2.6, '#704220');
    if (tree) {
      cyl(x, 3.9, z, 0.046, 1.3, '#704220');
      for (let j = 0; j < 12; j++) leaf(x, 4.24, z, 0.25, 0.58, 2.4 * j, -0.31, pick(green));
    }
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        dx = Math.sin(a) * r(0.32, tree ? 1.05 : 0.76),
        dz = Math.cos(a) * r(0.3, tree ? 1 : 0.7);
      const y = tree ? r(3.15, 4.46) : r(1.45, 2.95);
      line(x, y - 0.95, z, x + dx, y, z + dz, 0.034, '#76542d');
      for (let j = 0; j < 18; j++) {
        const yy = y + r(-0.26, 0.14);
        leaf(
          x + dx + r(-0.18, 0.18),
          yy,
          z + dz + r(-0.18, 0.18),
          0.23,
          0.49,
          j * 2.4,
          r(-0.52, 0.45),
          pick(dark),
        );
      }
      for (let j = 0; j < (tree ? 1 : 8); j++) {
        const rad = tree ? 0.145 : 0.067;
        ball(
          x + dx * 1.23 + r(-0.16, 0.16),
          y + r(-0.27, 0.03),
          z + dz * 1.25,
          rad,
          rad,
          rad,
          tree ? '#ffc32f' : '#442951',
        );
      }
    }
    if (tree) leaf(x, 4.55, z, 0.23, 0.445, 0, -PI / 2, '#86ac38');
  }

  // Soil, rows, two courses of cedar, inside stakes and fasteners.
  function bed(x, z, w, d) {
    shade(x, 0.018, z, w + 2.5, d + 2.5);
    box(x, 0.32, z, w - 0.18, 0.64, d - 0.18, '#fff9ec', soil);
    for (const side of [-1, 1]) {
      for (const y of [0.182, 0.54]) {
        board(x, y, z + side * (d / 2 - 0.06), w, 0.342, 0.115);
        board(x + side * (w / 2 - 0.06), y, z, d - 0.21, 0.342, 0.115, undefined, PI / 2);
      }
      for (const end of [-1, 1]) {
        post(x + end * (w / 2 - 0.21), 0.42, z + side * (d / 2 - 0.21), 0.205, 0.84);
        for (const y of [0.18, 0.54])
          ball(x + end * (w / 2 - 0.21), y, z + (side * d) / 2, 0.033, 0.033, 0.016, '#484237', bud);
      }
    }
    for (let i = 0; i < w * d * 2; i++) {
      const xx = x + r(-0.44, 0.44) * w,
        zz = z + r(-0.44, 0.44) * d;
      ball(xx, 0.64, zz, 0.09, 0.048, 0.08, pick(['#674629', '#896041', '#39261a']), bud);
    }
  }
  function rows(x, z, w, d, type) {
    bed(x, z, w, d);
    const nx = Math.max(1, Math.floor(w / 1.45)),
      nz = Math.max(1, Math.floor(d / 1.48));
    for (let i = 0; i < nx; i++) {
      const xx = x - w * 0.5 + ((i + 0.5) * w) / nx;
      box(xx, 0.65, z, (w / nx) * 0.75, 0.047, d - 0.45, '#e3c8a8', soil);
      for (let j = 0; j < nz; j++) {
        const zz = z - d * 0.5 + ((j + 0.5) * d) / nz;
        const t = (i + type) % 6;
        if (t === 1) herbs(xx, 0.68, zz, 1.1);
        else if (t === 4) {
          for (let k = 0; k < 5; k++)
            flower(
              xx + r(-0.46, 0.46),
              0.68,
              zz + r(-0.46, 0.46),
              r(0.56, 1.22),
              0.195,
              pick(['#ff9813', '#fff6d8', '#fc701e', '#ffcb14']),
            );
        } else rosette(xx, 0.68, zz, r(0.85, 1.17), t === 3 ? sage : t === 5 ? wine : green);
      }
    }
  }
  function trellis(p) {
    const x = p.x,
      z = p.z - 2,
      h = p.height;
    bed(x, z, 9.4, 4.5);
    for (let i = -3; i <= 3; i++) {
      rosette(x + i * 1.21, 0.66, z + 1.48, 0.62, i % 3 ? green : sage);
      herbs(x + i * 1.21, 0.66, z - 1.52, 0.62);
    }
    const timber = '#e1ad7a';
    if (h === 4) {
      for (const side of [-1, 1]) {
        for (let i = -3; i <= 3; i++) {
          const xx = x + i * 1.21;
          line(xx, 0.01, z + side * 1.94, xx, 3.92, z, 0.13, timber, wood, true);
        }
        for (let i = 0; i < 5; i++) {
          const y = 1 + i * 0.66;
          board(x, y, z + side * (1 - y / 4) * 1.94, 7.9, 0.083, 0.083);
        }
      }
      board(x, 3.915, z, 8.3, 0.17, 0.19);
      for (let i = -3; i <= 3; i++) vine(x + i * 1.15, z + 1.3, 3.65, false, -1.35);
    } else if (p.id === 'A1' || p.id === 'A2') {
      const arbor = h === 8;
      for (const off of arbor ? [-1.22, 1.22] : [0]) {
        for (const side of [-1, 1]) {
          post(x + side * 3.68, h / 2, z + off, 0.29, h);
          line(
            x + side * 3.68,
            h - 1.65,
            z + off,
            x + side * 2.39,
            h - 0.37,
            z + off,
            0.188,
            timber,
            wood,
            true,
          );
        }
        board(x, h - 0.36, z + off, 8.55, 0.32, 0.21);
        board(x, 1, z + off, 7.55, 0.15, 0.16);
        for (let i = -4; i <= 4; i++)
          post(x + i * 0.78, h / 2 + 0.32, z + off, 0.094, h - 1.14, 0.107, '#dda572');
        for (let i = 1.72; i < h - 0.52; i += 0.79) board(x, i, z + off + 0.08, 7.45, 0.094, 0.086);
      }
      if (arbor)
        for (let i = -5; i <= 5; i++) board(x + i * 0.79, 7.9, z, 3.62, 0.2, 0.175, timber, PI / 2);
      for (let i = -3; i <= 3; i++) vine(x + i * 1.07, z + (arbor ? 1.08 : 0), r(h * 0.48, h - 0.28));
      if (arbor) for (let i = -3; i <= 3; i += 2) vine(x + i * 1.04, z - 1.2, r(4, 7.6));
    } else {
      const pipe = '#157152',
        joint = '#268963';
      for (const offset of [-3.8, 0, 3.8]) {
        cyl(x + offset, (h - 0.1) / 2, z, 0.088, h - 0.1, pipe);
        for (const y of [0.85, h - 0.135]) cyl(x + offset, y, z, 0.128, 0.27, joint);
        ball(x + offset, h - 0.132, z, 0.128, 0.13, 0.128, joint);
      }
      for (const y of [h - 0.13, 0.87]) {
        line(x - 3.8, y, z, x + 3.8, y, z, 0.09, pipe);
        for (const offset of [-3.68, 0, 3.68])
          line(x + offset - 0.158, y, z, x + offset + 0.158, y, z, 0.117, joint);
      }
      for (let i = -4; i <= 4; i++)
        line(x + i * 0.79, 0.85, z, x + i * 0.79, h - 0.12, z, 0.026, '#ebd7ad');
      for (let i = 1.68; i < h - 0.45; i += 0.84) line(x - 3.8, i, z, x + 3.8, i, z, 0.025, '#d6ba88');
      for (let i = -3; i <= 3; i++) vine(x + i * 1.07, z, r(h * 0.42, h - 0.46));
    }
  }
  function fence(x, z, X, Z, height, spacing, wire = false) {
    const len = Math.hypot(X - x, Z - z),
      angle = Math.atan2(z - Z, X - x),
      n = Math.ceil(len / spacing);
    const color = wire ? '#a87e5b' : '#d8ab78';
    for (let i = 0; i <= n; i++) {
      const px = x + ((X - x) * i) / n,
        pz = z + ((Z - z) * i) / n;
      post(px, height / 2, pz, wire ? 0.27 : 0.165, height, wire ? 0.27 : 0.165, color);
      shade(px, 0.018, pz, 1.4, 1.4);
    }
    for (const f of [0.22, 0.88])
      board((x + X) / 2, height * f, (z + Z) / 2, len, 0.148, 0.119, color, angle);
    if (wire) {
      for (let i = 0.48; i < len; i += 0.54)
        cyl(
          x + ((X - x) * i) / len,
          height * 0.46,
          z + ((Z - z) * i) / len,
          0.011,
          height * 0.85,
          '#5f5947',
        );
      for (let i = 0.36; i < height * 0.88; i += 0.54) line(x, i, z, X, i, Z, 0.012, '#564f3f');
    }
  }
  function showcase() {
    for (const s of [-1, 1]) fence(s * 4.88, 2.13, s * 4.88, 17.87, 2.03, 0.8);
    fence(-4.88, 17.87, 4.88, 17.87, 2.03, 0.8);
    layer = 'before';
    fence(-4.88, 2.13, 4.88, 2.13, 2.03, 0.8);
    shade(-2.4, 0.018, 4.62, 5, 4.8);
    box(-2.4, 1.46, 4.62, 2.66, 2.92, 2.36, '#3e4c35');
    for (let i = 0; i < 8; i++) box(-2.4, 0.18 + i * 0.35, 4.62, 2.79, 0.235, 2.49, '#54704d');
    box(-2.4, 2.97, 4.62, 2.88, 0.18, 2.58, '#283828');
    box(-2.4, 3.12, 4.62, 0.72, 0.15, 0.19, '#283828');
    layer = 'after';
    ghost(-2.4, 4.62, 2.9, 2.63, 0, 3.2, '#ff392d', 0.22);
    const access = new T.MeshBasicMaterial({ color: '#b2f88f' });
    for (let x = -4.38; x < 4.8; x += 1) box(x, 0.033, 2.15, 0.69, 0.018, 0.1, 'white', access);
    layer = 'common';
    for (const x of [1.34, 4.04]) for (const z of [4, 5.12]) post(x, 0.7, z, 0.19, 1.4);
    for (let i = 0; i < 5; i++) board(2.69, 1.44, 3.9 + i * 0.33, 3.73, 0.16, 0.298);
    for (const x of [1.34, 4.04]) post(x, 2.04, 5.17, 0.14, 1.65);
    for (let i = 0; i < 3; i++) board(2.69, 1.94 + i * 0.37, 5.24, 3.73, 0.31, 0.139);
    shade(2.7, 0.015, 4.6, 5, 3);
    rows(-2.29, 11.55, 3.93, 9.99, 3);
    rows(2.29, 11.55, 3.93, 9.99, 0);
  }
  function ghost(x, z, w, d, lo, hi, c, opacity = 0.19) {
    const mat = new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    });
    const edge = new T.MeshBasicMaterial({ color: c });
    box(x, (lo + hi) / 2, z, w, hi - lo, d, 'white', mat);
    for (const y of [lo, hi]) {
      for (const sign of [-1, 1]) {
        box(x, y, z + (sign * d) / 2, w, 0.053, 0.053, 'white', edge);
        box(x + (sign * w) / 2, y, z, 0.053, 0.053, d, 'white', edge);
      }
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        box(x + (sx * w) / 2, (lo + hi) / 2, z + (sz * d) / 2, 0.052, hi - lo, 0.052, 'white', edge);
  }
  function tap(x, z) {
    const brass = '#e0ac53';
    cyl(x, 1.38, z, 0.094, 2.76, '#7b807a', metal);
    line(x - 0.53, 2.57, z, x + 0.53, 2.57, z, 0.081, brass, metal);
    for (const dx of [-0.48, 0.48]) {
      cyl(x + dx, 2.5, z, 0.114, 0.49, brass, metal);
      cyl(x + dx, 2.85, z, 0.046, 0.28, '#878b88', metal);
      box(x + dx, 3, z, 0.42, 0.074, 0.095, '#c74528');
    }
    line(x, 2.13, z, x, 2.13, z + 0.67, 0.065, '#6e7968', metal);
    for (let i = 0; i < 6; i++)
      put(
        ring,
        plain,
        i % 2 ? '#285c44' : '#336e4f',
        x + 0.04 * Math.cos(i),
        1.29,
        z + 0.12 + i * 0.092,
        0.72 + 0.034 * Math.sin(i),
        0.86,
        0.78,
      );
    line(x + 0.03, 0.45, z + 0.6, x + 0.88, 0.38, z + 0.45, 0.049, '#285c44');
    line(x + 0.86, 0.38, z + 0.45, x + 1.18, 0.22, z + 0.4, 0.067, brass, metal);
    line(x - 0.48, 2.36, z, x - 0.73, 1.34, z + 0.17, 0.054, '#186149');
    shade(x, 0.02, z, 3, 1.7);
  }

  // Large-scale surround under a separate mulch pad. The aerial, when
  // requested and available, replaces the surrounding lawn only.
  put(flat, grass, 'white', 0, -0.06, 0, 552.96, 552.96, 1, -PI / 2);
  box(0, -0.2, 0, 44, 0.4, 46, 'white', mulch);
  for (let i = 0; i < 1500; i++) {
    const x = r(-22, 22),
      z = r(-23, 23);
    if (Math.abs(x) < 17 && Math.abs(z) < 18 && Math.abs(z) > 2) continue;
    put(
      bud,
      plain,
      pick(['#ae845c', '#dcb584', '#835633', '#e1b383']),
      x,
      0.012,
      z,
      r(0.049, 0.19),
      0.026,
      0.044,
      0,
      r(0, PI),
    );
  }
  for (const p of plots) {
    const { x, z, id, height: h } = p;
    if (id === 'A5') {
      showcase();
      continue;
    }
    trellis(p);
    const variant = Number(id[1]);
    rows(x - 2.54, z + 3.94, 4.32, 6.92, variant);
    rows(x + 2.54, z + 3.94, 4.32, 6.92, (variant + 2) % 6);
    const side = variant % 2 === 1 ? -1 : 1;
    rows(x + side * 1.41, z - 6.16, 6.56, 2.61, variant + 2);
    potted(x - side * 3.44, z - 6.04, id === 'A6');
    for (let i = 0; i < 6; i++) {
      const X = x + side * 1.52 + r(-2.4, 2.4);
      flower(
        X,
        0.68,
        z - 6.44 + r(-0.53, 0.56),
        r(2.36, 4.52),
        r(0.33, 0.53),
        pick(['#ffc000', '#ffb30d', '#ffd932']),
      );
    }
    for (const when of ['before', 'after']) {
      layer = when;
      const low = when === 'after' ? 5 : id === 'A2' ? 7 : id === 'A1' || id === 'A3' ? 9 : 3;
      if (low < h)
        ghost(
          x,
          z - 2,
          8.64,
          id === 'A2' ? 3.76 : 1,
          low,
          h,
          when === 'before' ? '#ff3525' : '#ffad09',
          0.235,
        );
    }
    layer = 'common';
  }
  for (const x of [-18.76, 18.76]) for (const z of [-9.34, 9.34]) tap(x, z);
  for (const s of [-1, 1]) {
    fence(-21.64, s * 22.58, 21.64, s * 22.58, 3.45, 6, true);
    for (const k of [-1, 1]) fence(s * 21.64, k * 22.58, s * 21.64, k * 2.69, 3.45, 6, true);
  }
  // The oak canopy has a solid shaded interior and branching sprays
  // around the silhouette, with holes between the leaves for sunlight.
  const spray = lit({
    side: T.DoubleSide,
    alphaTest: 0.49,
    map: texture(256, (ctx, n) => {
      for (let i = 0; i < 220; i++) {
        const a = r(0, TAU),
          d = r(0, 0.44) * n;
        const k = 236 - d * 0.61 + r(-22, 36);
        ctx.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')';
        ctx.beginPath();
        ctx.ellipse(
          n / 2 + d * Math.cos(a),
          n / 2 + d * Math.sin(a),
          r(8, 20),
          r(3, 9),
          a + r(-1.1, 1.1),
          0,
          TAU,
        );
        ctx.fill();
      }
    }),
  });
  const trees = [];
  function treeLayer(x, z, h) {
    layer = 'tree' + trees.length;
    const tree = new T.Group();
    tree.userData = { x, z, h };
    trees.push(tree);
    groups[layer] = tree;
    scene.add(tree);
  }
  function oak(x, z, s) {
    treeLayer(x, z, 18 * s);
    const bark = '#705039';
    shade(x, 0.018, z, 15 * s, 13 * s);
    line(x, 0, z, x + 0.46 * s, 6.8 * s, z, 0.66 * s, bark, wood);
    for (let j = 0; j < 7; j++) {
      const a = (TAU * j) / 7;
      line(
        x + 0.2 * s,
        r(0.68, 1.4) * s,
        z,
        x + Math.cos(a) * 1.6 * s,
        -0.2,
        z + Math.sin(a) * 1.6 * s,
        0.29 * s,
        bark,
        wood,
      );
    }
    for (let b = 0; b < 10; b++) {
      const a = b * 2.4,
        len = r(3, 7.3) * s,
        X = x + Math.cos(a) * len,
        Z = z + Math.sin(a) * len,
        Y = r(8.5, 14) * s;
      line(x + 0.4 * s, 4 * s, z, X, Y, Z, 0.28 * s, bark, wood);
      line(X, Y, Z, X + r(-2, 2), Y + 1.4 * s, Z + r(-2, 2), 0.18 * s, bark, wood);
      for (let j = 0; j < 7; j++) {
        const xx = X + r(-2.5, 2.5) * s,
          yy = Y + r(-1, 2.34) * s,
          zz = Z + r(-2.5, 2.5) * s,
          k = r(1.8, 3.6) * s;
        const color = pick(['#476432', '#506f37', '#758c37', '#34542b', '#58762c']);
        ball(xx, yy, zz, k, k * 0.81, k, color, globe);
        for (let i = 0; i < 13; i++) {
          const f = r(-0.8, 1.3),
            theta = i * 2.4,
            R = k * Math.cos(f);
          const cx = xx + Math.cos(theta) * R,
            cy = yy + Math.sin(f) * k * 0.8,
            cz = zz + Math.sin(theta) * R;
          ball(cx, cy, cz, k * 0.31, k * 0.31, k * 0.31, color, bud);
          if (Math.hypot(x, z) < 52) {
            const tint = pick(['#8faf47', '#86b14e', '#adc25d', '#8da948']);
            put(flat, spray, tint, cx, cy + 0.12 * k, cz, k * 1.09, k, 1, -0.6, theta, theta);
            put(flat, spray, tint, cx, cy, cz, k, k, 1, -1.17, theta + 1.5);
          }
        }
      }
    }
  }
  function redwood(x, z, s) {
    treeLayer(x, z, 30 * s);
    cyl(x, 12 * s, z, 0.72 * s, 24 * s, '#7d4832');
    for (let i = 0; i < 95; i++) {
      const a = i * 2.4,
        t = i / 95,
        rad = (1 - t) * 4.7 * s;
      const dx = Math.cos(a) * rad,
        dz = Math.sin(a) * rad,
        y = s * (5 + t * 25);
      const c = pick(['#2d5441', '#385b34', '#254c36', '#466c3e']);
      line(x, y, z, x + dx, y - 1, z + dz, 0.17 * s, '#59432c');
      for (let j = 1; j <= 4; j++)
        ball(
          x + (dx * j) / 4,
          y - j * 0.25,
          z + (dz * j) / 4,
          rad * 0.29 + 0.32,
          s * 1.6,
          rad * 0.29 + 0.32,
          c,
          bud,
        );
    }
  }
  for (let i = 0; i < 42; i++) {
    const a = i * 2.4,
      dist = r(55, 98);
    (i % 3 ? oak : redwood)(Math.cos(a) * dist, Math.sin(a) * dist, r(0.77, 1.63));
  }
  for (const [x, z, s] of [
    [-32, -20, 1],
    [-18, -34, 0.95],
    [6, -39, 1.22],
    [30, -32, 1.2],
    [35, 3, 0.86],
    [-35, 8, 1.22],
    [-25, 33, 0.8],
    [33, 35, 0.7],
  ])
    oak(x, z, s);
  for (const x of [-38, -28, -25, 10, 19, 24, 36]) redwood(x, r(-43, -34), r(0.81, 1.27));
  layer = 'common';
  // A low, irregular shelterbelt prevents gaps at the distant horizon.
  for (let i = 0; i < 310; i++) {
    const a = i * 2.4,
      dist = r(63, 92);
    const x = Math.cos(a) * dist,
      z = Math.sin(a) * dist;
    if (z > 48 && Math.abs(x) < 27) continue;
    ball(x, r(0, 2.6), z, r(3, 7), r(2, 6), r(3, 7), pick(dark), globe);
  }
  for (let i = 0; i < 460; i++) {
    const side = pick([-1, 1]),
      x = r(-28, 28),
      z = side * r(23.16, 29);
    const [xx, zz] = i % 2 ? [x, z] : [z - side * 0.7, x];
    const s = r(0.55, 1.55);
    for (let j = 0; j < 13; j++)
      leaf(
        xx,
        0,
        zz,
        0.22 * s,
        r(0.45, 1.5) * s,
        j * 2.4,
        r(-1.23, 0.06),
        pick(['#859447', '#a4964d', '#6b8132', '#adb14e']),
      );
    if (i % 5 === 0) flower(xx, 0, zz, 1.03 * s, 0.2, pick(['#ffac20', '#ffedb5', '#bd83bf']));
    if (i % 4 === 0)
      ball(xx, 0, zz, 0.69 * s, 0.41 * s, 0.57 * s, pick(['#a39779', '#7c745f', '#6e684f']), bud);
  }

  // Height plates and rulers share the zero datum of the central walkway.
  layer = 'guides';
  const ruler = new T.MeshBasicMaterial({
    map: texture(
      1536,
      (c, n) => {
        c.fillStyle = '#173731';
        c.fillRect(0, 0, 96, n);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 78px Arial';
        for (let i = 0; i <= 32; i++) {
          const y = n - (i * n) / 32;
          c.fillRect(0, y - 4, i % 4 ? 24 : 39, 8);
          if (i % 4 === 0) c.fillText(i / 4, 66, Math.min(n - 6, Math.max(64, y + 25)), 52);
        }
      },
      1,
      96,
    ),
  });
  for (const p of plots) {
    if (!p.height) continue;
    const x = p.x + 4.56,
      z = p.z - 0.43;
    box(x, 4, z, 0.5, 8, 0.5, 'white', ruler);
  }
  for (const [h, color] of [
    [3, '#5de6fb'],
    [5, '#ffe066'],
    [7, '#bda9ff'],
  ]) {
    layer = 'h' + h;
    const plane = new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      forceSinglePass: true,
    });
    const edge = new T.MeshBasicMaterial({ color });
    for (const p of plots) {
      if (!p.height) continue;
      put(flat, plane, 'white', p.x, h, p.z - 2, 9.72, 4.82, 1, -PI / 2);
      for (const sign of [-1, 1]) {
        box(p.x, h, p.z - 2 + sign * 2.41, 9.72, 0.045, 0.04, 'white', edge);
        box(p.x + sign * 4.86, h, p.z - 2, 0.04, 0.045, 4.82, 'white', edge);
      }
    }
  }
  for (const { layer, geo, mat, matrices, colors } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      mesh.setMatrixAt(i, matrices[i]);
      mesh.setColorAt(i, colors[i]);
    }
    mesh.castShadow = mat !== spray && !mat.isMeshBasicMaterial && mat !== grass && mat !== mulch;
    mesh.receiveShadow = !mat.isMeshBasicMaterial;
    if (mat === ao) mesh.renderOrder = -2;
    groups[layer].add(mesh);
  }
  batches.clear();
  return { groups, grass, trees };
}
