import { renderFooter } from "./components/footer";
import { renderHeader } from "./components/header";
import { renderProductModal } from "./components/product-modal";
import { renderGallerySection } from "./sections/gallery";
import { renderHomeSections } from "./sections/home";
import { renderDedicatedSeoPages } from "./sections/seo-pages";
import type { PageViewId } from "./types";

export function renderAppShell(initialPage: PageViewId = "home"): string {
  let mainHtml = `
    ${renderHomeSections()}
    ${renderGallerySection()}
    ${renderDedicatedSeoPages()}
  `;

  if (initialPage !== "home") {
    mainHtml = mainHtml.replace('<div data-page="home">', '<div data-page="home" class="hidden">');
    mainHtml = mainHtml.replace(
      new RegExp(`(data-page="${initialPage}"[^>]*class="[^"]*)\\bhidden\\b`),
      "$1",
    );
  }

  return `
    <div class="relative isolate overflow-x-clip" data-ssr-page="${initialPage}">
      <a href="#main-content" class="skip-link">Ir ao conteúdo principal</a>
      <div class="pointer-events-none fixed inset-0 -z-10 opacity-40 architectural-grid" aria-hidden="true"></div>

      ${renderHeader()}

      <main id="main-content">
        ${mainHtml}
      </main>

      ${renderProductModal()}
      ${renderFooter()}
    </div>
  `;
}
