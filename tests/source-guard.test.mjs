import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Someday constructs topic cards with textContent and respects reduced motion', async () => {
  const source = await readFile(new URL('../public/scripts/blackhole.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /card\.innerHTML\s*=/);
  assert.match(source, /textContent\s*=/);
  assert.match(source, /prefers-reduced-motion/);
});
