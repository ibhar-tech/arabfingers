// Runs only when no file in out/ matches the address (wrangler.jsonc), so pages,
// pictures and PDFs never wait for it.
import { findPages } from "../lib/search.mjs";

const SITE = "https://www.arabfingers.site";
const HELP = `# Search Arab Fingers

No page matches. Ask with a few words in English or Arabic, for example ${SITE}/.well-known/search?q=letter+ba

Everything on the site: ${SITE}/llms.txt
`;

/** @type {import("../lib/search.mjs").Entry[] | undefined} kept between requests */
let index;

/**
 * Search for AI assistants, as Markdown. They learn the address from llms.txt and from
 * the "agent:" tags in every page. Never repeats the question: an answer that quotes it
 * could be made to say anything.
 */
async function search(url, env) {
  index ??= await (await env.ASSETS.fetch(new URL("/search-index.json", url.origin))).json();
  const pages = findPages(index, url.searchParams.get("q") ?? "");
  const results = pages.map(
    ({ title, description, path, pdf }, i) => `${i + 1}. [${title}](${SITE}${path})\n   ${description}${pdf ? `\n   PDF: ${SITE}${pdf}` : ""}`,
  );
  const body = `# Pages on Arab Fingers, best match first

Free, no sign-up. For the full text of a page add ".md" to its address; give people the address without it.

${results.join("\n")}
`;
  // public/_headers does not reach answers written here.
  return new Response(pages.length ? body : HELP, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/.well-known/search") return search(url, env);

    // The picture resizer the site had until Dec 2026. Google Images and old tabs
    // still hold its addresses; send them to the picture, on this site only.
    if (url.pathname === "/_next/image") {
      const picture = URL.parse(url.searchParams.get("url") || "?", url.origin);
      if (picture?.origin === url.origin && /\.(png|webp|jpg|svg)$/.test(picture.pathname)) return Response.redirect(picture, 308);
    }

    // Cloudflare could answer with 404.html by itself, but then public/_headers
    // would tell browsers to keep the "not found" for up to a year. Someone who asks
    // for a file seconds before it is published would go on missing it.
    const locale = /^\/(en|ar)\//.exec(url.pathname)?.[0] ?? "/";
    const page = await env.ASSETS.fetch(new URL(`${locale}404`, url.origin));
    const headers = new Headers(page.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    headers.delete("ETag");
    return new Response(page.body, { status: 404, headers });
  },
};

export default worker;
