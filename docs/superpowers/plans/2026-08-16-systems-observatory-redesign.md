# Systems Observatory Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the About and TIL experiences as the approved Systems Observatory design while preserving the Someday black-hole experience and the user's in-progress same-day TIL work.

**Architecture:** Astro continues to statically generate every route. A shared publication helper becomes the single source of truth for complete TIL entries, small focused Astro components express the new editorial design, and dependency-free Node tests guard data behavior and generated HTML. Someday keeps its canvas implementation with targeted responsive, security, and reduced-motion improvements.

**Tech Stack:** Astro 6, TypeScript, Astro content collections, semantic HTML, scoped/global CSS, browser JavaScript, Node 22 built-in test runner

**Spec:** `docs/superpowers/specs/2026-08-16-systems-observatory-redesign.md`

## Global Constraints

- Preserve the current `/til/`, `/til/scroll/`, `/til/day/YYYY/MM/DD/`, and nested individual TIL paths.
- Preserve the existing `groupByDay()` behavior: days newest-first and same-day entries title-ascending.
- Treat a TIL as published only when both `title.trim()` and `description.trim()` are non-empty.
- Do not edit or delete `src/content/til/2026/04/contributing-to-pytorch.md`; exclude it through the publication rule.
- Preserve the Someday canvas, orbital topic model, tooltip, and Stars/Cards transition.
- Use Bricolage Grotesque for display, IBM Plex Sans for prose, and JetBrains Mono for navigation, metadata, and code.
- Use the approved fixed-dark palette: Void `#0c0e14`, Night `#151824`, Raised `#1c2130`, Line `#2b3142`, Starlight `#f2f0e9`, Fog `#9da6b8`, Dim `#687185`, Orbit violet `#b9a4ff`, and Solar amber `#ffb454`.
- Bound normal-page content to `1160px` and article prose to approximately `740px`.
- Support `390×844`, `768×1024`, `1440×900`, and `3440×1233` without document-level horizontal overflow.
- Respect `prefers-reduced-motion` across smooth scrolling, transitions, and Someday animation.
- Preserve unrelated working-tree changes and stage only files named by the active task.

---

## File Responsibility Map

| File | Responsibility |
|---|---|
| `package.json` | Dependency-free unit and generated-site test commands |
| `src/lib/til.ts` | TIL publication, ordering, date keys, and same-day grouping |
| `src/lib/til.test.ts` | Unit contract for TIL publication and grouping |
| `tests/site-output.test.mjs` | Assertions against Astro's generated HTML and routes |
| `tests/source-guard.test.mjs` | Source-level regression guards for Someday safety and removed legacy imports |
| `src/styles/global.css` | Approved tokens, resets, typography, focus, prose primitives, and responsive foundations |
| `src/layouts/BaseLayout.astro` | Document metadata, font loading, global nav, and fullscreen behavior |
| `src/components/Navbar.astro` | Responsive site navigation and orbital brand mark |
| `src/components/SiteFooter.astro` | Quiet global footer used by normal pages |
| `src/components/LearningLoop.astro` | About hero's data-driven Someday-to-TIL signature |
| `src/components/WorkRow.astro` | Expertise row and native detail dialog |
| `src/components/TilEntryRow.astro` | Shared editorial summary for a published TIL |
| `src/components/TilFilters.astro` | Topic buttons, query-string synchronization, and client-side filtering |
| `src/components/ViewToggle.astro` | Index/Reader route switch |
| `src/components/ArticleProse.astro` | Shared slotted article typography |
| `src/components/TimelineScroller.astro` | Accessible date ruler, Today control, pointer dragging, and snapping |
| `src/pages/index.astro` | Data-driven About landing page |
| `src/pages/til/index.astro` | Filterable chronological TIL index |
| `src/pages/til/scroll.astro` | Date-based Reader with same-day tabs |
| `src/pages/til/[...slug].astro` | Individual published TIL route |
| `src/pages/til/day/[...date].astro` | Published same-day collection route |
| `src/pages/want-to-learn.astro` | Someday responsive layout and accessible view controls |
| `public/scripts/blackhole.js` | Canvas rendering, safe card construction, and motion preferences |

---

### Task 1: Establish the Published TIL Contract

**Files:**
- Modify: `package.json`
- Modify: `src/lib/til.ts`
- Create: `src/lib/til.test.ts`

**Interfaces:**
- Consumes: Astro `CollectionEntry<'til'>` values.
- Produces: `isPublishedTil(entry: TilEntry): boolean`, `getPublishedTil(entries: TilEntry[]): TilEntry[]`, and the existing `groupByDay(entries: TilEntry[]): TilDay[]`.

- [ ] **Step 1: Add the Node test command**

Add these scripts beside the existing Astro commands in `package.json`:

```json
"test": "node --experimental-strip-types --test src/lib/til.test.ts",
"test:site": "npm run build && node --test tests/site-output.test.mjs",
"test:source": "node --test tests/source-guard.test.mjs"
```

`test:site` and `test:source` become runnable after their test files are created in Tasks 2 and 7.

- [ ] **Step 2: Write failing publication and ordering tests**

