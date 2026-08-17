import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveTilFilter } from './til-filter.ts';

test('present invalid tag queries fall back to All and request URL normalization', () => {
  const validTags = ['all', 'glibc', 'systems'];

  assert.deepEqual(resolveTilFilter('unknown', validTags), { tag: 'all', normalizeUrl: true });
  assert.deepEqual(resolveTilFilter('', validTags), { tag: 'all', normalizeUrl: true });
});

test('a missing or valid tag query does not rewrite the URL', () => {
  const validTags = ['all', 'glibc', 'systems'];

  assert.deepEqual(resolveTilFilter(null, validTags), { tag: 'all', normalizeUrl: false });
  assert.deepEqual(resolveTilFilter('glibc', validTags), { tag: 'glibc', normalizeUrl: false });
});
