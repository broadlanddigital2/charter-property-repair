import { withMegaMenu } from "./megaMenu";
// The customer portal lives on its own subdomain (e.g. portal.charterpropertyrepairs.co.uk).
// Until that's live, default to the staging portal.
export const PORTAL_URL = (
  process.env.NEXT_PUBLIC_PORTAL_URL || "https://insurance-staging.broadlanddigital.co.uk"
).replace(/\/$/, "");

// Point "Customer portal" links at the portal subdomain instead of the
// placeholder /customer-portal page.
// Stage 1: the new customer portal isn't live yet, so every "/customer-portal" link is
// shown as a non-clickable label with a "Coming soon" tag. Set PORTAL_LIVE to true
// (and NEXT_PUBLIC_PORTAL_URL) when it launches to turn them back into links.
export const PORTAL_LIVE = process.env.NEXT_PUBLIC_PORTAL_LIVE === "true";

const PORTAL_LINK = /<a\b([^>]*?)\shref="\/customer-portal"([^>]*)>([\s\S]*?)<\/a>/g;

function portalComingSoon(html: string): string {
  return html.replace(PORTAL_LINK, (_m, before: string, after: string, inner: string) => {
    const attrs = `${before}${after}`.replace(/\s(target|rel)="[^"]*"/g, "");
    const cls = (attrs.match(/class="([^"]*)"/) || [])[1] || "";
    const rest = attrs.replace(/\sclass="[^"]*"/, "");
    const label = inner.replace(/\s*↗\s*/g, " ").trim();
    const tag = /<(p|h\d|div)\b/.test(label) ? "div" : "span";
    return `<${tag}${rest} class="${(cls + " portal-soon").trim()}" aria-disabled="true">${label} <em class="soon-tag">Coming soon</em></${tag}>`;
  });
}

export function withPortalLinks(html: string): string {
  // Also swaps the header's plain "Services" link for the services mega menu.
  const out = withMegaMenu(html);
  return PORTAL_LIVE ? out.split('href="/customer-portal"').join(`href="${PORTAL_URL}/"`) : portalComingSoon(out);
}

export const FONT_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap";

// Live vs staging build (set NEXT_PUBLIC_SITE_ENV=production for charterpropertyrepairs.co.uk).
export const IS_PRODUCTION = process.env.NEXT_PUBLIC_SITE_ENV === "production";
export const SITE_URL = "https://charterpropertyrepairs.co.uk";
export const ROBOTS = IS_PRODUCTION ? "index,follow" : "noindex,nofollow";
export const TRUSTPILOT_REVIEW_URL = "https://www.trustpilot.com/evaluate/www.charterpropertyrepairs.co.uk";
