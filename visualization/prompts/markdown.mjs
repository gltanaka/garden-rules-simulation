// Small, dependency-free reader for this repository's Markdown dialect.
// Untrusted text is escaped at the leaves. Only this module emits HTML.
export const reports = {
  'comparison/simcity-kernel-evidence.md': 'Hosted 12-receipt evidence',
  'comparison/results.md': 'Initial comparison results',
  'visualization/site-reference/site-grounding.md': 'Site & aerial grounding',
  'evidence/proposed-dependency-map.md': 'Proposed dependency map',
  'evidence/adversarial-story-specifications.md': 'Adversarial Story specs',
};
const documents = new Set([...Object.keys(reports), 'README.md', 'comparison/README.md']);
export function allowed(path) {
  return typeof path === 'string' && !path.includes('..') && (documents.has(path) ||
    /^(adopted|proposed)\/(prompts\/[\w-]+\.prompt|(?:contracts|user_stories)\/[\w-]+)\.md$/.test(path));
}
export const github = 'https://github.com/gltanaka/garden-rules-simulation';
export const docHref = (path) => '?doc=' + path;
export const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function resolve(path, href, image) {
  if (!image && /^https:\/\//i.test(href)) return href.replace(/^https:/i, 'https:');
  const [file, hash] = href.split('#');
  if (hash && !/^[\w-]+$/.test(hash)) return null;
  const fragment = hash ? '#' + hash : '';
  if (!file) return image ? null : fragment;
  if (!/^[\w./-]+$/.test(file) || file.startsWith('/')) return null;
  const parts = path.split('/').slice(0, -1);
  for (const part of file.split('/')) {
    if (part === '..') {
      if (!parts.pop()) return null;
    } else if (part && part !== '.') parts.push(part);
  }
  const local = parts.join('/');
  if (image) return /\.(?:svg|png|webp|jpe?g)$/i.test(local) ? '../../' + local : null;
  if (allowed(local)) return docHref(local) + fragment;
  // The root README also references directories and supporting READMEs
  // outside the reader allowlist. Open their formatted GitHub pages.
  if (file.endsWith('/')) return github + '/tree/main/' + local;
  if (/\.md$/i.test(local) || local.endsWith('LICENSE')) return github + '/blob/main/' + local + fragment;
  return '../../' + local + fragment;
}

function inline(source, path) {
  const tokens = /`([^`]+)`|(!?)\[((?:!\[[^\]]*\]\([^)]+\)|[^\]])*)\]\(([^\s)]+)\)|\*\*(.+?)\*\*|(?<!\w)__(.+?)__(?!\w)|\*([^*\n]+)\*|(?<!\w)_([^_\n]+)_(?!\w)|https:\/\/[^\s<>]+/g;
  let html = '', last = 0;
  for (const match of source.matchAll(tokens)) {
    const [raw, code, image, label, href, bold, strong, italic, em] = match;
    html += escape(source.slice(last, match.index));
    last = match.index + raw.length;
    if (code) html += '<code>' + escape(code) + '</code>';
    else if (bold || strong) html += '<strong>' + inline(bold || strong, path) + '</strong>';
    else if (italic || em) html += '<em>' + inline(italic || em, path) + '</em>';
    else {
      const url = resolve(path, href || raw, image);
      if (!url) html += escape(label ?? raw);
      else if (image) {
        const img = `<img src="${escape(url)}" alt="${escape(label)}">`;
        html += url.endsWith('.prompt.svg') ?
          `<a href="${escape(url)}" target="_blank" rel="noopener" title="Open full-size interface diagram">${img}</a>` : img;
      } else {
        const external = url.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : '';
        const content = !href || label.startsWith('https://') ? escape(label ?? raw) : inline(label, path);
        html += `<a href="${escape(url)}"${external}>${content}</a>`;
      }
    }
  }
  return html + escape(source.slice(last));
}

const item = /^( *)([-+*]|\d+\.)\s+(.+)/;
const fence = /^\s*(```|~~~)/;
const heading = /^(#{1,6})\s+(.+)/;
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/)
  .map((cell) => cell.trim().replaceAll('\\|', '|'));
const divider = (line) => line?.includes('|') && cells(line).every((cell) => /^:?-{3,}:?$/.test(cell));
const details = /^<details>\s*<summary>(.*?)<\/summary>\s*$/;

// Mark the passages linked by the simulator, without changing the extract.
function markClauses(text) {
  return escape(text)
    .replace(/^ *4\. Annual garden fees must.*$/m, '<span id="v-a-4">$&</span>')
    .replace(/^C\. Structures, Trellises.*$/m, '<span id="vi-c">$&</span>')
    .replace(/^ *6\. Rinconada and Eleanor Pardee Gardeners Only.*$/m, '<span id="viii-6">$&</span>')
    .replace(/^ *8\. +Failure to pay the registration fee.*$/m, '<span id="ix-8">$&</span>');
}

