// Services mega menu, built from the service catalogue and dropped into the header
// in place of the plain "Services" link (see withPortalLinks in site.ts).
import { SERVICES, serviceUrl, type Group } from "./services/catalog";

const SHORT: Record<string, string> = {
  "fire-smoke": "Making safe, cleaning and rebuilding",
  "flood-water": "Drying, repairs and reinstatement",
  "trace-access": "Finding hidden leaks, then making good",
  "storm-wind": "Roofs, walls and windows after storms",
  subsidence: "Managed repairs with your insurer",
  impact: "Rebuilding after vehicle or tree damage",
  emergency: "Make safe first, then the full repair",
  "reactive-maintenance": "Day-to-day repairs for landlords",
  "planned-maintenance": "Programmed works across your homes",
  "capital-works": "Larger refurbishment projects",
};

const esc = (s: string) => s.replace(/&/g, "&amp;");

function column(group: Group, title: string, intro: string): string {
  const items = SERVICES.filter((s) => s.group === group)
    .map(
      (s) =>
        `<li><a class="mega-link" href="${serviceUrl(s.slug)}">` +
        `<img src="${s.image.replace("-card.webp", "-thumb.webp")}" alt="" width="64" height="43" decoding="async">` +
        `<span><strong>${esc(s.name)}</strong><small>${SHORT[s.slug] ?? ""}</small></span></a></li>`,
    )
    .join("");
  return (
    `<div class="mega-col mega-${group}"><p class="mega-title">${title}</p><p class="mega-intro">${intro}</p>` +
    `<ul class="mega-list">${items}</ul></div>`
  );
}

export function megaMenuHtml(current: boolean): string {
  return (
    `<div class="nav-mega">` +
    `<a class="mega-trigger" href="/services"${current ? ' aria-current="page"' : ""}>Services</a>` +
    `<button type="button" class="mega-toggle" aria-expanded="false" aria-controls="mega-services" aria-label="Show services">` +
    `<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>` +
    `<div class="mega-panel" id="mega-services">` +
    column("insurance", "Insurance repairs", "For homeowners, businesses and insurers") +
    column("maintenance", "Property maintenance", "For housing associations and landlords") +
    `<div class="mega-promo"><p class="mega-title">Not sure which service?</p>` +
    `<p>Tell us what’s happened and we’ll point you in the right direction.</p>` +
    `<a class="mega-phone" href="tel:01603944080">01603 944 080</a>` +
    `<a class="mega-all" href="/services">View all services →</a>` +
    `<a class="mega-portal" href="/customer-portal">Already have a claim? Customer portal ↗</a></div>` +
    `</div></div>`
  );
}

const SERVICES_LINK = /<a href="\/services"( aria-current="page")?>Services<\/a>/;

export function withMegaMenu(html: string): string {
  return html.replace(SERVICES_LINK, (_m, cur) => megaMenuHtml(Boolean(cur)));
}
