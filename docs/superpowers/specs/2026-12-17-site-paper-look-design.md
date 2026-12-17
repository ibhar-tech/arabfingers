# Site-wide paper look: design

Date: 2026-12-17 · Status: awaiting owner approval · Step 3 of
`2026-12-17-storybook-redesign-design.md`

## Intent

Every page should feel like it belongs to the storybook's world, without putting
the book frame on it. Today the hubs are flat white cards with emoji, on a cool
grey that clashes with the warm notebook.

## Approaches considered

Shown to the owner as mockups on the real home and Arabic stories pages.

| Approach | Trade-off | Verdict |
|---|---|---|
| A. Paper only: warm background and paintings, same cards | Safest, but close to today | Rejected |
| B. Paper & tape: paper-sheet cards, washi tape, index tabs, handwritten English headings | Clearly the storybook's world; cards stay straight and scannable | **Chosen by the owner** |
| C. Craft table: B plus tilted cards on the painted desk | Boldest, but loses width, tilts text and crowds articles | Rejected |

## What changes

1. **Paper.** A warm cream page with faint grain replaces the grey on every page
   that uses `.theme-warm`, header and footer included.
2. **Cards.** `.card-stock` and `.discovery-card` become paper sheets: slightly
   uneven corners, a soft shadow, a thin warm edge.
3. **Tape.** Strips in saffron, sage and terracotta, only on picture cards in
   hub grids (home, stories, printables, games). Never on articles, FAQs,
   tables or ad slots.
4. **Index tabs.** The activity filters become notebook tabs. They stay the same
   buttons, with the same labels and `aria-pressed`.
5. **Headings.** English h1–h3 use a handwritten face (Playpen Sans). Section
   headings get a brushed saffron underline. Arabic headings keep Baloo
   Bhaijaan: the handwritten Arabic face joined the lam and meem of الْمَطَرُ so
   tightly that the vowel marks became hard to read.
6. **Pictures in place of emoji.**
   - Story cards (stories hub, home, "More stories"): one of the story's own
     paintings.
   - 16 new small paintings in the storybook style: 7 games and activities,
     4 science lessons, 5 blog posts. No letters or numbers inside them.
   - Worksheet cards keep their real page previews.

## What stays

- Page layouts, wording, links, headings and structured data.
- Ad positions and formats. The ad box only takes the paper colour.
- Games while playing, the colouring canvas, the science simulations, printed
  pages and PDFs.
- Emoji inside running text, small links and the stories' scene lists.

## Limits

- The paper grain is one small tiled image (15 KB at most), not a live SVG
  filter, which is slow on cheap phones.
- Each new painting is 40 KB at most and loads lazily below the first screen.
- The handwritten face loads on English pages only, and text shows before it
  arrives.
- Text contrast still passes axe on the new background, in both languages.
- Nothing moves: tape and underlines take no part in layout, so cards keep
  their place and no page scrolls sideways on a 360 px phone.
- Printing a page drops the paper, tape and shadows.

## How it ships

1. Generate the 16 paintings on the hidden fleet, and look at each one.
2. Build it locally and pass every check, plus a new test that no game, science
   lesson or blog post lacks its picture.
3. Send the owner screenshots of the real pages, phone and desktop, both
   languages. The site changes only after the owner says yes.
4. Push everything at once, so visitors never see a half-restyled site.

## Left to the builder

Exact colours, shadow and tape sizes; how pictures are named and looked up; which
painting stands for each story.
