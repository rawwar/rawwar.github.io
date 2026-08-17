import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPublishedTil,
  groupByDay,
  isPublishedTil,
  type TilEntry,
} from './til.ts';

function til(
  id: string,
  title: string,
  description: string,
  date: string,
  tags: string[] = ['systems'],
): TilEntry {
  return {
    id,
    collection: 'til',
    data: { title, description, date: new Date(`${date}T00:00:00.000Z`), tags },
    body: '',
  } as TilEntry;
}

test('a published TIL requires a non-empty title and description', () => {
  assert.equal(isPublishedTil(til('ok', 'vDSO', 'Kernel shortcut', '2026-06-13')), true);
  assert.equal(isPublishedTil(til('no-title', '   ', 'Draft', '2026-04-26')), false);
  assert.equal(isPublishedTil(til('no-description', 'Draft', '\n', '2026-04-26')), false);
});

test('getPublishedTil filters drafts and sorts date-descending then title-ascending', () => {
  const result = getPublishedTil([
    til('older', 'PyTorch', 'Contribution notes', '2026-04-26'),
    til('z', 'vDSO', 'Kernel shortcut', '2026-06-13'),
    til('draft', '', '', '2026-07-01'),
    til('a', 'glibc', 'Runtime notes', '2026-06-13'),
  ]);

  assert.deepEqual(result.map((entry) => entry.id), ['a', 'z', 'older']);
});

test('groupByDay keeps entries on one day and preserves stable title order', () => {
  const days = groupByDay([
    til('v', 'vDSO', 'Kernel shortcut', '2026-06-13'),
    til('g', 'glibc', 'Runtime notes', '2026-06-13'),
  ]);

  assert.equal(days.length, 1);
  assert.equal(days[0].dateKey, '2026-06-13');
  assert.deepEqual(days[0].entries.map((entry) => entry.id), ['g', 'v']);
});