Create `src/lib/til.test.ts`:

```ts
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
```

- [ ] **Step 3: Run the tests and confirm the new exports are missing**

Run: `npm test`

Expected: FAIL because `isPublishedTil` and `getPublishedTil` are not exported.

- [ ] **Step 4: Implement the publication helpers without mutating the caller's array**

Add these exports above `groupByDay()` in `src/lib/til.ts`:

```ts
export function isPublishedTil(entry: TilEntry): boolean {
  return entry.data.title.trim().length > 0
    && entry.data.description.trim().length > 0;
}

export function getPublishedTil(entries: TilEntry[]): TilEntry[] {
  return entries
    .filter(isPublishedTil)
    .sort((a, b) => {
      const byDate = b.data.date.getTime() - a.data.date.getTime();
      return byDate || a.data.title.localeCompare(b.data.title);
    });
}
```

Keep `toDateKey()` and `groupByDay()` intact except for formatting required by the repository's TypeScript style.

- [ ] **Step 5: Verify the data contract**

Run: `npm test`

Expected: 3 tests pass.

- [ ] **Step 6: Commit the shared publication rule**

```bash
git add package.json src/lib/til.ts src/lib/til.test.ts
git commit -m "feat(til): define published entry rules"
```

---

### Task 2: Build the Global Observatory Shell

**Files:**
- Create: `tests/site-output.test.mjs`
- Modify: `src/styles/global.css`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `src/components/Navbar.astro`
- Create: `src/components/SiteFooter.astro`

**Interfaces:**
- Consumes: `BaseLayout` props `title`, `description`, and `fullscreen`.
- Produces: global CSS tokens/classes, the `Navbar` route-aware shell, and `<SiteFooter note="..." />`.

- [ ] **Step 1: Add generated-site assertions for metadata, fonts, and navigation**

Create `tests/site-output.test.mjs`:

```js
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
```

- [ ] **Step 2: Build and confirm the shell assertion fails**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: FAIL because BaseLayout does not emit a description, the new font pair, or the orbital mark.

- [ ] **Step 3: Replace the global token and typography foundation**

Begin `src/styles/global.css` with the approved tokens and base behavior:

```css
:root {
  --void: #0c0e14;
  --night: #151824;
  --raised: #1c2130;
  --line: #2b3142;
  --starlight: #f2f0e9;
  --fog: #9da6b8;
  --dim: #687185;
  --orbit-violet: #b9a4ff;
  --solar-amber: #ffb454;
  --display-font: 'Bricolage Grotesque', sans-serif;
  --body-font: 'IBM Plex Sans', sans-serif;
  --mono-font: 'JetBrains Mono', monospace;
  --content-width: 1160px;
  --reading-width: 740px;

  /* Transitional aliases removed in Task 8 after every route migrates. */
  --bg: var(--void);
  --bg-deep: #07090e;
  --card-surface: var(--raised);
  --border: var(--line);
  --border-subtle: rgba(157, 166, 184, .13);
  --gold: var(--solar-amber);
  --gold-bg: rgba(255, 180, 84, .12);
  --purple: var(--orbit-violet);
  --purple-bg: rgba(185, 164, 255, .1);
  --purple-glow: rgba(185, 164, 255, .15);
  --purple-glow-strong: rgba(185, 164, 255, .3);
  --text-primary: var(--starlight);
  --text-body: var(--fog);
  --text-muted: var(--fog);
  --text-dim: var(--dim);
  --font: var(--mono-font);
  --radius: 12px;
  --radius-sm: 7px;
  --radius-pill: 999px;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; background: var(--void); }
body {
  margin: 0;
  background: var(--void);
  color: var(--fog);
  font-family: var(--body-font);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; }
button, input { font: inherit; }
:focus-visible { outline: 2px solid var(--orbit-violet); outline-offset: 4px; }
.site-container { width: min(calc(100% - 36px), var(--content-width)); margin-inline: auto; }
.utility-label { color: var(--orbit-violet); font: 400 .68rem var(--mono-font); letter-spacing: .14em; text-transform: uppercase; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
```

Retain reusable code/pre styling and the listed compatibility aliases so un-migrated routes remain presentable after this task. Derive every value from the approved tokens. Remove the aliases and old generic `.card`, `.grid-*`, `.btn-*`, and `.tag` design language after their consumers migrate in Tasks 3–8.

- [ ] **Step 4: Add document metadata and the approved font request**

Update `src/layouts/BaseLayout.astro` to accept and emit:

```astro
---
import Navbar from '../components/Navbar.astro';
import '../styles/global.css';

interface Props {
  title?: string;
  description?: string;
  fullscreen?: boolean;
}

const {
  title = 'Kalyan — Software engineer and open-source contributor',
  description = 'Kalyan builds data systems, contributes to Apache Airflow, and writes technical field notes.',
  fullscreen = false,
} = Astro.props;
const canonical = Astro.site ? new URL(Astro.url.pathname, Astro.site) : undefined;
---
```

