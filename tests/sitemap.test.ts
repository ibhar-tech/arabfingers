import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { worksheetSets } from "@/lib/worksheets";
import { letterWorksheetPages } from "@/lib/letterWorksheets";
import { stories } from "@/lib/stories";
import { gradePages } from "@/lib/gradePages";
import { vegetables } from "@/lib/vegetables";

const SITE = "https://www.arabfingers.site";

describe("sitemap", () => {
  const entries = sitemap();
  const pages = entries.filter((e) => e.url.startsWith(`${SITE}/en`) || e.url.startsWith(`${SITE}/ar`));
  const pdfs = entries.filter((e) => e.url.endsWith(".pdf"));

  it("emits locale-prefixed page URLs plus the bare worksheet PDFs", () => {
    expect(entries.length).toBeGreaterThan(20);
    for (const e of pages) {
      expect(e.url.startsWith(`${SITE}/en`) || e.url.startsWith(`${SITE}/ar`)).toBe(true);
    }
    expect(pdfs).toHaveLength(worksheetSets.length + letterWorksheetPages.length + stories.length + vegetables.length);
  });

  it("never lists the bare root (it 308-redirects to /en)", () => {
    expect(entries.some((e) => e.url === SITE)).toBe(false);
  });

  it("keeps hreflang clusters complete and reciprocal", () => {
    const byUrl = new Map(entries.map((e) => [e.url, e]));
    for (const entry of pages) {
      if (!entry.alternates?.languages) continue;
      const langs = entry.alternates.languages as Record<string, string>;
      // Self-referencing: this URL must appear in its own alternates.
      expect(Object.values(langs)).toContain(entry.url);
      // Reciprocal: every listed alternate exists as a sitemap entry…
      for (const alt of Object.values(langs)) {
        expect(byUrl.has(alt), `${entry.url} lists missing alternate ${alt}`).toBe(true);
        // …and that alternate points back.
        const other = byUrl.get(alt)!;
        expect(Object.values(other.alternates!.languages as Record<string, string>)).toContain(entry.url);
      }
      // x-default resolves to the English copy of the same path. Derive the
      // path by stripping the full locale prefix — a naive replace("/ar", …)
      // corrupts paths like /learn/arabic-alphabet-guide.
      const path = entry.url.slice(`${SITE}/en`.length);
      expect(langs["x-default"]).toBe(`${SITE}/en${path}`);
      expect(langs.en).toBe(`${SITE}/en${path}`);
      expect(langs.ar).toBe(`${SITE}/ar${path}`);
    }
  });

  it("attaches images that exist to every worksheet page", async () => {
    const { existsSync } = await import("node:fs");
    const gradeUrls = new Set(gradePages.flatMap((g) => ["en", "ar"].map((l) => `${SITE}/${l}/printables/${g.slug}`)));
    const withImages = pages.filter((e) => e.url.includes("/printables/") && !gradeUrls.has(e.url));
    expect(withImages.length).toBe(2 * (worksheetSets.length + letterWorksheetPages.length));
    for (const e of withImages) {
      // Pack pages: the preview. Letter pages: the preview + the shapes-and-words picture.
      expect(e.images?.length, `${e.url} images`).toBe(e.url.includes("/printables/letters/") ? 2 : 1);
      for (const image of e.images!) {
        const file = `public${image.slice(SITE.length)}`;
        expect(existsSync(file), `${file} missing`).toBe(true);
      }
    }
  });

  it("lists the vegetables' cover and every book", () => {
    const urls = new Set(pages.map((e) => e.url));
    for (const locale of ["en", "ar"])
      for (const path of ["", ...vegetables.map((v) => `/${v.slug}`)]) expect(urls).toContain(`${SITE}/${locale}/vegetables${path}`);
  });

  it("indexes every worksheet PDF directly", () => {
    for (const set of worksheetSets) {
      const pdf = pdfs.find((e) => e.url === `${SITE}/printables/${set.id}.pdf`);
      expect(pdf, `${set.id}.pdf missing`).toBeTruthy();
    }
    for (const p of letterWorksheetPages) {
      const pdf = pdfs.find((e) => e.url === `${SITE}/printables/letters/${p.slug}.pdf`);
      expect(pdf, `letters/${p.slug}.pdf missing`).toBeTruthy();
      // …and each letter has both locale page URLs.
      expect(pages.some((e) => e.url === `${SITE}/en/printables/letters/${p.slug}`), `en letters/${p.slug} page missing`).toBe(true);
      expect(pages.some((e) => e.url === `${SITE}/ar/printables/letters/${p.slug}`), `ar letters/${p.slug} page missing`).toBe(true);
    }
  });
});
