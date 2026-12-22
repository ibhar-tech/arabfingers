// Runs after `next build`. Cloudflare serves out/ as plain files with no code in
// front, so every old address that must keep redirecting needs its own rule in
// out/_redirects. No wildcards: they would also catch the PDFs that live under
// /printables, /stories and /vegetables.
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** @param {string[]} pages exported pages without ".html", e.g. "en/games/count" */
export function redirectRules(pages) {
  // An address without a language goes to the English copy. Google found many of
  // these in the page data and reported them as 404 (Search Console, Oct 2026).
  const bare = pages
    .filter((p) => p.startsWith("en/"))
    .map((p) => p.slice(3))
    .flatMap((p) => [`/${p} /en/${p} 308`, `/${p}/ /en/${p} 308`]);
  return ["/ /en 308", ...bare, ...pages.map((p) => `/${p}/ /${p} 308`)];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pages = readdirSync("out", { recursive: true })
    .map(String)
    .filter((f) => /^(en|ar)(\/.+)?\.html$/.test(f) && !f.endsWith("/404.html"))
    .map((f) => f.slice(0, -".html".length))
    .sort();
  if (pages.length === 0) throw new Error("out/ holds no pages: run `next build` first");
  writeFileSync("out/_redirects", redirectRules(pages).join("\n") + "\n");
  console.log(`out/_redirects written for ${pages.length} pages`);
}