Emit `description`, canonical, Open Graph title/description/type/url, and `<meta name="theme-color" content="#0c0e14" />`. Replace the current font link with one request containing Bricolage Grotesque 400/500, IBM Plex Sans 400/500, and JetBrains Mono 400/500.

- [ ] **Step 5: Rebuild navigation around the orbital wordmark**

Use route-aware links and this structural contract in `Navbar.astro`:

```astro
<nav class="site-nav" aria-label="Primary navigation">
  <div class="site-nav__inner">
    <a href="/" class="site-brand" aria-label="Kalyan — home">
      <span class="orbit-mark" aria-hidden="true"></span>
      <span>Kalyan</span>
    </a>
    <div class="site-nav__links">
      {links.map((link) => (
        <a href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} class:list={[{ someday: link.label === 'Someday' }]}>
          {link.label}
        </a>
      ))}
    </div>
    <a class="site-nav__github" href="https://github.com/rawwar" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
  </div>
</nav>
```

Implement desktop three-part alignment and the mobile two-row layout from the spec. Keep the navigation readable over Someday by letting that page override only the nav background, not its spacing or controls.

- [ ] **Step 6: Add the quiet shared footer**

Create `src/components/SiteFooter.astro`:

```astro
---
interface Props { note?: string; }
const { note = 'Built with Astro · Learning in public' } = Astro.props;
---
<footer class="site-footer">
  <span>about.foreach.in</span>
  <span>{note}</span>
</footer>
```

Style it as a bounded, wrapping row with a top rule and mono Dim text.

- [ ] **Step 7: Verify the shell and build**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: build succeeds and the shell test passes.

- [ ] **Step 8: Commit the global shell**

```bash
git add tests/site-output.test.mjs src/styles/global.css src/layouts/BaseLayout.astro src/components/Navbar.astro src/components/SiteFooter.astro
git commit -m "feat(ui): establish observatory shell"
```

---

### Task 3: Rebuild the About Experience

**Files:**
- Modify: `tests/site-output.test.mjs`
- Create: `src/components/LearningLoop.astro`
- Create: `src/components/WorkRow.astro`
- Create: `src/components/TilEntryRow.astro`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `getPublishedTil()`, `LearningLoop` counts, and `TilEntryRow` entry data.
- Produces: `<LearningLoop orbitingCount publishedCount />`, `<WorkRow id title summary highlights tech />`, and `<TilEntryRow entry variant="compact" | "index" />`.

- [ ] **Step 1: Add failing About output assertions**

Append to `tests/site-output.test.mjs`:

```js
test('About renders the learning loop, work rows, dialogs, and real recent notes', async () => {
  const html = await page();
  assert.match(html, /data-learning-loop/);
  assert.match(html, /01 in orbit/);
  assert.match(html, /02 published/);
  assert.match(html, /<dialog[^>]+id="work-data-engineering"/);
  assert.match(html, /glibc Internals/);
  assert.match(html, /The vDSO/);
  assert.doesNotMatch(html, /No TIL entries yet/);
});
```

- [ ] **Step 2: Confirm the existing About page fails the new contract**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: FAIL because the learning loop and dialogs do not exist and About still contains the hard-coded empty state.

- [ ] **Step 3: Build the data-driven learning loop**

Create `src/components/LearningLoop.astro` with numeric props and semantic summary text:

```astro
---
interface Props { orbitingCount: number; publishedCount: number; }
const { orbitingCount, publishedCount } = Astro.props;
const orbitLabel = String(orbitingCount).padStart(2, '0');
const publishedLabel = String(publishedCount).padStart(2, '0');
---
<aside class="learning-loop" data-learning-loop aria-label={`${orbitingCount} topics in orbit and ${publishedCount} published notes`}>
  <div class="learning-loop__orbit" aria-hidden="true"></div>
  <div class="learning-loop__core" aria-hidden="true"></div>
  <span class="learning-loop__node learning-loop__node--future" aria-hidden="true"></span>
  <span class="learning-loop__node learning-loop__node--learned" aria-hidden="true"></span>
  <span class="learning-loop__label learning-loop__label--future">Someday</span>
  <span class="learning-loop__label learning-loop__label--process">investigate</span>
  <span class="learning-loop__label learning-loop__label--learned">TIL</span>
  <span class="learning-loop__count">{orbitLabel} in orbit · {publishedLabel} published</span>
</aside>
```

Translate the approved mock's concentric orbit, event horizon, two violet points, amber ring, and responsive single-column behavior into scoped CSS.

- [ ] **Step 4: Build a native-dialog expertise row**

Create `src/components/WorkRow.astro` with this public shape and markup:

```astro
---
interface Props {
  id: string;
  title: string;
  summary: string;
  highlights: string[];
  tech: string[];
}
const { id, title, summary, highlights, tech } = Astro.props;
const dialogId = `work-${id}`;
---
<article class="work-row">
  <h3>{title}</h3>
  <p>{summary}</p>
  <button type="button" class="work-row__open" data-dialog-open={dialogId} aria-haspopup="dialog" aria-label={`View ${title} details`}>↗</button>
</article>
<dialog class="work-dialog" id={dialogId} aria-labelledby={`${dialogId}-title`}>
  <form method="dialog"><button class="work-dialog__close" aria-label="Close details">×</button></form>
  <h2 id={`${dialogId}-title`}>{title}</h2>
  <ul>{highlights.map((highlight) => <li>{highlight}</li>)}</ul>
  <div class="work-dialog__tech">{tech.map((item) => <span>{item}</span>)}</div>
</dialog>
```

