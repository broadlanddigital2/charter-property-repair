// Materials Hub: the Charter materials selection showroom.
// Copy from the "Materials Hub" deck; photos from the showroom (public/assets/materials).
const IMG = "/assets/materials";
const enquiry = "/contact#enquiry-form";

const features = [
  {
    img: "mh-vr",
    alt: "Policyholder wearing a VR headset while a Charter adviser guides her on a tablet",
    title: "VR guided bathroom showroom",
    text: "Put on a headset and walk through complete bathrooms, while one of our team guides you on a tablet.",
  },
  {
    img: "mh-compare",
    alt: "Fan of stone-effect flooring samples on top of a door brochure",
    title: "A large selection to compare",
    text: "Hold samples side by side and compare colours, textures and finishes in good light.",
  },
  {
    img: "mh-combinations",
    alt: "Stone-effect floor tile, pink wall tiles, a white door sample and two brushed steel handles laid out together",
    title: "Thousands of combinations",
    text: "Put flooring, tiles, doors, worktops and handles together to see how they work as one room.",
  },
  {
    img: "mh-flooring",
    alt: "Display of engineered oak flooring samples with brochures on top",
    title: "High quality flooring",
    text: "Choose from laminate, solid wood, engineered wood and luxury vinyl tile (LVT).",
  },
];

const vrShots = [
  { img: "mh-vr-1", alt: "Virtual reality view of a showroom bathroom with a vanity unit and mirror" },
  { img: "mh-vr-2", alt: "Virtual reality view of an accessible bathroom with grab rails" },
  { img: "mh-vr-3", alt: "Virtual reality view of a row of shower enclosures" },
];

const pairs = [
  {
    o: "mh-pair1-original",
    i: "mh-pair1-imagined",
    title: "Tiled floor to oak boards",
    oAlt: "Hallway with a grey stone-effect tiled floor",
    iAlt: "The same hallway shown with a light oak wooden floor",
  },
  {
    o: "mh-pair2-original",
    i: "mh-pair2-imagined",
    title: "A new wall colour",
    oAlt: "Hallway with light grey walls and an oak glazed door",
    iAlt: "The same hallway shown with deep blue walls",
  },
  {
    o: "mh-pair2-original",
    i: "mh-pair3-imagined",
    title: "A different door finish",
    oAlt: "Hallway with an oak glazed door at the end",
    iAlt: "The same hallway shown with a white glazed door",
  },
];

const gallery = [
  { img: "mh-welcome", alt: "Charter adviser and a policyholder comparing choices on tablets in the showroom" },
  { img: "mh-samples", alt: "Kitchen brochures, a sink and tap brochure and a paint colour chart on the showroom table" },
  { img: "mh-stratex", alt: "Display of wood-effect vinyl flooring samples" },
  { img: "mh-vr-headset", alt: "Policyholder exploring a bathroom in VR while an adviser follows on a tablet" },
];

const fig = (img: string, alt: string, w = 1200, h = 900, eager = false) =>
  `<img src="${IMG}/${img}.webp" alt="${alt}" width="${w}" height="${h}"${eager ? "" : ' loading="lazy"'}>`;

