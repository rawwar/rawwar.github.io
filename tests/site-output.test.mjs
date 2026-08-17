import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

async function page(...parts) {
  return readFile(join(dist, ...parts, 'index.html'), 'utf8');
}

test('the About document exposes the Observatory shell and metadata', async () => {
  const html = await page();
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /Bricolage\+Grotesque/);
  assert.match(html, /IBM\+Plex\+Sans/);
  assert.match(html, /class="[^"]*orbit-mark/);
  assert.match(html, />Someday</);
  assert.match(html, /GitHub/);
});

test('About renders the learning loop, work rows, dialogs, and real recent notes', async () => {
  const html = await page();
  assert.match(html, /data-learning-loop/);
  assert.match(html, /01 in orbit/);
  assert.match(html, /02 published/);
  for (const id of ['data-engineering', 'python-ml', 'cloud-infra', 'open-source']) {
    assert.match(html, new RegExp(`<dialog[^>]+id="work-${id}"`));
  }
  assert.match(html, /glibc Internals/);
  assert.match(html, /The vDSO/);
  assert.doesNotMatch(html, /No TIL entries yet/);
});

test('TIL index renders published chronological rows and topic filters', async () => {
  const html = await page('til');
  assert.match(html, /Observation log · 02 published notes/i);
  assert.match(html, /data-til-filter="systems"/);
  assert.match(html, /data-til-day="2026-06-13"/);
  assert.match(html, /glibc Internals/);
  assert.match(html, /The vDSO/);
  assert.doesNotMatch(html, /contributing-to-pytorch/i);
  assert.doesNotMatch(html, /class="[^"]*til-card/);
  assert.match(html, /<section[^>]+aria-labelledby="til-day-2026-06-13"/);
  assert.match(html, /<h2[^>]+id="til-day-2026-06-13"[^>]*>\s*<a[^>]+>\s*<time/);
});

test('article and day routes share prose styling and exclude the blank draft route', async () => {
  const article = await page('til', '2026', '06', 'glibc-internals');
  const day = await page('til', 'day', '2026', '06', '13');
  assert.match(article, /class="article-prose"/);
  assert.match(day, /class="article-prose"/);
  assert.match(article, /:not\(pre\)>code\{[^}]*overflow-wrap:anywhere/);
  assert.match(article, />All notes</);
  await assert.rejects(page('til', '2026', '04', 'contributing-to-pytorch'), { code: 'ENOENT' });
});

test('day route exposes its date as the primary heading', async () => {
  const day = await page('til', 'day', '2026', '06', '13');
  assert.match(day, /<h1 class="article-date"[^>]*>June 13, 2026<\/h1>/);
  assert.match(day, /\.article-date\[[^\]]+\]\{[^}]*margin:0 0 32px/);
});

test('Reader exposes published days, same-day tabs, prose, and accessible timeline controls', async () => {
  const html = await page('til', 'scroll');
  assert.match(html, /data-reader-day="2026-06-13"/);
  assert.match(html, /data-reader-tab="0"/);
  assert.match(html, /role="tablist"/);
  assert.match(html, /class="article-prose"/);
  assert.match(html, /aria-label="Jump to today"/);
  assert.match(html, /data-timeline-date=/);
  assert.doesNotMatch(html, /contributing-to-pytorch/i);
});