Use this component script; native dialog behavior handles Escape and focus containment:

```astro
<script>
  document.querySelectorAll<HTMLButtonElement>('[data-dialog-open]').forEach((button) => {
    const dialog = document.getElementById(button.dataset.dialogOpen || '') as HTMLDialogElement | null;
    if (!dialog) return;
    button.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => button.focus());
  });
</script>
```

- [ ] **Step 5: Build the shared editorial TIL row**

Create `src/components/TilEntryRow.astro`:

```astro
---
import type { TilEntry } from '../lib/til';
interface Props { entry: TilEntry; variant?: 'compact' | 'index'; }
const { entry, variant = 'index' } = Astro.props;
const href = `/til/${entry.id}/`;
const date = entry.data.date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
---
<a class:list={['til-entry-row', `til-entry-row--${variant}`]} href={href} data-til-entry data-tags={entry.data.tags.join('|')}>
  {variant === 'compact' && <time datetime={entry.data.date.toISOString()}>{date}</time>}
  <div>
    {variant === 'index' && <span class="til-entry-row__tags">{entry.data.tags.join(' · ')}</span>}
    <h3>{entry.data.title}</h3>
    <p>{entry.data.description}</p>
  </div>
  <span class="til-entry-row__arrow" aria-hidden="true">↗</span>
</a>
```

Style compact rows with a date gutter and index rows as spacious unboxed entries. Ensure both variants have equivalent hover and focus states.

- [ ] **Step 6: Replace the About page structure and source real collection data**

In `src/pages/index.astro`, import `getCollection`, `getPublishedTil`, the three new components, and `SiteFooter`. Derive data with:

```ts
const publishedTil = getPublishedTil(await getCollection('til'));
const recentTil = publishedTil.slice(0, 2);
const somedayTopics = await getCollection('want-to-learn');
```

Use the exact approved hero statement, supporting copy, credibility strip, four existing expertise data objects, working-set rows, and latest-observations section. Pass a route-specific description to `BaseLayout`. Pass `somedayTopics.length` and `publishedTil.length` to `LearningLoop`; map `recentTil` through `TilEntryRow variant="compact"`.

Render a visitor-facing fallback when the collection is empty:

```astro
{recentTil.length > 0 ? (
  recentTil.map((entry) => <TilEntryRow entry={entry} variant="compact" />)
) : (
  <a class="observations-empty" href="/want-to-learn/">No observations yet — see what is still in orbit.</a>
)}
```

- [ ] **Step 7: Verify About's data and semantic output**

Run: `npm test && npm run build && node --test tests/site-output.test.mjs`

Expected: all unit and generated-site tests pass.

- [ ] **Step 8: Commit the About redesign**

```bash
git add tests/site-output.test.mjs src/components/LearningLoop.astro src/components/WorkRow.astro src/components/TilEntryRow.astro src/pages/index.astro
git commit -m "feat(about): rebuild portfolio landing page"
```

---

### Task 4: Build the Filterable Chronological TIL Index

**Files:**
- Modify: `tests/site-output.test.mjs`
- Create: `src/components/TilFilters.astro`
- Modify: `src/components/ViewToggle.astro`
- Modify: `src/pages/til/index.astro`

**Interfaces:**
- Consumes: `getPublishedTil()`, `groupByDay()`, `TilEntryRow`, and `{ tag: string; count: number }[]`.
- Produces: filter buttons with `data-til-filter`, day groups with `data-til-day`, and Index/Reader navigation.

- [ ] **Step 1: Add failing index, filter, and draft-exclusion assertions**

Append to `tests/site-output.test.mjs`:

```js
test('TIL index renders published chronological rows and topic filters', async () => {
  const html = await page('til');
  assert.match(html, /Observation log · 02 published notes/i);
  assert.match(html, /data-til-filter="systems"/);
  assert.match(html, /data-til-day="2026-06-13"/);
  assert.match(html, /glibc Internals/);
  assert.match(html, /The vDSO/);
  assert.doesNotMatch(html, /contributing-to-pytorch/i);
  assert.doesNotMatch(html, /class="[^"]*til-card/);
});
```

- [ ] **Step 2: Confirm the existing card grid fails**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: FAIL because the route still renders `til-card`, counts the blank draft, and lacks filter data attributes.

- [ ] **Step 3: Implement URL-synchronized filter controls**

Create `src/components/TilFilters.astro`:

