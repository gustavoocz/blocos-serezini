import { renderFooter } from "./components/footer";
import { renderHeader } from "./components/header";
import { renderLightboxModal } from "./components/lightbox";
import { renderProductModal } from "./components/product-modal";
import { renderGallerySection } from "./sections/gallery";
import { renderHomeSections } from "./sections/home";
import { renderDedicatedSeoPage } from "./sections/seo-pages";
import type { PageViewId } from "./types";

export function renderPageView(pageView: PageViewId): string {
  if (pageView === "home") {
    return renderHomeSections();
  }
  if (pageView === "gallery") {
    return renderGallerySection();
  }
  return renderDedicatedSeoPage(pageView);
}

export function renderAppShell(initialPage: PageViewId = "home"): string {
  return `
    <div class="relative isolate overflow-x-clip" data-ssr-page="${initialPage}">
      <a href="#main-content" class="skip-link">Ir ao conteúdo principal</a>
      <div class="pointer-events-none fixed inset-0 -z-10 opacity-40 architectural-grid" aria-hidden="true"></div>

      ${renderHeader()}

      <main id="main-content">
        ${renderPageView(initialPage)}
      </main>

      ${renderProductModal()}
      ${renderLightboxModal()}
      ${renderFooter()}
    </div>
  `;
}
