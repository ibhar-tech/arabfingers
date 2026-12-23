import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { dataRules, redirectRules } from "@/scripts/finish-export.mjs";
import { changedPages } from "@/scripts/tell-bing.mjs";
import worker from "@/worker/index.mjs";

describe("redirects for addresses without a language", () => {
  it("sends the root, bare sections and trailing slashes to one address each", () => {
    expect(redirectRules(["en", "en/games/count", "ar", "ar/games/count"])).toEqual([
      "/ /en 308",
      "/games/count /en/games/count 308",
      "/games/count/ /en/games/count 308",
      "/en/ /en 308",
      "/en/games/count/ /en/games/count 308",
      "/ar/ /ar 308",
      "/ar/games/count/ /ar/games/count 308",
    ]);
  });

  it("serves Next's link data at once, without a redirect to its other spelling", () => {
    expect(dataRules(["en/games/__next._tree.txt", "en/games/__next.$d$locale.games.__PAGE__.txt"])).toEqual([
      "/en/games/__next.$d$locale.games.__PAGE__.txt /en/games/__next.%24d%24locale.games.__PAGE__.txt 200",
    ]);
  });
});

describe("public/_headers", () => {
  const rules = new Map(
    readFileSync("public/_headers", "utf8")
      .split("\n")
      .filter((l) => l.trim() && !l.startsWith("#"))
      .join("\n")
      .split(/\n(?=\/)/)
      .map((block) => {
        const [path, ...headers] = block.split("\n").map((l) => l.trim());
        return [path, headers];
      }),
  );

  it("gives every page in both languages the same protection", () => {
    const pages = ["/en", "/en/*", "/ar", "/ar/*"].map((p) => rules.get(p));
    expect(pages[0]?.join()).toMatch(/Content-Security-Policy: default-src 'self'.*frame-ancestors 'none'.*X-Frame-Options: DENY.*Permissions-Policy/);
    for (const page of pages) expect(page).toEqual(pages[0]);
  });

  it("names the text encoding, or simple bots read the Arabic as garbage", () => {
    // Cloudflare sends a bare "text/html"; `wrangler dev` adds the charset by itself,
    // so only this test notices when it goes missing.
    for (const path of ["/en", "/en/*", "/ar", "/ar/*"]) expect(rules.get(path), path).toContain("Content-Type: text/html; charset=utf-8");
    for (const path of ["/en.txt", "/ar.txt", "/llms.txt"]) expect(rules.get(path), path).toContain("Content-Type: text/plain; charset=utf-8");
    // These also match "/en/*", so the page type has to come off first.
    for (const path of ["/en/*.txt", "/ar/*.txt"]) expect(rules.get(path)?.slice(0, 2), path).toEqual(["! Content-Type", "Content-Type: text/plain; charset=utf-8"]);
  });

  it("keeps the text copies of the pages out of search results", () => {
    for (const path of ["/en.md", "/ar.md"]) expect(rules.get(path), path).toEqual(["Content-Type: text/markdown; charset=utf-8", "X-Robots-Tag: noindex"]);
    for (const path of ["/en/*.md", "/ar/*.md"]) expect(rules.get(path), path).toEqual(["! Content-Type", "Content-Type: text/markdown; charset=utf-8", "X-Robots-Tag: noindex"]);
  });

  it("points every PDF to the page that offers it, so Google ranks the page", () => {
    const urls = sitemap().map((e) => e.url);
    const pointers = [...rules].filter(([path]) => path.endsWith(".pdf")).map(([path, headers]) => {
      const [before, after] = path.split(/:\w+/); // Cloudflare: ":letter" is one part of the address
      return { before, after, page: headers.join().match(/^Link: <(.+):\w+>; rel="canonical"$/)?.[1] };
    });
    for (const pdf of urls.filter((url) => url.endsWith(".pdf")).map((url) => new URL(url).pathname)) {
      const pages = pointers.filter((r) => pdf.startsWith(r.before) && pdf.endsWith(r.after) && !pdf.slice(r.before.length).includes("/")).map((r) => r.page + pdf.slice(r.before.length, -r.after.length));
      expect(pages, pdf).toHaveLength(1);
      expect(urls, pdf).toContain(pages[0]);
    }
  });

  it("sets no header twice on one file, which would join the values with a comma", () => {
    const all = rules.get("/*")!.map((h) => h.split(":")[0]);
    for (const [path, headers] of rules) {
      if (path === "/*") continue;
      expect(headers.map((h) => h.split(":")[0]).filter((h) => all.includes(h)), path).toEqual([]);
    }
  });
});

