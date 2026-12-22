import { describe, expect, it } from "vitest";
import { readPage, textCopy } from "@/scripts/page-text.mjs";

const SITE = "https://www.arabfingers.site";
const page = (main: string, path = "en/games/count") =>
  readPage(new DOMParser().parseFromString(`<html lang="en"><head><meta name="description" content="What it is."></head><body><header>Menu</header><main>${main}</main><footer>Legal</footer></body></html>`, "text/html"), path);
const text = (main: string) => page(`<h1>T</h1>${main}`).text.replace(/^# T\n*/, "");

describe("the text copy of a page", () => {
  it("takes the title, the description, the headings and only what is in the page itself", () => {
    expect(page("<h1>Count <br/>to <span>ten</span></h1><p>One, two.</p><h2>How to <b>play</b></h2>")).toEqual({
      title: "Count to ten",
      description: "What it is.",
      headings: ["How to play"],
      text: "# Count to ten\n\nOne, two.\n\n## How to **play**",
    });
  });

  it("leaves out ads, breadcrumbs, controls and decoration", () => {
    expect(text(`
      <nav aria-label="Breadcrumb"><a href="/en">Home</a></nav>
      <aside class="reading-ad-slot reading-ad-top"><span>Advertisement</span></aside>
      <aside><strong>For parents: </strong>cut it small.</aside>
      <button>Listen</button><label>Age <select><option>3</option></select></label>
      <span aria-hidden="true">✦</span><p class="sr-only">Page 1</p><svg><text>x</text></svg>
      <script type="application/ld+json">{"a":1}</script>`)).toBe("**For parents:** cut it small.");
  });

  it("skips the page-turning reader, whose words stand in full below it", () => {
    expect(text(`<section aria-roledescription="book"><p>Hello</p></section><p>Hello, whole.</p>`)).toBe("Hello, whole.");
  });

  it("writes links in full, so they work from anywhere", () => {
    expect(text(`<p>See <a href="/en/play">the letters</a>, <a href="#more">more</a> or <a href="https://example.com/x">this</a>.</p>`)).toBe(
      `See [the letters](${SITE}/en/play), [more](${SITE}/en/games/count#more) or [this](https://example.com/x).`,
    );
  });

  it("puts a card's link on its heading and keeps the words around it", () => {
    expect(text(`<a href="/en/stories/x"><div><h3>The rabbit</h3><p>A story.</p></div></a>`)).toBe(`### [The rabbit](${SITE}/en/stories/x)\n\nA story.`);
    expect(text(`<div><a href="/en/a"><span>Carrot</span><span>جزر</span></a><a href="/en/b"><div>Peas</div><div>Green</div></a></div>`)).toBe(
      `- [Carrot جزر](${SITE}/en/a)\n- [Peas Green](${SITE}/en/b)`,
    );
  });

  it("keeps neighbouring labels apart but never splits a word or its punctuation", () => {
    expect(text(`<div><span>No sign-up</span><span>Arabic</span></div><p><strong>28</strong>letters, <b>free</b>.</p><p>ال<b>كتاب</b></p>`)).toBe(
      "No sign-up Arabic\n\n**28** letters, **free**.\n\nال**كتاب**",
    );
  });

  it("writes lists, also when an item holds several boxes", () => {
    expect(text(`<ul><li><span aria-hidden="true">🚪</span><div><div>باب</div></div></li><li>Two</li></ul><ol><li><h3>First</h3><p>Look.</p></li><li>Then</li></ol>`)).toBe(
      "- باب\n- Two\n\n1. ### First\n\n   Look.\n2. Then",
    );
  });

  it("writes tables, questions and definition lists", () => {
    expect(text(`<table><thead><tr><th>Word</th><th>Say</th></tr></thead><tbody><tr><td>أحمر</td><td><b>ahmar</b> | red</td></tr></tbody></table>`)).toBe("| Word | Say |\n| --- | --- |\n| أحمر | **ahmar** \\| red |");
    expect(text(`<details><summary><span>Is it free?</span><span aria-hidden="true">+</span></summary><p>Yes.</p></details>`)).toBe("**Is it free?**\n\nYes.");
    expect(text(`<dl><div><dt>24</dt><dd>packs</dd></div></dl>`)).toBe("- **24**: packs");
  });

  it("names pictures that carry a description and keeps written line breaks", () => {
    expect(text(`<img src="/images/a.webp" alt="Letter Ba"/><img src="/b.png" alt=""/>`)).toBe(`![Letter Ba](${SITE}/images/a.webp)`);
    expect(text(`<p class="mt-2 whitespace-pre-line">Wash.\nGrate.</p><p>One\n   line</p>`)).toBe("Wash.\nGrate.\n\nOne line");
  });

  it("says what a drawing shows when it has words in it", () => {
    expect(text(`<svg role="img" aria-label="Planets"><circle/><text>The Sun's family</text><text>Venus</text></svg><a href="/en/a"><svg role="img" aria-label="Icon"><text>ب</text></svg><span>Next</span></a>`)).toBe(
      `The Sun's family · Venus\n\n[Next](${SITE}/en/a)`,
    );
  });

  it("refuses a page without a title or a body, which would publish an empty copy", () => {
    expect(() => page("<p>No heading</p>")).toThrow(/en\/games\/count/);
  });
});

describe("the file an assistant reads", () => {
  it("says what the page is, where people find it and how to search, before the text", () => {
    const copy = textCopy({ title: 'Letter "Ba"', description: "Free: PDF", text: "# Letter Ba" }, "en/printables/letters/ba");
    expect(copy).toBe(`---
title: "Letter \\"Ba\\""
description: "Free: PDF"
url: ${SITE}/en/printables/letters/ba
language: en
arabic: ${SITE}/ar/printables/letters/ba
search: ${SITE}/.well-known/search?q={query}
---

# Letter Ba
`);
    expect(textCopy({ title: "ا", description: "ب", text: "# ا" }, "ar")).toContain(`url: ${SITE}/ar\nlanguage: ar\nenglish: ${SITE}/en\n`);
  });
});
