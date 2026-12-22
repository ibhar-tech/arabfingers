// Runs only when no file in out/ matches the address (wrangler.jsonc), so pages,
// pictures and PDFs never wait for it.
const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The picture resizer the site had until Dec 2026. Google Images and old tabs
    // still hold its addresses; send them to the picture, on this site only.
    if (url.pathname === "/_next/image") {
      const picture = URL.parse(url.searchParams.get("url") || "?", url.origin);
      if (picture?.origin === url.origin && picture.pathname.startsWith("/images/")) return Response.redirect(picture, 308);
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
