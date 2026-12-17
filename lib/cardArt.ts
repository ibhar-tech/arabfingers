// Pictures on the hub cards. Files come from `scripts/story-media.mjs spots`.

/** /images/* is served immutable for a year: bump when a picture is replaced. */
const ART_V = 1;

/** A game's, science lesson's or blog post's painting, from its link or slug. */
export const spotArt = (href: string) => `/images/spots/${href.split("/").pop()}.webp?v=${ART_V}`;

/** A small copy of one of the story's own paintings. */
export const storyCover = (slug: string) => `/images/stories/${slug}/cover.webp?v=${ART_V}`;
