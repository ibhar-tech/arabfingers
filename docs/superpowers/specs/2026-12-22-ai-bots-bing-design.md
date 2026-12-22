# Text copies, search for assistants, notices to Bing — design

Part 3 of the December 2026 upgrade ("All 4, server first", owner, 22 Dec 2026). Promised to the
owner: plain-text copies of the pages, a way for AI assistants to search the worksheets, and
automatic notices to Bing when a page changes.

## Where things stand (measured 22 Dec 2026)

- No bot is blocked: 14 AI and search bots all get the full page. Lighthouse gives 100 for SEO,
  accessibility and "agentic browsing" on eight page types.
- Visits in 4 weeks: Google 5,120, Bing 180, ChatGPT 140, Gemini 30, Perplexity 10. ChatGPT sends
  searches to Bing among other providers ([OpenAI](https://help.openai.com/en/articles/9237897-chatgpt-search)),
  so Bing knowing a page helps twice.
- A page is 50–217 KB of HTML around 3–27 KB of text. Tools that cut long pages lose the end.
- In one hour, bots asked for these missing files: `/favicon.ico` (4 times) and the scripts of an
  older version of the site (Meta's search bot, 24). None asked for an MCP or `llms-full.txt` address.

## What gets built

1. **A text copy of every page.** `/en/printables` has `/en/printables.md`. `scripts/finish-export.mjs`
   makes them from the finished HTML, so they cannot drift from the page. Title, description and the
   page's own address come first; ads, buttons, header and footer stay out.
   - Plain files, so they cost nothing and have no daily limit.
   - `noindex`: search results should show the page, never its copy. Assistants that fetch a copy for
     someone are not affected.
   - An assistant learns about them from the first lines of `llms.txt`, from the search answers and from
     `<link rel="alternate" type="text/markdown">` in each page. The links in `llms.txt` stay on the
     pages themselves (the proposal suggests the copies): what an assistant reads there it repeats to
     parents, and they should land on the page.
2. **Search for assistants:** `/.well-known/search?q=letter ba` answers with up to ten pages as
   Markdown: title, what it is, page address, PDF address. Plain GET, so anything that can open an
   address can use it. Address and `agent:` tags follow Cloudflare's "Search for Agents" convention
   (Nov 2026). The word index (titles, descriptions and headings in both languages, 190 KB) is made at
   build time; the Worker only looks words up, in under 1 ms. Checked with 84 real questions, half of them
   from Search Console: 71 get the right page first, 81 among the first three. The answer never repeats the
   question, so nobody can make it say something. The site's own activity finder reads Arabic the same way,
   so "ورقه" finds "ورقة".
3. **Notices to Bing (IndexNow).** After the tests pass on `main`, a GitHub job compares the live site's
   list of page fingerprints (hash of title, description and text, so a new build alone changes nothing)
   with the list it last sent, and sends the addresses that differ. The last list is kept as an artifact
   of the run and only replaced when the notice was accepted (200 or 202), so a failed one is repeated.
   It is read only from a finished run on `main`: a stranger's pull request can store files under the same
   name. The first run sends every page, which IndexNow accepts after a redesign.
4. **Small repairs found on the way:** `/favicon.ico`; the old picture resizer's addresses for the logo
   and worksheet previews; page dates in the sitemap for the PDFs and games changed today.

## Left out, and why

- **MCP server:** ChatGPT and Claude only use one after a person adds it by hand, so nobody would find
  it. The plain search address does the same job for everyone. Add it if a directory or partner asks.
- **`llms-full.txt`:** about 1 MB in one file, more than assistants read; the proposal dropped the idea.
- **`ard.json`, WebMCP:** lists of agent tools the site does not have; drafts and trials.
- **Sending notices from the Worker:** needs a timer and storage in the Cloudflare account, and a failure
  there is easy to miss. In GitHub it shows beside the tests. Cloudflare's own "Crawler Hints" switch
  sends no notices for pages in its default setup.
- **Sending people from a copy to the page:** needs the Worker for every copy. Browsers show a copy as
  readable text, and the page's address is on top.
- **Keeping old script files for slow bots:** Meta's search bot asks for files of earlier versions. It
  has the full text without them.
- **Markdown by `Accept` header:** needs a Cloudflare rule the API token may not write, for coding
  assistants, which rarely visit a children's site.
- **Cloudflare's own Search for Agents:** a dashboard switch, but billed beyond 1,000 searches a month.
- **Notices for PDFs:** their canonical address is the page, and the page's text changes with them.

## Limits to remember

- Only the search and missing addresses run the Worker (100,000 a day free). Pages, copies, pictures and
  PDFs are plain files.
- 10 ms of CPU per run on the free plan. The first version of the search took 3.2 ms, and 11.6 ms at
  worst (measured on Cloudflare); this one takes 1.4 and 7.2. The index holds words ready to look up, and
  `lib/search.mjs` names characters by number, because preparing `\p{…}` rules alone cost over a
  millisecond. At the limit one search answer is lost, never a page.
- `_headers` does not reach answers the Worker writes itself: the search sets its own.
- Google does not read IndexNow; for Google the dates in `lib/contentDates.ts` still matter.
- GitHub keeps the list for 90 days. After a longer pause the next push sends every page again.
- To go back to the version before this one: `npx wrangler rollback 1497d3f1-…` (see `wrangler deployments
  list`), then revert the commits, because the next push would bring it back.
