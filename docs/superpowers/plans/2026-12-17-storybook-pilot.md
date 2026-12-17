# Storybook Pilot ("The Happy Rabbit") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/[locale]/stories/al-arnab-al-saeed` into a painted-notebook reader with one watercolour painting per scene and Google TTS narration in Arabic and English with word highlighting, as the pilot for the remaining 12 stories.

**Architecture:**
- **Media:** generated off-site through the hidden Chrome fleet (`aistudio_image` and `aistudio_tts` jobs), finished locally (WebP, loudness, Whisper word timings), then committed under `public/`.
- **Data:** paths come from the slug and scene index in one small module. `lib/stories.ts` is unchanged.
- **Reader:** a client component that turns the existing server-rendered scenes into a book. All story text stays in the server HTML.

**Tech Stack:**
- Site: Next 16 + next-intl, with the libraries already installed (`framer-motion`, `howler`, `lucide-react`).
- Media tools: `sharp` (already a dependency), `ffmpeg`, and Whisper through `~/socials/workers/align_whisper.py` (`uv run`).
- Tests: Vitest and Playwright with axe.

**Spec:** `docs/superpowers/specs/2026-12-17-storybook-redesign-design.md`

## Global Constraints

- **Dependencies:** none new in `package.json`.
- **Data module:** `lib/stories.ts` stays data-only and its types are unchanged, because `scripts/build-stories.mjs` imports it.
- **Media paths:**
  - images: `/images/stories/<slug>/<n>.webp`, with `n` counted from 1 and two digits (`01`…`12`);
  - clips: `/audio/stories/<slug>/<n>_ar.mp3` and `<n>_en.mp3`;
  - timings: `/audio/stories/<slug>/timings.json`;
  - frame: `/images/storybook/frame.webp` (≤ 300 KB) and `/images/storybook/page.webp` (≤ 120 KB).
- **No reference material:** no file from the reference site (`scratchpad/ref`) is read into any prompt, script or commit.
- **Text in images:** prompts end with "STRICT: zero text, zero letters, zero numbers, zero logos." Arabic is always HTML.
- **Story text:** every Arabic, transliteration and English sentence stays in the server-rendered HTML. The book adds no text that exists only on the client.
- **Ads:** `<ReadingAds placement="top" />` goes directly above the book, and PageLayout's end ad stays below. No ad inside the book.
- **Audio:** default language Arabic. Clips are mono MP3, 64 kbps, loudness-normalised to about -16 LUFS, with silence trimmed.
- **Fleet:**
  - Run `~/socials/chrome-fleet/bin/sbatch status` before submitting.
  - Submit with `sbatch submit <job.json> --wait`.
  - Spend no Flow credits; never click Upgrade, Buy, Accept Terms or a CAPTCHA.
- **UI checks:** headless (`agent-browser`), never on desktop `:0`.
- **Deploys:** nothing is pushed to `main` until the owner approves the pilot (Task 6). Then run every gate: `npm run lint`, `npm run typecheck`, `npm test`, `npm run knip`, `npm run build`, and e2e.

## Review Focus

1. **Missing media:** a story whose images or audio don't exist yet (the other 12 until they are batched) must render exactly as today, with no broken images or dead Listen buttons. *Pinned in Task 4 (`fallback` e2e).*
2. **RTL:** on `/ar`, the "next" control and the page turn go right to left, and ArrowLeft advances. *Pinned in Task 4.*
3. **Phones (390×844):** the book stacks with no horizontal scroll, and its controls are at least 44 px. *Pinned in Task 4.*
4. **Leaving a playing page:** turning the page or switching language while a clip plays stops it; two clips never overlap. *Pinned in Task 3 (unit) and Task 4.*
5. **Timings that don't match the words:** when the Whisper word count differs from the sentence's word count, highlighting falls back to spacing by word length rather than drifting or crashing. *Pinned in Task 1.*

---

