import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { redirectRules } from "@/scripts/finish-export.mjs";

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

  it("stays under Cloudflare's limit of 2,000 fixed rules", () => {
    const pages = sitemap()
      .map((e) => new URL(e.url).pathname.slice(1))
      .filter((p) => /^(en|ar)(\/|$)/.test(p));
    expect(pages.length).toBeGreaterThan(200);
    expect(redirectRules(pages).length).toBeLessThan(2000);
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

  it("sets no header twice on one file, which would join the values with a comma", () => {
    const all = rules.get("/*")!.map((h) => h.split(":")[0]);
    for (const [path, headers] of rules) {
      if (path === "/*") continue;
      expect(headers.map((h) => h.split(":")[0]).filter((h) => all.includes(h)), path).toEqual([]);
    }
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
