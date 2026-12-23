# Arab Fingers — Growth Plan, October 2026

_Built from the GSC export of 2026-09-30 → 2026-10-27 (28 days, web search), plus a crawl of the live site on 2026-10-29. Supersedes the "what to do next" parts of [SEO-GROWTH-PLAN.md](SEO-GROWTH-PLAN.md); that file's June baseline is kept for comparison._

---

## 1. Where you are

| Metric | June 2026 (3 months) | Oct 2026 (28 days) |
|---|---|---|
| Clicks | 11 | **5,531** |
| Impressions | ~1,983 | **43,400** |
| CTR | 0.55% | **12.7%** |
| Avg position | ~50 | **5.3** |

The June plan worked: printables pages plus per-letter pages took the site from page 5 to page 1. Daily impressions rose about 60% inside this window (≈1,150/day on 30 Sep → ≈1,850/day in the last week). Clicks rose more slowly (≈140 → ≈220/day), so **CTR is the lever now, not rankings alone.**

What the export says:

1. **One page carries the site.** `/en/printables` = 3,703 of 5,531 clicks (67%). That is a concentration risk: one core update or one competitor and two-thirds of the traffic moves. The next pages need to earn traffic on their own.
2. **The brand is a real channel.** "arab fingers" / "arabfingers" / "عرب فنجرز" / "arab finger" = 858 clicks at ~85% CTR. People are told about the site (school WhatsApp groups, teachers) and then search for it. The click spikes on 6–7 Oct and 13–14 Oct (CTR 18–20%, impressions flat) look like this: a burst of brand searches, not a ranking change. Make the site easy to share (section 4E).
3. **Desktop ≈ mobile** (2,584 vs 2,778 clicks). That is unusual and it means printing: parents and teachers at a computer. Keep the PDF path one click on desktop.
4. **Two audiences you are not writing for yet:**
   - **South and Southeast Asian Muslim families** (India 200, Pakistan 120, Philippines 99, Malaysia 99, Sri Lanka 75, Bangladesh 61, Maldives 40, Indonesia 32): **726 clicks, 13% of the total.** They learn the Arabic letters to read the Qur'an, and they search in English with Qaida/Quran words.
   - **Gulf school families** (UAE 499, Saudi 268, Qatar 144, Oman 114, Kuwait 65, Bahrain 46): homework help, KG1/KG2/Grade 1 terms, often in Arabic script.

---

## 2. Biggest gaps in the data, and what this branch already changes

| Query / page | Impr. (28d) | Pos | CTR | Diagnosis | Status |
|---|---|---|---|---|---|
| "arabic letters for kids" + "arabic alphabet for kids" + "arabic alphabets for kids" | 1,075 | 7–8 | ~0.8% | Page 1 bottom; title said "Alphabet" only, H1 was "A Complete Guide" with no "for kids" | ✅ Title + H1 of `/learn/arabic-alphabet-guide` now say "Arabic Alphabet for Kids: All 28 Letters" |
| `/en/learn/first-arabic-words` | 987 | 5.8 | 1.9% | 80-char title truncated, never led with "arabic words for kids" | ✅ New title "Arabic Words for Kids: 25 Easy First Words, by Theme" |
| `/ar/printables/letters/*` (tha 387, ha 196, jeem 190, kha 182…) | ~2,000 | 7–9 | ~1% | Arabic searchers type the bare letter ("ظ", "ث ٤", "ظً") and want **its shapes** and **how to write it**; the Arabic title only said "tracing sheet" | ✅ Arabic titles now "حرف الثاء (ث) بأشكاله الأربعة — ورقة كتابة وتتبّع PDF مجانية" |
| "نقطة حرف الجيم" | 79 | 7.5 | 0% | No page stated how many dots a letter has | ✅ Every letter page now states its dots (visible FAQ + description), and llms.txt lists them |
| "جميع الألوان واسمائها بالعربي" | 72 | 8.5 | 0% | Arabic colours title didn't match the phrasing | ✅ Arabic title now leads with it |
| Homepage + 2 other places said "53 pages" | — | — | — | Stale: the library is 143 pages. Under-selling the main promise on the brand landing page | ✅ Count now computed from `lib/worksheets.ts` everywhere |
| `/en/blog/arabic-alphabet-vs-latin-deep-dive` | 702 | 7.7 | 0.14% | Ranks for something, converts nobody. **Check which queries** (GSC → Pages → this URL → Queries), then retitle to match them | ⬜ you: 2 minutes in GSC |
| `/en/learn/hardest-arabic-letters` | 215 | 6.3 | 0.5% | Same: see its queries, then retitle | ⬜ |
| `/en/learn/arabic-colors` | 317 | 8.0 | 0.3% | Page 1 bottom. Add a colour table near the top, which Google can lift into a snippet | ⬜ |
| "arabic alphabet" / "arabic letters" (head terms) | 361 | 52–56 | 0% | Authority play, 6–12 months. Don't chase directly. The "for kids" variants above are the realistic win | — |
| `/en/printables/arabic-alphabet-tracing` vs `/en/printables` | 678 vs 27,809 | 11.6 vs 3.7 | | The hub outranks its own tracing pack for tracing queries. Fine for now. Make the pack page clearly *the 28-page pack* and the hub *the library*, so they stop competing | ⬜ |

