import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const HUBS = ["", "/stories", "/vegetables", "/games", "/printables", "/learn", "/blog"];
const MATERIALS = ["/stories/al-arnab-al-saeed", "/vegetables/carrot", "/learn/arabic-alphabet-guide", "/learn/arabic-days-months", "/learn/gravity", "/printables/arabic-alphabet-tracing", "/games/count", "/coloring", "/about"];

for (const locale of ["en", "ar"]) {
  for (const path of [...HUBS, ...MATERIALS]) {
    test(`paper look ${locale}${path || "/"}: card pictures load and the text keeps its contrast`, async ({ page }) => {
      test.slow(); // one look at a long page takes WebKit 8 seconds on GitHub
      await page.goto(`/${locale}${path}`);
      const art = page.locator("main .card-art");
      if (HUBS.includes(path) && !["/printables", "/vegetables"].includes(path)) expect(await art.count()).toBeGreaterThan(0);
      for (const picture of await art.all()) {
        await picture.scrollIntoViewIfNeeded();
        await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
      // Axe gives up on text over a background image, so check it against the
      // paper's average tone, grain included, with the brush strokes and tape out.
      await page.addStyleTag({ content: ".theme-warm{--grain:none!important;--canvas:#f5ecd9!important;--card:#f9f6ee!important}.theme-warm ::before,.theme-warm ::after{display:none!important}" });
      // Retried, because the science players fade their buttons in.
      await expect(async () => {
        const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
        expect(violations.flatMap((v) => v.nodes.map((n) => `${n.target} ${n.any[0]?.message}`))).toEqual([]);
      }).toPass({ timeout: 30_000 });
    });
  }

  test(`paper look ${locale}: nothing scrolls sideways on a 360 px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of [...HUBS, ...MATERIALS]) {
      await page.goto(`/${locale}${path}`);
      const extra = await page.evaluate(() => {
        // PageLayout clips its overflow, so measure the boxes themselves.
        const wide = [...document.querySelectorAll("main .card-stock, main .discovery-card, main h1, main h2, main button, main .btn-chunky")].filter((el) => {
          const b = el.getBoundingClientRect();
          // The colouring page's pictures are a row to swipe through, once its script has run.
          if (el.closest(".overflow-x-auto")) return false;
          return b.width > 0 && (b.left < -1 || b.right > innerWidth + 1);
        });
        return [...wide.map((el) => el.className || el.tagName), ...(document.documentElement.scrollWidth > innerWidth ? ["page"] : [])];
      });
      expect(extra, path).toEqual([]);
    }
  });
}

test("tape is on picture cards only, and leaves with the paper when printing", async ({ page }) => {
  const tape = (el: Element) => getComputedStyle(el, "::before").content !== "none";
  await page.goto("/en/stories");
  const card = page.locator("main .card-stock").first();
  expect(await card.evaluate(tape)).toBe(true);
  await page.emulateMedia({ media: "print" });
  const printed = await card.evaluate((el) => ({ tape: getComputedStyle(el, "::before").display, shadow: getComputedStyle(el).boxShadow, page: getComputedStyle(el.closest(".theme-warm")!).backgroundImage }));
  expect(printed).toEqual({ tape: "none", shadow: "none", page: "none" });
  await page.emulateMedia({ media: "screen" });
  for (const path of ["/en/about", "/en/blog", "/en/learn/arabic-alphabet-guide"]) {
    await page.goto(path);
    expect(await page.locator("main .card-stock").evaluateAll((els) => els.filter((el) => getComputedStyle(el, "::before").content !== "none").length), path).toBe(0);
  }
});

test("only English headings are handwritten", async ({ page, browserName }) => {
  const loaded = () => page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family).join(); });
  await page.goto("/en/stories");
  await expect.poll(loaded).toContain("playpen");
  await page.goto("/ar/stories");
  // Safari draws words that end in a vowel mark above the line in these two fonts.
  if (browserName === "webkit") {
    await page.waitForLoadState("networkidle");
    expect(await loaded()).not.toMatch(/Bhaijaan|Plex/);
  } else await expect.poll(loaded).toContain("Baloo Bhaijaan");
  expect(await loaded()).not.toContain("playpen");
});