```astro
---
interface Filter { tag: string; count: number; }
interface Props { filters: Filter[]; total: number; }
const { filters, total } = Astro.props;
---
<div class="til-filters" aria-label="Filter notes by topic">
  <button type="button" data-til-filter="all" aria-pressed="true">All · {total}</button>
  {filters.map(({ tag, count }) => (
    <button type="button" data-til-filter={tag} aria-pressed="false">{tag} · {count}</button>
  ))}
</div>
<script>
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-til-filter]'));
  const entries = Array.from(document.querySelectorAll<HTMLElement>('[data-til-entry]'));
  const days = Array.from(document.querySelectorAll<HTMLElement>('[data-til-day]'));
  const visibleCount = document.querySelector<HTMLElement>('[data-visible-note-count]');

  function applyFilter(tag: string, updateUrl = true) {
    let count = 0;
    entries.forEach((entry) => {
      const matches = tag === 'all' || (entry.dataset.tags || '').split('|').includes(tag);
      entry.hidden = !matches;
      if (matches) count += 1;
    });
    days.forEach((day) => {
      day.hidden = !day.querySelector('[data-til-entry]:not([hidden])');
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tilFilter === tag)));
    if (visibleCount) visibleCount.textContent = String(count).padStart(2, '0');
    if (updateUrl) {
      const url = new URL(window.location.href);
      tag === 'all' ? url.searchParams.delete('tag') : url.searchParams.set('tag', tag);
      history.replaceState({}, '', url);
    }
  }

  buttons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.tilFilter || 'all')));
  const initial = new URL(window.location.href).searchParams.get('tag') || 'all';
  applyFilter(buttons.some((button) => button.dataset.tilFilter === initial) ? initial : 'all', false);
  window.addEventListener('popstate', () => applyFilter(new URL(window.location.href).searchParams.get('tag') || 'all', false));
</script>
```

Style the native buttons as compact outlined chips. Keep their focus outline visible and use `aria-pressed="true"` for the active appearance.

- [ ] **Step 4: Rename and restyle the view switch**

Keep the existing routes in `ViewToggle.astro`, but change labels and accessible text:

```astro
<nav class="view-toggle" aria-label="Choose TIL view">
  <a href="/til/" aria-current={activeView === 'grid' ? 'page' : undefined}>Index</a>
  <a href="/til/scroll/" aria-current={activeView === 'scroll' ? 'page' : undefined}>Reader</a>
</nav>
```

Use a thin violet underline for the current route rather than a filled segmented-control surface.

- [ ] **Step 5: Replace the sidebar and cards with day rails and entry rows**

In `src/pages/til/index.astro`:

```ts
const publishedTil = getPublishedTil(await getCollection('til'));
const days = groupByDay(publishedTil);
const tagCounts = new Map<string, number>();
for (const entry of publishedTil) {
  for (const tag of entry.data.tags) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
}
const filters = [...tagCounts.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([tag, count]) => ({ tag, count }));
```

Render BaseLayout directly with title `Today I Learned — Kalyan` and description `Technical field notes on Linux, Python, data systems, infrastructure, and open source.` Add a large header with a `data-visible-note-count` span, `TilFilters`, and one `<section data-til-day={day.dateKey}>` per day. The left rail contains the date and observation count; the right side maps entries through `TilEntryRow variant="index"`. Add `SiteFooter` after the main content.

- [ ] **Step 6: Verify filtering markup and published counts**

Run: `npm test && npm run build && node --test tests/site-output.test.mjs`

Expected: all tests pass and generated `/til/index.html` contains two published rows, not the blank draft.

- [ ] **Step 7: Commit the chronological index**

```bash
git add tests/site-output.test.mjs src/components/TilFilters.astro src/components/ViewToggle.astro src/pages/til/index.astro
git commit -m "feat(til): redesign chronological index"
```

---

### Task 5: Unify Article and Day Reading Layouts

**Files:**
- Modify: `tests/site-output.test.mjs`
- Create: `src/components/ArticleProse.astro`
- Modify: `src/pages/til/[...slug].astro`
- Modify: `src/pages/til/day/[...date].astro`

**Interfaces:**
- Consumes: published TIL arrays, `groupByDay()`, and rendered Astro content components.
- Produces: `<ArticleProse><Content /></ArticleProse>` and published-only static paths.

- [ ] **Step 1: Add failing article typography and route assertions**

Append to `tests/site-output.test.mjs`:

```js
test('article and day routes share prose styling and exclude the blank draft route', async () => {
  const article = await page('til', '2026', '06', 'glibc-internals');
  const day = await page('til', 'day', '2026', '06', '13');
  assert.match(article, /class="article-prose"/);
  assert.match(day, /class="article-prose"/);
  assert.match(article, />All notes</);
  await assert.rejects(page('til', '2026', '04', 'contributing-to-pytorch'), { code: 'ENOENT' });
});
```

- [ ] **Step 2: Confirm prose and draft-route assertions fail**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: FAIL because `ArticleProse` is absent and the blank draft currently receives a static path.

- [ ] **Step 3: Create the shared prose contract**

Create `src/components/ArticleProse.astro`:

```astro
<div class="article-prose">
  <slot />
</div>
```

Its scoped global selectors must cover `p`, `h2`, `h3`, `h4`, `a`, `strong`, `em`, `ul`, `ol`, `li`, `blockquote`, `pre`, inline `code`, tables, and images. Use IBM Plex Sans for prose, Bricolage Grotesque for headings, JetBrains Mono for code, a `70ch` maximum measure, visible link underlines, and overflow-safe code/table handling.