it("gives every PDF a title of its own, which browsers and Google show, not its file name", () => {
  const pdfs = readdirSync("public", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".pdf"));
  expect(pdfs.length).toBeGreaterThan(70);
  // Chrome falls back to the name of the page it printed: "carrot.html".
  expect(pdfs.filter((file) => /\/Title \([^)]*\.html\)/.test(readFileSync(`public/${file}`, "latin1")))).toEqual([]);
});

describe("search for assistants", () => {
  it("reads the index once, and tries again after a failed read", async () => {
    const page = { path: "/play", pdf: false, en: ["Letter game", "Tap a letter."], ar: ["لعبة", "المس حرفاً."], focus: 4, title: " letter gam ", text: "" };
    const ask = (fetch: () => Promise<Response>) => worker.fetch(new Request("https://www.arabfingers.site/.well-known/search?q=game"), { ASSETS: { fetch } });
    const broken = () => Promise.reject(new Error("no file"));
    await expect(ask(broken)).rejects.toThrow("no file");
    expect(await (await ask(() => Promise.resolve(Response.json([page])))).text()).toContain("https://www.arabfingers.site/en/play");
    expect((await ask(broken)).status).toBe(200);
  });
});

describe("notices to Bing", () => {
  it("names pages that are new, changed or gone, and no others", () => {
    expect(changedPages({ "/en": "a", "/en/play": "b", "/en/old": "c" }, { "/en": "a", "/en/play": "x", "/en/new": "d" })).toEqual(["/en/new", "/en/old", "/en/play"]);
    expect(changedPages({}, { "/en": "a" })).toEqual(["/en"]);
  });

  it("finds one key file, which holds its own name", () => {
    const keys = readdirSync("public").filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
    expect(keys).toHaveLength(1);
    expect(readFileSync(`public/${keys[0]}`, "utf8")).toBe(keys[0].slice(0, 32));
  });

  // Bing asks for this file again from time to time; without it the owner loses the site's Bing reports.
  it("keeps the file that proves the site to Bing Webmaster Tools", () => {
    expect(readFileSync("public/BingSiteAuth.xml", "utf8")).toMatch(/^<\?xml version="1\.0"\?>\s*<users>\s*<user>[0-9A-F]{32}<\/user>\s*<\/users>\s*$/);
  });
});

describe("offline worker", () => {
  const fetchEvent = (url: string) => {
    const handlers: Record<string, (e: unknown) => void> = {};
    const self = { location: { origin: "https://www.arabfingers.site" }, addEventListener: (n: string, f: (e: unknown) => void) => (handlers[n] = f) };
    const respondWith = vi.fn();
    const caches = { match: () => Promise.resolve(undefined), open: () => Promise.resolve({ put: () => {} }) };
    runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches, URL, Response, fetch: () => Promise.resolve(new Response("")) });
    handlers.fetch({ request: { method: "GET", mode: "cors", url: `https://www.arabfingers.site${url}` }, respondWith });
    return respondWith;
  };

  it("keeps sounds for offline use", () => {
    expect(fetchEvent("/sounds/smash.mp3")).toHaveBeenCalledOnce();
  });

  it("never answers with stored page data, which belongs to one version of the site", () => {
    expect(fetchEvent("/en/games/__next._tree.txt?_rsc=abc")).not.toHaveBeenCalled();
  });
});
