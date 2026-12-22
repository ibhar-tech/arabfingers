# Static hosting: task list

**Goal:** publish every page as a plain file, with no Worker in front. **Spec:** `docs/superpowers/specs/2026-12-22-static-hosting-design.md`

Rules: same addresses, look, text and ads. Tests first. One commit per task on the `static-hosting` branch, then `main`.

- [x] 1. `scripts/finish-export.mjs` exports `redirectRules(pages: string[]): string[]` and writes `out/_redirects`; `public/_headers` carries the security headers. Tests: `tests/hosting.test.ts`. Delete `middleware.ts` and its test.
- [x] 2. `output: "export"`, `wrangler.jsonc` with a small Worker for unknown addresses only, `force-static` on robots and sitemap, `app/[locale]/404/page.tsx`, no `[...rest]`, no OpenNext. Playwright and CI use `wrangler dev` on `out`.
- [x] 3. WebP copies of the ten JPG headers and the logo. Test: no page picture over 220 KB, no `_next/image`.
- [x] 4. `sw.js` leaves `_rsc` requests alone; new cache name.
- [x] 5. `tests/e2e/hosting.spec.ts`: redirects, trailing slashes, 404 in both languages, headers, PDFs untouched, `noindex` on data files.
- [x] 6. Notes: `CLAUDE.md`, `README.md`, progress log.
- [x] 7. Full checks, Cloudflare preview, comparison with the live site for all sitemap addresses, one fresh review, `main`, live check.
