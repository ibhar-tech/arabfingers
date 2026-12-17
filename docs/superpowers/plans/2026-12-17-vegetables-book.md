# Vegetables book Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (the owner's standing choice) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/vegetables` and one tabbed, narrated notebook per vegetable, carrot first.

**Architecture:** `lib/vegetables.ts` holds the data. `StoryBook` gains optional props (media folder, tabs, cut-out first page, tag, next book); stories pass none of them. `story-media.mjs` makes vegetables with the same commands.

**Tech Stack:** Next 16, React 19, framer-motion, CSS modules, Vitest, Playwright, the hidden Chrome fleet.

**Spec:** `docs/superpowers/specs/2026-12-17-vegetables-book-design.md`

## Global Constraints

- Branch `vegetables-book`. Nothing reaches `main` until the owner approves all eight.
- Story tests pass unchanged; stories look and behave as before.
- Full tashkeel in every Arabic page; no digits or letters inside paintings; counts come from `lib/`.
- No popunder on `/vegetables` or below it. Banners above and below, never inside.
- Voices: Sulafat (Arabic), Leda (English).
- Tab targets at least 44 px. "Reduce motion" stops the sway and the hop.

## Review Focus

- A tab pressed while a clip plays: the clip stops and the new page is silent.
- A tab that jumps back several pages: the leaf turns backwards, once.
- The recipe page on a narrow desktop (900 px): three steps in two languages must not run under the controls.
- Keyboard users: focus stays on the tab list while pages turn.
- Arriving at `/vegetables` from a page that loaded the popunder: it is shed.

---

### Task 1: Data and media paths

**Files:** Create `lib/vegetables.ts`, `tests/vegetables.test.ts`. Modify `lib/storyMedia.ts`.

**Produces:**
- `type VegetablePage = { ar: string; translit: string; en: string }` (`\n` separates the recipe's lines)
- `type Vegetable = { slug; nameAr; nameEn; translit; also: string[]; pages: VegetablePage[] }`
- `vegetables: Vegetable[]`, `VEGETABLE_TABS: { en: string; ar: string }[]` (hello, grows, inside, helps, taste, recipe)
- `storyImage(slug, i, set?)`, `storyAudio(slug, i, lang, set?)`, `storyTimingsUrl(slug, set?)` with `type BookSet = "stories" | "vegetables"`, default `"stories"`

- [ ] Tests: each vegetable has one page per tab; every Arabic word of two or more letters carries a vowel mark; no digits; recipe has at least 3 lines in all three fields with equal counts; `nameAr` stripped of marks is in the word page's vegetable group; `storyImage("carrot", 0, "vegetables")` is `/images/vegetables/carrot/01.webp?v=1`.
- [ ] Run `npx vitest run tests/vegetables.test.ts`, expect failure (module missing). Implement. Expect pass.
- [ ] Commit `feat: data for the vegetables book, carrot first`.

### Task 2: Media pipeline

**Files:** Modify `scripts/story-media.mjs`. Create `scripts/assets/vegetable-art.json` (`{ "<slug>": { "cast": "…", "pages": [six descriptions] } }`).

- [ ] `jobs <slug>` for a vegetable writes `hello.json` (page 01, ratio 3:4, `background: "Transparent"`) and `images.json` (02–06, 4:3, opaque), plus both voice jobs; `finish <slug>` writes to the vegetables folders, trims the cut-out's empty edges and keeps its transparency.
- [ ] Run `jobs carrot`, read the JSON, submit to the fleet. Run `jobs nuura-wan-nujuum` and confirm its files are unchanged.
- [ ] Commit.

### Task 3: Reader with tabs

**Files:** Modify `components/storybook/StoryBook.tsx`, `StoryBook.module.css`. Test: `tests/e2e/vegetables.spec.ts`.

**Produces:** optional props `set?: BookSet`, `tabs?: string[]`, `cutout?: boolean`, `tag?: string`, `next?: { href: string; label: string }`.

- [ ] E2E tests (written first, fail on 404): a tab shows its page and sets `aria-selected`; the tab stops a playing clip; from taste back to grows turns the picture leaf only; ArrowLeft/Right with focus on a tab moves focus to the new tab; every tab is at least 44 px on a 390 px phone and nothing overflows; recipe text stays above the controls at 900, 1024 and 820 px; tapping the carrot plays `01_ar.mp3`; axe has no serious finding.
- [ ] Implement. `turn(step)` becomes `go(target)`. Recipe lines are block spans; word highlight counts across lines. Transliteration is hidden on multi-line pages.

### Task 4: Pages and ads

**Files:** Create `app/[locale]/vegetables/page.tsx`, `app/[locale]/vegetables/[slug]/page.tsx`. Modify `components/ReadingAds.tsx`.

- [ ] E2E tests: both pages load in both languages; the book page's server HTML holds all six texts; unknown slug is 404; popunder absent on both pages and shed when arriving from `/en/learn`; social bar present.
- [ ] Implement; run the new and the story specs on Chromium and WebKit. Commit.

### Task 5: Carrot check with the owner

- [ ] `finish carrot`; look at each painting against its sentence; read `qa.md`; redo what is wrong.
- [ ] Screenshots (Arabic and English, desktop and phone, tabs, cover page) and the clips go to the owner. **Stop for their answer.**

### Task 6: The other seven, text

- [ ] Write the seven texts in `lib/vegetables.ts` from the spec's table; proofread tashkeel with a second reader; give the owner the Arabic to read. **Stop for their answer.** Rename the potato on the word page (`بطاطس`) with its FAQ.

### Task 7: The other seven, art and voice

- [ ] Art lines, `jobs`, fleet, `finish`, look at all 42 pictures, check all 84 clips.

### Task 8: Register, check, ship

**Files:** `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/feed.xml/route.ts`, `lib/contentDates.ts`, `components/SiteFooter.tsx`, `lib/activityCatalog.ts`, `app/[locale]/stories/page.tsx`, the word page, the colouring pack page, `tests/e2e/paper-look.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/sitemap.test.ts`, `CLAUDE.md`, the progress log (H4).

- [ ] Register everywhere the spec lists. Every gate in `CLAUDE.md`. One fresh reviewer for the branch. Owner's yes. Merge, push, watch the Workers Build and `e2e`, check the live pages.
