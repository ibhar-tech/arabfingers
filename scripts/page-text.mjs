// A finished page as Markdown, for AI assistants: finish-export.mjs writes one beside
// every page (/en/play.md). Made from the exported HTML, so it always says what the page says.

const SITE = "https://www.arabfingers.site";

// Ads, controls and decoration. A section with a role description is the page-turning
// book: its words stand in full below it. The breadcrumb repeats the address.
const LEAVE_OUT =
  'script, style, template, svg:not([role="img"]), button, label, input, select, textarea, .reading-ad-slot, .sr-only, [aria-hidden="true"], [aria-roledescription], nav[aria-label="Breadcrumb"]';
const INLINE = /^(a|abbr|b|bdi|br|cite|code|em|i|img|mark|q|small|span|strong|sub|sup|time|u)$/;

const isText = (/** @type {Node} */ n) => n.nodeType === 3;
const flows = (/** @type {Element} */ el) => INLINE.test(el.localName) && [...el.querySelectorAll("*")].every((c) => INLINE.test(c.localName));
const tidy = (/** @type {string} */ s) => s.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
const oneLine = (/** @type {string} */ s) => s.replace(/\s+/g, " ").trim();

/**
 * @param {Document} document an exported page
 * @param {string} path its address without the first slash, e.g. "en/games/count"
 */
export function readPage(document, path) {
  const main = /** @type {Element | null} */ (document.querySelector("main")?.cloneNode(true) ?? null);
  const title = oneLine([...(main?.querySelector("h1")?.childNodes ?? [])].map((n) => n.textContent || " ").join(""));
  if (!main || !title) throw new Error(`/${path} has no <main> with a heading: its text copy would be empty`);
  for (const el of main.querySelectorAll(LEAVE_OUT)) el.remove();
  for (const icon of main.querySelectorAll("svg")) if (!/\p{L}{2}/u.test(icon.textContent ?? "")) icon.remove();

  const full = (/** @type {string | null} */ href) => new URL(href ?? "", `${SITE}/${path}`).href;

  /** Marks go around the words, not around the spaces beside them. */
  const wrap = (/** @type {string} */ s, /** @type {string} */ mark) => s.replace(/^(\s*)([^]*?)(\s*)$/, (_, a, words, b) => (words ? a + mark + words + mark + b : a + b));

  /** Words, links and pictures of one line. @returns {string} */
  function line(/** @type {Node} */ node) {
    if (isText(node)) {
      const s = node.textContent ?? "";
      return node.parentElement?.closest(".whitespace-pre-line") ? s : s.replace(/\s+/g, " ");
    }
    const el = /** @type {Element} */ (node);
    switch (el.localName) {
      case "br": return " ";
      case "img": return el.getAttribute("alt") ? `![${oneLine(el.getAttribute("alt") ?? "")}](${full(el.getAttribute("src"))})` : "";
      case "a": return link(oneLine(joined(el)), el);
      case "b": case "strong": return wrap(joined(el), "**");
      case "em": case "i": return wrap(joined(el), "*");
      default: return joined(el);
    }
  }
  const link = (/** @type {string} */ words, /** @type {Element} */ a) => (words ? `[${words}](${full(a.getAttribute("href"))})` : "");

  /** The line inside an element. Neighbouring boxes are separate labels, so they get a space. */
  function joined(/** @type {Element} */ el) {
    let out = "";
    let before = "";
    for (const node of el.childNodes) {
      const said = node.textContent ?? "";
      if (/[^\s(«“[]$/.test(before) && /^[^\s.,;:!?،؛؟)»”\]…]/.test(said)) out += " ";
      out += line(node);
      before = isText(node) ? "" : said || before;
    }
    return out;
  }

  /** Everything inside an element, as separate paragraphs. @returns {string[]} */
  function blocks(/** @type {Element} */ el, /** @type {Element} */ card) {
    const kids = [...el.children];
    const loose = [...el.childNodes].some((n) => isText(n) && n.textContent?.trim());
    if (kids.length > 1 && !loose && kids.every((k) => k.localName === "a" && !k.querySelector("h2, h3, h4"))) {
      return [kids.map((a) => link(oneLine(blocks(a).join(" ")), a)).filter(Boolean).map((l) => `- ${l}`).join("\n")];
    }
    /** @type {string[]} */
    const out = [];
    const run = el.ownerDocument.createElement("span");
    const flush = () => {
      if (el.classList.contains("whitespace-pre-line")) run.className = "whitespace-pre-line";
      out.push(tidy(joined(run)));
      run.replaceChildren();
    };
    for (const node of [...el.childNodes]) {
      if (isText(node) || (node.nodeType === 1 && flows(/** @type {Element} */ (node)))) run.append(node.cloneNode(true));
      else if (node.nodeType === 1) {
        flush();
        out.push(...block(/** @type {Element} */ (node), card));
      }
    }
    flush();
    return out.filter(Boolean);
  }

  /** @returns {string[]} */
  function block(/** @type {Element} */ el, /** @type {Element} */ card) {
    const inside = (/** @type {Element} */ e) => blocks(e, card);
    if (/^h[1-6]$/.test(el.localName)) {
      const words = oneLine(joined(el));
      return [`${"#".repeat(Number(el.localName[1]))} ${card ? link(words, card) : words}`];
    }
    switch (el.localName) {
      case "a":
        return el.querySelector("h2, h3, h4") ? blocks(el, el) : [link(oneLine(blocks(el).join(" ")), el)];
      // A drawing with words in it: the planets, a letter card.
      case "svg":
        return [[...el.querySelectorAll("text")].map((t) => oneLine(t.textContent ?? "")).join(" · ")];
      case "ul": case "ol": {
        const items = [...el.children].map((li) => inside(li).join("\n\n")).filter(Boolean);
        return [items.map((item, i) => (el.localName === "ol" ? `${i + 1}. ` : "- ") + item.replace(/\n(?=.)/g, el.localName === "ol" ? "\n   " : "\n  ")).join("\n")];
      }
      case "dl":
        return [[...el.querySelectorAll("dt")].map((dt) => `- **${oneLine(joined(dt))}**: ${dt.nextElementSibling ? oneLine(inside(dt.nextElementSibling).join(" ")) : ""}`).join("\n")];
      case "details": {
        const [question, ...answer] = el.children;
        return [`**${oneLine(joined(question))}**`, ...answer.flatMap(inside)];
      }
      case "table": {
        const [head, ...rows] = [...el.querySelectorAll("tr")].map((tr) => `| ${[...tr.children].map((c) => oneLine(inside(c).join(" ")).replaceAll("|", "\\|")).join(" | ")} |`);
        const columns = el.querySelector("tr")?.children.length ?? 0;
        return [oneLine(el.querySelector("caption")?.textContent ?? ""), [head, `|${" --- |".repeat(columns)}`, ...rows].join("\n")];
      }
      default:
        return inside(el);
    }
  }

  return {
    title,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
    headings: [...main.querySelectorAll("h2, h3, h4")].map((h) => oneLine(h.textContent ?? "")),
    text: blocks(main).join("\n\n"),
  };
}

/** The file itself: first where people find the page, then its text. @param {{title: string, description: string, text: string}} page */
export function textCopy({ title, description, text }, /** @type {string} */ path) {
  const [language, other, name] = path.startsWith("ar") ? ["ar", "en", "english"] : ["en", "ar", "arabic"];
  return `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
url: ${SITE}/${path}
language: ${language}
${name}: ${SITE}/${other}${path.slice(2)}
search: ${SITE}/.well-known/search?q={query}
---

${text}
`;
}
