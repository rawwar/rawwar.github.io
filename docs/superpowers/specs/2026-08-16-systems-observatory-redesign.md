# Systems Observatory Portfolio Redesign

**Site:** about.foreach.in  
**Date:** 2026-08-16  
**Status:** Approved visual direction  
**Reference mock:** `.superpowers/brainstorm/26588-1786895057/content/recommended-direction.html`

## Purpose

Redesign the About and Today I Learned experiences around a single personal idea: Kalyan investigates systems, keeps future topics in orbit on Someday, and publishes discoveries as dated TIL observations.

The site should establish three things quickly for technical peers, prospective collaborators, and hiring readers:

- Kalyan builds production data and infrastructure systems.
- Kalyan contributes meaningfully to open source, especially Apache Airflow.
- Kalyan learns in public through concrete technical writing.

Someday remains the site's theatrical visual anchor. About and TIL borrow its conceptual language, palette, and restrained orbital motifs without reproducing a space animation on every page.

## Design Direction

The approved direction is **Systems Observatory**: an editorial technical field station surrounding the existing Someday universe.

The current dark theme remains, but the interface moves away from uniform glowing cards, a site-wide monospaced typeface, and persistent sidebars. Hierarchy comes from typography, spacing, chronology, and thin structural rules. Purple and amber carry meaning rather than decorating every surface:

- violet identifies ideas, observations, dates, and the Someday orbit;
- amber identifies transformation, active links, and technical metadata;
- borders and surfaces remain neutral and quiet.

### Signature Element

The About hero contains a data-driven learning loop:

`Someday → investigate → TIL`

It reports the number of complete Someday topics and published TIL notes. Its orbit and event-horizon geometry visually references the black hole without embedding another canvas. This is the one expressive visual gesture on About; surrounding content stays editorial and restrained.

## Visual System

### Color Tokens

| Token | Value | Use |
|---|---:|---|
| Void | `#0c0e14` | Primary page background |
| Night | `#151824` | Elevated navigation and subtle secondary surfaces |
| Raised | `#1c2130` | Code blocks and intentionally bounded controls |
| Line | `#2b3142` | Dividers, control outlines, and content structure |
| Starlight | `#f2f0e9` | Primary text |
| Fog | `#9da6b8` | Body and supporting text |
| Dim | `#687185` | Dates, counts, and secondary metadata |
| Orbit violet | `#b9a4ff` | Observations, timeline points, and future ideas |
| Solar amber | `#ffb454` | Active transitions, links, and technical labels |

Transparent variants derive from these tokens; no additional accent hues are introduced.

### Typography

- **Display:** Bricolage Grotesque, weights 400 and 500. Used for large page titles, section statements, and note titles.
- **Body:** IBM Plex Sans, weights 400 and 500. Used for introductions, descriptions, and article prose.
- **Utility and code:** JetBrains Mono, weights 400 and 500. Used for navigation, dates, tags, counts, code, and small labels.

Fonts load through one Google Fonts request with preconnect hints. System fallbacks keep the page usable if fonts do not load.

### Layout

- Global content width: `1160px` inside a centered shell.
- Global horizontal gutter: fluid, with a minimum of `18px` on mobile.
- Reading width: approximately `720–760px` for article prose.
- Major sections use generous vertical space and thin dividers rather than enclosing cards.
- Large screens retain the centered content shell instead of expanding cards across the full viewport.

## Global Navigation

Replace the all-caps wordmark with a compact orbital mark and `Kalyan` label. Keep About, TIL, Someday, and GitHub as the only primary destinations.

- Desktop: brand left, section links centered, GitHub right.
- Mobile: brand and GitHub share the first row; section links form a full-width second row.
- Active navigation uses Starlight text. Someday retains Solar amber to signal the distinct experience.
- Every link receives a visible keyboard focus treatment.
- The nav remains static on normal pages. Someday may overlay it on the canvas, with an opaque-enough background for contrast.

## About Page

### Hero

Remove the sidebar. Present a two-column hero on desktop and a single column on mobile.

The primary statement is:

> I build systems that keep data moving—and leave the machinery better.

Supporting copy identifies Kalyan, Astronomer, production Python, open source, and learning through investigation. Two text links lead to TIL and GitHub.

The secondary column contains the learning-loop illustration and real content counts.

### Credibility Strip

Directly below the hero, show three facts:

- Currently: Astronomer
- Open source: Apache Airflow Committer
- Focus: Data systems and infrastructure

On desktop these occupy three equal columns separated by rules. On mobile they become stacked rows.

### Working Set

Replace the four card grid with editorial rows for:

- Data engineering
- Python and ML systems
- Cloud and infrastructure
- Open source

Each row contains a concise summary and a button that opens its detailed highlights and technologies in a native `<dialog>`.

If a modal remains, it must:

- use native button semantics for triggers;
- expose dialog labelling and modal state;
- move focus into the dialog on open;
- trap focus while open;
- close on Escape and backdrop activation;
- restore focus to the triggering control.

### Latest Observations

Replace the hard-coded empty state with the two most recent complete TIL entries from the Astro collection. Render each as a dated editorial row with title, compact description, and direct article link.

When no complete entries exist, show a deliberate empty state linking to Someday rather than author-facing copy such as “Start writing.”

## TIL Index

### Header

The page opens with:

- utility label containing the published note count;
- large `Today I Learned` title;
- subtitle `Small discoveries from large systems.`;
- Index/Reader view switch.

Rename the current Grid/Scroll labels to **Index/Reader**. The underlying routes remain `/til/` and `/til/scroll/` for compatibility.

### Filtering

Replace the desktop sidebar with horizontal topic filters below the header. Each filter displays its complete-entry count.

- Filters work on both desktop and mobile.
- The selected filter is represented in the URL query string as `?tag=<tag>`.
- Filtering happens client-side after static generation and updates the visible day groups and note count.
- A day heading is hidden if none of its notes match.
- `All` clears the query and restores all complete entries.

### Chronological Index

Use the existing `groupByDay` behavior as the canonical data structure. Preserve the user's in-progress same-day grouping and nested day routes.

Each day is a two-column group on desktop:

- left rail: date, observation count, and a subtle violet timeline point;
- right column: one or more editorial note rows.

On mobile the date moves above the entries and the decorative vertical rail disappears. Note rows contain tags, title, description, and a directional affordance. They do not use elevated card backgrounds.

### Incomplete Entries

A TIL entry is publishable only when its trimmed title and description are non-empty. Incomplete Markdown files remain available to the author but are excluded from:

- published counts;
- About's recent observations;
- TIL filters and day groups;
- Index and Reader navigation;
- day pages and individual static paths.

This prevents the existing blank `contributing-to-pytorch.md` draft from rendering as an empty card.

## TIL Reader

Retain the current date-based Reader route and same-day entry tabs.

- Reading content stays centered at approximately `740px`.
- The page header and Index/Reader switch align to the reading column rather than the viewport.
- Same-day tabs remain visible only when a date has multiple notes.
- Previous and next controls move between days and expose disabled states at the ends.
- Timeline selection continues to dispatch a date selection to the Reader.
- The bottom timeline becomes quieter and avoids covering article content by reserving matching page padding.
- Pointer dragging, touch dragging, keyboard operation, and the Today action are supported.
- Timeline ticks and labels are generated without large inline style strings, allowing responsive and focus styling in CSS.

Reduced-motion users receive instant view changes and no smooth-scrolling or glowing animation.

## Article and Day Pages

Use one shared article presentation for individual entries, day collections, and Reader content.

- Body text uses IBM Plex Sans with an approximately `70ch` measure.
- Headings use Bricolage Grotesque and receive consistent vertical rhythm.
- Inline code and blocks use JetBrains Mono.
- Code blocks have a Raised background, restrained border, useful horizontal overflow, and sufficient mobile padding.
- Links are visibly distinguishable without relying only on color.
- Lists, blockquotes, tables, images, and nested headings receive explicit prose styles.
- The back link names its destination consistently as `All notes`.