### Task 1: Story media paths and word timings

**Files:**
- Create: `lib/storyMedia.ts`
- Test: `tests/storyMedia.test.ts`

**Interfaces:**
- Produces:
  - `storyImage(slug: string, i: number): string` (i is zero-based) → `/images/stories/${slug}/${pad2(i+1)}.webp`
  - `storyAudio(slug: string, i: number, lang: "ar" | "en"): string` → `/audio/stories/${slug}/${pad2(i+1)}_${lang}.mp3?v=1`
  - `storyTimingsUrl(slug: string): string` → `/audio/stories/${slug}/timings.json`
  - `type StoryTimings = { v: 1; ar: number[][]; en: number[][] }`: per scene, the start time in seconds of each word.
  - `wordStarts(text: string, starts: number[] | undefined, duration: number): number[]`: returns `starts` when its length equals the whitespace-split word count. Otherwise it spaces the words by character length over `duration`.
  - `activeWord(starts: number[], t: number): number`: the index of the last start ≤ t, or -1.
  - `STORIES_WITH_MEDIA: readonly string[] = ["al-arnab-al-saeed"]`. The batch phase appends slugs here.

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest";
import { storyImage, storyAudio, wordStarts, activeWord, STORIES_WITH_MEDIA } from "@/lib/storyMedia";
import { stories } from "@/lib/stories";

describe("storyMedia", () => {
  it("builds 1-based two-digit paths", () => {
    expect(storyImage("al-arnab-al-saeed", 0)).toBe("/images/stories/al-arnab-al-saeed/01.webp");
    expect(storyAudio("al-arnab-al-saeed", 11, "en")).toBe("/audio/stories/al-arnab-al-saeed/12_en.mp3?v=1");
  });
  it("uses Whisper starts when the word counts match", () => {
    expect(wordStarts("فِي الْغَابَةِ أَرْنَبٌ", [0, 0.4, 1.1], 2)).toEqual([0, 0.4, 1.1]);
  });
  it("falls back to length-proportional starts on a count mismatch", () => {
    const s = wordStarts("aa bbbb cc", [0, 1], 8);
    expect(s).toHaveLength(3);
    expect(s[0]).toBe(0);
    expect(s[1]).toBeCloseTo(2);   // 2 of 8 chars
    expect(s[2]).toBeCloseTo(6);   // 6 of 8 chars
  });
  it("finds the active word", () => {
    expect(activeWord([0, 0.4, 1.1], 0.5)).toBe(1);
    expect(activeWord([0.2], 0.1)).toBe(-1);
  });
  it("lists only real story slugs", () => {
    for (const s of STORIES_WITH_MEDIA) expect(stories.some((x) => x.slug === s)).toBe(true);
  });
});
```

- [ ] **Step 2:** Run `npx vitest run tests/storyMedia.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `lib/storyMedia.ts` with the signatures above. Character length excludes spaces.
- [ ] **Step 4:** Run `npx vitest run tests/storyMedia.test.ts`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(stories): media path and word-timing helpers`.

---

### Task 2: Media pipeline script

**Files:**
- Create: `scripts/story-media.mjs`
- Create: `scripts/assets/story-style.txt` (the shared watercolour style paragraph used in every image prompt)

**Interfaces:**
- Consumes: `lib/stories.ts` (Node native TypeScript stripping, as `build-stories.mjs` does) and the path rules from Task 1, re-derived in the script.
- Produces three CLI subcommands, all of which work in `.media-work/<slug>/` (add it to `.gitignore`):
  - `node scripts/story-media.mjs jobs <slug>` writes `images.json`, `tts_ar.json` and `tts_en.json`, plus `frame.json` when it's given `--frame`.
  - `node scripts/story-media.mjs finish <slug>` turns the fleet outputs into `public/images/stories/<slug>/NN.webp` and `public/audio/stories/<slug>/NN_{ar,en}.mp3`, then writes `timings.json`. It also writes `.media-work/<slug>/qa.md`, listing each line with its transcript and word mismatches.
  - `node scripts/story-media.mjs frame` turns `.media-work/_frame/{frame,page}.png` into the two storybook WebPs.

**Job contents:**
- **`images.json`:**
  - kind `aistudio_image`
  - config `{ accounts: [1,3,4,6], aspect_ratio: "4:3", resolution: "2K", background: "Opaque" }`
  - one item per scene, named `NN`
  - prompt = story-level character sheet sentence + scene description built from `scene.en` + `story-style.txt` + the STRICT no-text line
- **`tts_ar.json` / `tts_en.json`:**
  - kind `aistudio_tts`
  - config `{ voice, style, accounts: [1,4], allow_u0: false, model: "gemini-3.8-flash-tts" }`
  - item text = `scene.ar` (full tashkeel) or `scene.en`
  - `voice` and `style` are read from the flags `--voice-ar`, `--voice-en` and `--style`, so the owner's pick from the audition goes in without editing code.
- **`frame.json`:** two items, both 16:10 with no text:
  - `frame`: an open spiral notebook seen from above on a pale-sage painted desk, blank cream pages, washi tape, pencil, leaf; nothing on the pages;
  - `page`: a single portrait cream paper sheet with deckled edges, for phones.

**Finishing:**
- Images: `sharp`, resized to 1200 px wide, WebP quality 78. The scenes must total under about 1.2 MB.
- Audio: `ffmpeg -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" -ac 1 -b:a 64k`.
- Timings:
  1. Run `uv run --project ~/socials python ~/socials/workers/align_whisper.py --batch <wav_dir> <out_dir> --lang ar`, then the same with `en`.
  2. Map each `*.words.json` to an array of start times, rounded to 0.01 s.
  3. Compare the Whisper words with the scene's words after stripping tashkeel, and write mismatches to `qa.md`.

