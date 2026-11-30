// Runs in front of the static site. One canonical address: www.* is permanently
// redirected to the bare domain (path and query kept). Everything else is served
// from the static assets as normal.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
