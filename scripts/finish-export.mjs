// Runs after `next build`. Cloudflare serves out/ as plain files with no code in
// front, so what a server would work out per request is written here once: redirects,
// the text copy of every page, the index for the assistants' search (worker/index.mjs)
// and the fingerprints that tell Bing what changed (tell-bing.mjs).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Window } from "happy-dom";
import { indexEntry } from "../lib/search.mjs";
import { readPage, textCopy } from "./page-text.mjs";

/**
 * Every old address that must keep redirecting. No wildcards: they would also catch
 * the PDFs that live under /printables, /stories and /vegetables.
 * @param {string[]} pages exported pages without ".html", e.g. "en/games/count"
 */
export function redirectRules(pages) {
  // An address without a language goes to the English copy. Google found many of
  // these in the page data and reported them as 404 (Search Console, Oct 2026).
  const bare = pages
    .filter((p) => p.startsWith("en/"))
    .map((p) => p.slice(3))
    .flatMap((p) => [`/${p} /en/${p} 308`, `/${p}/ /en/${p} 308`]);
  return ["/ /en 308", ...bare, ...pages.map((p) => `/${p}/ /${p} 308`)];
}

/**
 * Next asks for link data as "__next.$d$locale….txt". Cloudflare redirects every "$"
 * to its "%24" spelling first, a wasted trip per link; a 200 rule serves the file at once.
 * @param {string[]} files exported files, e.g. "en/games/__next.$d$locale.txt"
 */
export function dataRules(files) {
  return files.filter((f) => f.includes("$")).map((f) => `/${f} /${f.replaceAll("$", "%24")} 200`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = readdirSync("out", { recursive: true }).map(String).sort();
  const pages = files
    .filter((f) => /^(en|ar)(\/.+)?\.html$/.test(f) && !f.endsWith("/404.html"))
    .map((f) => f.slice(0, -".html".length));
  if (pages.length === 0) throw new Error("out/ holds no pages: run `next build` first");
  // Bots and old browsers ask for favicon.ico without reading the page.
  const rules = ["/favicon.ico /icon-192.png 200", ...redirectRules(pages), ...dataRules(files)];
  // About four per page, so room for some 500 pages. Cloudflare skips the rest without failing.
  if (rules.length > 2000) throw new Error(`${rules.length} rules: Cloudflare reads only 2,000 (drop dataRules first, it only saves time)`);
  writeFileSync("out/_redirects", rules.join("\n") + "\n");

  const { DOMParser } = new Window({ settings: { disableCSSFileLoading: true, disableJavaScriptFileLoading: true } });
  const read = new Map(pages.map((p) => [p, readPage(new DOMParser().parseFromString(readFileSync(`out/${p}.html`, "utf8"), "text/html"), p)]));
  for (const [p, page] of read) writeFileSync(`out/${p}.md`, textCopy(page, p));
  const index = pages
    .filter((p) => p.startsWith("en"))
    .map((p) => p.slice(2))
    .map((path) => indexEntry({ path, pdf: existsSync(`out${path}.pdf`), en: read.get(`en${path}`), ar: read.get(`ar${path}`) }));
  writeFileSync("out/search-index.json", JSON.stringify(index));
  // Of the words only: a new build alone changes every file, but tells readers nothing new.
  const hashes = [...read].map(([p, { title, description, text }]) => [`/${p}`, createHash("sha256").update([title, description, text].join("\n")).digest("hex").slice(0, 16)]);
  writeFileSync("out/page-hashes.json", JSON.stringify(Object.fromEntries(hashes)));
  console.log(`out/: ${rules.length} redirect rules and a text copy for ${pages.length} pages`);
}
