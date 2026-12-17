#!/usr/bin/env node
/** Capture live simulator states or check the GitHub Pages hub using Node 22.4+ and Chrome. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(dirname(HERE));
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const checkHub = process.argv.includes('--check-hub');
const previewOnly = process.argv.includes('--preview-only');
const views = [
  ['strict', 5, 'lifecycle', 'simcity-year5-strict-vs-adopted.png'],
  ['strict', 10, 'lifecycle', 'simcity-year10-strict-vs-adopted.png'],
  ['clarified', 10, 'lifecycle', 'simcity-year10-clarified-vs-adopted.png'],
  ['strict', 10, 'skyline', 'simcity-skyline-lens.png'],
];

const mime = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

function localServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const path = decodeURIComponent(url.pathname).replace(/^\/garden-rules-simulation(?=\/)/, '');
      if (path === '/visualization/simcity-renders/preview.html') {
        res.writeHead(200, {'Content-Type': 'text/html'}).end(
          '<!doctype html><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><div hidden></div>');
        return;
      }
      if (!path.startsWith('/visualization/') && !path.startsWith('/comparison/')) {
        res.writeHead(404).end();
        return;
      }
      const name = await realpath(resolve(ROOT, '.' + path + (path.endsWith('/') ? 'index.html' : '')));
      if (!['visualization', 'comparison'].some(dir => name.startsWith(join(ROOT, dir) + sep)) || name.slice(ROOT.length).split(sep).some(p => p.startsWith('.'))) {
        res.writeHead(403).end();
        return;
      }
      const data = await readFile(name);
      res.writeHead(200, {'Content-Type': mime[extname(name)] || 'application/octet-stream'}).end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
}

async function connect(profile, chrome) {
  for (let i = 0; i < 150; i++) {
    if (chrome.exitCode !== null || chrome.signalCode) throw Error('Chrome exited during startup');
    const port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0];
    if (port) {
      const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
      const page = targets.find(t => t.type === 'page');
      if (page) {
        const socket = new WebSocket(page.webSocketDebuggerUrl);
        await once(socket, 'open', {signal: AbortSignal.timeout(10000)});
        return socket;
      }
    }
    await sleep(100);
  }
  throw Error('Timed out connecting to headless Chrome');
}

function protocol(socket) {
  let serial = 0;
  const pending = new Map();
  socket.onmessage = ({data}) => {
    const msg = JSON.parse(data);
    if (msg.method === 'Runtime.exceptionThrown') {
      console.error(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  socket.onclose = () => {
    for (const done of pending.values()) done({error: {message: 'Chrome disconnected'}});
    pending.clear();
  };
  return (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++serial;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(Error('Timed out: ' + method));
    }, 120000);
    pending.set(id, ({error, result}) => {
      clearTimeout(timeout);
      if (error) reject(Error(error.message));
      else resolve(result);
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}

// These functions run inside the served page via CDP.
async function checkLanding(allowPending) {
  const issues = [];
  await Promise.all([...document.images].map(async img => {
    try { await img.decode(); } catch { issues.push('Missing image: ' + img.src); }
  }));
  const urls = [...new Set([...document.querySelectorAll('a')].map(a => a.href))];
  const local = urls.map(url => new URL(url)).filter(u => u.origin === location.origin);
  for (const u of local) {
    if (u.hash && !document.getElementById(u.hash.slice(1))) issues.push('No target for ' + u.hash);
    if (allowPending && u.pathname.endsWith('/simcity/')) continue;
    const response = await fetch(u);
    if (!response.ok) issues.push(response.status + ' ' + u);
  }
  if (document.documentElement.scrollWidth > innerWidth) issues.push('Horizontal overflow');
  const visible = [...document.querySelectorAll('a, p, h1, h2, figcaption span')].map(el =>
    [el.innerText || el.getAttribute('href'), el.getBoundingClientRect()]).filter(([, r]) => r.width && r.height);
  for (const [i, [text, r]] of visible.entries()) {
    if (r.left < -1 || r.right > innerWidth+1) issues.push('Outside viewport: ' + text);
    for (const [label, b] of visible.slice(i+1)) {
      if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 &&
          Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1)
        issues.push('Overlap: ' + text + ' / ' + label);
    }
  }
  if (issues.length) throw Error(issues.join('\n'));
  return {local: local.length, images: document.images.length, height: document.documentElement.scrollHeight};
}

// A print key ties each skyline to its nominal cap and to the 4–5 ft PVC
// count in the selected map, independent of the percentile charts.
async function skylineKey() {
  const {batch} = await import('./sim-worker.mjs');
  const {scenario} = await import('./assumptions.mjs');
  const {loadKernel} = await import('./kernel-loader.mjs');
  const {rules, data} = await loadKernel();
  const {decode} = await import('./simcity-map.mjs');
  const {COUNT} = await import('./rinconada-plots.mjs');
  const {worlds} = batch({runs: 1, seed: 1, rules, ...scenario('strict', data)});
  const key = document.createElement('div');
  key.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0;font:500 16px "Avenir Next",sans-serif';
  for (const [i, world] of worlds.entries()) {
    function lowPVC(tick) {
      return [...world.states.slice(COUNT*tick, COUNT*(tick+1))].map(decode)
        .filter(p => p.life !== 3 && p.life !== 5 && p.kind >= 2 && [4, 5].includes(p.height)).length;
    }
    const side = document.createElement('div');
    side.style.cssText = 'padding:15px 20px;border-radius:7px;background:' + (i ? '#e0eeea' : '#e7ecdf');
    side.innerHTML = '<b>' + (i ? 'VI.C.3–4' : 'IV.C.3–4') + ' &nbsp;·&nbsp; ' +
      rules[i].height + ' ft cap</b> &nbsp; &nbsp; 4–5 ft PVC in seed 1 &nbsp; ' +
      lowPVC(0) + ' plots at start → ' + lowPVC(120) + ' in year 10';
    key.append(side);
  }
  document.querySelector('.maps').after(key);
}

async function simulatorReady(skylineKey) {
  const until = performance.now() + 90000;
  while (window.__SIMCITY_READY__ !== true) {
    if (performance.now() > until) throw Error('Simulator timed out: ' + document.body.innerText.slice(0, 450));
    await new Promise(r => setTimeout(r, 100));
  }
  const query = new URLSearchParams(location.search);
  for (const name of ['preset','runs','seed','lens']) {
    if (document.getElementById(name)?.value !== query.get(name)) throw Error('Unexpected state: ' + name);
  }
  if (+document.getElementById('time').value !== 12*Number(query.get('year')))
    throw Error('Unexpected timeline position');
  if (query.get('lens') === 'skyline') await skylineKey();
  await document.fonts.ready;
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (document.documentElement.scrollWidth > innerWidth + 1) throw Error('Simulator exceeds viewport width');
  const maps = document.querySelectorAll('.maps canvas');
  const charts = document.querySelectorAll('#charts canvas');
  if (maps.length !== 2 || !charts.length) throw Error('Missing maps or charts');
  for (const canvas of [...maps, ...charts]) {
    const sample = document.createElement('canvas');
    sample.width = 64; sample.height = 32;
    const ctx = sample.getContext('2d');
    ctx.drawImage(canvas, 0, 0, 64, 32);
    const colors = new Set(new Uint32Array(ctx.getImageData(0, 0, 64, 32).data.buffer));
    if (colors.size < 4) throw Error('Empty canvas: ' + canvas.getAttribute('aria-label'));
  }
  const medians = [...document.querySelectorAll('#charts .chart:first-child strong')]
    .map(label => Number.parseFloat(label.textContent));
  return {height: document.documentElement.scrollHeight, medians};
}

async function navigate(send, url, width, height, scale, evaluate) {
  await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: scale, mobile: false});
  const {errorText} = await send('Page.navigate', {url});
  if (errorText) throw Error(errorText);
  const {exceptionDetails, result} = await send('Runtime.evaluate', {
    expression: `(async () => {
      if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, {once:true}));
      if (location.href !== ${JSON.stringify(url)}) throw Error('Unexpected navigation: ' + location.href);
      await document.fonts.ready;
      return ${evaluate};
    })()`, awaitPromise: true, returnByValue: true,
  });
  if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

async function image(send, width, height, scale) {
  const {data} = await send('Page.captureScreenshot', {
    format: 'png', fromSurface: true, captureBeyondViewport: true,
    clip: {x: 0, y: 0, width, height, scale: 1},
  });
  const png = Buffer.from(data, 'base64');
  if (png.readUInt32BE(16) !== width*scale || png.readUInt32BE(20) !== height*scale || png.length < 25000)
    throw Error('Unexpected dimensions or empty page');
  return png;
}

async function inspectHub(send, home) {
  const pending = await access(join(ROOT, 'visualization/simcity/index.html')).then(() => false, () => true);
  if (pending) console.log('Simulator pending. Skipping its link only.');
  const folder = join(HERE, '.check');
  await mkdir(folder, {recursive: true});
  for (const width of [1440, 1024, 820, 390, 320]) {
    const info = await navigate(send, home, width, 850, 1, `(${checkLanding})(${pending})`);
    const png = await image(send, width, info.height, 1);
    await writeFile(join(folder, 'hub-' + width + '.png'), png);
    console.log('Hub verified', width, info);
    if ([1440, 320].includes(width)) {
      const tables = await navigate(send, home + 'simcity-renders/figures.html', width, 850, 1,
        `(${checkLanding})(false)`);
      await writeFile(join(folder, 'table-' + width + '.png'), await image(send, width, tables.height, 1));
    }
  }
}

// Render one full landscape at thumbnail aspect without shrinking the entire dashboard.
async function mapPreview(send, home, profile) {
  const url = home + 'simcity-renders/preview.html';
  const script = `(async () => {
    const {createMaps} = await import('../simcity/simcity-map.mjs');
    const {batch} = await import('../simcity/sim-worker.mjs');
    const {scenario} = await import('../simcity/assumptions.mjs');
    const {loadKernel} = await import('../simcity/kernel-loader.mjs');
    const {rules, data} = await loadKernel();
    const canvas = document.querySelector('canvas');
    const map = createMaps([canvas], () => {});
    // The overview map displays one selected seed regardless of aggregate run count.
    const {worlds} = batch({runs: 1, seed: 1, rules, ...scenario('strict', data)});
    map.resize();
    map.set([worlds[1]], 60, 'lifecycle');
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    return canvas.toDataURL('image/webp', 0.94);
  })()`;
  const encoded = await navigate(send, url, 720, 450, 2, script);
  if (!encoded.startsWith('data:image/webp;base64,')) throw Error('Preview is missing');
  const bytes = Buffer.from(encoded.split(',')[1], 'base64');
  if (bytes.length < 15000) throw Error('Empty preview');
  await writeFile(join(profile, 'simulator.webp'), bytes);
}

async function renderViews(send, home, profile) {
  const {series} = await import('./simulation_series.mjs');
  const width = 1600, height = 1000, scale = 2;
  for (const [preset, year, lens, file] of views) {
    const params = new URLSearchParams({preset, year, lens, seed: 1, runs: 200, hud: 1});
    const url = home + 'simcity/?' + params;
    console.log('Rendering', params.toString());
    const info = await navigate(send, url, width, height, scale, `(${simulatorReady})(${skylineKey})`);
    const expected = [series[0], series[preset === 'strict' ? 1 : 2]].map(arm => arm[year][1]);
    if (info.medians.length !== 2 || !info.medians.every((n, i) =>
        Number.isFinite(n) && Math.abs(n - expected[i]) <= 0.051))
      throw Error('Browser retention medians disagree with the board: ' + JSON.stringify(info.medians));
    const png = await image(send, width, info.height, scale);
    if (png.length < 100000) throw Error('Nearly blank simulator capture: ' + file);
    await writeFile(join(profile, file), png);
    console.log(file, width*scale, '×', info.height*scale, 'retention (%)', info.medians);
  }
  // Do not replace the last good renders when any simulation times out.
  for (const [,,,file] of views) await rename(join(profile, file), join(HERE, file));
}

async function capture() {
  await access(CHROME);
  if (!checkHub && !previewOnly) await Promise.all(['index.html', 'app.mjs', 'styles.css'].map(name =>
    access(join(ROOT, 'visualization/simcity', name)))).catch(() => {
    throw Error('Simulator is still pending. Run again when visualization/simcity/index.html exists.');
  });
  const profile = await mkdtemp(join(HERE, '.capture-'));
  const server = localServer();
  let chrome, socket, logs = '';
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    chrome = spawn(CHROME, [
      '--headless=new', '--no-first-run', '--use-mock-keychain', '--no-proxy-server', '--no-default-browser-check', '--disable-extensions',
      '--disable-background-networking', '--disable-sync', '--disable-component-update',
      '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
      '--use-gl=angle', '--use-angle=default', '--force-color-profile=srgb',
      '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
    ], {stdio: ['ignore', 'ignore', 'pipe'], env: {...process.env, HOME: profile, TMPDIR: profile}});
    chrome.stderr.on('data', data => { logs = (logs + data).slice(-2000); });
    socket = await connect(profile, chrome);
    const send = protocol(socket);
    await send('Page.enable');
    await send('Runtime.enable');
    const home = `http://127.0.0.1:${server.address().port}/garden-rules-simulation/visualization/`;
    if (checkHub) {
      await inspectHub(send, home);
    } else {
      await mapPreview(send, home, profile);
      if (!previewOnly) await renderViews(send, home, profile);
      await rename(join(profile, 'simulator.webp'), join(HERE, 'simulator.webp'));
    }
  } catch (error) {
    if (logs) console.error(logs);
    throw error;
  } finally {
    socket?.close();
    if (chrome?.pid && chrome.exitCode === null && !chrome.signalCode) {
      const exited = once(chrome, 'exit');
      chrome.kill('SIGTERM');
      const force = setTimeout(() => chrome.kill('SIGKILL'), 4000);
      await exited;
      clearTimeout(force);
    }
    server.close();
    server.closeAllConnections();
    await rm(profile, {recursive: true, force: true, maxRetries: 5});
  }
}

capture().catch(error => { console.error(error.message); process.exitCode = 1; });
