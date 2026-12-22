import { worksheetSets } from "../../lib/worksheets";
import { expect, test } from "./fixtures";

/** What a parent and child meet on a phone, where most visits happen. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test.describe("tracing game", () => {
  /** The letter's ink on the sheet, and whether the start ring sits on it. */
  const look = () => {
    const outline = document.querySelectorAll("canvas")[1];
    const { width, height } = outline;
    const px = outline.getContext("2d")!.getImageData(0, 0, width, height).data;
    let [l, r, t, b] = [width, 0, height, 0];
    for (let y = 0; y < height; y += 2) for (let x = 0; x < width; x += 2) if (px[(y * width + x) * 4 + 3] > 8) [l, r, t, b] = [Math.min(l, x), Math.max(r, x), Math.min(t, y), Math.max(b, y)];
    const box = outline.getBoundingClientRect();
    const ring = document.querySelector("[data-testid=trace-start]")!.getBoundingClientRect();
    const k = width / box.width;
    const at = [Math.round((ring.x + ring.width / 2 - box.x) * k), Math.round((ring.y + ring.height / 2 - box.y) * k)];
    return { wide: (r - l) / width, tall: (b - t) / height, onInk: px[(at[1] * width + at[0]) * 4 + 3] > 8 };
  };

  test("every letter is large and shows where the pen starts", async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // a still ring
    await page.goto("/ar/games/trace");
    await expect(page.getByTestId("trace-start")).toBeVisible({ timeout: 15_000 });
    const small: string[] = [];
    const lost: string[] = [];
    for (let i = 0; i < 28; i++) {
      const letter = (await page.getByTestId("trace-letter").textContent())!;
      const { wide, tall, onInk } = await page.evaluate(look);
      // Alef is a line, so it is judged by its height. Nothing may leave the sheet.
      if (Math.max(wide, tall) < 0.35 || wide > 0.95 || tall > 0.75) small.push(`${letter} ${wide.toFixed(2)} x ${tall.toFixed(2)}`);
      // The test build of WebKit draws this font's dotted letters too low, in page text
      // as well, so there the plain letters stand for their families.
      if (!onInk && !(browserName === "webkit" && "بتثجخذزشضظغفقني".includes(letter))) lost.push(letter);
      await page.getByRole("button", { name: "الحرف التالي" }).click();
      await expect(page.getByTestId("trace-letter")).not.toHaveText(letter);
    }
    expect(small).toEqual([]);
    expect(lost).toEqual([]);
  });

  test("the letter stays big with the phone on its side", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/en/games/trace");
    await expect(page.getByTestId("trace-start")).toBeVisible({ timeout: 15_000 });
    expect((await page.evaluate(look)).tall).toBeGreaterThan(0.4);
  });

  test("Clear shows the start again", async ({ page }) => {
    await page.goto("/en/games/trace");
    const start = page.getByTestId("trace-start");
    await expect(start).toBeVisible({ timeout: 15_000 });
    await page.mouse.click(195, 700);
    await expect(start).toBeHidden();
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(start).toBeVisible();
  });
});

test("the menu leads to every part of the site and fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  for (const locale of ["en", "ar"]) {
    await page.goto(`/${locale}`);
    await page.locator(".nav-menu").click();
    const menu = page.locator("#mobile-navigation");
    for (const path of ["", "/printables", "/games", "/coloring", "/stories", "/vegetables", "/glossary", "/learn"]) {
      await expect(menu.locator(`a[href="/${locale}${path}"]`), path).toBeInViewport({ ratio: 1 });
    }
  }
});

for (const locale of ["en", "ar"]) {
  test(`the ${locale} printables page is quick to scan: letters, then every pack`, async ({ page }) => {
    await page.goto(`/${locale}/printables`);
    const letters = await page.locator('a[href*="/printables/letters/"]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((b) => ({ top: b.top, bottom: b.bottom, right: b.right, left: b.left })));
    const packs = page.locator(".pack-list article");
    expect(letters).toHaveLength(28);
    await expect(packs).toHaveCount(worksheetSets.length);
    expect(Math.max(...letters.map((b) => b.bottom))).toBeLessThan((await packs.first().boundingBox())!.y);
    expect(letters.every((b) => b.left >= 0 && b.right <= 390)).toBe(true);
    for (const pack of await packs.all()) await expect(pack.locator("a[download]")).toBeVisible();
    // "11-20" stays on one line: split, it reads as two numbers.
    expect(await packs.locator("h3").evaluateAll((titles) => titles.filter((title) => {
      const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const found = /\d+[-–]\d+/.exec(node.textContent ?? "");
        if (!found) continue;
        const range = document.createRange();
        range.setStart(node, found.index); range.setEnd(node, found.index + found[0].length);
        if (new Set([...range.getClientRects()].map((box) => Math.round(box.top))).size > 1) return true;
      }
      return false;
    }).map((title) => title.textContent))).toEqual([]);
    // It was 17.8 screens before the packs became rows and the tips folded.
    expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(13.5);
  });
}

