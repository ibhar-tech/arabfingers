import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { VEGETABLE_TABS, vegetables } from "../../lib/vegetables";
import { AD_HOSTS, expect, settled, test } from "./fixtures";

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

test("a clip that cannot play says so, and the next turn clears it", async ({ page }) => {
  await page.route("**/audio/vegetables/carrot/01_ar.mp3*", (route) => route.fulfill({ status: 404, body: "" }));
  await page.goto("/en/vegetables/carrot");
  await page.getByRole("button", { name: "Listen" }).click();
  await expect(page.getByRole("status")).toHaveText(/couldn.t play/i);
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await openTab(page, 1);
  await expect(page.getByRole("button", { name: "Listen" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("");
});

test("the Listen button names its action instead of being pressed", async ({ page }) => {
  await stubAudio(page);
  await page.goto("/en/vegetables/carrot");
  const listen = page.getByRole("button", { name: "Listen" });
  await expect(listen).not.toHaveAttribute("aria-pressed");
  await listen.click();
  await expect(page.getByRole("button", { name: "Stop" })).not.toHaveAttribute("aria-pressed");
});

test("arrow keys with Ctrl, Alt or Shift do not turn the page", async ({ page }) => {
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 1);
  for (const key of ["Control+ArrowRight", "Shift+ArrowRight", "Control+ArrowLeft"]) await page.keyboard.press(key);
  await page.waitForTimeout(300);
  await expect(counter(page)).toHaveText("2 / 6");
  await page.keyboard.press("ArrowRight");
  await expect(counter(page)).toHaveText("3 / 6");
});

test("tapping the character makes it speak", async ({ page }) => {
  await stubAudio(page);
  await page.goto("/en/vegetables/carrot");
  await page.getByRole("button", { name: "Say hello to Carrot" }).click();
  await expect.poll(() => live(page)).toContain("/audio/vegetables/carrot/01_ar.mp3");
});

test("a tab further back turns the picture page, not the text page", async ({ page }) => {
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 4);
  await settled(page);
  const turned = await page.evaluate(async () => {
    (document.querySelectorAll('[role="tab"]')[1] as HTMLElement).click();
    const seen = { picture: false, text: false };
    const end = performance.now() + 1500;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      for (const el of document.querySelectorAll("[data-leaf]")) {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        if (Math.abs(m.m13) > 0.05 || m.m11 < 0.95) seen[el.getAttribute("data-leaf") as "picture" | "text"] = true;
      }
    }
    return seen;
  });
  expect(turned).toEqual({ picture: true, text: false });
  await expect(page.locator(`${book} [data-leaf="picture"] img`)).toHaveAttribute("src", /\/02\.webp/);
});

test("quick tab changes never leave a page blank", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 1);
  const stuck = await page.evaluate(async () => {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const tabs = document.querySelectorAll<HTMLElement>('[role="tab"]');
    const bad: string[] = [];
    for (const gap of [200, 350, 400, 450, 500]) {
      // Each starts from the first page, at rest, and comes back to a page that is still turning.
      for (const order of [[5, 3, 0], [4, 0]]) {
        tabs[0].click();
        await wait(1300);
        for (const i of order) {
          tabs[i].click();
          await wait(gap);
        }
        // A stuck sheet never settles; a slow machine settles late.
        let ok = false;
        for (let t = 0; t < 40 && !ok; t++) {
          await wait(100);
          const leaves = [...document.querySelectorAll("[data-leaf]")];
          ok = leaves.length === 2 && leaves.every((el) => getComputedStyle(el).opacity === "1" && new DOMMatrixReadOnly(getComputedStyle(el).transform).m11 > 0.99);
        }
        if (!ok) bad.push(`${order} every ${gap} ms`);
      }
    }
    return bad;
  });
  expect(stuck).toEqual([]);
});

test("reduced motion: pages change without turning", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 1);
  await page.waitForTimeout(500);
  const turned = await page.evaluate(async () => {
    (document.querySelectorAll('[role="tab"]')[3] as HTMLElement).click();
    const end = performance.now() + 900;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      for (const el of document.querySelectorAll("[data-leaf]")) if (new DOMMatrixReadOnly(getComputedStyle(el).transform).m11 < 0.95) return true;
    }
    return false;
  });
  expect(turned).toBe(false);
  await expect(page.locator(`${book} [data-leaf="text"]`)).toHaveCount(1);
});

test("a swipe keeps the reader's place on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 1);
  await page.evaluate(() => window.scrollBy({ top: 700, behavior: "instant" }));
  const before = await page.evaluate(() => window.scrollY);
  await page.locator(book).evaluate((el) => {
    const at = (type: string, clientX: number) => el.dispatchEvent(new PointerEvent(type, { clientX, bubbles: true }));
    at("pointerdown", 300);
    at("pointerup", 100);
  });
  await expect(counter(page)).toHaveText("3 / 6");
  await page.waitForTimeout(300);
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(5);
});

test("the last page leads to the next vegetable, but not on a double tap", async ({ page }) => {
  await page.goto("/en/vegetables/peas");
  await openTab(page, 4);
  await page.locator(`${book} nav`).evaluate(async (nav) => {
    (nav.lastElementChild as HTMLElement).click();
    await new Promise((r) => setTimeout(r, 200));
    (nav.lastElementChild as HTMLElement).click();
  });
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/vegetables\/peas$/);
  await expect(counter(page)).toHaveText("6 / 6");
  await page.locator(`${book} nav a`).click();
  await expect(page).toHaveURL(/\/vegetables\/carrot$/);
});

test("keyboard: turning to the last page or from the character keeps the focus in the book", async ({ page }) => {
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 4);
  await page.getByRole("button", { name: "Next page" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(`${book} nav a`)).toBeFocused();
  await openTab(page, 0);
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "Say hello to Carrot" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(900);
  await expect(page.getByRole("button", { name: "Next page" })).toBeFocused();
});

test("keyboard: Home and End go to the first and last tab", async ({ page }) => {
  await page.goto("/en/vegetables/carrot");
  await openTab(page, 1);
  await tab(page, 1).focus();
  await page.keyboard.press("End");
  await expect(tab(page, 5)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tab(page, 0)).toBeFocused();
  await expect(counter(page)).toHaveText("1 / 6");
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

test("a phone on its side sees the whole painting at once", async ({ page }) => {
  await page.setViewportSize({ width: 873, height: 340 });
  await page.goto("/ar/vegetables/pepper");
  for (const i of [0, 3]) {
    await openTab(page, i, "ar");
    await settled(page);
    const box = await page.locator(`${book} [data-leaf="picture"]`).boundingBox();
    expect(box!.height, `page ${i + 1} picture`).toBeLessThanOrEqual(340);
  }
});

for (const width of [360, 820, 1023, 1024, 1440]) {
  test(`${width} px: text, tag and tabs keep clear of each other`, async ({ page }) => {
    test.setTimeout(240_000);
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
            controls: box('[role="tabpanel"] button')[0].top,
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

test("each book links its printable PDF, served as a PDF", async ({ page, request }) => {
  await page.goto("/ar/vegetables/onion");
  await expect(page.locator('a[href="/vegetables/onion.pdf"][download]')).toBeVisible();
  const res = await request.get("/vegetables/onion.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});
