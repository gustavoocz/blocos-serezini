type EventParams = Record<string, string | number | boolean | undefined>;

export type AnalyticsEventName =
  | "page_view"
  | "whatsapp_click"
  | "calculator_quote_open"
  | "calculator_quote_select"
  | "product_modal_open"
  | "product_variant_select"
  | "product_3d_open"
  | "product_3d_mode_toggle"
  | "lightbox_open"
  | "quote_form_submit"
  | "faq_toggle"
  | "maps_click"
  | "google_review_click"
  | "instagram_click";

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: FbqFunction;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

const DEFAULT_GA4_ID = "G-NCQ986NXLS";

let initialized = false;

function isLocalHostname(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  return /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
}

function readEnv(key: "VITE_GA4_ID" | "VITE_GTM_ID" | "VITE_META_PIXEL_ID"): string {
  const value = import.meta.env[key];
  return typeof value === "string" ? value.trim() : "";
}

function injectScript(src: string, id: string): void {
  if (document.getElementById(id)) {
    return;
  }

  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export function initAnalytics(): void {
  if (initialized || typeof window === "undefined" || isLocalHostname()) {
    return;
  }

  initialized = true;
  window.dataLayer = window.dataLayer ?? [];

  const gtmId = readEnv("VITE_GTM_ID");
  const ga4Id = readEnv("VITE_GA4_ID") || DEFAULT_GA4_ID;
  const metaPixelId = readEnv("VITE_META_PIXEL_ID");

  if (gtmId) {
    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
    });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`, "bs-gtm-script");
  }

  // Only initialize GA4 dynamically if not already configured in index.html
  if (ga4Id && !gtmId && typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`, "bs-ga4-script");
    window.gtag("js", new Date());
    window.gtag("config", ga4Id);
  }

  if (metaPixelId && !gtmId) {
    const fbqStub: FbqFunction = function fbq(...args: unknown[]) {
      if (fbqStub.callMethod) {
        fbqStub.callMethod(...args);
      } else {
        fbqStub.queue?.push(args);
      }
    };
    fbqStub.queue = [];
    fbqStub.loaded = true;
    fbqStub.version = "2.0";
    fbqStub.push = fbqStub;
    window.fbq = fbqStub;
    window._fbq = fbqStub;
    injectScript("https://connect.facebook.net/en_US/fbevents.js", "bs-meta-pixel-script");
    window.fbq("init", metaPixelId);
    window.fbq("track", "PageView");
  }
}

export function trackEvent(eventName: AnalyticsEventName, params: EventParams = {}): void {
  if (typeof window === "undefined") {
    return;
  }

  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined),
  );

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, cleanParams);
  } else {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({
      event: eventName,
      ...cleanParams,
    });
  }

  if (typeof window.fbq === "function") {
    if (eventName === "whatsapp_click" || eventName === "quote_form_submit") {
      window.fbq("track", "Contact", { content_name: eventName, ...cleanParams });
    } else if (eventName === "calculator_quote_select") {
      window.fbq("track", "InitiateCheckout", cleanParams);
    } else if (eventName === "product_modal_open") {
      window.fbq("track", "ViewContent", cleanParams);
    }
  }
}

export function trackPageView(pathname: string, title: string): void {
  // When gtag.js is active directly, GA4 Enhanced Measurement already tracks initial load + history pushState/popstate page_views (avoiding 2x counting).
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    return;
  }

  trackEvent("page_view", {
    page_path: pathname,
    page_title: title,
    page_location: typeof window !== "undefined" ? window.location.href : undefined,
  });
}

export function bindTrackedLinks(): void {
  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const trackedLink = target?.closest<HTMLAnchorElement>("[data-track-event]");

    if (!trackedLink) {
      return;
    }

    const eventName = trackedLink.dataset.trackEvent as AnalyticsEventName | undefined;
    const source = trackedLink.dataset.trackSource;

    if (!eventName) {
      return;
    }

    trackEvent(eventName, {
      source,
      href: trackedLink.getAttribute("href") ?? undefined,
    });
  });
}
