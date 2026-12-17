import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { VEGETABLE_TABS, vegetables } from "../../lib/vegetables";
import { AD_HOSTS, expect, test } from "./fixtures";

const book = "section[aria-roledescription]";
const tab = (page: Page, i: number, locale: "en" | "ar" = "en") => page.getByRole("tab", { name: VEGETABLE_TABS[i][locale], exact: true });
const counter = (page: Page) => page.locator(`${book} [aria-live]`);

// Playwright's WebKit on Linux has no MP3 decoder: watch play() and pause().
const stubAudio = (page: Page) =>
  page.addInitScript(() => {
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
const live = (page: Page) => page.evaluate(() => (window as unknown as { __live: string | null }).__live);

/** The book is visible before React listens, so press until the page turns. */
async function openTab(page: Page, i: number, locale: "en" | "ar" = "en") {
  await expect(async () => {
    await tab(page, i, locale).click();
    await expect(counter(page)).toHaveText(`${i + 1} / 6`, { timeout: 500 });
  }).toPass();
}

for (const locale of ["en", "ar"] as const) {
  for (const v of vegetables) {
    test(`${v.slug} ${locale}: tabs open every page and the text is in the HTML`, async ({ page, request }) => {
      const html = await (await request.get(`/${locale}/vegetables/${v.slug}`)).text();
      for (const { ar } of v.pages) for (const line of ar.split("\n")) expect(html).toContain(line);

      await page.goto(`/${locale}/vegetables/${v.slug}`);
      for (const i of [2, 5, 1, 4, 3, 0]) {
        await openTab(page, i, locale);
        await expect(tab(page, i, locale)).toHaveAttribute("aria-selected", "true");
        await expect(page.locator(`${book} [aria-selected="true"]`)).toHaveCount(1);
        const picture = page.locator(`${book} img`).last();
        await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
    });
  }

  test(`cover ${locale} leads to every vegetable`, async ({ page }) => {
    await page.goto(`/${locale}/vegetables`);
    for (const v of vegetables) await expect(page.locator(`main a[href="/${locale}/vegetables/${v.slug}"]`).first()).toBeVisible();
  });

  test(`axe ${locale} carrot`, async ({ page }) => {
    await page.goto(`/${locale}/vegetables/carrot`);
    await expect(page.locator(book)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include(book).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

test("an unknown vegetable is a 404", async ({ request }) => {
  expect((await request.get("/en/vegetables/spaceship")).status()).toBe(404);
});

test("a tab stops the clip that is playing", async ({ page }) => {
  await stubAudio(page);
  await page.goto("/en/vegetables/carrot");
  await page.getByRole("button", { name: "Listen" }).click();
  await expect.poll(() => live(page)).toContain("/audio/vegetables/carrot/01_ar.mp3");
  await tab(page, 3).click();
  await expect(counter(page)).toHaveText("4 / 6");
  expect(await live(page)).toBeNull();
});

test("tapping the character makes it speak", async ({ page }) => {
  await stubAudio(page);
  await page.goto("/en/vegetables/carrot");
  await page.getByRole("button", { name: "Say hello to Carrot" }).click();
  await expect.poll(() => live(page)).toContain("/audio/vegetables/carrot/01_ar.mp3");
});

test("a tab further back turns the picture page once", async ({ page }) => {
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 4);
  await page.waitForTimeout(800);
  await tab(page, 1).click();
  await expect(counter(page)).toHaveText("2 / 6");
  await expect(page.locator(`${book} [data-leaf="picture"]`)).toHaveCount(1);
  await expect(page.locator(`${book} [data-leaf="picture"] img`)).toHaveAttribute("src", /\/02\.webp/);
});

test("keyboard: the focus stays on the tabs while pages turn", async ({ page }) => {
  await page.goto("/ar/vegetables/carrot");
  await openTab(page, 1, "ar");
  await tab(page, 1, "ar").focus();
  await page.keyboard.press("ArrowLeft"); // next, in Arabic
  await expect(tab(page, 2, "ar")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(tab(page, 1, "ar")).toBeFocused();
  await expect(counter(page)).toHaveText("2 / 6");
});

for (const width of [390, 1280]) {
  test(`${width} px: the pictures take the same room on every page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ar/vegetables/carrot");
    const height = () => page.locator(`${book} [data-leaf="picture"]`).last().evaluate((el) => el.getBoundingClientRect().height);
    const first = await height();
    await openTab(page, 1, "ar");
    await page.waitForTimeout(800);
    expect(Math.abs((await height()) - first)).toBeLessThan(3);
  });
}

for (const width of [360, 820, 1023, 1024, 1440]) {
  test(`${width} px: text, tag and tabs keep clear of each other`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    for (const v of vegetables) {
      await page.goto(`/ar/vegetables/${v.slug}`);
      for (let i = 0; i < VEGETABLE_TABS.length; i++) {
        await openTab(page, i, "ar");
        await expect(page.locator(`${book} [data-leaf="text"]`)).toHaveCount(1);
        const boxes = await page.locator(book).evaluate((el) => {
          const box = (s: string) => [...el.querySelectorAll(s)].map((x) => x.getBoundingClientRect());
          return {
            text: Math.max(...box('[data-leaf="text"] > *').map((b) => b.bottom)),
            top: Math.min(...box('[data-leaf="text"] > *').map((b) => b.top)),
            page: box('[role="tabpanel"]')[0].top,
            controls: box('[aria-pressed]')[0].top,
            tabs: box('[role="tab"]').map((b) => [b.width, b.height]).flat(),
            right: Math.max(...[...el.querySelectorAll("*")].map((x) => x.getBoundingClientRect().right)),
            left: Math.min(...[...el.querySelectorAll("*")].map((x) => x.getBoundingClientRect().left)),
          };
        });
        expect(boxes.text, `${v.slug} page ${i + 1} text above the buttons`).toBeLessThanOrEqual(boxes.controls + 1);
        expect(boxes.top, `${v.slug} page ${i + 1} text inside the page`).toBeGreaterThanOrEqual(boxes.page - 1);
        expect(Math.min(...boxes.tabs)).toBeGreaterThanOrEqual(43.5);
        expect(boxes.right).toBeLessThanOrEqual(width + 0.5);
        expect(boxes.left).toBeGreaterThanOrEqual(-0.5);
      }
    }
  });
}

test("the popunder stays off the cover and the books; the banners stay", async ({ page }) => {
  await page.route(AD_HOSTS, (route) => route.fulfill({ contentType: "application/javascript", body: "" }));
  const popunder = page.locator('script[src*="abscloud.org/1/"]');
  await page.goto("/en/learn");
  await expect(popunder).toHaveCount(1);
  for (const path of ["/en/vegetables", "/en/vegetables/carrot"]) {
    await page.goto(path);
    await expect(page.locator(".reading-ad-slot")).toHaveCount(2);
    await expect(page.locator('script[src*="bauval.org/14/"]')).toHaveCount(1);
    await expect(popunder).toHaveCount(0);
  }
  await expect(page.locator(`${book} .reading-ad-slot`)).toHaveCount(0);
});
