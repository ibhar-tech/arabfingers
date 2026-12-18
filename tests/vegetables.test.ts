import { existsSync, statSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { describe, expect, it } from "vitest";
import { CONTENT_LAST_UPDATED } from "@/lib/contentDates";
import { storyAudio, storyImage, storyTimingsUrl } from "@/lib/storyMedia";
import { VEGETABLE_TABS, vegetables } from "@/lib/vegetables";
import { vocabTopics } from "@/lib/vocabTopics";

const bare = (s: string) => s.replace(/[\u064B-\u0652\u0670]/g, "");
const wordPage = vocabTopics
  .find((t) => t.slug === "arabic-fruits-vegetables")!
  .groups.find((g) => g.id === "vegetables")!
  .words.map((w) => w.ar);

describe("vegetables book", () => {
  it("keeps its files apart from the stories", () => {
    expect(storyImage("carrot", 0, "vegetables")).toBe("/images/vegetables/carrot/01.webp?v=1");
    expect(storyAudio("carrot", 5, "ar", "vegetables")).toBe("/audio/vegetables/carrot/06_ar.mp3?v=1");
    expect(storyTimingsUrl("carrot", "vegetables")).toBe("/audio/vegetables/carrot/timings.json?v=1");
  });

  it.each(vegetables)("$slug fills every tab with vocalised Arabic", (v) => {
    expect(v.pages).toHaveLength(VEGETABLE_TABS.length);
    for (const { ar } of v.pages) {
      const unmarked = ar.split(/\s+/).filter((w) => bare(w).replace(/\P{L}/gu, "").length > 1 && bare(w) === w);
      expect(unmarked).toEqual([]);
      expect(ar).not.toMatch(/\p{N}/u);
    }
  });

  it.each(vegetables)("$slug has a recipe with matching steps in each language", (v) => {
    const { ar, translit, en } = v.pages.at(-1)!;
    const steps = [ar, translit, en].map((s) => s.split("\n").length);
    expect(steps[0]).toBe(4); // the dish and three steps
    expect(new Set(steps).size).toBe(1);
    expect(ar).toContain("مَعَ مَامَا أَوْ بَابَا");
  });

  it.each(vegetables)("$slug uses the word page's name", (v) => {
    expect(wordPage).toContain(bare(v.nameAr));
  });

  it.each(vegetables)("$slug has its own date for the sitemap", (v) => {
    expect(CONTENT_LAST_UPDATED).toHaveProperty([`/vegetables/${v.slug}`]);
  });

  it.each(vegetables)("$slug has a printable PDF, listed in the sitemap", (v) => {
    const file = `public/vegetables/${v.slug}.pdf`;
    expect(existsSync(file) && statSync(file).size).toBeGreaterThan(50_000);
    expect(sitemap().map((e) => e.url)).toContain(`https://www.arabfingers.site/vegetables/${v.slug}.pdf`);
  });
});
