import { describe, expect, it } from "vitest";
import { findPages, indexEntry, normalize, searchWords } from "@/lib/search.mjs";

describe("the words of a search", () => {
  it("reads Arabic the same with or without vowel marks, hamza, stretching or joiners", () => {
    expect(normalize("الحُرُوفُ")).toBe(normalize("الحروف"));
    expect(normalize("أَرْنَبٌ إلى آخره")).toBe("ارنب الي اخره");
    expect(searchWords("مدرســة ‍ب‍")).toEqual(searchWords("مدرسة ب"));
    // Transliteration, other languages' accents, and the digits of an Arabic keyboard.
    expect(searchWords("bāʾ, Café «گربه» ١٢ ۳")).toEqual(["ba", "caf", "گرب", "12", "3"]);
  });

  it("finds an Arabic word behind its article and joined prepositions", () => {
    expect(searchWords("للأطفال والطباعة بالعربية")).toEqual(searchWords("أطفال طباعة عربية"));
    // Too short to be article + word: these start with the letters themselves.
    expect(searchWords("الم للك")).toEqual(["الم", "للك"]);
  });

  it("joins singular and plural, and both spellings of colour", () => {
    expect(searchWords("Stories, colouring, vegetables!")).toEqual(searchWords("story color vegetable"));
    expect(searchWords("حروف أوراق حيوانات")).toEqual(searchWords("حرف ورقة حيوان"));
    // Parents say either for numbers; the pages use one or the other.
    expect(searchWords("الأرقام")).toEqual(searchWords("أعداد"));
  });

  it("drops question words but keeps numbers and single letters", () => {
    expect(searchWords("where can I find the numbers 1–10?")).toEqual(["number", "1", "10"]);
    // "Year" and "old" stand on few pages and would outweigh what is asked for.
    expect(searchWords("carrots for my 4-year-old")).toEqual(["carrot", "4"]);
    expect(searchWords("جزر لطفل عمره 4 سنوات")).toEqual(["جزر", "لطفل", "4"]);
    expect(searchWords("كيف أكتب حرف ب")).toContain("ب");
    expect(searchWords(" ?! ")).toEqual([]);
  });
});

describe("finding pages", () => {
  const letter = (slug: string, name: string, ar: string, arName: string) =>
    indexEntry({
      path: `/printables/letters/${slug}`,
      pdf: true,
      en: { title: `Letter ${name} (${ar}) worksheet`, description: `Trace the Arabic letter ${name}.`, headings: ["The four forms"] },
      ar: { title: `حرف ${arName} (${ar})`, description: "ورقة تتبّع مجانية.", headings: ["أشكال الحرف"] },
    });
  const index = [
    indexEntry({
      path: "/printables",
      pdf: false,
      en: { title: "Free Arabic worksheets", description: "All letters, numbers and more.", headings: ["Letter Ba", "Letter Jeem", "Carrot"] },
      ar: { title: "أوراق عمل مجانية", description: "كل الحروف والأرقام.", headings: ["حرف الباء"] },
    }),
    letter("ba", "Ba", "ب", "الباء"),
    letter("jeem", "Jeem", "ج", "الجيم"),
    indexEntry({
      path: "/vegetables/carrot",
      pdf: true,
      en: { title: "Carrot in Arabic", description: "Carrot is جَزَر (jazar).", headings: [] },
      ar: { title: "الجزر", description: "كتاب الجزر.", headings: [] },
    }),
    ...Array.from({ length: 12 }, (_, i) =>
      indexEntry({ path: `/blog/${i}`, pdf: false, en: { title: `Post ${i}`, description: "Reading together.", headings: [] }, ar: { title: `مقال ${i}`, description: "القراءة معاً.", headings: [] } }),
    ),
  ];
  const first = (q: string) => findPages(index, q)[0];

  it("puts the page about the word before pages that only mention it", () => {
    expect(first("arabic letter jeem worksheet")).toEqual({
      title: "Letter Jeem (ج) worksheet",
      description: "Trace the Arabic letter Jeem.",
      path: "/en/printables/letters/jeem",
      pdf: "/printables/letters/jeem.pdf",
    });
    expect(first("carrot").path).toBe("/en/vegetables/carrot");
  });

  it("prefers the page that is about nothing else, and is not drawn to every page that says PDF", () => {
    const page = (path: string, title: string) => indexEntry({ path, pdf: true, en: { title, description: "", headings: [] }, ar: { title: "س", description: "", headings: [] } });
    const pages = [page("/all", "Arabic Letters, Tracing, Colouring Game and Harakat (PDF)"), page("/colouring", "Colouring Game"), page("/harakat", "Arabic Letters with Harakat")];
    expect(findPages(pages, "colouring game")[0].path).toBe("/en/colouring");
    expect(findPages(pages, "arabic letters harakat pdf free download")[0].path).toBe("/en/harakat");
  });

  it("answers in the language of the question", () => {
    expect(first("حرف الباء pdf")).toMatchObject({ title: "حرف الباء (ب)", path: "/ar/printables/letters/ba" });
    expect(first("worksheet for the letter ج").path).toBe("/en/printables/letters/jeem");
    expect(first("جزر").path).toBe("/ar/vegetables/carrot");
  });

  it("offers a PDF only where there is one, ten pages at most, and nothing for a stranger", () => {
    expect(first("free worksheets").pdf).toBeUndefined();
    expect(findPages(index, "post")).toHaveLength(10);
    expect(findPages(index, "bitcoin")).toEqual([]);
    expect(findPages(index, "")).toEqual([]);
    // The Worker has 10 ms: words after the twentieth do not count.
    expect(findPages(index, `${Array.from({ length: 20 }, (_, i) => `x${i}`).join(" ")} carrot`)).toEqual([]);
  });
});