- [ ] **Step 4: Filter individual static paths and rebuild article chrome**

Change `getStaticPaths()` in `src/pages/til/[...slug].astro`:

```ts
const allTil = getPublishedTil(await getCollection('til'));
return allTil.map((entry) => ({
  params: { slug: entry.id },
  props: { entry },
}));
```

Use BaseLayout with `entry.data.description`, a centered `article-shell`, an `All notes` back link, date, display title, all tags, `ArticleProse`, and `SiteFooter`.

- [ ] **Step 5: Filter day paths and use the same prose component**

Change the day route to:

```ts
const allTil = getPublishedTil(await getCollection('til'));
const days = groupByDay(allTil);
```

Keep the user's current rendered-entry loop and nested date parameters. Give the day BaseLayout a description of `Technical notes published on ${formattedDate}.` Wrap every rendered `<Content />` in `ArticleProse`, use the same metadata/tag classes as the individual page, and retain one section divider between multiple entries.

- [ ] **Step 6: Verify generated articles and path exclusion**

Run: `npm test && npm run build && node --test tests/site-output.test.mjs`

Expected: all tests pass; the glibc article and June 13 day page contain `.article-prose`; no PyTorch draft path exists.

- [ ] **Step 7: Commit the reading layouts**

```bash
git add tests/site-output.test.mjs src/components/ArticleProse.astro 'src/pages/til/[...slug].astro' 'src/pages/til/day/[...date].astro'
git commit -m "feat(til): unify article reading layouts"
```

---

### Task 6: Refine the Reader and Date Timeline

**Files:**
- Modify: `tests/site-output.test.mjs`
- Modify: `src/pages/til/scroll.astro`
- Modify: `src/components/TimelineScroller.astro`

**Interfaces:**
- Consumes: `getPublishedTil()`, `groupByDay()`, `ArticleProse`, and `entryDates: string[]`.
- Produces: date sections with `data-reader-day`, tab buttons with `data-reader-tab`, and accessible timeline buttons that dispatch `timeline-select` events.

- [ ] **Step 1: Add failing Reader and timeline assertions**

Append to `tests/site-output.test.mjs`:

```js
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
```

- [ ] **Step 2: Confirm the current Reader fails the new contract**

Run: `npm run build && node --test tests/site-output.test.mjs`

Expected: FAIL because the current timeline generates ticks only after load and Reader content lacks the shared prose contract.

- [ ] **Step 3: Render timeline dates as semantic buttons in Astro**

Change `TimelineScroller.astro` to accept `entryDates` directly:

```astro
---
interface Props { entryDates: string[]; }
const { entryDates } = Astro.props;
const entrySet = new Set(entryDates);
const DAY = 86_400_000;
const today = new Date();
today.setUTCHours(0, 0, 0, 0);
const earliestEntry = entryDates.length ? new Date(`${[...entryDates].sort()[0]}T00:00:00.000Z`) : today;
const start = new Date(Math.min(earliestEntry.getTime(), today.getTime() - 90 * DAY));
start.setUTCDate(1);
const end = new Date(today.getTime() + 35 * DAY);
const ticks: { key: string; label: string; entry: boolean; today: boolean; major: boolean }[] = [];
for (let time = start.getTime(); time <= end.getTime(); time += DAY) {
  const date = new Date(time);
  const key = date.toISOString().slice(0, 10);
  const isToday = key === today.toISOString().slice(0, 10);
  const entry = entrySet.has(key);
  ticks.push({
    key,
    label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    entry,
    today: isToday,
    major: entry || isToday || [1, 8, 15, 22].includes(date.getUTCDate()),
  });
}
---
```

Render major ticks as `<button type="button" data-timeline-date={tick.key}>` with an accessible full-date label. Render minor ticks as `aria-hidden="true"` spans. Add `aria-label="Jump to today"` to the Today button and keep Past/Future labels decorative.

- [ ] **Step 4: Replace mouse-only dragging with pointer and keyboard behavior**

The timeline script must use pointer events:

```ts
track.addEventListener('pointerdown', (event) => {
  dragging = true;
  startX = event.clientX;
  startScrollLeft = track.scrollLeft;
  track.setPointerCapture(event.pointerId);
});
track.addEventListener('pointermove', (event) => {
  if (dragging) track.scrollLeft = startScrollLeft - (event.clientX - startX);
});
track.addEventListener('pointerup', (event) => {
  dragging = false;
  track.releasePointerCapture(event.pointerId);
  snapToNearest();
});
```

Every date button dispatches `new CustomEvent('timeline-select', { detail: { date } })` on click. ArrowLeft/ArrowRight on the track focuses the previous/next major tick and scrolls it into view. `snapToNearest()` selects the nearest major button after pointer release. Today scrolls to the tick marked `data-today` without changing the current Reader day when no note exists today.

- [ ] **Step 5: Rebuild Reader chrome around published day groups**

In `src/pages/til/scroll.astro`, derive:

