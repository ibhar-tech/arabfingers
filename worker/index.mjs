// Runs only when no file in out/ matches the address (wrangler.jsonc), so pages,
// pictures and PDFs never wait for it. Cloudflare could answer with 404.html by
// itself, but then public/_headers would tell browsers to keep the "not found" for
// up to a year. Someone who asks for a file seconds before it is published would
// go on missing it.
const worker = {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url);
    const locale = /^\/(en|ar)\//.exec(pathname)?.[0] ?? "/";
    const page = await env.ASSETS.fetch(new URL(`${locale}404`, origin));
    const headers = new Headers(page.headers);
    headers.set("Cache-Control", "no-store");
    headers.delete("ETag");
    return new Response(page.body, { status: 404, headers });
  },
};

export default worker;
