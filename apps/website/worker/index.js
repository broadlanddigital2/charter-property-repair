// Runs in front of the static site:
//  - www.* is permanently redirected to the bare domain (path and query kept);
//  - the old site's /?p=contact address goes to /contact/;
//  - any page address that doesn't exist (e.g. an old-site URL) 301s to the homepage.
// Specific old-page redirects live in public/_redirects. Everything else is served
// from the static assets as normal.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/" && url.searchParams.get("p") === "contact") {
      return Response.redirect(`${url.origin}/contact/`, 301);
    }

    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.method === "GET" || request.method === "HEAD") && isPageAddress(url.pathname)) {
      return Response.redirect(`${url.origin}/`, 301);
    }
    return res;
  },
};

// Pages, not files: no extension, or an old CMS page extension.
function isPageAddress(path) {
  if (path.startsWith("/_next/") || path.startsWith("/assets/")) return false;
  const last = path.split("/").pop() || "";
  return !last.includes(".") || /\.(aspx?|html?|php)$/i.test(last);
}
