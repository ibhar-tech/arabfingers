# «تعرّف على الخضار»: the vegetables book, design

Date: 2026-12-17 · Status: approved by the owner, 17 Dec 2026
Parent: `2026-12-17-storybook-redesign-design.md` (decision 2)

## Intent

Children meet vegetables three times a day, so they are easy words to practise.
Eight painted vegetables introduce themselves in spoken Arabic: where they grow,
what is inside them, how they help, how they taste, and a dish to make together.
It answers the "Meet the Veggies" demo with original art, a natural voice,
Arabic first, and a page that loads on a phone.

For children of 3–7 with a parent beside them, including parents who read
English only.

## Decisions (owner, 2026-12-17)

1. **Eight vegetables:** carrot, tomato, cucumber, potato, onion, aubergine,
   pepper, peas. More can join later.
2. **A page per vegetable** plus a cover page to pick one. Six pages in each
   book, with tabs on the notebook's edge: hello, grows, inside, helps, taste,
   recipe.
3. **Names:** the story and the voice use the names already on
   `/learn/arabic-fruits-vegetables`. A paper tag on the hello page adds the
   regional names ("also called بندورة"). The tag is read, not spoken.
   One exception: the potato is بطاطس, with بطاطا on the tag, because بطاطا
   usually means sweet potato in Egypt. The word page changes to match.
4. **Recipes:** Arab home dishes in three short steps for the child, with the
   knife or heat step marked "with a grown-up".
5. **From the parent design:** full tashkeel; Arabic and English voice, Arabic
   by default; one banner above and one below, never inside; no popunder on a
   page with a book; painted cut-outs that sway, no canvas characters.
6. **One vegetable first.** The owner sees and hears the carrot before the other
   seven are made.

## Approaches considered

Layout (owner chose):

| Approach | Trade-off | Verdict |
|---|---|---|
| A page per vegetable | Each can be shared and found in search; loads only its own pictures. 9 pages per language to write metadata for | **Chosen** |
| One book on one page | Feels most like a single book, but one address for eight words | No |
| Eight more stories | Least code, but no tabs and no section of its own | No |

Code (my call):

| Approach | Trade-off | Verdict |
|---|---|---|
| Extend `StoryBook` with optional tabs | One reader to maintain. Stories must look and behave exactly as before | **Chosen** |
| A second reader component | Stories are untouched, but the page turn, voice and word highlight exist twice | No |

## Goals

- `/{en,ar}/vegetables` and `/{en,ar}/vegetables/<slug>`. Slugs: `carrot`,
  `tomato`, `cucumber`, `potato`, `onion`, `aubergine`, `pepper`, `peas`.
- All book text is also in the server HTML below the book, as on story pages.
- About the same weight as a story page: paintings near 80 KB each, next
  painting fetched while the current page is read.

## Non-goals

- No PDF in the first release. The page links to the existing fruit and
  vegetable colouring pack.
- No quiz, score or new game.
- No new item in the top menu, which already has five.
- No change to the stories or to ad policy.

## Anti-goals (a failure even if it works)

- Anything copied from the reference: art, code, fonts, wording, its vegetables'
  faces. Its pictures are never given to the image model.
- Letters or numbers inside a painting.
- A health claim stronger than the evidence. No "carrots make you see in the
  dark".
- A child told to cut, peel or heat anything alone.

## What the reader sees

```
/vegetables                          /vegetables/carrot
 Meet the vegetables                 +-----------+-----------+
 +------+------+------+------+       |           | I grow    |[hello ]
 |carrot|tomato|cucum.|potato|       | painting  | under the |[grows ]
 +------+------+------+------+       |           | ground... |[inside]
 |onion |auberg|pepper| peas |       |           |           |[helps ]
 +------+------+------+------+       |           | (Listen)  |[taste ]
                                     +-----------+-----------+[recipe]
                                        <-   2 / 6   ->
```

- **Cover page:** eight taped paper cards, each with the cut-out character and
  its name in Arabic and English.
- **Hello page:** the transparent cut-out sways gently and hops when tapped.
  It stays still under "reduce motion". The regional-name tag sits under the
  sentence.
- **Other pages:** a 4:3 painting, as in the stories.
- **Tabs:** on the outer edge of the text page, so on the left in Arabic. On
  phones they become two rows of three above the book, each at least 44 px
  tall. A tab turns the page in the right direction; page arrows, swipe and
  arrow keys still work. Screen readers get a real tab list.
- **Last page:** the "next" arrow leads to the next vegetable; peas lead back to
  the carrot.
- **Transliteration:** under the Arabic, as in the stories, so a parent who
  reads English only can say the words. On the recipe page it appears only in
  the full text below the book, where there is room.
- **Recipe page:** the dish name and three lines. The narrator reads all of it,
  including the words "with mama or baba".
- **Below the book:** the full text; a short note for parents; links to the word
  page, the colouring pack and the other vegetables.

**Note for parents** (same on every page, plain text): grate raw carrot
for the youngest, cut cucumber into narrow sticks, and squash peas (wording to
be checked against the UK Food Standards Agency and New Zealand health pages
before publishing); check for allergies, such as sesame in tahini and milk in
yoghurt.

## Content

Each vegetable speaks in the first person and uses its name from the table
(«الجزر»), with at most two short sentences per page. Same sentence patterns
across vegetables, so the second book is easier than the first.

