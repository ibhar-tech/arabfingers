import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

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
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(`${book} [aria-live]`)).toHaveText("2 / 12");
});

test("listen requests the arabic clip", async ({ page }) => {
  await page.goto(`/en${PILOT}`);
  const clip = page.waitForRequest((r) => r.url().includes("/audio/stories/al-arnab-al-saeed/01_ar.mp3"));
  await page.getByRole("button", { name: "Listen" }).click();
  await clip;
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
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  for (const b of await page.locator(`${book} button`).all()) {
    const box = await b.boundingBox();
    expect(box && box.width >= 44 && box.height >= 44).toBe(true);
  }
});

test("fallback: a story without media keeps the text version", async ({ page }) => {
  await page.goto("/en/stories/al-fanoos-al-sagheer");
  await expect(page.locator(book)).toHaveCount(0);
  await expect(page.locator("main ol").first()).toBeVisible();
});

for (const locale of ["en", "ar"] as const) {
  test(`axe ${locale} pilot story`, async ({ page }) => {
    await page.goto(`/${locale}${PILOT}`);
    await expect(page.locator(book)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}