function archive(text, path) {
  // Preserve the extracted columns without making prose scroll sideways.
  const start = path.endsWith('/garden-hours.prompt.md') || path.endsWith('/source-front-matter.md') ? 0 :
    text.search(/^ +E\. Approved and Prohibited Crops/m);
  const prose = start === -1 ? text : text.slice(0, start);
  const table = start === -1 ? '' : text.slice(start);
  return '<div class="archive">' +
    (prose ? `<pre>${markClauses(prose)}</pre>` : '') +
    (table ? `<pre class="columns" tabindex="0" aria-label="City source table">${escape(table)}</pre>` : '') +
    '</div>';
}

export function renderMarkdown(source, path) {
  // These two contracts are PDF extracts with dot leaders and signature lines.
  if (path === 'proposed/contracts/source-front-matter.md') {
    return '<h1>Source front matter</h1>' + archive(source, path);
  }
  if (path === 'proposed/contracts/garden-terminology.md') {
    const [title, ...body] = source.split('\n');
    return '<h1>' + escape(title.replace(/^# /, '')) + '</h1>' + archive(body.join('\n'), path);
  }
  const format = (s) => inline(s, path);
  function blocks(lines) {
    let html = '', i = 0;
    const startsBlock = (line) => !line.trim() || heading.test(line) || fence.test(line) ||
      item.test(line) || /^\s*>|^<details>/.test(line) || divider(lines[i + 1]);
    while (i < lines.length) {
      const line = lines[i++];
      if (!line.trim()) continue;
      const h = line.match(heading);
      const open = line.match(fence);
      const li = line.match(item);
      const disclosure = (line === '<details>' ? line + lines[i] : line).match(details);
      if (open) {
        const code = [];
        while (i < lines.length && lines[i].trim() !== open[1]) code.push(lines[i++]);
        i++;
        html += '<pre><code>' + escape(code.join('\n')) + '</code></pre>';
      } else if (disclosure) {
        if (line === '<details>') i++;
        const end = lines.indexOf('</details>', i);
        if (end === -1) { html += escape(line); continue; }
        const summary = format(disclosure[1].replaceAll('&amp;', '&'));
        html += `<details><summary>${summary}</summary>${blocks(lines.slice(i, end))}</details>`;
        i = end + 1;
      } else if (h) {
        const level = h[1].length;
        const id = h[2].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
        html += `<h${level} id="${id}">${format(h[2])}</h${level}>`;
        if (/^## (City source text|Verbatim City text)$/.test(line)) {
          const start = i;
          while (i < lines.length && !/^#{1,2} /.test(lines[i])) i++;
          html += archive(lines.slice(start, i).join('\n').replace(/^\n/, ''), path);
        }
      } else if (line.includes('|') && divider(lines[i])) {
        const align = cells(lines[i++]).map((v) => v.endsWith(':') ? (v.startsWith(':') ? 'center' : 'right') : 'left');
        function row(value, tag) {
          return '<tr>' + cells(value).map((cell, j) =>
            `<${tag} class="${align[j] || 'left'}">${format(cell)}</${tag}>`).join('') + '</tr>';
        }
        html += '<div class="table-scroll" tabindex="0"><table><thead>' + row(line, 'th') + '</thead><tbody>';
        while (i < lines.length && lines[i].includes('|')) html += row(lines[i++], 'td');
        html += '</tbody></table></div>';
      } else if (/^\s*>/.test(line)) {
        const quote = [line];
        while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++]);
        html += '<blockquote>' + blocks(quote.map((v) => v.replace(/^\s*> ?/, ''))) + '</blockquote>';
      } else if (li) {
        const ordered = /\d/.test(li[2]);
        const tag = ordered ? 'ol' : 'ul';
        html += ordered ? `<ol start="${parseInt(li[2], 10)}">` : '<ul>';
        i--;
        while (i < lines.length) {
          const next = lines[i].match(item);
          if (!next || next[1] !== li[1] || ordered !== /\d/.test(next[2])) break;
          const body = [next[3]];
          i++;
          while (i < lines.length) {
            const continuation = lines[i];
            if (continuation.trim() && continuation.search(/\S/) <= li[1].length) break;
            body.push(continuation.slice(li[1].length + 2));
            i++;
          }
          html += '<li>' + blocks(body) + '</li>';
        }
        html += `</${tag}>`;
      } else {
        const paragraph = [line];
        while (i < lines.length && !startsBlock(lines[i])) paragraph.push(lines[i++]);
        html += '<p>' + format(paragraph.join(' ')) + '</p>';
      }
    }
    return html;
  }
  return blocks(source.replace(/\r\n?/g, '\n').split('\n'));
}