```ts
const publishedTil = getPublishedTil(await getCollection('til'));
const days = groupByDay(publishedTil);
const entryDates = days.map((day) => day.dateKey);
```

Keep the user's nested rendered-day structure and give BaseLayout the description `Read Kalyan's technical observations by date.` Rename attributes to `data-reader-day` and `data-reader-tab`; add complete tab semantics (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, and matching `role="tabpanel"` IDs); wrap entry bodies in `ArticleProse`; pass `entryDates` into `TimelineScroller`.

Update `showDay(index)` so it toggles day visibility, resets to the first entry, updates Prev/Next `disabled` state, and preserves the current same-day tab implementation. Reserve bottom padding equal to the timeline height plus `32px`.

- [ ] **Step 6: Verify Reader output and unit behavior**

Run: `npm test && npm run build && node --test tests/site-output.test.mjs`

Expected: all tests pass and Reader output contains only the June 13 published day with two tabs.

- [ ] **Step 7: Commit Reader and timeline improvements**

```bash
git add tests/site-output.test.mjs src/pages/til/scroll.astro src/components/TimelineScroller.astro
git commit -m "feat(til): refine reader timeline"
```

---

### Task 7: Refine Someday Without Replacing It

**Files:**
- Create: `tests/source-guard.test.mjs`
- Modify: `src/pages/want-to-learn.astro`
- Modify: `public/scripts/blackhole.js`

**Interfaces:**
- Consumes: `window.__TOPICS__`, native `matchMedia`, and the existing Someday DOM IDs.
- Produces: safe topic-card DOM, responsive black-hole dimensions, and reduced-motion-aware transitions.

- [ ] **Step 1: Add source guards for safe card construction and reduced motion**

Create `tests/source-guard.test.mjs`:

```js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Someday constructs topic cards with textContent and respects reduced motion', async () => {
  const source = await readFile(new URL('../public/scripts/blackhole.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /card\.innerHTML\s*=/);
  assert.match(source, /textContent\s*=/);
  assert.match(source, /prefers-reduced-motion/);
});
```

- [ ] **Step 2: Confirm the safety guard fails**

Run: `node --test tests/source-guard.test.mjs`

Expected: FAIL because the current card builder assigns topic strings through `innerHTML` and does not query reduced-motion preferences.

- [ ] **Step 3: Replace string-generated cards with safe DOM construction**

In `public/scripts/blackhole.js`, replace `buildCards()` with:

```js
function textElement(className, value) {
  const element = document.createElement('div');
  element.className = className;
  element.textContent = value;
  return element;
}

function buildCards() {
  cardsGrid.replaceChildren();
  topics.forEach((topic) => {
    const card = document.createElement('article');
    card.className = 'someday-card';
    const tag = document.createElement('span');
    tag.className = 'sc-tag';
    tag.textContent = topic.tag;
    card.append(tag, textElement('sc-title', topic.title), textElement('sc-desc', topic.description));
    cardsGrid.appendChild(card);
  });
}
```

- [ ] **Step 4: Derive black-hole dimensions from the viewport**

Replace the fixed radius constants with variables updated by `resize()`:

```js
let bhRadius = 52;
let diskInner = 60;
let diskOuter = 180;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  cx = W / 2;
  cy = H / 2;
  bhRadius = Math.max(38, Math.min(58, Math.min(W, H) * 0.065));
  diskInner = bhRadius + 8;
  diskOuter = Math.max(130, Math.min(190, Math.min(W, H) * 0.22));
}
```

Replace all `BH_RADIUS`, `DISK_INNER`, and `DISK_OUTER` references with the corresponding variables. Keep visual layer order and colors unchanged.

- [ ] **Step 5: Respect reduced motion in orbit and view transitions**

Add once near initialization:

```js
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const transitionMs = () => reducedMotion.matches ? 0 : 1300;

function syncMotionPreference() {
  document.getElementById('spacePage')?.classList.toggle('reduced-motion', reducedMotion.matches);
}

syncMotionPreference();
reducedMotion.addEventListener('change', syncMotionPreference);
```

Skip angle increments when `reducedMotion.matches`, use `transitionMs()` for both view-transition timeouts, and add/remove a `reduced-motion` class on `.space-page` when the media query changes. CSS for that class removes dot transitions and canvas-adjacent animation.

- [ ] **Step 6: Fix Someday navigation and mobile control placement**

In `want-to-learn.astro`:

- pass description `Future topics orbiting Kalyan's learning queue.` to BaseLayout;
- add `aria-label="Choose Someday view"` to the view-switch container;
- add `aria-pressed` states to Stars/Cards buttons and update them in the existing click handler;
- position the switch below the navigation at widths below `720px`;
- constrain the page label with `left` and `right` mobile gutters;
- add enough top padding to the Cards layer for the two-row mobile nav and view switch;
- keep Cards as native DOM content available to keyboard and assistive-technology users.

- [ ] **Step 7: Verify Someday guards and production build**

Run: `node --test tests/source-guard.test.mjs && npm run build && node --test tests/site-output.test.mjs`

Expected: source guards and generated-site tests pass; Astro builds without client-script errors.