Day pages preserve the existing nested `/til/day/YYYY/MM/DD/` paths and render every complete entry for that day.

## Someday Refinements

Someday's black-hole canvas, orbital topic model, tooltip, and Stars/Cards transition remain conceptually unchanged.

Only targeted refinements are in scope:

- use the redesigned global navigation;
- position the Stars/Cards switch below or within safe navigation space on mobile;
- scale the black hole and label relative to viewport dimensions;
- keep the label inside mobile gutters;
- provide keyboard-accessible topic discovery through the Cards view;
- make Cards the accessible fallback when canvas interaction is unavailable;
- stop orbital and transition motion under `prefers-reduced-motion`;
- escape topic content before inserting it into generated card markup;
- retain the current deep-space background and amber/violet black-hole treatment.

## Component and Data Structure

### Shared utilities

Extend `src/lib/til.ts` with a complete-entry predicate and helpers for sorted, published TIL data. All pages use these helpers instead of independently filtering and sorting content.

### Shared components

The implementation should converge on these boundaries:

- `Navbar.astro`: global responsive navigation and orbital mark.
- `LearningLoop.astro`: data-driven About hero signature.
- `WorkRow.astro`: accessible About expertise row and native dialog.
- `TilEntryRow.astro`: shared editorial note summary.
- `TilFilters.astro`: client-side topic filtering with URL synchronization.
- `ViewToggle.astro`: Index/Reader navigation.
- `ArticleProse.astro`: one slotted article presentation contract.
- `TimelineScroller.astro`: retained date navigation with improved markup, touch, and keyboard support.

Remove `SidebarLayout.astro`, `Sidebar.astro`, `Card.astro`, and `TilCard.astro` after migrating every route away from their imports.

## Interaction and Motion

Motion remains concentrated in Someday. Normal pages use only short opacity, color, and one-axis transitions for hover, focus, disclosure, and page controls.

- Hover and focus states must communicate the same affordance.
- Interactive rows do not translate or glow dramatically.
- No scroll-triggered reveal sequence is required.
- `prefers-reduced-motion: reduce` disables smooth scrolling and nonessential transitions.

## Responsive Behavior

Verify at minimum:

- `390 × 844` mobile;
- `768 × 1024` tablet;
- `1440 × 900` standard desktop;
- `3440 × 1233` ultrawide.

At every size:

- there is no horizontal document overflow;
- navigation controls do not overlap;
- text remains readable without browser zoom;
- line length stays bounded on ultrawide displays;
- timeline controls do not obscure Reader content;
- focus indicators remain visible.

## Metadata and Document Quality

Update `BaseLayout.astro` to support page descriptions and basic social metadata. Every route provides a meaningful title and description. Include a theme-color declaration matching Void.

Use semantic landmarks, one primary page heading, descriptive link text, labelled controls, and decorative SVGs hidden from assistive technology.

## Verification

### Automated

- Add unit coverage for complete-entry filtering and same-day grouping.
- Run Astro's type/content checks if available in the installed version.
- Run `npm run build` and confirm all intended static routes generate.
- Scan generated pages for empty titles and obvious empty links.

### Browser

- Compare About and TIL against the approved mock at mobile, desktop, and ultrawide sizes.
- Verify About disclosures by mouse and keyboard, including focus restoration.
- Verify real recent TIL data appears on About.
- Verify tag filtering, query synchronization, and empty-filter behavior.
- Verify Index/Reader navigation, same-day tabs, previous/next limits, timeline selection, Today, dragging, touch, and keyboard controls.
- Verify article typography with the longest current glibc entry and its code blocks.
- Verify Someday Stars/Cards transition, tooltip, mobile navigation clearance, and reduced-motion behavior.
- Check browser console output for errors on every route.

## Scope Boundaries

The redesign does not add a CMS, site search, analytics, theme switcher, contact form, or new content schema fields. It does not rewrite the existing TIL articles or change their public slug structure. The incomplete PyTorch draft remains untouched and is handled through publication filtering.

The implementation preserves unrelated working-tree changes and builds directly on the current same-day TIL work rather than replacing it.
