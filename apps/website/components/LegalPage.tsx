import SitePage from "./SitePage";

type Props = { title: string; html: string; description: string };

/** Simple text page (Privacy policy, Terms) carried over from the old site. */
export default function LegalPage({ title, html, description }: Props) {
  const main =
    `<main id="main"><section class="pagehead contact-head"><div class="wrap">` +
    `<nav aria-label="Breadcrumb" class="crumbs crumbs-dark"><a href="/">Home</a> / ${title}</nav>` +
    `<p class="eyebrow">Charter Property Repairs</p><h1>${title}</h1></div></section>` +
    `<section class="section"><div class="wrap"><div class="article legal-article">${html}</div></div></section></main>`;
  return <SitePage title={`${title} | Charter Property Repairs`} description={description} main={main} current="" />;
}
