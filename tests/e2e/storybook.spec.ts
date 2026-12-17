import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { stories } from "../../lib/stories";
import { STORIES_WITH_MEDIA } from "../../lib/storyMedia";
import { AD_HOSTS, expect, test } from "./fixtures";

const PILOT = "/stories/al-arnab-al-saeed";
const book = "section[aria-roledescription]";

test("book renders and turns", async ({ page }) => {
  await page.goto(`/en${PILOT}`);
  await expect(page.locator(book)).toBeVisible();
  const img = page.locator(`${book} img`).first();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(`${book} [aria-live]`)).toHaveText("2 / 12");
});

test("rtl turns with ArrowLeft", async ({ page }) => {
  await page.goto(`/ar${PILOT}`);
  await expect(page.locator(book)).toBeVisible();
  // The book is visible before React listens for keys, so press until it turns.
  const count = page.locator(`${book} [aria-live]`);
  await expect(async () => {
    if ((await count.textContent()) === "1 / 12") await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText("2 / 12", { timeout: 500 });
  }).toPass();
});

// Records which clip is playing now. Playwright's WebKit on Linux has no MP3
// decoder, so play()/pause() are what's observable across browsers.
async function stubAudio(page: Page, timingsDelay = 0) {
  await page.addInitScript(() => {
    const w = window as unknown as { __live: string | null };
    w.__live = null;
    HTMLMediaElement.prototype.play = function () {
      w.__live = this.src;
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {
      if (w.__live === this.src) w.__live = null;
    };
  });
  if (timingsDelay)
    await page.route("**/timings.json*", async (route) => {
      await new Promise((r) => setTimeout(r, timingsDelay));
      await route.continue().catch(() => {});
    });
}
const live = (page: Page) => page.evaluate(() => (window as unknown as { __live: string | null }).__live);

test("listen plays the arabic clip", async ({ page }) => {
  await stubAudio(page);
  await page.goto(`/en${PILOT}`);
  await page.getByRole("button", { name: "Listen" }).click();
  await expect.poll(() => live(page)).toContain("/audio/stories/al-arnab-al-saeed/01_ar.mp3");
});

test("turning the page on a slow connection never plays the old page", async ({ page }) => {
  await stubAudio(page, 1200);
  await page.goto(`/en${PILOT}`);
  await page.getByRole("button", { name: "Listen" }).click();
  await page.getByRole("button", { name: "Next page" }).click();
  await page.waitForTimeout(1800);
  expect(await live(page)).toBeNull();
});

test("leaving the story stops the narration", async ({ page }) => {
  await stubAudio(page, 1200);
  await page.goto(`/en${PILOT}`);
  await page.getByRole("button", { name: "Listen" }).click();
  await page.locator('main a[href="/en/stories"]').first().click();
  await expect(page).toHaveURL(/\/en\/stories$/);
  await page.waitForTimeout(1800);
  expect(await live(page)).toBeNull();
});

test("going back turns the picture page, not the text page", async ({ page }) => {
  await page.goto(`/en${PILOT}`);
  for (const n of [2, 3]) {
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page.locator(`${book} [aria-live]`)).toHaveText(`${n} / 12`);
  }
  await page.waitForTimeout(800);
  const turned = await page.evaluate(async () => {
    const spun = (el: Element) => {
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return Math.abs(m.m13) > 0.05 || m.m11 < 0.95;
    };
    (document.querySelector('button[aria-label="Previous page"]') as HTMLButtonElement).click();
    const seen = { picture: false, text: false };
    const end = performance.now() + 1500; // a busy CI machine can start the turn late
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      for (const el of document.querySelectorAll("[data-leaf]")) if (spun(el)) seen[el.getAttribute("data-leaf") as "picture" | "text"] = true;
    }
    return seen;
  });
  expect(turned).toEqual({ picture: true, text: false });
});

test("tablet: the controls never cover the story text", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto(`/en${PILOT}`);
  for (let n = 1; n <= 12; n++) {
    await expect(page.locator(`${book} [aria-live]`)).toHaveText(`${n} / 12`);
    await page.waitForTimeout(700);
    const text = await page.locator(`${book} p[lang="en"]`).last().boundingBox();
    const listen = await page.getByRole("button", { name: "Listen" }).boundingBox();
    expect(text && listen && text.y + text.height <= listen.y + 1, `page ${n}`).toBe(true);
    if (n < 12) await page.getByRole("button", { name: "Next page" }).click();
  }
});

test("no ad inside the book", async ({ page }) => {
  await page.goto(`/en${PILOT}`);
  await expect(page.locator(book)).toBeVisible();
  await expect(page.locator(`${book} [data-ad], ${book} ins, ${book} iframe`)).toHaveCount(0);
});

test("phone layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/en${PILOT}`);
  await expect(page.locator(book)).toBeVisible();
  // PageLayout hides overflow, so measure the book's own boxes.
  const widest = await page.locator(book).evaluate((el) => Math.max(...[el, ...el.querySelectorAll("*")].map((x) => x.getBoundingClientRect().right)));
  expect(widest).toBeLessThanOrEqual(390.5);
  for (const b of await page.locator(`${book} button`).all()) {
    const box = await b.boundingBox();
    expect(box && box.width >= 44 && box.height >= 44).toBe(true);
  }
});

for (const slug of STORIES_WITH_MEDIA) {
  test(`${slug} opens as a book and keeps its text version`, async ({ page }) => {
    const { scenes } = stories.find((s) => s.slug === slug)!;
    await page.goto(`/ar/stories/${slug}`);
    const img = page.locator(`${book} img`).first();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(`${book} [aria-live]`)).toHaveText(`1 / ${scenes.length}`);
    await expect(page.locator('main ol p[lang="ar"]')).toHaveCount(scenes.length);
  });
}

for (const locale of ["en", "ar"] as const) {
  test(`axe ${locale} pilot story`, async ({ page }) => {
    await page.goto(`/${locale}${PILOT}`);
    await expect(page.locator(book)).toBeVisible();
    // Scoped to the book: the page around it (and the ad network's injected
    // links) is covered by the site-wide a11y spec.
    const { violations } = await new AxeBuilder({ page }).include(book).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

// In Safari the popunder lays an invisible link over the whole page, so the
// first tap on Listen would open an ad. The banners and social bar stay.
test("the popunder stays off pages with a book", async ({ page }) => {
  await page.route(AD_HOSTS, (route) => route.fulfill({ contentType: "application/javascript", body: "" }));
  const popunder = page.locator('script[src*="abscloud.org/1/"]');
  const socialBar = page.locator('script[src*="bauval.org/14/"]');

  await page.goto("/en/stories");
  await expect(popunder).toHaveCount(1);

  // Arriving by a link must shed the one the last page loaded.
  await page.locator(`a[href$="${PILOT}"]`).first().click();
  await expect(page.locator(book)).toBeVisible();
  await expect(popunder).toHaveCount(0);
  await expect(socialBar).toHaveCount(1);
});
