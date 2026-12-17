import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getActivityCatalog } from "@/lib/activityCatalog";
import { blogPosts } from "@/lib/blog-data";
import { spotArt, storyCover } from "@/lib/cardArt";
import { stories } from "@/lib/stories";

const onDisk = (url: string) => `public${url.split("?")[0]}`;
const missing = (urls: string[]) => urls.map(onDisk).filter((f) => !existsSync(f));
const catalog = getActivityCatalog("en");
const spots = [
  ...catalog.filter((a) => a.kind === "games" || a.kind === "science").map((a) => spotArt(a.href)),
  ...blogPosts.map((p) => spotArt(p.slug)),
  spotArt("/vegetables"),
];

describe("card pictures", () => {
  it("names a spot picture after the last part of the link", () => {
    expect(spotArt("/games/count")).toBe("/images/spots/count.webp?v=1");
    expect(spotArt("arabic-calligraphy-for-kids")).toBe("/images/spots/arabic-calligraphy-for-kids.webp?v=1");
  });
  it("exist for every activity in the finder", () => {
    expect(missing(catalog.map((a) => a.image))).toEqual([]);
  });
  it("exist for every game, science lesson and blog post, with no two alike", () => {
    expect(missing(spots)).toEqual([]);
    expect(new Set(spots).size).toBe(spots.length);
  });
  it("weigh 40 KB at most, and the paper grain 15 KB", () => {
    const heavy = [...spots, ...stories.map((s) => storyCover(s.slug))].map(onDisk).filter((f) => statSync(f).size > 40 * 1024);
    expect(heavy).toEqual([]);
    expect(statSync("public/images/paper-grain.png").size).toBeLessThanOrEqual(15 * 1024);
  });
});