- [ ] **Step 1:** Implement the `jobs` subcommand. Run `node scripts/story-media.mjs jobs al-arnab-al-saeed --frame --voice-ar <v> --voice-en <v> --style "<s>"`. Expected: 4 JSON files, 12 items each for images and TTS. `jq '.items|length'` prints 12.
- [ ] **Step 2:** Check that no prompt names or links the reference: `grep -ci veggie .media-work/al-arnab-al-saeed/*.json` prints 0 for every file.
- [ ] **Step 3:** Implement `finish` and `frame`. Test them on one dummy PNG and one dummy WAV in a scratch slug. Expected: one WebP under 150 KB, one MP3 at -16 ±1 LUFS (check with `ffmpeg -af ebur128`), and `timings.json` that parses.
- [ ] **Step 4:** Commit `feat(stories): fleet media pipeline (jobs, finish, frame)`.

---

### Task 3: The StoryBook reader component

**Files:**
- Create: `components/storybook/StoryBook.tsx` (`"use client"`)
- Create: `components/storybook/storybook.css` (imported by the component; the paper, ring and turn styles)
- Test: `tests/storybookAudio.test.ts`

**Interfaces:**
- Consumes: Task 1 helpers.
- Produces:
  - `StoryBook({ slug, locale, scenes, titleAr, titleEn }: { slug: string; locale: "en" | "ar"; scenes: { ar: string; translit: string; en: string }[]; titleAr: string; titleEn: string })`.
  - `createNarrator(make: (src: string) => { play(): void; stop(): void; unload(): void })`, which returns `{ play(src: string): void; stop(): void }`. It is a pure wrapper that guarantees one clip at a time: `play` stops and unloads the previous clip first. The component passes a howler factory; the test passes a fake.

