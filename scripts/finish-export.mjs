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
  const rules = [...redirectRules(pages), ...dataRules(files)];
  // About four per page, so room for some 500 pages. Cloudflare skips the rest without failing.
  if (rules.length > 2000) throw new Error(`${rules.length} rules: Cloudflare reads only 2,000 (drop dataRules first, it only saves time)`);
  writeFileSync("out/_redirects", rules.join("\n") + "\n");
  console.log(`out/_redirects: ${rules.length} rules for ${pages.length} pages`);
}
