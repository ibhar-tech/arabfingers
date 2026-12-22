// Tells Bing, and the other search engines that share IndexNow notices, which pages
// changed. Runs in GitHub after the tests pass on main (.github/workflows/ci.yml),
// minutes after Cloudflare put the same version live. https://www.indexnow.org/documentation
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://www.arabfingers.site";

/** @param {Record<string, string>} before page → fingerprint @param {Record<string, string>} now */
export function changedPages(before, now) {
  return Object.keys({ ...before, ...now }).filter((page) => before[page] !== now[page]).sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // The key is public by design: serving it proves that the notice comes from this site.
  const key = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, 32);
  // What is live, not what was just built: a notice for a page that is not up yet is wasted,
  // and whatever comes late is still different next time.
  const live = await fetch(`${SITE}/page-hashes.json`);
  if (!live.ok) throw new Error(`${live.url} answered ${live.status}`);
  const now = await live.json();
  const last = "last/told-bing.json"; // an artifact of the last finished run on main
  const urlList = changedPages(existsSync(last) ? JSON.parse(readFileSync(last, "utf8")) : {}, now).map((page) => SITE + page);
  if (urlList.length > 0) {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList }),
    });
    // 202: received, the key is checked later. Anything else keeps the old list, so the next run repeats it.
    if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
  }
  writeFileSync("told-bing.json", JSON.stringify(now));
  console.log(`${urlList.length} pages sent\n${urlList.join("\n")}`);
}