| Vegetable | Also called | Grows | Inside | Helps | Taste | Dish |
|---|---|---|---|---|---|---|
| Carrot جزر | | A root under the soil, leaves up in the sun | A small circle inside a big circle | The body makes vitamin A from it, which keeps eyes healthy | Sweet and crunchy | Carrot salad with orange juice |
| Tomato طماطم | بندورة، قوطة | On a vine, from a yellow flower; green, then red | Juice and many tiny seeds | Vitamin C helps small scratches heal | Juicy, sweet and a little sour | Shakshuka |
| Cucumber خيار | | On a creeping vine, from a yellow flower | Mostly water, with soft pale seeds | Water for the body on a hot day | Cool and crunchy | Yoghurt and cucumber salad with mint |
| Potato بطاطس | بطاطا | Under the soil, several on one plant | Pale and firm, no seeds; its "eyes" can sprout a new plant | Energy to run and play | Soft and mild when cooked | Oven potatoes with olive oil and zaatar |
| Onion بصل | | Half in the soil, long green leaves above | Layer inside layer | Food for the friendly helpers in the tummy (fibre) | Sharp raw, sweet when cooked | Mujaddara |
| Aubergine باذنجان | | Hanging from a bush, from a purple flower | White and spongy, with tiny seeds | Fibre helps food move through the tummy | Soft and smoky when roasted | Mutabbal |
| Pepper فلفل | فليفلة | On a bush, from a white flower; green, then red or yellow | Nearly empty, with seeds around a pale heart | A red one has more vitamin C than an orange | Sweet and crunchy | Stuffed peppers |
| Peas بازلاء | بسلة | In pods on a climbing plant | A row of round seeds in one green house | Protein helps the body grow | Sweet, and they pop | Rice with peas |

More regional names (Maghreb ones especially) are added only when a dictionary
or the owner confirms them.

**Carrot, full text (the pilot):**

| Page | Arabic | English |
|---|---|---|
| hello | مَرْحَبًا! أَنَا الْجَزَرُ. لَوْنِي بُرْتُقَالِيٌّ، وَشَعْرِي أَخْضَرُ. | Hello! I'm the carrot. I am orange, and my hair is green. |
| grows | أَنْمُو تَحْتَ التُّرَابِ. أَنَا جِذْرٌ، وَأَوْرَاقِي فَوْقِي فِي الشَّمْسِ. | I grow under the soil. I am a root, and my leaves are above me in the sun. |
| inside | اُنْظُرْ! فِي دَاخِلِي دَائِرَةٌ صَغِيرَةٌ وَسَطَ دَائِرَةٍ كَبِيرَةٍ. | Look! Inside me there is a small circle in the middle of a big circle. |
| helps | أُسَاعِدُ عَيْنَيْكَ. جِسْمُكَ يَصْنَعُ مِنِّي فِيتَامِينَ أَلِفْ. | I help your eyes. Your body makes vitamin A from me. |
| taste | طَعْمِي حُلْوٌ. قَرْمِشْنِي بِأَسْنَانِكَ! | I taste sweet. Crunch me with your teeth! |
| recipe | سَلَطَةُ الْجَزَرِ بِالْبُرْتُقَالِ. اِغْسِلِ الْجَزَرَ. اُبْشُرْهُ مَعَ مَامَا أَوْ بَابَا. أَضِفْ عَصِيرَ الْبُرْتُقَالِ، ثُمَّ ذُقْ! | Carrot salad with orange. Wash the carrots. Grate them with mama or baba. Add orange juice, then taste! |

## How it fits the code

- `lib/vegetables.ts`: data only, like `lib/stories.ts`; also read by the media
  script. Page counts and lists in copy come from it.
- `lib/storyMedia.ts`: the path helpers learn a second folder,
  `/images/vegetables/<slug>/` and `/audio/vegetables/<slug>/`.
- `StoryBook`: optional tabs, cut-out first page, tag, line breaks (recipe) and
  next-book link. Without them it renders as today.
- `scripts/story-media.mjs`: the same `jobs` and `finish` commands accept a
  vegetable. The hello picture is requested with a transparent background.
- Registered in: sitemap, `llms.txt`, feed, `contentDates`, footer, activity
  finder (one card for the section, under Stories), a card on the Stories page,
  and links from the word page and the colouring pack.
- `ReadingAds`: `/vegetables` becomes a reading route. The eight book pages go
  without the popunder, as story books do. So does the cover page (my call): a
  child taps the cards there, and the first tap would open an ad.

## Art and voice

- Same style sheet as the stories (`story-style.txt`). Each vegetable has one
  character line for consistency: simple dot eyes, a small smile, thin arms and
  legs, one small accessory of its own.
- "Inside" paintings show a real cross-section next to the smiling character,
  never the character itself cut open.
- 8 cut-outs and 40 paintings, 96 clips. Sulafat for Arabic and Leda for
  English, the storyteller voices the owner chose.
- Every painting is looked at against its sentence (about 1 in 9 story
  paintings was wrong). Every clip is checked with Whisper; vowels need a
  person's ear.

## Done means

- All gates in `CLAUDE.md` pass, including the new pages in the contrast,
  accessibility and 360 px tests, on Chromium and WebKit.
- The existing story tests pass unchanged.
- The owner has approved the carrot, then the full set, before the section goes
  live. All eight go live together.

## Order of work

1. Data, reader changes and pages, with the carrot's art and voice. Local only.
2. Owner sees screenshots and hears the carrot.
3. The other seven: text proofread, then art and voice.
4. Links across the site, full checks, owner's yes, publish.

## Left to the builder

- Tab colours and icons, sway and hop timing, exact breakpoints.
- Image prompts and each character's accessory.
- Page titles and descriptions, checked against the word page so the two don't
  compete for the same search.
- The remaining Arabic text, within the table and rules above. The owner reads
  it before it is recorded.
