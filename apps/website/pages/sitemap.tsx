import SitePage from "../components/SitePage";
import { SERVICES, GROUP_LABEL, serviceUrl, type Group } from "../lib/services/catalog";

const esc = (s: string) => s.replace(/&/g, "&amp;");

const group = (g: Group) =>
  `<div class="sitemap-col"><h2>${GROUP_LABEL[g]}</h2><ul>` +
  SERVICES.filter((s) => s.group === g)
    .map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.name)}</a></li>`)
    .join("") +
  `</ul></div>`;

const MAIN =
  `<main id="main"><section class="pagehead contact-head"><div class="wrap">` +
  `<nav aria-label="Breadcrumb" class="crumbs crumbs-dark"><a href="/">Home</a> / Sitemap</nav>` +
  `<p class="eyebrow">Charter Property Repairs</p><h1>Sitemap</h1>` +
  `<p>Every page on our website in one place.</p></div></section>` +
  `<section class="section"><div class="wrap"><div class="sitemap-grid">` +
  `<div class="sitemap-col"><h2>Main pages</h2><ul>` +
  `<li><a href="/">Home</a></li><li><a href="/services/">Our services</a></li><li><a href="/materials-hub/">Materials hub</a></li><li><a href="/contact/">Contact us</a></li>` +
  `<li><a href="/customer-portal">Customer portal</a></li></ul></div>` +
  group("insurance") +
  group("maintenance") +
  `<div class="sitemap-col"><h2>Information</h2><ul>` +
  `<li><a href="/privacy-policy/">Privacy policy</a></li><li><a href="/terms-of-website-use/">Terms of website use</a></li>` +
  `<li><a href="#cookie-settings" data-cookie-settings>Cookie settings</a></li></ul></div>` +
  `</div></div></section></main>`;

export default function Sitemap() {
  return (
    <SitePage
      title="Sitemap | Charter Property Repairs"
      description="All pages on the Charter Property Repairs website: insurance repair and property maintenance services, contact details and policies."
      main={MAIN}
      current=""
    />
  );
}
