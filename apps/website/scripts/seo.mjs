// After `next build`: write robots.txt and sitemap.xml into out/.
// Live build (NEXT_PUBLIC_SITE_ENV=production) is indexable; staging is blocked.
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.cwd(), "out");
const live = process.env.NEXT_PUBLIC_SITE_ENV === "production";
const site = "https://www.charterpropertyrepairs.co.uk";

const pages = [];
const walk = (dir, rel = "") => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (["_next", "assets", "404"].includes(e.name)) continue;
      walk(path.join(dir, e.name), `${rel}/${e.name}`);
    } else if (e.name === "index.html") pages.push(`${rel}/`);
  }
};
walk(out);
pages.sort((a, b) => a.length - b.length || a.localeCompare(b));

fs.writeFileSync(path.join(out, "robots.txt"), live ? `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n");
fs.writeFileSync(
  path.join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${site}${p}</loc></url>`).join("\n") + `\n</urlset>\n`,
);
console.log(`seo: ${live ? "live" : "staging"} robots.txt, sitemap.xml with ${pages.length} pages`);
