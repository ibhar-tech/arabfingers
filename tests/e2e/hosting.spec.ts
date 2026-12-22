import { expect, test } from "./fixtures";

/** What Cloudflare's file server must do, now that no code runs per request. */
const get = (request: import("@playwright/test").APIRequestContext, path: string) => request.get(path, { maxRedirects: 0 });

test.describe("addresses", () => {
  for (const [from, to] of [
    ["/", "/en"],
    ["/games", "/en/games"],
    ["/stories", "/en/stories"],
    ["/printables/arabic-alphabet-tracing", "/en/printables/arabic-alphabet-tracing"],
    ["/en/", "/en"],
    ["/ar/games/count/", "/ar/games/count"],
    ["/?utm_source=pin", "/en?utm_source=pin"],
  ]) {
    test(`${from} moves permanently to ${to}`, async ({ request }) => {
      const res = await get(request, from);
      expect(res.status()).toBe(308);
      const { pathname, search } = new URL(res.headers()["location"], "http://127.0.0.1:3777");
      expect(pathname + search).toBe(to);
    });
  }

  test("pictures from the old resizer's addresses lead to the picture itself", async ({ request }) => {
    const old = (url: string) => get(request, `/_next/image?url=${encodeURIComponent(url)}&w=3840&q=75`);
    const res = await old("/images/learn/learn_colors.jpg");
    expect(res.status()).toBe(308);
    expect(new URL(res.headers()["location"], "http://127.0.0.1:3777").pathname).toBe("/images/learn/learn_colors.jpg");
    // Never a way to send visitors to someone else's site (Cloudflare refuses some of
    // these with a 403 before they reach the Worker).
    for (const url of ["https://example.com/x.png", "//example.com/x.png", "/\\example.com/x.png", ""]) {
      expect((await old(url)).status(), url).toBeGreaterThanOrEqual(400);
    }
  });

  test("a PDF next to a page keeps its own address and can be embedded", async ({ request }) => {
    for (const pdf of ["/printables/arabic-alphabet-tracing.pdf", "/stories/al-arnab-al-saeed.pdf", "/vegetables/carrot.pdf"]) {
      const res = await get(request, pdf);
      expect(res.status(), pdf).toBe(200);
      expect(res.headers()["content-type"]).toBe("application/pdf");
      expect(res.headers()["x-frame-options"]).toBeUndefined();
      expect(res.headers()["content-security-policy"]).toBeUndefined();
    }
  });
});

test.describe("missing files", () => {
  // A stored "not found" outlives the update that adds the file: it cost this
  // site a broken install icon for a week, and it would last a year under
  // /_next/static and /images.
  for (const path of ["/_next/static/chunks/gone.js", "/images/gone.webp", "/printables/gone.pdf", "/gone", "/en/gone", "/ar/games/gone"]) {
    test(`${path} is a 404 that nobody stores`, async ({ request }) => {
      const res = await get(request, path);
      expect(res.status()).toBe(404);
      expect(res.headers()["cache-control"]).toBe("no-store");
      expect(await res.text()).toContain(path.startsWith("/ar") ? "هذه الصفحة غير موجودة" : path.startsWith("/en") ? "This page doesn" : "Page not found");
    });
  }
});

test.describe("headers", () => {
  test("pages and their error pages carry the security headers once", async ({ request }) => {
    for (const path of ["/en", "/ar/printables", "/ar/no-such-page"]) {
      const h = (await get(request, path)).headers();
      expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
      expect(h["x-content-type-options"], path).toBe("nosniff");
      expect(h["strict-transport-security"], path).toContain("max-age=63072000");
    }
  });

  test("every text file names its encoding exactly once", async ({ request }) => {
    for (const [path, type] of [["/en", "html"], ["/ar/printables", "html"], ["/ar/gone", "html"], ["/gone", "html"], ["/en.txt", "plain"], ["/ar/games/__next._tree.txt", "plain"], ["/llms.txt", "plain"]]) {
      expect((await get(request, path)).headers()["content-type"], path).toBe(`text/${type}; charset=utf-8`);
    }
  });

  test("link data arrives in one trip", async ({ page }) => {
    // Next spells these addresses with "$", which Cloudflare redirects to "%24".
    const trips: number[] = [];
    page.on("response", (res) => { if (res.url().includes("$d$locale")) trips.push(res.status()); });
    await page.goto("/en/games", { waitUntil: "networkidle" });
    expect(trips.length).toBeGreaterThan(3);
    expect(trips.filter((s) => s !== 200)).toEqual([]);
  });

  test("Next's data files stay out of search results, the AI guide does not", async ({ request }) => {
    for (const path of ["/en.txt", "/en/printables.txt", "/ar/games/__next._tree.txt"]) {
      const res = await get(request, path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["x-robots-tag"], path).toBe("noindex");
    }
    for (const path of ["/llms.txt", "/robots.txt", "/en/printables"]) {
      expect((await get(request, path)).headers()["x-robots-tag"], path).toBeUndefined();
    }
  });
});

test("no page asks for the picture resizer, and article headers stay light", async ({ page }) => {
  const resized: string[] = [];
  const heavy: string[] = [];
  page.on("response", async (res) => {
    const { pathname } = new URL(res.url());
    if (pathname.startsWith("/_next/image")) resized.push(pathname);
    if (res.request().resourceType() === "image" && Number(res.headers()["content-length"]) > 220_000) heavy.push(pathname);
  });
  for (const path of ["/en", "/en/learn/arabic-colors", "/ar/learn/arabic-alphabet-guide", "/en/blog/how-we-built-arabfingers"]) {
    await page.goto(path, { waitUntil: "load" });
  }
  expect(resized).toEqual([]);
  expect(heavy).toEqual([]);
});
