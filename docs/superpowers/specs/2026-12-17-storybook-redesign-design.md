# Storybook redesign: design

Date: 2026-12-17 · Status: awaiting owner approval

## Intent

Raise Arab Fingers to the craft level of the "Meet the Veggies" demo
(meet-the-veggies.thebuggeddev.chatgpt.site, an Astra 5.3 showcase): a painted
spiral notebook on a desk, watercolour art, tabbed pages, a page turn. Then beat
it where it's weak:

- natural Google TTS voice instead of the robot `speechSynthesis` voice;
- Arabic first, read right to left;
- light pages, not 16 MB of PNG;
- real paintings for every story scene instead of emoji.

The owner wants the style to feel like one site, not one fancy section.

## Decisions (owner, 2026-12-17)

1. **Scope:** a shared look. Stories become a full painted notebook. Every other
   page takes the materials (paper texture, watercolour art in place of emoji,
   washi tape, index-tab buttons, handwritten headings), not the book frame.
2. **New section:** an original Arabic vegetables book, «تعرّف على الخضار».
   - Our own vegetable characters.
   - Arabic names with full tashkeel.
   - Tabs: where it grows, what's inside, how it helps, taste, a simple recipe.
   - Fully narrated.
   - Built after the stories.
3. **Ads:** one banner above the book and one below it, never inside the book.
4. **Voice:** Arabic plus English on every page. Arabic plays by default; the
   English switch is for parents.
5. **Build approach:** a painted frame with live HTML text on top (see
   Approaches).

## Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| Painted frame (one Nano Banana WebP, no lettering, mirrored for RTL) + DOM text, CSS page turn, framer-motion sway, howler audio | Closest to the reference, light, accessible; the frame is fixed art, so phones need a stacked layout | **Chosen** |
| Notebook drawn in CSS/SVG | Lightest and sharpest, but reads as a web page rather than a painted book | Rejected |
| WebGL/canvas page-curl library | Flashy curl, but a heavy new dependency, fragile on cheap phones, hard to mirror for RTL, poor accessibility | Rejected |

## Goals

- **Stories reader:** an open notebook spread.
  - Left page: the scene painting.
  - Right page: the Arabic sentence with tashkeel, the transliteration and the
    English.
  - Controls: Listen (Arabic, with English toggle), with word highlighting
    while reading.
  - Navigation: previous/next, a CSS page turn that flips the other way in
    Arabic, and keyboard and swipe.
  - The PDF download stays.
- **Phones (390 px wide):** the two pages stack, as the reference does.
- **Media:** one watercolour painting per story scene, about 160 scenes across
  13 stories, made with Nano Banana through the hidden Chrome fleet.
  - Consistent characters per story.
  - Our palette: ink green, terracotta, saffron, cream paper.
- **Narration:** Google AI Studio TTS through the fleet (`aistudio_tts`), one
  clip per scene per language. About 160 Arabic and 160 English clips.
- **Site-wide look:** the shared materials applied to the header, the home hero,
  hub cards (stories, printables, games) and section headings. Emoji give way
  to painted spot art where it shows most.
- **Vegetables book:** after the stories ship (see Order of work).

## Non-goals

- Copying anything from the reference: no art, no code, no fonts, no wording.
  Its pictures are never fed to the image model.
- Putting the notebook frame around games, printables or parent articles.
- Procedural canvas characters like the reference's 72 KB jointed carrot.
  Painted cut-outs with a CSS or framer-motion sway are enough.
- Changing ad policy beyond the placement above.

## Anti-goals (a failure even if it works)

- Arabic text baked into images, or a display font that breaks tashkeel.
- Story text that is no longer server-rendered HTML (SEO, `llms.txt`, screen
  readers).
- A story page heavier than about 1.5 MB on first load, or a frame over about
  300 KB.
- A half-restyled site on production: `main` deploys straight to production.
- A mispronounced clip that ships unheard. Case endings on vocalised text are
  where TTS slips.

## Constraints

- **Stack:** Next 16 + OpenNext on Cloudflare Workers.
  - Libraries already installed: `framer-motion`, `howler`, `lucide-react`. No
    new UI dependencies.
  - Every push passes lint, typecheck, test, knip, build and e2e (with axe).
- **`lib/stories.ts`:** stays data-only, because the PDF builder imports it.
  Image and audio paths are derived from the slug and scene index, never stored
  per scene: `/images/stories/<slug>/<n>.webp`, `/audio/stories/<slug>/<n>_ar.mp3`
  and `<n>_en.mp3`.
- **Caching:** `/audio/*` and `/sounds/*` are cached for a year, so replaced
  clips need a `?v=` bump.
- **Fleet:** shared with the Shorts factory, one job at a time, TTS quota limits
  per account (it ran out on 2026-12-17).
  - Submit with `~/socials/chrome-fleet/bin/sbatch submit`.
  - Check `sbatch status` first and keep batches small.
  - Never click Upgrade, Buy, Accept Terms or a CAPTCHA.
- **Arabic copy:** Latin digits. Counts come from the `lib/` data.
- **Testing:** UI is tested headlessly with `agent-browser` or Xvfb, never on the
  owner's desktop.

## Order of work

1. **Pilot, "The Happy Rabbit" (الأرنب السعيد), end to end:**
   - the frame (LTR plus mirrored RTL);
   - 12 scene paintings;
   - 12 Arabic and 12 English clips, transcribed by machine and checked against
     the text;
   - the new reader on `/en` and `/ar`.

   The owner looks and listens before any batch.
2. **Batch the other 12 stories** in small fleet jobs, with the same checks.
3. **Site-wide materials:** header, home hero, hub cards and headings, then the
   rest of the hubs.
4. **Vegetables book:** its own brainstorm on content (which vegetables, Arabic
   copy, tab facts) before it is built.

Each step is pushed only when it is complete and passes every gate.

## Left to the builder

- The exact page-turn CSS, breakpoints and component split.
- The image prompts and style sheet, with one character reference per story for
  consistency.
- The Arabic and English TTS voices and style prompt. Pick by ear from 2–3
  samples, which the owner hears in the pilot.
- The heading font, checked for Arabic tashkeel before use. Arabic body text
  keeps the current reading face.
- Clip trimming and loudness, matching the existing audio (about -16 LUFS mono
  MP3).
