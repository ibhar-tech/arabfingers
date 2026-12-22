# Static hosting (part 1 of the December 2026 upgrade)

Status: approved by the owner on 22 Dec 2026, including the removal of `middleware.ts`.

## Why

Every page is already prerendered, but a Worker (OpenNext) still runs for each page, each link prefetch and the header logo. Measured on 22 Dec 2026:

| What | Value | Source |
|---|---|---|
| Wait for our server, typical / slower quarter | 527 / 728 ms | Cloudflare real-visitor data, 24 Nov – 22 Dec |
| Requests killed for using too much CPU | 2,696 of about 161,000 since 15 Dec | Worker analytics (`exceededResources`) |
| CPU per page / per prefetch | 8–11 ms / 8 ms; the free plan allows 10 ms | local workerd, warm |
| Worker requests in one full visit to `/en/printables` | about 80 | browser recording |
| Worker requests a day | 15–27 thousand; the free plan stops at 100,000 | Worker analytics |
| Server locations used | 179, about 5 requests an hour each, so most visits wake a sleeping Worker | Worker analytics |

Four times today's traffic would take the site down until midnight UTC.

## Goals

- No Worker runs for any page, prefetch, picture or PDF. A small one remains for addresses that match no file.
- Same addresses, look, text, structured data and ads. Nothing changes for Google except speed.
- Old addresses keep redirecting permanently, and error pages stay in the right language.

## Not in this part

New features, page redesigns, `/mcp`. A small Worker can be added later for single addresses (`run_worker_first`) while pages stay static.

## Approaches

| | Good | Cost |
|---|---|---|
| **A. Plain files** (`output: "export"` + Workers static assets) | Free, no CPU or daily limit, no waking up | Removes `middleware.ts` and OpenNext; server features later need their own small Worker |
| B. Workers Paid, $5 a month | No code change; ends the failures and the daily stop | The half-second wait stays; a monthly cost |
| C. OpenNext cache interception | One line | About 20% less CPU, still at the 10 ms edge; the daily limit stays |

Recommended: A. A throwaway copy built all pages in 14 seconds and served them correctly under `wrangler dev`.

## Design

1. **Build.** `next.config.ts` uses `output: "export"` and unoptimized images. `npm run build` is `next build`, then `scripts/finish-export.mjs`. Cloudflare keeps running `npm run build` and `npx wrangler deploy`.
2. **Hosting.** `wrangler.jsonc` has only `assets`: directory `out`, `html_handling: "auto-trailing-slash"`, plus a small Worker (`worker/index.mjs`) that runs only for addresses matching no file.
3. **Redirects.** `finish-export.mjs` writes `out/_redirects` from the exported pages: `/` to `/en`, `/games/count` to `/en/games/count`, and each address with a trailing slash to the one without. All 308. No wildcards, so PDFs under `/printables`, `/stories` and `/vegetables` are never caught. Cloudflare already redirects `http` and the bare domain before the Worker.
4. **Headers.** The security headers move from `middleware.ts` to `public/_headers`. The full set goes on `/en`, `/ar` and everything below them. Other files get HSTS, `nosniff` and the referrer policy only, so PDFs still open and embed as they do today. Next's `.txt` data files get `X-Robots-Tag: noindex`. The text encoding (`charset=utf-8`) is spelled out for pages, data files and `llms.txt`: Cloudflare leaves it off, `wrangler dev` does not, so only a real preview shows it.
5. **Error pages.** `/en/404.html` and `/ar/404.html` are real exported pages, and `/404.html` covers the rest. `worker/index.mjs` sends them with `no-store`. Cloudflare's own 404 handling kept the cache time of the folder, so a browser that asked for a picture just before it was published would have remembered "missing" for a year. Found while testing the preview.
6. **Pictures.** The ten 1024 px JPG headers (620–840 KB) and the header logo relied on the resizer. They get WebP copies (7.3 MB down to 0.8 MB in total); the JPGs stay as the originals. The worksheet previews stay PNG: they are already small (25 KB on average), and Google Images knows their addresses. Addresses of the old resizer (`/_next/image?url=…`) redirect to the picture itself.
7. **Offline worker.** `sw.js` stops storing Next's `_rsc` data. Today it can answer with data from an older version of the site and fills the 50-entry offline store.
8. **Removed.** `middleware.ts`, `open-next.config.ts`, `@opennextjs/cloudflare`, the `[...rest]` route.

## Tests

- Browser tests run against `wrangler dev` on the exported files, the same server Cloudflare uses, instead of `next start`.
- New checks: redirects, trailing slashes, both error pages with status 404, security headers on pages, no page headers on PDFs, no `_next/image` requests, `noindex` on data files.
- Before going live: a preview build on Cloudflare from a temporary branch, checked against the live site for all addresses in the sitemap (status, title, canonical, hreflang, structured data).

## If something goes wrong

Revert the commit and push: the old Worker comes back in one build. Cloudflare can also roll back to the previous version at once.

## How we will know it worked

The same day: Worker requests fall to unknown addresses only, and `exceededResources` to zero.

One week after the release: waiting time for the server (527 / 728 ms) and LCP (1,237 ms, slower quarter). The speed gain is not proven yet: a sleeping Worker cannot be measured from one computer, and with the Worker awake the difference was small (106 against 86 ms).