**Technical fixes in this branch**

- **Removed a site-wide FAQPage** that was rendered invisibly on every page. It doubled each page's real FAQ and broke Google's rule that markup must match visible content. Pages with real FAQs keep theirs.
- **Fixed the WebSite JSON-LD**: removed app-only properties (`applicationCategory`, `offers`, `browserRequirements`…, which are invalid on WebSite), linked it to the Organization by `@id`, and gave the Organization a `logo`.
- **Image sitemap**: every worksheet and letter page now lists its preview PNG. Worksheet searches show a lot of image results, and Google Images is a big source of discovery for printables. A test checks that every listed image exists.
- **`/llms.txt` is now generated** from the same data as the sitemap. The hand-kept file listed none of the 17 packs or 28 letter pages, which are what earn the traffic. See section 5.

---

## 3. Content brainstorm, ranked by evidence

Rule: build what the query data already asks for first, audience-driven ideas second, speculative ideas last. Each item = one landing page + one PDF + one Pinterest pin, the same pattern that already works.

### A. Demand already visible in your queries (build first)

| Idea | Evidence (28d) | Format |
|---|---|---|
| **Tanween worksheets** (ـً ـٍ ـٌ) | "ثً", "ظً", "ظُ", "ظَ", "ثًـ" ≈ 90 impressions of letter + vowel-mark searches | New pack; extends the harakat pack, which already converts at 10% |
| **Letters with harakat, per letter** (بَ بِ بُ بْ) | "arabic letters with harakat pdf free download" 32 impr, **41% CTR** | One page per letter, or one 28-page pack |
| **Long vowels / madd, sukoon, shadda** | Natural next step after harakat; teachers search for it | Pack |
| **4-line copybook format** | "arabic letters in 4 line copy" 18 impr, 0 clicks | Pack: same letters on 4-line ruled paper (common in South Asian schools) |
| **Mixed-letter recognition** ("find the letter", "circle all the ب") | "mixed arabic alphabet" 11, "alef ba ta homework" 14 | Pack + an online game of the same |
| **Cut-out letters and flashcards** | "arabic alphabet cut out" 9, "arabic alphabet print out" 9 (pos 2–3) | Printable flashcards (letter + picture + word), 28 cards, 8 per page |
| **Grade/age landing pages** | "free arabic worksheets for grade 1 pdf" 64, "kindergarten" 70, "أوراق عمل للاطفال عمر 5 سنوات" | `/printables/kindergarten`, `/grade-1` (+ KG1/KG2 wording for the Gulf). These are curated views of existing packs, so cheap to build |
| **Arabic handwriting for adult beginners** | "free arabic writing exercises for beginners pdf" 72, "arabic handwriting practice pdf" 83 (pos 4.9), "arabic worksheets for beginners pdf" 134 (pos 5.4) | A non-childish "Arabic handwriting workbook for beginners". A new audience with high intent, and parents who are learning alongside their child |
| **Alphabet chart variants** | "arabic alphabet chart pdf" 45 (pos 8), "chart for kids" 19 + 12 + 6 | Charts with pictures, with all 4 forms, with transliteration, A3 poster |
| **More games, each on its own URL** | Games cluster ≈ 630 impr at pos 4–6: "arabic alphabet games free online", "arabic letter games for kids" | Memory match, letter-sound bingo, "which letter has 3 dots?", word builder (join letters). Each game is a new page that ranks for "arabic ___ game" |
| **Arabic words by letter** ("words that start with ب", "كلمات تبدأ بحرف الظاء") | Huge Arabic-script query family. Your letter data already has example words | Expand each letter page with 8–10 picture words, or a sister page per letter |

### B. Driven by audience (the countries data)

- **Qur'an-reading track for non-Arab Muslim kids** (13% of clicks). Noorani-Qaida-style lesson sequence: single letters → joined letters → harakat → tanween → madd → sukoon → shadda. Plus a makharij (articulation points) chart for kids and "Arabic letters for Quran reading". It reuses packs you already have, re-sequenced, with landing copy that uses the vocabulary these families search with. Get it reviewed by a qualified teacher before publishing.
- **Islamic-life vocabulary sets**: days of the week, Hijri months, prayer words, wudu steps, a Ramadan calendar, "99 Names" colouring, everyday duas for kids (bilingual + transliteration). Seasonal and very shareable.
- **Vocabulary themes Gulf schools teach**: family, school objects, feelings, weather, food, my house, jobs. Coloring + word-tracing format (your existing coloring-book pipeline).

