#!/usr/bin/env node
/**
 * Node 22+ and Chrome. Run from anywhere. Each PNG includes two live WebGL views
 * at the same camera preset, with a print caption outside the scene viewport.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const width = 1280, height = 720, scale = 2;
const views = [
  {
    preset: 'overview', file: '3d-overview-before-after.png',
    title: 'Rinconada Community Garden', topic: 'Illustrative plots',
    before: ['IV.C.1–4  ·  7 ft maximum', 'New structures over 3 ft need approval. New PVC is limited to 3 ft.'],
    after: ['VI.C.1–4  ·  5 ft maximum', 'Above 5 ft, the approval clauses conflict with the maximum.'],
  },
  {
    preset: 'a1', file: '3d-case1-6ft-wood-before-after.png',
    title: '6 ft wood trellis', topic: 'Rinconada   /   Written approval reported',
    before: ['Undetermined  ·  IV.C.1–3, IV.C.7', '1 ft below the cap. Grade and wood treatment remain unknown.'],
    after: ['Needs human review  ·  VI.C.1, VI.C.3', 'The top foot exceeds the cap. The effect of approval is unresolved.'],
  },
  {
    preset: 'a4', file: '3d-case4-6ft-pvc-before-after.png',
    title: '6 ft green PVC trellis', topic: 'Rinconada   /   Written approval reported',
    before: ['Noncompliant  ·  IV.C.4', 'New PVC over 3 ft is prohibited even with approval.'],
    after: ['Needs human review  ·  VI.C.1, VI.C.3–4', 'Written approval for PVC above 5 ft conflicts with the general cap.'],
  },
  {
    preset: 'a5', file: '3d-case5-fence-compost-before-after.png',
    title: 'Fence and compost bin', topic: 'Rinconada   /   Rule illustration',
    before: ['Existing fence  ·  IV.C.6', 'Only existing fences may qualify. The bin illustrates the starting layout.'],
    after: ['Open side  ·  VI.C.6, VI.D.7', 'Keep a shared-path side fully open. Compost containers are prohibited.'],
  },
  {
    preset: 'walk', file: '3d-eyelevel-pathway-before-after.png',
    title: 'Along the shared pathway', topic: 'Rinconada   /   Eye level',
    before: ['Shared weeding  ·  IV.A.4–5', 'Neighbors share weeding equally. Leave room for a full wheelbarrow.'],
    after: ['Maintain the adjacent half  ·  VI.A.5', 'On a 2 ft path, each plot maintains up to 1 ft. Wheelbarrows must fit.'],
  },
];

function sheet(view) {
  const planes = !['walk', 'a5'].includes(view.preset);
  const side = (mode, version, levels) => {
    const q = new URLSearchParams({
      mode, preset: view.preset, envelopes: planes ? '1' : '0', labels: '0',
      hud: '0', satellite: '0',
    });
    const legend = planes ? levels.split(',').map(n =>
      `<span class="h${n}">${n} ft</span>`).join('') : '';
    return `<section class="${mode}">
      <header><strong>${mode === 'before' ? 'Before' : 'After'}</strong>${version}
        <aside>${legend}</aside></header>
      <iframe data-levels="${planes ? levels : ''}" title="${mode}" src="/web/?${q}"></iframe>
      <footer><b>${view[mode][0]}</b><div>${view[mode][1]}</div></footer>
    </section>`;
  };
  return `<!doctype html><meta charset="utf-8"><title>Garden render</title>
    <link rel="icon" href="data:,">
    <style>
      * {box-sizing:border-box}
      body {margin:0; background:#faf9f4; color:#153d36; font:16px "Avenir Next",Arial,sans-serif}
      main {display:flex; align-items:center; justify-content:space-between; height:59px;
        padding:0 23px; border-top:5px solid #153d36}
      h1 {font:30px Georgia,serif; margin:0}
      small {font-size:14px; text-transform:uppercase; letter-spacing:1.5px; font-weight:650}
      article {display:grid; grid-template-columns:1fr 1fr; gap:4px}
      section {min-width:0}
      header {height:45px; display:flex; gap:16px; align-items:center; padding:0 24px;
        font-weight:500; color:white; background:#153d36}
      .after header {background:#116369}
      strong {font-size:21px}
      aside {display:flex; gap:12px; margin-left:auto; font-size:14px; font-weight:600}
      span:before {content:''; display:inline-block; width:21px; height:4px; margin:0 6px 3px 0;
        background:var(--swatch)}
      .h3 {--swatch:#5de6fb} .h5 {--swatch:#ffe066} .h7 {--swatch:#bda9ff}
      iframe {border:0; width:100%; height:538px; display:block}
      footer {padding:10px 22px 0; line-height:1.55; white-space:nowrap; font-weight:500}
      b {font-size:19px} .after b {color:#116369}
    </style>
    <main><h1>${view.title}</h1><small>${view.topic}</small></main>
    <article>${side('before', 'Adopted 2020/2021', view.preset === 'a1' ? '7' : '3,7')}
    ${side('after', 'Proposed Nov 24, 2026', '5')}</article>`;
}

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
      const view = views.find(v => url.pathname === '/print/' + v.preset);
      if (view) {
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(sheet(view));
        return;
      }
      const path = decodeURIComponent(url.pathname);
      const name = await realpath(resolve(ROOT, '.' + path + (path.endsWith('/') ? 'index.html' : '')));
      if (!name.startsWith(ROOT + sep) || name.slice(ROOT.length).split(sep).some(p => p.startsWith('.'))) {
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
    }, 60000);
    pending.set(id, ({error, result}) => {
      clearTimeout(timeout);
      if (error) reject(Error(error.message));
      else resolve(result);
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}

// Runs in the print page. Wait for both renderers, fonts and paint, not a fixed sleep.
async function ready() {
  const frames = [...document.querySelectorAll('iframe')];
  if (frames.length !== 2) throw Error('Missing paired viewports');
  await document.fonts.ready;
  for (const el of document.querySelectorAll('footer, footer div, header, main')) {
    if (el.scrollWidth > el.clientWidth || el.getBoundingClientRect().bottom > innerHeight)
      throw Error('Caption overflow: ' + el.textContent);
  }
  await Promise.all(frames.map(async frame => {
    const win = frame.contentWindow;
    const until = performance.now() + 45000;
    while (!win.__GARDEN_READY__) {
      const loading = win.document.getElementById('loading')?.textContent;
      if (loading?.includes('Unable to start')) throw Error(loading);
      if (performance.now() > until)
        throw Error('Scene readiness timeout: ' + win.location.href + ' ' + win.document.body.innerText.slice(0, 350));
      await new Promise(r => setTimeout(r, 100));
    }
    await win.__GARDEN_READY__;
    await win.document.fonts.ready;
    // The public height buttons allow separate limits in the two cameras.
    if (frame.dataset.levels) {
      const levels = frame.dataset.levels.split(',');
      const buttons = [...win.document.querySelectorAll('button[data-level]')];
      for (const button of buttons) {
        if (levels.includes(button.dataset.level) !== (button.getAttribute('aria-pressed') === 'true'))
          button.click();
      }
      const active = buttons.filter(b => b.getAttribute('aria-pressed') === 'true');
      if (active.map(b => b.dataset.level).sort().join(',') !== frame.dataset.levels)
        throw Error('Height guides differ from the caption');
    }
    const canvas = win.document.querySelector('canvas');
    if (!canvas || canvas.width < frame.clientWidth || canvas.height < frame.clientHeight)
      throw Error('Missing or undersized scene canvas');
  }));
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return true;
}

async function capture() {
  await access(CHROME);
  await access(join(ROOT, 'web/index.html')).catch(() => {
    throw Error('Waiting for visualization/web/index.html. Rerun after the web scene is built.');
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
    await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: scale, mobile: false});
    for (const view of views) {
      const url = `http://127.0.0.1:${server.address().port}/print/${view.preset}`;
      console.log('Rendering', view.preset);
      const {errorText} = await send('Page.navigate', {url});
      if (errorText) throw Error(errorText);
      const {exceptionDetails, result} = await send('Runtime.evaluate', {
        expression: `(async () => {
          if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, {once:true}));
          if (location.href !== ${JSON.stringify(url)}) throw Error('Unexpected navigation');
          return (${ready.toString()})();
        })()`, awaitPromise: true, returnByValue: true,
      });
      if (exceptionDetails || result.value !== true)
        throw Error(exceptionDetails?.exception?.description || 'Scene failed');
      const {data} = await send('Page.captureScreenshot', {format: 'png', fromSurface: true});
      const png = Buffer.from(data, 'base64');
      if (png.readUInt32BE(16) !== width*scale || png.readUInt32BE(20) !== height*scale || png.length < 150000)
        throw Error('Unexpected PNG size or nearly blank capture: ' + view.file);
      await writeFile(join(profile, view.file), png);
    }
    for (const {file} of views) {
      await rename(join(profile, file), join(HERE, file));
      console.log(file, width*scale, '×', height*scale);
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
