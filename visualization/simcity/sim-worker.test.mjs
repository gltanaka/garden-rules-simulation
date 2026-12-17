// No test framework or npm install required. Run node --test sim-worker.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { batch, TICKS } from './sim-worker.mjs';
import { scenario } from './assumptions.mjs';
import { rules, bundled, adapt } from './kernel-loader.mjs';
import { plots, COUNT, project } from './rinconada-plots.mjs';
import { decode } from './simcity-map.mjs';

function model(preset, changes = {}, runs = 1, seed = 1) {
  const { assumptions, mode } = scenario(preset);
  return batch({ rules, runs, seed, assumptions: { ...assumptions, ...changes }, mode });
}
const quiet = {
  late: 0,
  veryLate: 0,
  illness: 0,
  maintenance: 0,
  missWork: 0,
  exit: 0,
  inspect: 0,
  build: 0,
  nonrenew: 0,
  payInLieu: 0,
  slowStart: 0,
};
test('v1 offline evidence matches the repository, all eight transitions and four switches', () => {
  const path = new URL('../../comparison/simcity-kernel.json', import.meta.url);
  if (existsSync(path)) assert.deepEqual(JSON.parse(readFileSync(path, 'utf8')), bundled.data);
  assert.equal(bundled.data.ambiguities.length, 4);
  assert.equal(Object.keys(bundled.data.transitions).length, 8);
  assert.equal(bundled.data.receipts.length, 12);
  const modified = structuredClone(bundled.data);
  modified.transitions.height_wood.after.max_height_ft = 6;
  modified.default_assumptions.initial_waitlist = 80;
  assert.equal(adapt(modified).rules[1].height, 6);
  assert.equal(scenario('strict', modified).assumptions.queue, 80);
  assert.throws(() => adapt({}));
});
test('185 distinct positions and stable IDs', () => {
  assert.equal(COUNT, 185);
  assert.equal(new Set(plots.map((p) => project(p.x, p.z).join(','))).size, COUNT);
  assert.equal(plots.at(-1).id, 'R-185');
});
test('paired initial conditions, reproducibility and invariant adopted arm', () => {
  const a = model('strict', {}, 6, 4),
    b = model('clarified', {}, 6, 4);
  const c = model('strict', {}, 4, 4);
  assert.deepEqual(a.worlds[0], b.worlds[0]);
  assert.deepEqual(a.bands[0], b.bands[0]);
  assert.deepEqual(a.worlds, c.worlds);
  assert.deepEqual(a.worlds[0].states.slice(0, COUNT), a.worlds[1].states.slice(0, COUNT));
  for (const [i, w] of a.worlds.entries()) {
    assert.equal(w.states.length, (TICKS + 1) * COUNT);
    for (const values of Object.values(a.bands[i])) {
      assert.equal(values.length, 121);
      for (const [lo, mid, hi] of values) assert.ok(lo <= mid && mid <= hi);
    }
    assert.ok(w.logs.every((events) => events[0].t === 0));
    for (let t = 0; t <= 120; t++) {
      const ids = new Set();
      let original = 0,
        empty = 0;
      for (let j = 0; j < COUNT; j++) {
        const p = decode(w.states[t * COUNT + j]);
        if (!p.household) {
          empty++;
          continue;
        }
        assert.ok(!ids.has(p.household));
        ids.add(p.household);
        original += +p.original;
      }
      assert.equal(empty, w.trail.vacancies[t]);
      assert.equal((original * 100) / COUNT, w.trail.retained[t]);
      assert.ok(w.trail.activeBans[t] <= w.trail.bans[t]);
      if (t > 0) assert.ok(w.trail.retained[t] <= w.trail.retained[t - 1]);
    }
  }
});
test('payment window, inclusive February 1, late fees and one-month alternative', () => {
  const params = { ...quiet, late: 100, veryLate: 0 };
  const [a, b] = model('strict', params).worlds;
  assert.equal(a.trail.fees[2], 185);
  assert.equal(a.trail.displaced[2], 0);
  assert.ok(b.trail.displaced[2] > 0 && b.trail.displaced[2] < 185);
  assert.equal(b.trail.bans[2], 0);
  assert.equal(model('clarified', params).worlds[1].trail.displaced[3], 0);
});
test('day-20 risk is discretionary. No termination inferred from approval alone', () => {
  const params = { ...quiet, unable: 100, payInLieu: 100, workLoss: 100 };
  const [a, b] = model('strict', params).worlds;
  assert.equal(a.trail.displaced[13], 0);
  assert.equal(b.trail.displaced[13], COUNT);
  assert.equal(b.trail.bans[13], COUNT);
  assert.equal(b.trail.deposits[13], COUNT);
  assert.equal(model('strict', { ...params, workLoss: 0 }).worlds[1].trail.bans[13], 0);
  assert.equal(model('clarified', params).worlds[1].trail.displaced[13], 0);
});
test('three maintenance notices after two cures revoke, queue and bans use their own clocks', () => {
  const params = {
    ...quiet,
    maintenance: 100,
    inspect: 100,
    cure: 100,
    late: 0,
    approval: 100,
    cleanupFail: 0,
    arrivals: 0,
    queue: 0,
    reapply: 100,
    bins: 0,
    enclosed: 0,
  };
  const [a, b] = model('strict', params).worlds;
  for (const w of [a, b]) {
    assert.equal(w.trail.standing[2], 0);
    assert.equal(w.trail.displaced[3], COUNT);
    assert.equal(w.trail.vacancies[3], COUNT);
    assert.ok(Number.isNaN(w.trail.wait[3]));
  }
  assert.equal(a.trail.bans[3], 0);
  assert.equal(a.trail.deposits[3], 0);
  assert.ok(a.trail.vacancies[4] < COUNT);
  assert.equal(b.trail.activeBans[38], COUNT);
  assert.equal(b.trail.activeBans[39], 0);
  assert.equal(b.trail.vacancies[38], COUNT);
  assert.ok(b.trail.vacancies[39] < COUNT);
});
test('day 29 requires a coordinator decision, and no turnover means no observed wait', () => {
  const params = { ...quiet, illness: 100, grace: 100, unrecovered: 100, relinquish: 0 };
  const mild = model('mixed', params);
  for (const [i, w] of mild.worlds.entries()) {
    assert.equal(w.trail.displaced[2], 0);
    assert.equal(mild.bands[i].wait[120][1], null);
  }
  for (const w of model('mixed', { ...params, relinquish: 100 }).worlds) {
    assert.equal(w.trail.displaced[1], 0);
    assert.equal(w.trail.displaced[2], 185);
  }
});
test('approved tall structures remain flagged on hold, physical corrections occur after cure', () => {
  const params = {
    ...quiet,
    inspect: 100,
    tall: 70,
    legacy: 0,
    approval: 100,
    enclosed: 100,
    bins: 100,
    cure: 100,
  };
  const [a, b] = model('mixed', params).worlds;
  assert.equal(b.trail.open[1], 0);
  assert.equal(b.trail.open[2], 100);
  assert.equal(b.trail.compost[3], 0);
  assert.equal(a.trail.compost[3], 100);
  assert.ok(b.trail.reviews[3] > 0);
  assert.equal(a.trail.pvc[2], 0);
  assert.equal(model('strict', params).worlds[1].trail.tall[2], 0);
  assert.ok(model('clarified', params).worlds[1].trail.tall[2] > 0);
});