### C. Calendar (publish 4–8 weeks before the date: indexing takes time)

| Date | Event | Publish by |
|---|---|---|
| **18 Dec 2026** | UN Arabic Language Day | **Now (early Nov)**: "Arabic Language Day activities for kids" + a printable certificate/poster. Schools look for this every year |
| ~8 Feb 2027 | Ramadan 1448 begins | Early Jan: Ramadan calendar, daily good-deeds chart, story PDF, lantern craft |
| ~10 Mar 2027 | Eid al-Fitr | Feb: Eid cards to colour, "Eid Mubarak" tracing |
| ~16 May 2027 | Eid al-Adha / Hajj | Apr: Hajj steps for kids printable |
| Aug–Sep 2027 | Back to school | Jul: KG1/KG2/Grade 1 starter packs |

### D. Formats that reach people outside Google web search

- **YouTube Shorts / TikTok: one letter a day** (28-day series × 2 languages). For "arabic letters for kids", Google shows video carousels above position 7. You already have the audio; a short is the letter animating plus its sound and a word.
- **Pinterest**: keep going. Every new pack ships with its pin (`public/pins/` pipeline).
- **Teacher marketplaces** (TpT free listings, Twinkl-style communities, Facebook teacher groups): free listings that link back = backlinks + referrals.
- **Printable "share card"**: a QR-code card at the end of every PDF ("More free sheets: arabfingers.site"). The PDFs get passed around WhatsApp groups; make each one bring people back. (`qrcode` is already a devDependency.)

### E. Make the brand channel easier to use

- Add a "Share with your class / WhatsApp" button on pack pages (a pre-filled `wa.me` link, with no tracking).
- Footer of every PDF: site name + QR code (above).
- A one-page "For teachers" landing page: what is free, how to use it in class, how to credit the site, and a printable letter home to parents.

---

## 4. Technical / on-page backlog (not in this branch)

1. **Bing Webmaster Tools.** Verify (import from GSC takes 2 minutes) and submit the sitemap. ChatGPT search and Copilot draw on Bing's index, so this is AI visibility too.
2. **IndexNow.** Turn on Cloudflare → Caching → Configuration → **Crawler Hints**. Bing/Yandex then learn about new pages within minutes instead of weeks.
3. **Core Web Vitals with ads.** Check the CWV report after the Adsterra rollout. Ad slots without reserved height cause CLS. Make sure the frames reserve space.
4. **Answer-first intros.** On every learn page, the first 2 sentences should answer the query directly ("The Arabic alphabet has 28 letters, written right to left…"). Google snippets and AI answers both lift the first clear answer they find.
5. **Pack vs hub cannibalization** (table in section 2).
6. **PDF metadata.** The PDF title comes from the HTML `<title>` in `scripts/build-worksheets.mjs`. Make sure it reads like a search result ("Arabic Letter Ba Tracing Worksheet — Arab Fingers"), because Google shows it for PDF results (`ra.pdf` alone earned 474 impressions).

---

## 5. Agentic / AI-search SEO (GEO)

### 🔴 First: you are blocking the AI crawlers

`robots.txt` on the live site is prefixed with a **Cloudflare-managed block**:

- `Disallow: /` for **GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, Amazonbot, meta-externalagent, CCBot, GoogleOther**, plus ~20 more.
- `Content-Signal: search=yes, ai-train=no`.
- The edge returns **HTTP 403** to the GPTBot and ClaudeBot user agents (tested 2026-10-29). OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot and Bingbot get **200**.

What this means: live AI *search* can still fetch you. But the models' own knowledge, Gemini app grounding (Google-Extended), Apple Intelligence (Applebot-Extended) and Meta AI will not learn that "Arab Fingers" exists. For a free resource whose goal is reach, that costs more than it protects.

**Your decision** (Cloudflare dashboard → AI Crawl Control / Security → Bots):
- Recommended: **allow** GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, Amazonbot and meta-externalagent. Keep blocking the scrapers you don't want (Bytespider, etc.).
- Turn off "Manage robots.txt", or change the signal to `ai-train=yes`. Then the `robots.ts` in this repo (allow all) is the only policy.
- If you deliberately want no training, keep it. But know it caps how often assistants recommend you unprompted.

Google AI Overviews use normal Googlebot, so they are not affected by any of this.

### What makes assistants cite and recommend you