test("a printing tip opens from the link at the top of the printables page", async ({ page }) => {
  await page.goto("/en/printables");
  await page.locator('nav a[href="#printing-tips"]').click();
  const tip = page.locator('section[aria-labelledby="printing-tips"] details').first();
  await expect(tip).toBeInViewport();
  await expect(tip.locator("p")).toBeHidden();
  await tip.locator("summary").click();
  await expect(tip.locator("p")).toBeVisible();
});

for (const path of ["games/trace", "coloring"]) {
  test(`${path} draws the first letter in the site's own font`, async ({ page }) => {
    // A canvas does not wait for a font. The first letter used to come out in the
    // device's font with a faked bold, and stayed that way.
    await page.route("**/*.woff2", async (route) => { await new Promise((r) => setTimeout(r, 700)); await route.continue(); });
    await page.goto(`/en/${path}`);
    const ink = () => page.evaluate(() => {
      const outline = document.querySelectorAll("canvas")[1];
      const px = outline?.getContext("2d")?.getImageData(0, 0, outline.width, outline.height).data;
      let sum = 0;
      for (let i = 3; px && i < px.length; i += 4) sum += px[i];
      return sum;
    });
    await expect.poll(ink, { timeout: 15_000 }).toBeGreaterThan(0);
    await page.waitForLoadState("networkidle");
    const first = await ink();
    await page.getByRole("button", { name: /^Next (letter|picture)$/ }).click();
    await page.getByRole("button", { name: /^Previous (letter|picture)$/ }).click();
    await expect.poll(ink).toBeGreaterThan(0);
    const again = await ink();
    expect(Math.abs(first - again) / again).toBeLessThan(0.01);
  });
}

// In four parts, side by side: one walk through every page outlasts the time limit on GitHub.
for (const part of [0, 1, 2, 3]) test(`nothing to tap is under 24 px high and no ad stands above the title, on any page (${part + 1}/4)`, async ({ page, request, browserName }) => {
  test.skip(browserName === "webkit", "the same layout; one engine is enough for 250 pages");
  test.slow();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>https:\/\/www\.arabfingers\.site(\/[^<.]*)<\/loc>/g)].map((m) => m[1]);
  expect(pages.length).toBeGreaterThan(200);
  // Only the layout matters here, so leave out what does not change it.
  await page.route("**/*", (route) => (["document", "stylesheet", "font"].includes(route.request().resourceType()) ? route.continue() : route.abort()));
  const small: Record<string, string[]> = {};
  const ads: Record<string, string> = {};
  for (const path of pages.filter((_, i) => i % 4 === part)) {
    await page.goto(path); // to "load": before the stylesheet arrives every link is small
    const found = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href], button, summary, select, input")]
        .filter((el) => {
          const box = el.getBoundingClientRect();
          if (box.width < 2 || box.height >= 24 || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
          // A link inside a sentence is as tall as its line, which WCAG 2.5.8 allows.
          const around = el.closest("p, li, dd, td, h1, h2, h3");
          return !(around && [...around.childNodes].some((n) => n.nodeType === 3 && /\p{L}{2}/u.test(n.textContent ?? "")));
        })
        .map((el) => `${Math.round(el.getBoundingClientRect().height)}px ${el.textContent?.trim().slice(0, 40)}`),
    );
    if (found.length) small[path] = found;
    // Each reading page has one ad after its title and one at its end, the home page only the
    // first, and games, colouring and the pages about the site none.
    const order = await page.evaluate(() => [...document.querySelectorAll("h1, .reading-ad-slot")].map((el) => (el.matches("h1") ? "title" : el.matches(".reading-ad-top") ? "top ad" : "end ad")).join(", "));
    const right = /^\/(en|ar)$/.test(path) ? ["title, top ad"] : ["title", "title, top ad, end ad"];
    if (!right.includes(order)) ads[path] = order;
  }
  expect(small).toEqual({});
  expect(ads).toEqual({});
});
