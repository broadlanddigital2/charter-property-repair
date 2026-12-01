import Script from "next/script";
import { useEffect, useRef, useState } from "react";

// Trustpilot (Micro Review Count + Review Collector) and the My Local Business review
// carousel, shown on every page above the accreditations / footer.
// These set third-party cookies, so they only load after "Accept all" in the cookie box.
const TP_BUSINESS = "643e2b596e11ee74b0506a6d";
const TP_URL = "https://www.trustpilot.com/review/www.charterpropertyrepairs.co.uk";
const CONSENT_KEY = "cpr-cookie-consent";

declare global {
  interface Window {
    Trustpilot?: { loadFromElement: (el: Element, forceReload?: boolean) => void };
    cprSetConsent?: (v: string) => void;
  }
}

function loadTrustpilot() {
  document.querySelectorAll(".trustpilot-widget").forEach((el) => window.Trustpilot?.loadFromElement(el, true));
}

function hasConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === "all";
  } catch {
    return false;
  }
}

type Props = { variant?: "default" | "home" };

export default function ReviewsBlock({ variant = "default" }: Props) {
  const carousel = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(hasConsent());
    const onConsent = (e: Event) => setAllowed((e as CustomEvent).detail === "all");
    window.addEventListener("cpr-consent", onConsent);
    return () => window.removeEventListener("cpr-consent", onConsent);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    // The carousel script renders where it is placed, so insert it into its container.
    const host = carousel.current;
    if (!host || host.querySelector("script")) return;
    const s = document.createElement("script");
    s.src = "https://embed.mylocalbusiness.io/widgets/production/latest/widgets.js";
    s.async = true;
    s.setAttribute("data-my-widget", "carousel");
    s.setAttribute("data-business-id", "69f9ccc577343c46cec333fe");
    s.setAttribute("data-location-id", "69f9cd0c77343c46cec33401");
    host.appendChild(s);
    if (window.Trustpilot) loadTrustpilot();

    // The carousel injects its own Review structured data with an itemReviewed type Google
    // rejects ("Invalid object type for field 'itemReviewed'"). Strip any JSON-LD it adds;
    // our own structured data (business details, FAQs) is server-rendered and untouched.
    const strip = (root: ParentNode) =>
      root.querySelectorAll?.('script[type="application/ld+json"]').forEach((el) => {
        if (/itemReviewed|"Review"|AggregateRating/.test(el.textContent || "")) el.remove();
      });
    strip(document);
    const obs = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        const el = n as Element;
        if (el.matches('script[type="application/ld+json"]')) strip(el.parentNode || document);
        else strip(el);
      });
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [allowed]);

  const carouselEl = (
    <div className={variant === "home" ? "reviews-block-carousel reviews-live-carousel" : "reviews-block-carousel"} ref={carousel}>
      {!allowed && (
        <div className="consent-placeholder reviews-consent">
          <p>Our latest Google and Trustpilot reviews appear here. They’re provided by third parties that set their own cookies.</p>
          <button type="button" className="btn secondary" onClick={() => window.cprSetConsent?.("all")}>
            Accept cookies to show reviews
          </button>
        </div>
      )}
    </div>
  );
  const tpScript = allowed && (
    <Script
      id="trustpilot-bootstrap"
      src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
      strategy="afterInteractive"
      onLoad={loadTrustpilot}
      onReady={loadTrustpilot}
    />
  );

  if (variant === "home") {
    // Homepage: the purple "Care you can count on" band with the live reviews inset.
    return (
      <section className="section reviews reviews-live" aria-labelledby="home-reviews-title">
        <div className="wrap">
          <div className="intro">
            <div>
              <p className="eyebrow">Customer reviews</p>
              <h2 id="home-reviews-title">
                Care you can
                <br />
                count on.
              </h2>
            </div>
            <div className="rating tp-rating">
              <div
                className="trustpilot-widget"
                data-locale="en-US"
                data-template-id="5419b6a8b0d04a076446a9ad"
                data-businessunit-id={TP_BUSINESS}
                data-style-height="24px"
                data-style-width="100%"
                data-min-review-count="0"
                data-style-alignment="right"
                data-theme="dark"
              >
                <a href={TP_URL} target="_blank" rel="noopener">
                  Read our reviews on Trustpilot
                </a>
              </div>
              <p>Verified reviews from our customers on Trustpilot and Google.</p>
            </div>
          </div>
          <div className="reviews-live-panel">{carouselEl}</div>
          <div className="reviews-live-foot">
            <p>Had work done by Charter? We’d love to hear how it went.</p>
            <div
              className="trustpilot-widget reviews-live-collector"
              data-locale="en-US"
              data-template-id="56278e9abfbbba0bdcd568bc"
              data-businessunit-id={TP_BUSINESS}
              data-style-height="52px"
              data-style-width="100%"
            >
              <a href="https://www.trustpilot.com/evaluate/www.charterpropertyrepairs.co.uk" target="_blank" rel="noopener">
                Review us on Trustpilot
              </a>
            </div>
            <a className="reviews-live-all" href={TP_URL} target="_blank" rel="noopener">
              Read all reviews on Trustpilot ↗
            </a>
          </div>
        </div>
        {tpScript}
      </section>
    );
  }

  return (
    <section className="reviews-block" aria-labelledby="reviews-block-title">
      <div className="wrap">
        <p className="eyebrow">Customer reviews</p>
        <h2 id="reviews-block-title">What our customers say</h2>
        <div
          className="trustpilot-widget reviews-block-count"
          data-locale="en-US"
          data-template-id="5419b6a8b0d04a076446a9ad"
          data-businessunit-id={TP_BUSINESS}
          data-style-height="24px"
          data-style-width="100%"
          data-min-review-count="0"
          data-style-alignment="center"
        >
          <a href={TP_URL} target="_blank" rel="noopener">
            Read our reviews on Trustpilot
          </a>
        </div>
        {carouselEl}
        <div className="reviews-block-collector">
          <p>Had work done by Charter? We’d love to hear how it went.</p>
          <div
            className="trustpilot-widget"
            data-locale="en-US"
            data-template-id="56278e9abfbbba0bdcd568bc"
            data-businessunit-id={TP_BUSINESS}
            data-style-height="52px"
            data-style-width="100%"
          >
            <a href="https://www.trustpilot.com/evaluate/www.charterpropertyrepairs.co.uk" target="_blank" rel="noopener">
              Review us on Trustpilot
            </a>
          </div>
        </div>
      </div>
      {tpScript}
    </section>
  );
}
