# Forge: the chosen redesign direction (Dec 2026)

Three directions were prototyped in `design/concepts/` (open `index.html`):

- **A · Atlas**: a photo-led field guide. Full-bleed licensed photographs, a scrolling lesson with a pinned figure, and course topics laid out as photo plates.
- **B · Folio**: an interactive essay. A readable text column with live figures inline and sources in the margin.
- **C · Lens**: a map-first canvas. The whole screen is the map, a side panel explains whatever you click, and practice happens on the map.

## Decision

The decision is **Atlas as the base, with Folio's essay and Lens's canvas used where the content calls for them.** Landon asked for this to be finished without waiting ("finish everything and auto approve everything"), so Claude made the call. Landon can still overrule it.

Why:

1. **Atlas best fixes the biggest complaint.** In the old app, visuals were secondary. Atlas opens every lesson on a photograph or on the interactive lab itself, and it gives the lab a full-width band of its own.
2. **Folio is right for reading.** The explanation paragraphs in the course data are long, so they read best in a roughly 680 px column. Next to that column sits a margin listing the original sources. Every claim stays one click from its PDF page, and the margin keeps the page from feeling like a narrow centre column.
3. **Lens is right for space.** The El Niño, plate-boundary and glacier labs get a wider "canvas" band (`VISUAL_LAYOUT` in `src/design/imagery.ts`). Building the full Lens interaction into the real labs is follow-up work, because it would mean changing the labs themselves.
4. **Lessons vary by content.** Topics with a fitting licensed photo open on it. Topics without one (for example toxicology and risk policy) open on the diagram, laid out beside the title. That way not every page shares one composition.

## What changed in the app

- **Tokens.** The dark theme is moss-charcoal and is now the default. The light theme is warm paper. Variable names in `src/styles.css` are unchanged.
- **Fonts.** Newsreader, Public Sans and IBM Plex Mono are self-hosted in `/public/fonts`, so they work offline. Google Fonts has been removed.
- **Navigation.** One slim bar holds the brand, the course menu and Learn · Practice · Missed · Review · Sources. It replaces the six-tab left rail and the mobile header. The bar hides while you scroll down and goes transparent over photographs.
- **Learn It.** It is now `src/components/forge/ForgeLearnView.tsx`. The sections run: opening, intro and terms, visual band, essay with margin, lecture slides, optional check, worked example, misconceptions, practice band, and next-concept plate. A lesson rail shows section progress, depth and sources. The source sheet slides in from the right and can be pinned. Grading and mastery logic is copied unchanged.
- **Home.** It is now `src/components/forge/ForgeHomeView.tsx`. It opens on a cover photograph with a headline about the next exam and today's real plan. Each course then appears as a plate listing its concepts. The archive is a single quiet line.
- **Practice, Missed, Review, Sources and the Lab 2 archive.** These keep their components, but a `.forge-page` CSS layer removes the boxes, widens the pages and sets headings and questions in Newsreader.

## What did not change

- `src/data/*`, the hooks and the storage keys (`study-forge-geog104-v2` and `study-forge-multicourse-v1`).
- The Lab 2 views.
- The grading basis labels.
- The old `CourseLearnView` and `MultiCourseHomeView` are still in the code base as a fallback.
