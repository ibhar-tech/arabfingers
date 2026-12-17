// lib/storyMedia.ts
//
// Where a story's paintings, narration and word timings live, derived from
// its slug and scene index so lib/stories.ts stays data-only (the PDF builder
// imports it). Files are produced by scripts/story-media.mjs.

/** Stories whose paintings and narration exist; the others render as text. */
export const STORIES_WITH_MEDIA: readonly string[] = [
  "al-arnab-al-saeed",
  "al-fanoos-al-sagheer",
  "rihla-ila-l-qamar",
  "al-huut-al-sagheer",
  "iidun-saeed",
  "al-ghuraabu-aldhakiy",
  "yawmun-maa-baba",
  "al-mataru-fi-l-madrasa",
  "al-fiilu-wal-faraasha",
  "suadu-wal-sahab",
  "nuura-wan-nujuum",
  "tuffaahatu-t-timsaah",
];

/** Per scene, the start (seconds) of each word in the clip. */
export type StoryTimings = { v: 1; ar: number[][]; en: number[][] };

/**
 * One version for a story's paintings, clips and timings. /images/* and
 * /audio/* are served immutable for a year, so bump it when any of them is
 * regenerated: new clips with old timings would drift the highlight.
 */
const MEDIA_V = 1;

const pad2 = (i: number) => String(i + 1).padStart(2, "0");

export const storyImage = (slug: string, i: number) => `/images/stories/${slug}/${pad2(i)}.webp?v=${MEDIA_V}`;

export const storyAudio = (slug: string, i: number, lang: "ar" | "en") =>
  `/audio/stories/${slug}/${pad2(i)}_${lang}.mp3?v=${MEDIA_V}`;

export const storyTimingsUrl = (slug: string) => `/audio/stories/${slug}/timings.json?v=${MEDIA_V}`;

/**
 * Whisper's word starts when they line up one-to-one with the sentence's
 * words; otherwise words spaced by their length over the clip, so the
 * highlight stays roughly in step instead of drifting off the end.
 */
export function wordStarts(text: string, starts: number[] | undefined, duration: number): number[] {
  const words = text.trim().split(/\s+/);
  if (starts && starts.length === words.length) return starts;
  const total = words.reduce((n, w) => n + w.length, 0) || 1;
  let acc = 0;
  return words.map((w) => {
    const t = (acc / total) * duration;
    acc += w.length;
    return t;
  });
}

/** Index of the word being spoken at time t, or -1 before the first word. */
export function activeWord(starts: number[], t: number): number {
  let i = -1;
  while (i + 1 < starts.length && starts[i + 1] <= t) i++;
  return i;
}
