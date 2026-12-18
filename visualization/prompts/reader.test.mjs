import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { graphs, promptPath, spotlight } from './graph-data.mjs';
import { allowed, renderMarkdown, reports } from './markdown.mjs';

const file = (path) => new URL('../../' + path, import.meta.url);
const source = (path) => readFileSync(file(path), 'utf8');

test('only documents in the reader scope are fetched', () => {
  for (const path of ['README.md', 'comparison/README.md', ...Object.keys(reports)]) {
    assert.ok(allowed(path) && existsSync(file(path)));
  }
  for (const dir of ['adopted', 'proposed']) {
    for (const folder of ['prompts', 'contracts', 'user_stories']) {
      const root = dir + '/' + folder + '/';
      for (const path of readdirSync(file(root)).filter((s) => s.endsWith('.md'))) {
        assert.ok(allowed(root + path));
      }
      for (const prefix of ['../', '%2e%2e/', '..\\', '/etc/', '//host/', 'https://', 'sub/', './', 'x?']) {
        for (const name of ['a.prompt.md', 'test.md', 'README.md', 'file.json']) {
          assert.ok(!allowed(root + prefix + name));
        }
      }
    }
  }
  for (const path of ['LICENSE', 'comparison/fixed-facts.json', 'adopted/prompts/other.md', 'evidence/other.md']) {
    assert.ok(!allowed(path));
  }
});

test('executable markup and unsafe links stay inert', () => {
  const html = renderMarkdown(`<script>alert(1)</script>
<details onclick="alert(1)"><summary>Test</summary>
[unsafe](javascript:alert) [outside](../x.md) ![remote](//bad.example/img.svg)

<details>
<summary><img onerror=x> &amp; safe</summary>

**Text**
</details>`, 'README.md');
  assert.doesNotMatch(html, /<script|<img|<details |href=|src=/);
  assert.match(html, /<details><summary>&lt;img onerror=x&gt; &amp; safe<\/summary>/);
  assert.match(html, /<strong>Text<\/strong>/);
});

test('nested Markdown, fragments, tables and fenced code', () => {
  const html = renderMarkdown(['# Notes', '> **Bold** and *italic*', '', '1. First', '   - Nested',
    '2. Second', '', '| Field | Request |', '|---|---|', '| `name` | [Plot](../proposed/contracts/garden-simulation.md#plotrequest) |',
    '', '```js', 'a < b && c', '```', '[Report](https://example.org/)'].join('\n'), 'comparison/results.md');
  assert.match(html, /<blockquote>.*<strong>Bold<\/strong> and <em>italic<\/em>/);
  assert.match(html, /<ol.*<ul>.*Nested.*<\/ul>.*Second.*<\/ol>/);
  assert.match(html, /table-scroll.*<table>.*<code>name<\/code>/);
  assert.match(html, /href="\?doc=proposed\/contracts\/garden-simulation.md#plotrequest"/);
  assert.match(html, /<pre><code>a &lt; b &amp;&amp; c<\/code><\/pre>/);
  assert.match(html, /href="https:\/\/example.org\/" target="_blank"/);
});

test('each node maps to its actual card and each route lists its section dependencies', () => {
  for (const graph of graphs) {
    const ids = [...graph.sections.map(([id]) => id), ...graph.routes.map((route) => route.id)];
    assert.deepEqual(ids.map((id) => id + '.prompt.md').sort(), readdirSync(file(graph.folder + '/prompts')).filter((f) => f.endsWith('.prompt.md')).sort());
    for (const id of ids) {
      const path = promptPath(graph, id);
      const card = '.pdd/cards/' + path.replace(/md$/, 'svg');
      const html = renderMarkdown(source(path), path);
      assert.ok(existsSync(file(card)) && html.includes('src="../../' + card + '"'));
      assert.ok(html.includes('<details><summary>'));
      const route = graph.routes.find((r) => r.id === id);
      if (!route) assert.ok(html.includes('class="archive"'));
      else {
        const sections = graph.sections.flatMap(([name], i) =>
          source(path).includes('(./' + name + '.prompt.md)') ? [i + 1] : []);
        assert.deepEqual(route.sections, sections);
      }
    }
  }
});

test('filters isolate the branches, review edges and fertilizer return path', () => {
  const sections = {
    height: [[2, 3, 4, 6], [3, 4, 6, 9]], registration: [[2, 3, 6], [3, 4, 5, 9]],
    work: [[6], [3, 6, 8, 9]], fence: [[4, 6], [6, 9]], fertilizer: [[], [6, 9]],
  };
  graphs.forEach((graph, index) => {
    for (const [topic, expected] of Object.entries(sections)) {
      const active = spotlight(graph, topic);
      assert.deepEqual([...new Set(active.sections)], expected[index]);
      for (const edge of active.edges) {
        assert.ok(active.sections.includes(edge.from) && active.sections.includes(edge.to));
      }
    }
  });
  assert.deepEqual(graphs[1].edges.filter((e) => e.kind === 'review').map((e) => e.label),
    ['V.A.5 vs IX.8', 'VI.C.1 vs VI.C.3', 'VI.C.4 vs VI.C.3', 'VIII.6 vs IX']);
  assert.deepEqual(spotlight(graphs[1], 'fertilizer').edges.map((e) => e.label),
    ['PlotComplianceFinding', 'FertilizerListCheck', 'IX.6 → VI.E']);
});

test('extracted glossary signature lines and PDF columns remain intact', () => {
  const path = 'proposed/contracts/garden-terminology.md';
  assert.ok(renderMarkdown(source(path), path).includes('_________________________________'));
  for (const id of ['garden-hours', 'plot-responsibility']) {
    const path = promptPath(graphs[1], id);
    assert.match(renderMarkdown(source(path), path), /<pre class="columns"/);
  }
});

test('policy links land inside the verbatim clauses', () => {
  for (const [id, anchor] of [
    ['fees', 'v-a-4'], ['plot-responsibility', 'vi-c'], ['gardener-expectations', 'viii-6'], ['notices', 'ix-8'],
  ]) {
    const path = promptPath(graphs[1], id);
    const html = renderMarkdown(source(path), path);
    assert.ok(html.includes('<span id="' + anchor + '">'));
    const extract = source(path).split('## Verbatim City text\n\n')[1];
    const displayed = html.split('<div class="archive">')[1].replace(/<[^>]+>/g, '')
      .replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
    assert.equal(displayed, extract);
  }
});
