// Search over the site's pages. Shared by the Worker (/.well-known/search), the build
// that writes its index (scripts/finish-export.mjs) and the activity finder, so it also
// runs on older iPhones: no regex lookbehind, which Safari cannot read before iOS 16.4.

// Characters by number, not by Unicode property: preparing \p{…} takes the Worker over a
// millisecond of its ten.
const MARKS = /[\u00ad\u02b0-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u200b-\u200f\u2060\ufeff]/g;
const NOT_WORDS = /[^a-z0-9\u0621-\u064a\u066e-\u06d3]+/;

/** Lower case, one form per Arabic letter and digit; no vowel marks, accents, stretching or joiners. @param {string} text */
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(MARKS, "")
    .replace(/ٱ/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .trim();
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
export const searchWords = (text) => normalize(text).split(NOT_WORDS).filter((w) => w && !SKIP.has(w)).map(stem);

/**
 * @typedef {{ title: string, description: string, headings: string[] }} Side
 * @typedef {{ path: string, pdf: boolean, en: string[], ar: string[], focus: number, title: string, text: string }} Entry
 */

/** One page in both languages, so a question in either finds it. @param {{ path: string, pdf: boolean, en: Side, ar: Side }} page @returns {Entry} */
export function indexEntry({ path, pdf, en, ar }) {
  // A space on both sides of every word, so that a search is a plain look for " word ".
  const words = (/** @type {string[]} */ ...texts) => ` ${[...new Set(texts.flatMap(searchWords))].join(" ")} `;
  const title = words(en.title, ar.title);
  return {
    path,
    pdf,
    en: [en.title, en.description],
    ar: [ar.title, ar.description],
    // What a word in the title counts, against 1 elsewhere: more if the title is about little else.
    focus: Number((2 + 4 / title.trim().split(" ").length).toFixed(2)),
    title,
    text: words(en.description, ar.description, ...en.headings, ...ar.headings),
  };
}

/** The ten best pages, in the language of the question. @param {Entry[]} index @param {string} query */
export function findPages(index, query) {
  const count = (/** @type {RegExp} */ letters) => query.match(letters)?.length ?? 0;
  const language = count(/[\u0600-\u06ff]/g) > count(/[a-z]/gi) ? "ar" : "en";
  const scores = index.map(() => 0);
  for (const word of [...new Set(searchWords(query))].slice(0, 20)) {
    const spaced = ` ${word} `;
    const hits = index.map((p) => (p.title.includes(spaced) ? p.focus : p.text.includes(spaced) ? 1 : 0));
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