1. **`/llms.txt`** (done in this branch). A generated map of every pack, every letter (name, transliteration, dots, page + PDF URL), the games, stories and guides. Agents that look for it get the whole catalogue in one fetch.
2. **Extractable facts.** Short, declarative, true statements in the page HTML: "Jeem (ج) has one dot below it." "The Arabic alphabet has 28 letters." Tables of letter / name / sound / forms. Models quote sentences like these. The new dots FAQ is an example. Do the same for numbers, colours and harakat.
3. **Consistent entity.** ✅ Done 29 Oct: IBHAR TECH LEARNING (Organization) everywhere; founder named on /author and /about. Was: the site credited "Aissa Trad" (llms.txt), "IBHAR TECH LEARNING" (bylines, and as a `Person` in JSON-LD) and "Arab Fingers". Pick one publisher and one person. Make the Organization/Person `sameAs` point at real profiles: Pinterest, YouTube, GitHub, and a Wikidata item once there are press mentions.
4. **Third-party mentions.** Assistants recommend what "best free Arabic resources for kids" lists, Reddit threads (r/homeschool, r/learn_arabic, r/MuslimParents) and Quora answers mention. One honest, helpful post in those places is worth more to an LLM than ten on-site pages.
5. **Markdown twins (next step).** Serve `/en/learn/arabic-alphabet-guide.md` (and the pack pages) as clean Markdown, linked from llms.txt. Agents then fetch your content without the JS, ads and navigation.
6. **An MCP server for the site (the "agent-ready" move).** _22 Dec 2026: replaced by a plain search address, `/.well-known/search?q=…`, because ChatGPT and Claude only use an MCP server after a person adds it by hand (track I3)._ The site already runs on a Cloudflare Worker. A small remote MCP endpoint (`/mcp`) with tools such as `find_worksheet({letter | topic | age})`, `get_letter({letter})` → facts + audio + PDF URL, and `list_stories()` lets Claude, ChatGPT and other agents *use* Arab Fingers when a parent asks "make me an Arabic worksheet plan for my 5-year-old". Listing it in the public MCP registries is a new discovery channel few competitors have. Your data modules (`letterGuide`, `worksheets`, `stories`) are already typed, so this is mostly glue code.
7. **Measure it.** In Cloudflare Web Analytics, watch referrers `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`. Once a month, ask each assistant 5 fixed prompts ("free arabic alphabet worksheets pdf", "arabic letter games for kids", "how to teach my child arabic if I don't speak it", …) and log whether you are cited.

---

## 6. 30 / 60 / 90

**Next 30 days**
- [x] Merge this branch; resubmit the sitemap in GSC; request indexing for the alphabet guide, first words and 3–4 `/ar/printables/letters/*` pages
- [x] Decide on the AI-crawler block (section 5) and change it in Cloudflare — training allowed, Bot Preference Sync off
- [ ] Bing Webmaster Tools + Crawler Hints (IndexNow)
- [x] Retitle the 702-impression blog post and the hardest-letters page (matched to export queries; confirm with per-page Queries when available)
- [x] Ship the **Arabic Language Day** page + printable (deadline: indexed before 18 Dec)
- [x] Ship **tanween** + **letters-with-harakat** packs

**Day 30–60**
- [x] Preschool / Kindergarten / Grade 1 landing pages; flashcards pack; 4-line copybook pack
- [x] Two new games on their own URLs (memory match, "how many dots?")
- [ ] QR "more free sheets" footer on every PDF; WhatsApp share button
- [ ] Start the 28-day letter Shorts series
- [ ] Ramadan 1448 content live by early January

**Day 60–90**
- [ ] Qur'an-reading track (Qaida-style sequence), reviewed by a qualified teacher
- [x] Adult-beginner handwriting workbook
- [ ] Markdown twins + MCP endpoint
- [ ] Re-export GSC and compare with this baseline: 5,531 clicks / 43.4K impressions / 12.7% CTR / pos 5.3, and `/printables` at 67% of clicks (goal: under 50% because other pages grew, not because it shrank)

---

## 7. Progress log — 29 Oct 2026 (one working session)

Everything below is live on www.arabfingers.site and on `main`.

**Technical**
- Next.js 15 → **16.4.3** (Turbopack), React 19.2.9, OpenNext 1.20.14, wrangler 4.155, next-intl 4.14. The `--dangerouslyUseUnsupportedNextVersion` override is gone. `middleware.ts` kept (edge runtime) instead of `proxy.ts` (Node-only, experimental on Workers).
- ESLint flat config; four react-hooks v7 rules downgraded to warn (29 old patterns in the interactives) — refactor queued as a separate task.
- Site-wide invisible FAQPage removed; WebSite/Organization JSON-LD fixed; author of record = IBHAR TECH LEARNING (Organization).
- `/llms.txt` generated from data; sitemap lists every preview PNG as an image entry.
- Locale-less section URLs (`/games/count`, `/stories`…) now 308 to `/en/…` (were 10 GSC 404s).
- Contrast fixes on all pack pages and the Arabic-vs-Latin post; phone a11y e2e covers the new pages.
- Production had been deployed from uncommitted local code (Wrangler tags discovery/studio-ads/science-controls, Sep 29–30); it was committed as `cba32f6`. Rule since then: production = `main` (see CLAUDE.md).

