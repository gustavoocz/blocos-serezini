import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, FACTORY_PHOTOS, ROUTE_META, SITE_URL } from "../data/site";
import type { PageViewId, RouteMeta } from "../types";
import { trackPageView } from "./analytics";

export function normalizeRoutePath(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized || "/";
}

export function getRouteMeta(pathname: string): RouteMeta | null {
  return ROUTE_META[normalizeRoutePath(pathname)] ?? null;
}

export function getRouteSection(pathname: string): string | null {
  return getRouteMeta(pathname)?.sectionId ?? null;
}

function setMetaContent(selector: string, content: string): void {
  const element = document.querySelector<HTMLMetaElement>(selector);
  if (element) {
    element.content = content;
  }
}

export function applyRouteSeoMeta(pathname: string): void {
  const meta = getRouteMeta(pathname);
  const title = meta?.title ?? DEFAULT_TITLE;
  const description = meta?.description ?? DEFAULT_DESCRIPTION;
  const canonicalPath = meta?.canonicalPath ?? "/";
  const canonicalUrl = canonicalPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${canonicalPath}`;
  const ogImageUrl = `${SITE_URL}${meta?.ogImage ?? FACTORY_PHOTOS.patio}`;
  const ogImageAlt =
    meta?.ogImageAlt ?? "Pátio de produção da fábrica Blocos Serezini em Cachoeiro de Itapemirim - ES";

  document.title = title;
  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setMetaContent('meta[property="og:image"]', ogImageUrl);
  setMetaContent('meta[property="og:image:alt"]', ogImageAlt);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);
  setMetaContent('meta[name="twitter:image"]', ogImageUrl);

  const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalLink) {
    canonicalLink.href = canonicalUrl;
  }
}

export type RouterTargets = {
  mainContainer: HTMLElement | null;
  ensurePageView: (pageView: PageViewId) => HTMLElement | null;
  isDesktopViewport: () => boolean;
  onRouteChange?: (pageView: PageViewId, pathname: string) => void;
};

export function createRouter(targets: RouterTargets) {
  function scrollToRoute(pathname: string, behavior: ScrollBehavior = "smooth"): boolean {
    const normalizedPath = normalizeRoutePath(pathname);
    const meta = getRouteMeta(normalizedPath);

    if (!meta) {
      return false;
    }

    const activeContainer = targets.ensurePageView(meta.pageView);
    if (targets.mainContainer) {
      targets.mainContainer.querySelectorAll<HTMLElement>(":scope > [data-page]").forEach((container) => {
        const containerView = container.dataset.page as PageViewId | undefined;
        container.classList.toggle("hidden", containerView !== meta.pageView);
      });
    } else if (activeContainer) {
      activeContainer.classList.remove("hidden");
    }

    applyRouteSeoMeta(normalizedPath);
    trackPageView(normalizedPath, document.title);
    targets.onRouteChange?.(meta.pageView, normalizedPath);

    if (meta.pageView !== "home" || meta.sectionId === "hero") {
      window.scrollTo({ top: 0, behavior });
      return true;
    }

    const section = document.getElementById(meta.sectionId);
    if (!section) {
      return false;
    }

    const form = document.querySelector<HTMLFormElement>("#contact-form");
    const target =
      meta.sectionId === "contato" && !targets.isDesktopViewport() ? form ?? section : section;
    target.scrollIntoView({ behavior, block: "start" });
    return true;
  }

  function navigateToRoute(pathname: string, behavior: ScrollBehavior = "smooth"): void {
    const normalizedPath = normalizeRoutePath(pathname);

    // Update <title> and canonical BEFORE pushState so GA4 Enhanced Measurement captures the new page title
    applyRouteSeoMeta(normalizedPath);

    if (normalizeRoutePath(window.location.pathname) !== normalizedPath) {
      window.history.pushState({}, "", normalizedPath);
    }

    scrollToRoute(normalizedPath, behavior);
  }

  function bindGlobalRouteInterception(): void {
    document.addEventListener("click", (event) => {
      if (!(event instanceof MouseEvent) || event.defaultPrevented || event.button !== 0) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>("a[href]");

      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) {
        return;
      }

      const url = new URL(link.href, window.location.href);

      if (url.origin !== window.location.origin || !getRouteSection(url.pathname)) {
        return;
      }

      event.preventDefault();
      navigateToRoute(url.pathname);
    });

    window.addEventListener("popstate", () => {
      scrollToRoute(window.location.pathname);
    });
  }

  return {
    navigateToRoute,
    scrollToRoute,
    bindGlobalRouteInterception,
  };
}
