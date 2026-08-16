import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Someday constructs topic cards with textContent and respects reduced motion', async () => {
  const source = await readFile(new URL('../public/scripts/blackhole.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /card\.innerHTML\s*=/);
  assert.match(source, /textContent\s*=/);
  assert.match(source, /prefers-reduced-motion/);
  assert.match(source, /reducedMotion\.matches \? 0 : 1300/);
  assert.match(source, /!hoveredStar && !reducedMotion\.matches/);
});

test('routes no longer depend on legacy sidebar or card components', async () => {
  const files = [
    '../src/pages/index.astro',
    '../src/pages/til/index.astro',
    '../src/pages/til/scroll.astro',
  ];
  const source = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), 'utf8')))).join('\n');
  assert.doesNotMatch(source, /SidebarLayout|TilCard|from ['"][^'"]*\/Card\.astro/);
});

test('Someday globally styles the client-created morph dots and topic cards', async () => {
  const source = await readFile(new URL('../src/pages/want-to-learn.astro', import.meta.url), 'utf8');
  assert.match(source, /:global\(\.dot\)/);
  assert.match(source, /:global\(\.someday-card\)/);
});

test('Someday keeps its view switch below navigation through tablet width', async () => {
  const source = await readFile(new URL('../src/pages/want-to-learn.astro', import.meta.url), 'utf8');
  assert.match(source, /@media \(max-width: 820px\)[\s\S]*?\.view-toggle\s*\{[\s\S]*?top: 84px/);
});

test('Someday aligns its desktop view switch to the bounded navigation shell', async () => {
  const source = await readFile(new URL('../src/pages/want-to-learn.astro', import.meta.url), 'utf8');
  assert.match(source, /right: max\(108px, calc\(\(100vw - var\(--content-width\)\) \/ 2 \+ 90px\)\)/);
});