**Content shipped**
- Titles/H1s: alphabet guide ("for kids"), first words, Arabic letter pages ("بأشكاله الأربعة"), Arabic colours, Arabic-vs-Latin post (+ at-a-glance table), hardest letters.
- Letter dots on every letter page (FAQ + description); `lib/letterDots.ts`.
- Printable packs (library now **176 pages**, complete workbook rebuilt): Arabic Language Day (4), letters with harakat (4), tanween (3), alphabet flashcards (4), 4-line copybook (8), handwriting for beginners — teens & adults (10). Fixed بَطَّة on the fatha sheet.
- Pages: `/learn/arabic-language-day`; `/printables/preschool`, `/kindergarten` (KG1/KG2), `/grade-1`.
- Games: `/games/dots` ("How many dots?"), `/games/memory` (letter ↔ picture word).

**Settings changed outside the repo**
- Cloudflare: AI Crawl Control — Training allowed, Bot Preference Sync off (robots.txt is the repo's own); Workers Builds — non-production branches run `npx wrangler versions upload`, exclude paths `docs/**`, `*.md`.
- Search Console: sitemap resubmitted; 404 and Redirect-error rows sent for validation; daily request-indexing list (115 URLs + the new pages).

**Still open — owner**
- Request indexing, 10 URLs/day (list from the session + every new page above).
- Cloudflare: block Bytespider and TikTok Spider again (optional).
- Bing Webmaster Tools (import from GSC) and Cloudflare Crawler Hints (IndexNow).
- Send the Search Console Queries tab for the blog post and hardest-letters page to confirm the new titles.
- In 2–4 weeks: re-export GSC Performance and compare with §1.

**Still open — next build work**
- Qur'an-reading track (Qaida-style), needs review by a qualified teacher.
- Markdown twins of key pages + a `/mcp` endpoint for agents.
- Shareability: QR "more free sheets" card in PDFs, WhatsApp share button.
- Refactor the 29 react-hooks warnings and restore the rules to errors.
- Ramadan 1448 content (Ramadan starts ~8 Feb 2027): live by early January.

## 8. Plan — Nov 2026 to Jan 2027 (from the 1 Nov exports)

**What the data says (7 days to 30 Oct: 1.4K clicks, 14.2K impressions, CTR 9.9%, pos 5.3)**
- Core English traffic is steady: `/en/printables` 966 clicks/7 days at position 3.6. Clicks dipped on Thu–Fri 29–30 Oct (171, 165 vs ~215) with position unchanged, so lower demand, not a ranking loss. Confirm with the 2–4 week export.
- New demand is Arabic, on phones, from Arab countries (Iraq, Egypt, Syria, Saudi): searches for a single letter and its shapes or picture words — "ث" (823 impressions in 24 h), "حرف الجيم", "أشكال حرف الجيم", "صور بحرف الجيم"; and colours — "جميع الألوان واسمائها بالعربي". Our Arabic letter and colour pages sit at position 7–9 for them and get almost no clicks yet.
- Mobile CTR 3.2% vs desktop 10.3% (24 h); mobile position 7.1 vs 4.9. That's mostly the Arabic query mix above, but it makes the mobile layout of the Arabic pages the place to work.
- Google ranks some PDFs on their own (`ra.pdf` 163 impressions/7 days).

**Track A — Arabic letter pages: the best page for "حرف X" (weeks 1–3)**
- [x] A1. Picture words by position on all 28 letter pages: start / middle / end, 3+ each, checked by `tests/letterWords.test.ts`; H3s match the searches ("كلمات تبدأ بحرف الثاء", "…في الوسط", "كلمات تنتهي بحرف الثاء") + FAQ "ما الكلمات التي تبدأ بحرف الثاء؟". "حرف ثاء" → "حرف الثاء" everywhere.
- [x] A0. PDFs send ranking to their page (`Link: rel=canonical` in `public/_headers`): letters → `/ar`, packs and stories → `/en`.
- [x] A2. One picture per letter for Google Images: the letter, its four shapes and the picture words (`/images/letters/<slug>-letter-shapes-words.webp`, 1200×800, ~40 KB), generated by `scripts/build-letter-images.mjs`, shown on the letter page with Arabic/English alt text and listed in the sitemap.
- [x] A3. Each letter PDF now has a second sheet, "colour & find": the bubble letter to colour, the nine picture words (start/middle/end, from `lib/letterWords.ts`) to circle the letter in, and a box to draw. Rebuild with `node scripts/build-worksheets.mjs --letters`.
- [x] A4. `/learn/letter-of-the-week` ("حرف الأسبوع"): 28 weeks in alphabet order, five ten-minute days per letter, each week linking its letter page, PDF and the games; every letter page links back ("week N of the plan").

**Track B — Arabic vocabulary pages (weeks 2–5)**
- [x] B1. Colours: "جميع الألوان" — 12 basics first, then 24 shades (كحلي، فيروزي، عنابي، بيج، فضي…) = 36; masculine/feminine table for the six أفعل/فعلاء colours; FAQ "ما أسماء جميع الألوان بالعربي؟". The shades have no recorded audio yet (SpeakButton only plays shipped clips), so they show transliteration instead.
- [x] B2. Vocabulary pages from `lib/vocabTopics.ts` via `/learn/[topic]`: animals (44 + animal sounds), fruit and vegetables (31), body parts (24), days/months (Gregorian in both naming systems + Hijri + seasons), shapes (15). Each links its colouring pack where one exists. To add a topic: one entry in `vocabTopics` + a date in `lib/contentDates.ts`.

**Track C — UI, mobile first (weeks 1–4)**
- [x] C1. Letter and pack pages: H1 and the download button now come before the preview on phones (the preview used to push the button to the fold); the preview loads eagerly, since it is the LCP element on desktop.
- [x] C2. Top ad box moved below the title and download button on letter, pack and grade pages and the printables hub (the page places `<ReadingAds placement="top" />` itself). Since 22 December the other 68 reading pages do the same, as the owner chose: the title starts about 185 px higher on a phone and the ad is still on the first screen. Tested on every page in `tests/e2e/phone.spec.ts`. Compare Adsterra's numbers around 5 January.
- [x] C3. Sticky download bar on phones (`components/StickyDownload.tsx`), shown once the hero button scrolls off the top; letter and pack pages.
- [x] C4. Lighthouse mobile, 1 Nov (live): home 99/100/77/100 (perf/a11y/best-practices/SEO), letter page 94/100/77/100 (LCP 3.0 s), printables 97/100/77/100, colours 98/100/77/100. The letter/pack preview (the LCP image) now loads with fetchPriority=high. Best practices 77 = third-party cookies from the ad network only; that stays while the ads stay. Owner: also look at Search Console → Core Web Vitals (field data) once a month.

**Track D — English growth (ongoing)**
- [ ] D1. Watch the retitled alphabet guide (position 8.7 → 5.8 on its first day) for "arabic alphabet/letters for kids"; if it stalls on page 1, add an alphabet chart image and the 28 letter cards above the fold.
- [x] D2. Grade pages linked from the home page ("Worksheets by age" section, with the letter-of-the-week plan). Owner: request indexing.

**Track E — Calendar**
- [x] E1. Ramadan 1448 (starts ~8 Feb 2027): `/learn/ramadan-activities-for-kids` (10 activities, dates at a glance) + `/printables/arabic-ramadan-calendar` (5 pages: 30-lantern calendar, good-deeds chart ×2, Ramadan words, Eid card; no dates printed, so it works every year). Library now 181 pages. Both linked from the home page since 22 Dec 2026, and the calendar from the first screen of the printables page. **Take these links down after Eid, about 10 March 2027** (`components/WarmHome.tsx`, `app/[locale]/printables/page.tsx`). Owner: request indexing.
- [x] E2. Arabic Language Day linked from the home page (same section) until 22 Dec 2026. Link it again in November 2027.

**Track F — Sharing**
- [x] F1. WhatsApp share button (`components/ShareWhatsApp.tsx`, plain wa.me link) on letter, pack and grade pages.
- [x] F2. Already in place: every PDF page footer carries a QR to the matching page on the site (`qrBlock` in the worksheet script); the Ramadan pack links to its activities page.

**Track G — Adult beginners test (8 Nov)**
- [x] G1. `/learn/arabic-alphabet-for-adults` and `/learn/what-does-habibi-mean` (no politician named, no audio links until the clips are checked), printables hub link to the adult handwriting workbook. Evidence: the 3-month export to 6 Nov has no "habibi" query in the top 1,000, and the impression rise that starts on 30 Oct predates the election. Writing, handwriting and beginner queries with no kids' words: 2,928 impressions, 583 clicks in 92 days (about 32 and 6 a day).
- [x] G1b. The 51 Arabic letter, number and colour clips moved from a British English voice to the native Arabic voice Asmaa (ElevenLabs v3), chosen by ear; served with `?v=2` because `/sounds/*` is cached for a year.
- [x] G1c. Arabic science-lesson narration (38 clips) in the same voice, all within their scene timings; 28 letter clips (name plus three long-vowel sounds) with listen buttons on the adult alphabet page.
- [ ] G2. Judge by 31 Jan: that group at least doubles per day and both new pages earn clicks. If so, plan native-voiced phrases and one dialect; if not, stop.

**Track H — Storybook redesign (17 Dec)** · design and plan in `docs/superpowers/`
- [x] H1. Pilot: "The Happy Rabbit" opens as a painted notebook (12 paintings, Arabic and English narration with word highlighting, RTL page turns). The scene list stays in the HTML below it, so the indexable text is unchanged. Media comes from `scripts/story-media.mjs`. Live since 17 Dec 2026, after pinning `@swc/core` for Cloudflare's builder. Pages with a book load no popunder: in Safari it covered the Listen button.
- [x] H2. The other 11 stories are books too (79 paintings, 158 clips), so no story page loads the popunder any more. Their Arabic was corrected first, from the owner's approved list, and nine PDFs were rebuilt. A new story needs a cast line in `scripts/assets/story-cast.json`, its media, and a slug in `STORIES_WITH_MEDIA`; until then it shows as text.
- [x] H3. The notebook's materials across the rest of the site ("Paper & tape"; design in `docs/superpowers/specs/2026-12-17-site-paper-look-design.md`): cream paper, taped picture cards, index tabs, handwritten English headings, 16 new paintings and 12 story covers in place of emoji. Wording, links and structured data are unchanged. Also fixed: the font variables sat on `<body>`, so most Arabic text had been showing in the visitor's own device font; it now loads Baloo Bhaijaan and IBM Plex Arabic (about 170 KB more on a first Arabic visit, so watch LCP on `/ar`). Safari and all iPhone browsers are excepted and keep the device font, because an open WebKit bug (285708) can lift words that end in a vowel mark above their line.
- [x] H4. An original Arabic vegetables book, «تعرّف على الخضار» (`/vegetables`, design in `docs/superpowers/specs/2026-12-17-vegetables-book-design.md`): eight vegetables, each a six-tab painted book (hello, grows, inside, helps, taste, recipe) in the story reader, 48 paintings and 96 clips (Sulafat / Leda). Linked from the home hub, stories hub, fruits-and-vegetables word page, colouring pack and footer; banners above and below, no popunder. Live 17 Dec 2026. Whisper flagged potato clip 05 as «طعام» in two takes although the text is «طَعْمِي»; the owner listened and approved it. Account `/u/2` needed Google's device verification for speech (done by the owner).
- [x] 18 Dec 2026: Next.js 16.4.3 → 16.4.6 with patched cross-spawn, semver, source-map-js and fflate; `npm audit --omit=dev` is clean. Dev-only advisories (happy-dom, @vitest/mocker, brace-expansion, terser) need major upgrades and are left.
- [x] 18 Dec 2026: printable vegetable books (`/vegetables/<slug>.pdf`, about 0.7 MB each, in the sitemap, built by `node scripts/build-stories.mjs --vegetables`). Reader: a clip that cannot play turns Listen into "Try again"; modified arrow keys no longer turn pages.
- [x] 18 Dec 2026: books fit a phone held sideways, tested on the owner's Android phone; vegetable PDFs print on white.

**Track I — The December upgrade (22 Dec)** · four parts, chosen by the owner: hosting, phone screens, AI bots and Bing, Ramadan and search
- [x] I1. Every page is a plain file on Cloudflare; OpenNext and `middleware.ts` are gone (design in `docs/superpowers/specs/2026-12-22-static-hosting-design.md`). Before: every page view ran a Worker at 8–11 ms of CPU against a 10 ms limit, 2,696 of about 161,000 requests since 15 Dec were killed, and four times the traffic would have stopped the site until midnight UTC. All 256 pages have the same text, links, titles and structured data as before. Ten article pictures went from 7.3 MB to 0.8 MB.
- [ ] I1b. On 29 Dec compare real visitors with 24 Nov – 22 Dec: wait for the server 527 ms typical, 728 ms slower quarter; LCP slower quarter 1,080 ms desktop, 1,727 ms mobile.
- [x] I2. Phone screens. Tracing: each letter fills the sheet, a green dot shows where the pen starts, and the first letter no longer comes out in the phone's own font. `/play` speaks of taps. The menu reaches every section. Nothing to tap is under 24 px on any page (tested on the whole sitemap). Link data takes one trip instead of two (43 redirects in a four-page visit, now none). The letter ه alone was printed as هـ on its letter page, its picture and five PDFs; it is now round everywhere.
- [x] I2b. The printables page on a phone went from 17.8 screens to 12.8 (Arabic 11.8), as the owner chose: the 28 letters first, then every pack as one row with its PDF button; steps, tips and questions fold (`components/Fold.tsx`), and other publishers come after the questions. Every word, link, heading and ad is still in the page; the three number boxes at the top show only on wider screens. Tested in `tests/e2e/phone.spec.ts`.
- [ ] I2c. Check the Google position of `/en/printables` every week until 22 January (before: 3.7 on the 358 shared searches, 4.8 over all). If it falls for two weeks while other pages hold, ask the owner about going back to the old order.
- [x] I3. AI bots and Bing (design in `docs/superpowers/specs/2026-12-22-ai-bots-bing-design.md`). Every page has a text copy (`/en/printables.md`), assistants can search the site in English and Arabic (`/.well-known/search?q=letter+ba`: 81 of 84 real questions find the right page among the first three), and Bing hears about changed pages by itself after each release. Before, in 4 weeks: Bing 180 visits, ChatGPT 140, Gemini 30, Perplexity 10. No `/mcp` and no `/llms-full.txt`: the design says why. Also fixed: words typed into the activity finder before its script arrived were ignored, and it now reads ة/ه and ى/ي as the same letter. Bing refused the first notice (403 `SiteVerificationNotCompleted`) until it had checked the new key, and took all 256 pages 24 minutes later. A refusal loses nothing: run the job again.
- [x] I3b. Bing Webmaster Tools: verified on 23 Dec in the owner's account by `public/BingSiteAuth.xml`, which must stay (tested). Bing already knew the sitemap (328 addresses, read 22 Dec) and lists our IndexNow notices, so ignore its "Set up IndexNow" banner. Compare the assistants' and Bing visits again on 19 January, against the numbers in I3d as well: the "before" figures in I3 were taken after the drop.
- [ ] I3d. **Bing stopped showing most of the site on 20 November.** 22 Oct – 18 Nov against 23 Nov – 20 Dec: clicks 592 → 159, showings about 17,900 → 3,050, quotes in Copilot and its partners 8,664 → 895. On 20 November: 12 showings, 0 clicks, 0 quotes. In the last 28 days Bing showed 8 of our pages, against 85 in three months; `/ar/games` went from 3,000 showings to none. Google did not change on those days (about 200 clicks a day before and after).
  - Not our side, as far as the records go: same version live since 8 Nov, about 17,000 good answers a day, 0.3% errors at most, and Bing fetched pages without errors on 18 and 20 November. Bing reports 317 pages indexed, no errors, no removal notices, no messages.
  - The reason is not known. Do not guess one from the timing. On 23 Dec we asked Bing's support (Ranking, "My site suddenly dropped in ranking"); the answer goes to the owner's email. If none comes by 19 January and the numbers have not recovered, ask again.
- [ ] I3c. Not tested on a real iPhone: Cloudflare answers a request for part of a sound file with the whole file. Safari's own code handles that since 2021. If someone reports silent sounds on an iPhone, answer `/audio/*` with 206 from the Worker.
- [x] I4. Ramadan and search, what the data already supports. Ramadan links (see E1). The 28 Arabic letter pages now open with the letter's shapes and three picture words, because that is what Arabic searches ask for ("أشكال حرف الجيم", "صور بحرف الجيم") and a phone shows about 120 characters. The vegetable PDFs name their page in a `Link` header like every other PDF. The 20 story and vegetable PDFs showed a file name ("carrot.html") as their title and now have a real one. The Arabic About page no longer calls the site a keyboard game.
- [x] I4b. Search Console is connected again (read only). 22 Nov – 19 Dec against 30 Sep – 27 Oct: clicks 6,702 (5,531), Arabic pages 2,267 (237), `/en/printables` 2,566 = 38% of clicks (3,703 = 67%), other English pages 1,932 (1,655). `/en/printables` lost searches, not places: on the 358 searches seen in both periods its position is 3.7 (3.5) and people click as often. 247 of 256 pages are indexed; five new vegetable pages are not known to Google yet.
  - **Titles stay.** The ones that bring visitors already say what people type. About half of all impressions are single Arabic letters ("ث", "ح"): 225,000 impressions, 81 clicks. So the click rate of the letter pages, and the "3%+ CTR" target below, say nothing about their titles.
  - Google warned that the author page's `dateModified` was not a full date and time: fixed.
- [x] I4c. Ramadan decorations (owner's choice, 22 Dec): `/printables/arabic-ramadan-decorations`, 10 pages (garland of 12 flags that spells رمضان كريم, a lantern to cut and fold, moons and stars to hang; five pages in colour, the same five as outlines). Drawings in `scripts/decorations.mjs`. The Arabic titles of the calendar and the colouring book now use the words people type ("جدول رمضان للأطفال", "رسومات رمضان للتلوين"). Why now: the Arabic Language Day pages went live 7 weeks before the day, first showed after 11 days and brought 290 clicks in four weeks; Ramadan was 7 weeks away. Not made: worksheets for ages 4–7 (also searched). Look at the numbers on 19 January.

**Measure**: re-export Search Console at 2 and 4 weeks. Targets by end of January: Arabic letter pages averaging position ≤ 6 and 3%+ CTR on mobile; "جميع الألوان" queries on page 1 top 5; total clicks back above 1.5K/week.
