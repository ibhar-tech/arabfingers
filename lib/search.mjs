// Search over the site's pages. Shared by the Worker (/.well-known/search), the build
// that writes its index (scripts/finish-export.mjs) and the activity finder, so it also
// runs on older iPhones: no regex lookbehind, which Safari cannot read before iOS 16.4.

/** Lower case, one form per Arabic letter; no vowel marks, accents, stretching or joiners. @param {string} text */
export function normalize(text) {
  return text.toLowerCase().normalize("NFKD").replace(/[\p{M}\p{Cf}\p{Lm}]/gu, "").replace(/ٱ/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
}

// Words of a question that say nothing about the page wanted.
const SKIP = new Set(
  "a about age ages all an and any are at be can could do does download find for free from get give good have help how i if in is it its me my need of old olds on online or our pdf please s should show some t that the their them there this to use want we what when where which who why will with year years you your في من على عن مع ما ماذا هل كيف هذا هذه او الى ان لي عمر عمره سنوات سنه".split(" ").map(normalize),
);

// Arabic plurals that change inside the word, for the words this site is about.
/** @type {Record<string, string | undefined>} */
const ONE = { حروف: "حرف", احرف: "حرف", اوراق: "ورق", العاب: "لعب", قصص: "قصه", ارقام: "عدد", رقم: "عدد", اعداد: "عدد", الوان: "لون", اشكال: "شكل", اطفال: "طفل", كتب: "كتاب", ايام: "يوم", شهور: "شهر", اشهر: "شهر", فواكه: "فاكه", خضار: "خضرو" };

/** "Stories" and "story", "للأطفال" and "طفل" become one word. @param {string} word */
function stem(word) {
  if (/^[a-z]/.test(word)) return word.replace("colour", "color").replace(/^(...+?)(ing|ed|es|s|e)$/, "$1").replace(/y$/, "i");
  const bare = ONE[word] ?? word.replace(/^(?:[وبكف]?ال|لل)(?=..)/, "");
  return ONE[bare] ?? bare.replace(/^(...+?)(ات|ه)$/, "$1");
}

/** @param {string} text */
export const searchWords = (text) => normalize(text).split(/[^\p{L}\p{N}]+/u).filter((w) => w && !SKIP.has(w)).map(stem);

/**
 * @typedef {{ title: string, description: string, headings: string[] }} Side
 * @typedef {{ path: string, pdf: boolean, en: string[], ar: string[], title: string, text: string }} Entry
 */

/** One page in both languages, so a question in either finds it. @param {{ path: string, pdf: boolean, en: Side, ar: Side }} page @returns {Entry} */
export function indexEntry({ path, pdf, en, ar }) {
  const words = (/** @type {string[]} */ ...texts) => [...new Set(texts.flatMap(searchWords))].join(" ");
  return {
    path,
    pdf,
    en: [en.title, en.description],
    ar: [ar.title, ar.description],
    title: words(en.title, ar.title),
    text: words(en.description, ar.description, ...en.headings, ...ar.headings),
  };
}

/** The ten best pages, in the language of the question. @param {Entry[]} index @param {string} query */
export function findPages(index, query) {
  const count = (/** @type {RegExp} */ letters) => query.match(letters)?.length ?? 0;
  const language = count(/\p{Script=Arabic}/gu) > count(/[a-z]/gi) ? "ar" : "en";
  const has = (/** @type {string} */ words, /** @type {string} */ word) => ` ${words} `.includes(` ${word} `);
  const scores = index.map(() => 0);
  for (const word of [...new Set(searchWords(query))].slice(0, 20)) {
    // In a title it counts up to six times, the more the title is about nothing else.
    const hits = index.map((p) => (has(p.title, word) ? 2 + 4 / p.title.split(" ").length : has(p.text, word) ? 1 : 0));
    const pages = hits.filter(Boolean).length || 1;
    // A word few pages have ("jeem") says more than one they all have ("Arabic").
    hits.forEach((hit, i) => (scores[i] += hit * Math.log(1 + index.length / pages)));
  }
  return index
    .map((page, i) => ({ page, score: scores[i] }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ page }) => ({
      title: page[language][0],
      description: page[language][1],
      path: `/${language}${page.path}`,
      ...(page.pdf && { pdf: `${page.path}.pdf` }),
    }));
}
