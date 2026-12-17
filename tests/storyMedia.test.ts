import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { storyImage, storyAudio, storyTimingsUrl, wordStarts, activeWord, STORIES_WITH_MEDIA } from "@/lib/storyMedia";
import { stories } from "@/lib/stories";

describe("storyMedia", () => {
  it("builds 1-based two-digit paths", () => {
    expect(storyImage("al-arnab-al-saeed", 0)).toBe("/images/stories/al-arnab-al-saeed/01.webp?v=1");
    expect(storyAudio("al-arnab-al-saeed", 11, "en")).toBe("/audio/stories/al-arnab-al-saeed/12_en.mp3?v=1");
  });
  it("uses Whisper starts when the word counts match", () => {
    expect(wordStarts("فِي الْغَابَةِ أَرْنَبٌ", [0, 0.4, 1.1], 2)).toEqual([0, 0.4, 1.1]);
  });
  it("falls back to length-proportional starts on a count mismatch", () => {
    const s = wordStarts("aa bbbb cc", [0, 1], 8);
    expect(s).toHaveLength(3);
    expect(s[0]).toBe(0);
    expect(s[1]).toBeCloseTo(2);
    expect(s[2]).toBeCloseTo(6);
  });
  it("finds the active word", () => {
    expect(activeWord([0, 0.4, 1.1], 0.5)).toBe(1);
    expect(activeWord([0.2], 0.1)).toBe(-1);
  });
  it("lists only real story slugs", () => {
    for (const s of STORIES_WITH_MEDIA) expect(stories.some((x) => x.slug === s)).toBe(true);
  });
  it.each(STORIES_WITH_MEDIA)("%s has every painting, clip and timing", (slug) => {
    const onDisk = (url: string) => `public${url.split("?")[0]}`;
    const { scenes } = stories.find((x) => x.slug === slug)!;
    const files = scenes.flatMap((_, i) => [storyImage(slug, i), storyAudio(slug, i, "ar"), storyAudio(slug, i, "en")]);
    expect(files.map(onDisk).filter((f) => !existsSync(f))).toEqual([]);
    const timings = JSON.parse(readFileSync(onDisk(storyTimingsUrl(slug)), "utf8"));
    for (const lang of ["ar", "en"]) {
      expect(timings[lang]).toHaveLength(scenes.length);
      for (const starts of timings[lang]) expect(starts.length).toBeGreaterThan(0);
    }
  });
});
