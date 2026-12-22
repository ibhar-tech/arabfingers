# Arab Fingers — notes for Claude

## Git workflow
- Commit and push finished work directly to `main`. Do not open pull requests.
- `main` deploys straight to production (Cloudflare Workers Builds), so before every push run and pass:
  `npm run lint`, `npm run typecheck`, `npm test`, `npm run knip`, and `npm run build` when the change touches routes, config or dependencies.
- After pushing, check that the Workers Build and the `e2e` job pass on that commit. If either fails, fix it straight away.
- Never deploy with Wrangler from a local folder without committing and pushing first; production must always match `main`.

## Conventions
- Arabic copy uses Latin digits ("الـ28"), following `main` since Oct 2026.
- Counts and lists that appear in copy (worksheet pages, letters, packs) come from the data modules in `lib/`, never hard-coded numbers.
- SEO decisions and their Search Console evidence live in `docs/SEO-GROWTH-PLAN-2026-10.md`.

## Working notes
- Current status and open items: `docs/SEO-GROWTH-PLAN-2026-10.md` §7 (progress log). Update it when you ship something.
- Worksheet PDFs: `node scripts/build-worksheets.mjs --only <pack-id>[,<pack-id>]` rebuilds just those packs plus the complete workbook; `--letters` rebuilds only the 28 standalone letter PDFs (two sheets each: tracing + colour & find); a full run rewrites every PDF, so avoid it unless the shared layout changed. Chrome needs **Noto Naskh Arabic** installed as a system font (TTF, not WOFF — Chrome ignores WOFF), or the Arabic falls back to another face; check with `pdffonts` that NotoNaskhArabic is embedded. After a rebuild, look at the pages (`pdftoppm -png`) before committing.
- Letter pictures (`public/images/letters/*.webp`, shown on each letter page and listed in the sitemap): `npm run letter-images -- --only <slug>[,<slug>]` after changing `lib/letterWords.ts` or a letter in `lib/letterGuide.ts`. Same font needs as the PDFs, plus Noto Color Emoji.
- Letters drawn on a canvas (tracing, colouring): font and size come from `lib/games/letterFont.ts`, the green start dots from `lib/games/traceStart.ts`. ه on its own needs `aloneForm` (`lib/letterWords.ts`), or Noto Naskh draws it as هـ.
- Hub card paintings (`public/images/spots/`, story `cover.webp`): describe the picture in `scripts/assets/spot-art.json`, run `node scripts/story-media.mjs spots`, send `.media-work/_spots.json` to the image fleet, run `spots` again. A new game, science lesson, blog post or story needs one (tested). Bump `ART_V` in `lib/cardArt.ts` when replacing a picture.
- Vegetable books (`/vegetables`, `/vegetables/<slug>`): text in `lib/vegetables.ts`, picture descriptions in `scripts/assets/vegetable-art.json`, then `node scripts/story-media.mjs jobs <slug>`, send the job files to the fleet, and `finish <slug>` (read the `qa.md` it writes). Printable PDFs: `node scripts/build-stories.mjs --vegetables` (all eight, into `public/vegetables/`; look at the pages with `pdftoppm` before committing). Same reader as the stories, with tabs; a book needs every picture, clip and timing before it ships (tested).
- Axe cannot judge text on the paper grain and silently passes it; `tests/e2e/paper-look.spec.ts` swaps the grain for its average tone, so add new page types to its list.
- New pack checklist: data in `lib/worksheets.ts` (bump the bundle's `pages`), builder + `SETS` entry in the script, landing copy in `lib/worksheetPages.ts`, date in `lib/contentDates.ts`; sitemap, llms.txt and the hub pick it up from the data.
- Grade pages (`lib/gradePages.ts`) share `/printables/[slug]` with packs; slugs must not collide (tested).
- Every page is a plain file: `next build` exports to `out/` and Cloudflare serves it without running code (since Dec 2026, owner-approved; `middleware.ts` and OpenNext are gone). `worker/index.mjs` runs only for addresses that match no file, and sends the 404 pages with `no-store`. So: no server features in pages, redirects come from `scripts/finish-export.mjs`, security headers and cache times from `public/_headers`, error pages from `app/[locale]/404`. Nothing resizes pictures any more: ship them as WebP at display size (tested). An address that needs code goes in `worker/index.mjs` through `run_worker_first`. Design: `docs/superpowers/specs/2026-12-22-static-hosting-design.md`.
- Live checks after a deploy: `curl -sI https://www.arabfingers.site/en` → 200 with a `content-security-policy` and **no `x-robots-tag`** (Cloudflare puts `noindex` on its preview addresses; on www it would remove the site from Google, so roll back at once); GitHub check runs at `https://api.github.com/repos/ibhar-tech/arabfingers/commits/<sha>/check-runs`. A Workers Builds failure that says "internal error" during "Initializing build environment" is Cloudflare's — retry, don't change code.
