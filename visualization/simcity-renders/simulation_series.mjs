// Summarize the deployed worker, with identical events and default assumptions in both runs.
import {batch, TICKS} from '../simcity/sim-worker.mjs';
import {scenario} from '../simcity/assumptions.mjs';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {adapt, bundled} from '../simcity/kernel-loader.mjs';
import {COUNT} from '../simcity/rinconada-plots.mjs';

const kernelURL = new URL('../../comparison/simcity-kernel.json', import.meta.url);
const raw = await readFile(kernelURL, 'utf8').catch(error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});
const {rules, data} = raw === null ? bundled : adapt(JSON.parse(raw));
const runs = data.default_assumptions.runs, seed = 1;
if (TICKS !== 120 || COUNT !== 185) throw Error('Expected a 10-year, 185-plot model');
const [strict, clarified] = ['strict', 'clarified'].map(preset =>
  batch({runs, seed, rules, ...scenario(preset, data)}).bands);
if (JSON.stringify(strict[0]) !== JSON.stringify(clarified[0]))
  throw Error('Adopted comparison arms differ between scenarios');
export const series = [strict[0], strict[1], clarified[1]].map(arm =>
  arm.retained.filter((value, tick) => tick % 12 === 0));
if (process.argv[1] === fileURLToPath(import.meta.url))
  process.stdout.write(JSON.stringify({runs, seed, count: COUNT, series}));