**Behaviour (the decisions the implementer can't make):**
- **Layout:**
  - At ≥ 768 px, a spread over `frame.webp`. The left page holds the scene image; the right page holds the Arabic sentence (`dir="rtl" lang="ar"`, current `font-arabic-display`), the transliteration, the English, and the Listen and language toggle.
  - Under 768 px, the two halves stack, each on `page.webp`.
  - On `/ar` the frame is mirrored with `transform: scaleX(-1)` on the background layer only, so the picture page is on the right.
- **Page turn:** framer-motion `AnimatePresence`, rotating the outgoing right page `rotateY` 0 → -180° around the spine (+180° on `/ar`) over 0.55 s. `prefers-reduced-motion` uses a 0.15 s cross-fade.
- **Navigation:**
  - Previous/next buttons with `aria-label`s; the label is "Next page" or «الصفحة التالية».
  - The page counter is a `<p aria-live="polite">`.
  - ArrowRight is next on `/en` and ArrowLeft is next on `/ar`.
  - On phones, a horizontal swipe of more than 60 px turns the page in the reading direction.
- **Audio:**
  - Listen plays `storyAudio(slug, i, lang)`; the language toggle (AR | EN, default AR) chooses the clip.
  - The current word gets `<mark>`, from `wordStarts` and `activeWord` against `howl.seek()` in a `requestAnimationFrame` loop that stops on `end` or `stop`.
  - Turning the page or toggling the language calls `narrator.stop()`.
- **Loading:** the current image is eager, the next one is preloaded with `new Image()`, and the rest load lazily. `timings.json` is fetched once, the first time Listen is pressed.
- **Accessibility:** a `<section aria-roledescription="book" aria-label={title}>`. Images get `alt` from `scene.en` or `scene.ar` by locale. Every control is at least 44 px. Focus stays on the button that was pressed after a turn.

- [ ] **Step 1: Write the failing narrator test**

```ts
import { describe, expect, it, vi } from "vitest";
import { createNarrator } from "@/components/storybook/StoryBook";

describe("createNarrator", () => {
  it("never lets two clips play at once", () => {
    const made: { src: string; stop: ReturnType<typeof vi.fn>; unload: ReturnType<typeof vi.fn> }[] = [];
    const n = createNarrator((src) => { const h = { src, play: vi.fn(), stop: vi.fn(), unload: vi.fn() }; made.push(h); return h; });
    n.play("/a.mp3"); n.play("/b.mp3");
    expect(made[0].stop).toHaveBeenCalled();
    expect(made[0].unload).toHaveBeenCalled();
    n.stop();
    expect(made[1].stop).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2:** Run `npx vitest run tests/storybookAudio.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `createNarrator` and `StoryBook` as specified.
- [ ] **Step 4:** Run `npx vitest run tests/storybookAudio.test.ts && npm run typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(stories): StoryBook reader with page turn and narration`.

---

### Task 4: Wire the book into the story page

**Files:**
- Modify: `app/[locale]/stories/[slug]/page.tsx`. Pass `topAd={false}` to `PageLayout`. After the header (title, intro, PDF button), render `<ReadingAds placement="top" />` and then `<StoryBook …/>`, but only when `STORIES_WITH_MEDIA.includes(story.slug)`. The existing `<ol>` of scenes stays as the full text version; give it the heading "Read the whole story" / «اقرأ القصة كاملة». Stories without media render exactly as today, keeping their current top ad.
- Test: `tests/e2e/storybook.spec.ts`

- [ ] **Step 1: Write the failing e2e tests**
  - `book renders and turns` (en): open `/en/stories/al-arnab-al-saeed`, `section[aria-roledescription="book"]` is visible, the first image has loaded (`naturalWidth > 0`), click "Next page", and the counter reads `2 / 12`.
  - `rtl turns with ArrowLeft` (ar): on `/ar/…`, press ArrowLeft and the counter reads `2 / 12`.
  - `listen requests the arabic clip`: wait for a request to `/audio/stories/al-arnab-al-saeed/01_ar.mp3`, then click Listen.
  - `no ad inside the book`: `section[aria-roledescription="book"] [data-ad], section[aria-roledescription="book"] ins` has a count of 0.
  - `phone layout`: at a 390×844 viewport, `document.documentElement.scrollWidth <= 390`, and every button in the book has a bounding box of at least 44×44.
  - `fallback`: `/en/stories/<another slug>` has no book section, and its scene `<ol>` is visible.
  - `axe`: no serious or critical violations on the pilot page in both locales, using the existing `tests/e2e/fixtures.ts` axe helper.
- [ ] **Step 2:** Run `npx playwright test tests/e2e/storybook.spec.ts`. Expected: FAIL, because there is no book yet.
- [ ] **Step 3:** Make the page change above.
- [ ] **Step 4:** Run it again. Expected: PASS. The media from Task 5 must exist, so do Task 5 before this step if it hasn't run yet.
- [ ] **Step 5:** Run `npx playwright test tests/e2e/learning-paths.spec.ts`. Expected: PASS, with the existing story links, canonical and PDF unchanged.
- [ ] **Step 6:** Commit `feat(stories): painted book on the pilot story`.

---

### Task 5: Generate the pilot media through the fleet

**Files:**
- Create:
  - `public/images/storybook/frame.webp`
  - `public/images/storybook/page.webp`
  - `public/images/stories/al-arnab-al-saeed/01..12.webp`
  - `public/audio/stories/al-arnab-al-saeed/01..12_{ar,en}.mp3`
  - `public/audio/stories/al-arnab-al-saeed/timings.json`

- [ ] **Step 1: Voice audition (owner decision).** Run `sbatch status` and confirm the extension is connected and idle. Then submit one `aistudio_tts` job with scene 2's Arabic in three voices and scene 2's English in two voices. Send the owner the file paths and ask with AskUserQuestion which voice to use for each language, marking a recommendation.
- [ ] **Step 2: Frame.** Submit `frame.json` and look at both PNGs. Reject any picture with text, a logo or anything that resembles the reference too closely, and regenerate it. Run `node scripts/story-media.mjs frame`. Expected: `frame.webp` ≤ 300 KB and `page.webp` ≤ 120 KB.
- [ ] **Step 3: Scenes.** Submit `images.json`, then build a contact sheet of the 12 pictures (PIL) and look at it. The rabbit must look the same on every page, with no text in any picture; regenerate the pictures that fail.
- [ ] **Step 4: Narration.** Submit `tts_ar.json` and `tts_en.json` with the voices the owner chose, then run `finish`. Read `qa.md`, and re-voice any Arabic line where Whisper's words differ beyond spelling variants.
- [ ] **Step 5: Weight check.** `du -ch public/images/stories/al-arnab-al-saeed/*.webp | tail -1` must be ≤ 1.2 MB.
- [ ] **Step 6:** Commit `content(stories): paintings, frame and AR/EN narration for The Happy Rabbit`.

---

### Task 6: Owner review, then ship

- [ ] **Step 1:** Run `npm run dev`, and with `agent-browser` take screenshots of the pilot at 1280×800 and 390×844 in `/en` and `/ar`, including one mid-turn. Send them to the owner with the paths of 3 Arabic clips.
- [ ] **Step 2:** Ask the owner (AskUserQuestion): ship the pilot / change something first. Nothing is pushed before an answer.
- [ ] **Step 3:** After approval, run `npm run lint && npm run typecheck && npm test && npm run knip && npm run build`, then `npx playwright test`. Expected: all pass.
- [ ] **Step 4:** Add a line to `docs/SEO-GROWTH-PLAN-2026-10.md` §7, push to `main`, and confirm that the Workers Build and the `e2e` check run pass for the commit (`https://api.github.com/repos/ibhar-tech/arabfingers/commits/<sha>/check-runs`).
- [ ] **Step 5:** Live check: `curl -sI https://www.arabfingers.site/en/stories/al-arnab-al-saeed` returns 200, and the frame WebP returns 200.