- [ ] **Step 8: Commit targeted Someday refinements**

```bash
git add tests/source-guard.test.mjs src/pages/want-to-learn.astro public/scripts/blackhole.js
git commit -m "fix(someday): improve responsive accessibility"
```

---

### Task 8: Remove Legacy Layouts and Complete Cross-Viewport Verification

**Files:**
- Modify: `tests/source-guard.test.mjs`
- Delete: `src/layouts/SidebarLayout.astro`
- Delete: `src/components/Sidebar.astro`
- Delete: `src/components/Card.astro`
- Delete: `src/components/TilCard.astro`
- Modify as required by verified defects: files changed in Tasks 2–7 only

**Interfaces:**
- Consumes: the complete Observatory implementation and all earlier tests.
- Produces: no legacy sidebar/card imports, a clean static build, and verified responsive/interactive behavior.

- [ ] **Step 1: Add failing guards against legacy component imports**

Append to `tests/source-guard.test.mjs`:

```js
test('routes no longer depend on legacy sidebar or card components', async () => {
  const files = [
    '../src/pages/index.astro',
    '../src/pages/til/index.astro',
    '../src/pages/til/scroll.astro',
  ];
  const source = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), 'utf8')))).join('\n');
  assert.doesNotMatch(source, /SidebarLayout|TilCard|from ['"][^'"]*\/Card\.astro/);
});
```

- [ ] **Step 2: Run the guard before deletion**

Run: `node --test tests/source-guard.test.mjs`

Expected: PASS only if Tasks 3 and 4 fully removed legacy imports. If it fails, migrate the reported import before deleting its file.

- [ ] **Step 3: Confirm repository-wide imports are gone and delete obsolete files**

Run:

```bash
rg -n 'SidebarLayout|components/Sidebar|components/Card|TilCard' src
```

Expected: no matches.

Delete the four named legacy files. Do not delete `ViewToggle.astro` or `TimelineScroller.astro`. Remove the now-unused compatibility aliases plus `.card`, `.grid-*`, `.btn-*`, and `.tag` selectors from `global.css`; retain any token or prose rule still referenced by generated pages.

- [ ] **Step 4: Run the complete automated suite**

Run:

```bash
npm test
node --test tests/source-guard.test.mjs
npm run build
node --test tests/site-output.test.mjs
git diff --check
```

Expected: every test passes, Astro generates all published routes, and `git diff --check` reports no whitespace errors.

- [ ] **Step 5: Verify About in the browser at all required viewports**

At `390×844`, `768×1024`, `1440×900`, and `3440×1233`, verify:

- no horizontal overflow;
- two-row mobile navigation and centered desktop navigation;
- hero copy, learning loop, credibility strip, working rows, and recent notes match the approved mock;
- the content shell remains bounded on ultrawide;
- each expertise dialog opens by mouse and keyboard, closes by button, backdrop, and Escape, and restores trigger focus.

- [ ] **Step 6: Verify TIL Index, Reader, article, and day interactions**

At the same four viewports, verify:

- Index shows two published notes and no blank April card;
- `systems`, `glibc`, and `performance` filters update visible rows, day visibility, pressed state, URL query, and visible count;
- reloading a filtered URL restores the filter;
- Index/Reader navigation uses the existing routes;
- same-day Reader tabs switch entries and expose correct selected state;
- Previous/Next stop at day boundaries and visibly disable;
- timeline buttons, keyboard arrows, pointer/touch drag, snapping, and Today work;
- timeline never covers the last article paragraph;
- individual and day prose remains readable and code blocks scroll within the viewport.

- [ ] **Step 7: Verify Someday and reduced-motion behavior**

Verify:

- Stars and Cards controls clear the navigation at mobile widths;
- the black hole scales without clipping at all four viewports;
- topic hover and tooltip still work with pointer input;
- Cards are reachable by keyboard;
- reduced-motion mode freezes orbit updates and removes the 1.3-second morph while preserving both views;
- the browser console has no errors on About, TIL Index, Reader, an article, a day page, or Someday.

- [ ] **Step 8: Apply only evidence-backed visual corrections and rerun verification**

For every defect found in Steps 5–7, record the route, viewport, and visible failure before editing. Restrict fixes to files already changed by Tasks 2–7, rerun the relevant browser check, then rerun the complete commands from Step 4.

- [ ] **Step 9: Commit cleanup and verified corrections**

```bash
git add tests/source-guard.test.mjs src/styles/global.css src/layouts/BaseLayout.astro src/components src/pages public/scripts/blackhole.js
git commit -m "refactor(ui): remove legacy card layouts"
```

---

## Completion Criteria

- Every requirement in `docs/superpowers/specs/2026-08-16-systems-observatory-redesign.md` is represented by a task above.
- Unit, source-guard, generated-site, and Astro build commands all pass.
- Only complete TIL entries appear anywhere public.
- About and TIL match the approved Systems Observatory mock at mobile, desktop, and ultrawide sizes.
- Someday retains its existing concept and interactions with responsive and accessibility defects corrected.
- The final worktree preserves the user's pre-existing same-day grouping changes and unrelated content files.
