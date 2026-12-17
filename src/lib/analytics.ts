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

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

let initialized = false;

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
  if (initialized || typeof window === "undefined") {
    return;
  }

  initialized = true;
  window.dataLayer = window.dataLayer ?? [];

  const gtmId = readEnv("VITE_GTM_ID");
  const ga4Id = readEnv("VITE_GA4_ID");
  const metaPixelId = readEnv("VITE_META_PIXEL_ID");

  if (gtmId) {
    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
    });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`, "bs-gtm-script");
  }

  if (ga4Id && !gtmId) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push({ args });
    };
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`, "bs-ga4-script");
    window.gtag("js", new Date());
    window.gtag("config", ga4Id, { send_page_view: false });
  }

  if (metaPixelId && !gtmId) {
    const fbqQueue: Array<unknown[]> = [];
    const fbqFn = (...args: unknown[]) => {
      fbqQueue.push(args);
    };
    window.fbq = fbqFn;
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

  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({
    event: eventName,
    ...cleanParams,
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, cleanParams);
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
  trackEvent("page_view", {
    page_path: pathname,
    page_title: title,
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