export const MATERIALS_MAIN =
  `<main id="main">` +
  // Hero
  `<section class="detail-hero mh-hero">${fig("mh-hero", "A Charter adviser and a policyholder choosing materials at the showroom table", 1800, 1013, true)}<div class="wrap">` +
  `<nav aria-label="Breadcrumb" class="crumbs"><a href="/">Home</a> / Materials hub</nav>` +
  `<p class="eyebrow">Material selection showroom</p><h1>See, touch and compare before you choose.</h1>` +
  `<p>We have brought together all the products we use in one showroom, so you can see, touch and compare everything in a guided and supported setting.</p>` +
  `<div class="actions"><a class="btn" href="tel:01603944080">Call 01603 944 080</a><a class="btn secondary" href="${enquiry}">Ask about a visit ↗</a></div>` +
  `<div class="detail-trust">✓ Guided by our team <span>✓ VR bathroom showroom</span><span>✓ Room visualisations</span></div></div></section>` +
  // Purpose
  `<section class="detail-section"><div class="wrap"><div class="detail-split">` +
  `<div><p class="eyebrow">Why we built it</p><h2>Choosing materials made easier, clearer and more inspiring.</h2>` +
  `<p>We created this space with one goal in mind: to make choosing materials easier, clearer and more inspiring for every policyholder.</p>` +
  `<p>Instead of picking from a small photo or a brochure, you can handle the real products, compare them side by side and ask questions as you go.</p></div>` +
  `<figure>${fig("mh-welcome", "Charter adviser and a policyholder comparing choices on tablets in the showroom")}</figure>` +
  `</div></div></section>` +
  // Quote band
  `<section class="mh-quote"><div class="wrap"><blockquote><p>“It’s more than just a display area for materials. It’s a collaborative space where we welcome policyholders, walk through ideas, discuss what the repair needs and help create the right combination of materials, all in a friendly setting.”</p></blockquote><p class="mh-quote-by">The Charter Property Repairs team</p></div></section>` +
  // Features
  `<section class="detail-section paper-section"><div class="wrap"><div class="plan-head"><div><p class="eyebrow">Inside the showroom</p><h2>Everything in one place</h2></div>` +
  `<p>From flooring and tiles to doors, handles and full bathrooms, the products we use on your repair are here to see and compare.</p></div>` +
  `<div class="mh-features">` +
  features
    .map((f) => `<article class="mh-feature">${fig(f.img, f.alt, 900, 675)}<div><h3>${f.title}</h3><p>${f.text}</p></div></article>`)
    .join("") +
  `</div></div></section>` +
  // VR
  `<section class="detail-section mh-vr-section"><div class="wrap"><div class="detail-split">` +
  `<figure>${fig("mh-vr-headset", "Policyholder exploring a bathroom in VR while an adviser follows on a tablet")}</figure>` +
  `<div><p class="eyebrow">VR guided bathroom showroom</p><h2>Walk through your bathroom before it’s fitted.</h2>` +
  `<p>Our virtual reality showroom lets you step inside complete bathroom layouts, from walk-in showers to accessible bathrooms with grab rails.</p>` +
  `<p>One of our team guides you through on a tablet, so you can look at the options that suit your room and your claim.</p></div>` +
  `</div><div class="mh-strip" aria-label="Views from the VR bathroom showroom">` +
  vrShots.map((v) => `<figure>${fig(v.img, v.alt)}</figure>`).join("") +
  `</div></div></section>` +
  // Visualisations
  `<section class="detail-section paper-section"><div class="wrap"><div class="plan-head"><div><p class="eyebrow">Room visualisations</p><h2>See your choices in your own room</h2></div>` +
  `<p>We can take a photo of your room and create an imagined image showing the materials you’ve picked, so you can see the finished look before you decide.</p></div>` +
  `<div class="mh-pairs">` +
  pairs
    .map(
      (p) =>
        `<article class="mh-pair"><h3>${p.title}</h3><div class="before-after mh-ba">` +
        `<figure>${fig(p.o, p.oAlt, 900, 1200)}<figcaption>Original</figcaption></figure>` +
        `<figure>${fig(p.i, p.iAlt, 900, 1200)}<figcaption>Imagined</figcaption></figure></div></article>`,
    )
    .join("") +
  `</div><p class="evidence-note">Imagined images are computer-generated previews to help you choose. Your finished room may look slightly different.</p></div></section>` +
  // Gallery
  `<section class="detail-section"><div class="wrap"><h2>A look around the showroom</h2><div class="mh-strip mh-gallery">` +
  gallery.slice(1).map((g) => `<figure>${fig(g.img, g.alt)}</figure>`).join("") +
  `</div></div></section>` +
  // Final
  `<section class="detail-final"><div class="wrap"><p class="eyebrow">Choosing materials for your repair</p><h2>Talk to us about<br>visiting the showroom.</h2>` +
  `<div class="actions"><a class="btn" href="tel:01603944080">Call 01603 944 080</a><a class="btn secondary" href="${enquiry}">Send an enquiry ↗</a></div>` +
  `<p>Prefer email? <a href="mailto:mail@charterpropertyrepairs.co.uk">mail@charterpropertyrepairs.co.uk</a></p></div></section>` +
  `</main>`;
