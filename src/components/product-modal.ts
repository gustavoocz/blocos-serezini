import { renderPicture } from "../data/image-meta";
import type { ProductPhoto } from "../types";

export function renderProductModal(): string {
  return `
    <div id="product-modal" class="fixed inset-0 z-[120] hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div data-modal-backdrop class="absolute inset-0 bg-onyx-deep/80 backdrop-blur-sm"></div>
      <div class="relative flex min-h-full items-center justify-center p-3 sm:p-6">
        <div class="relative z-10 max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-elevated)]">
          <button
            type="button"
            id="product-modal-close"
            class="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-md border border-line-strong bg-white text-ink shadow-sm transition hover:border-accent hover:text-accent lg:border-white/20 lg:bg-onyx lg:text-white lg:hover:border-white"
            aria-label="Fechar visualização do produto"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          <div class="grid max-h-[92vh] overflow-y-auto overscroll-contain lg:grid-cols-[1.15fr_0.85fr]">
            <div id="product-viewer-panel" class="relative order-2 border-t border-line-dark bg-onyx p-5 text-white sm:p-8 lg:order-none lg:block lg:border-r lg:border-t-0">
              <div class="mb-4 flex items-center justify-between gap-4">
                <div class="hidden lg:block">
                  <p id="modal-kicker" class="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted-on-dark">Visualização técnica</p>
                  <h3 id="modal-title" class="mt-1.5 font-display text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl"></h3>
                </div>
                <div class="lg:hidden">
                  <p class="text-xs font-bold uppercase tracking-[0.12em] text-ink-muted-on-dark">Visualização</p>
                  <p id="modal-mobile-media-label" class="mt-0.5 text-sm font-bold text-white"></p>
                </div>
                <span class="hidden rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-ink-muted-on-dark lg:inline-flex">
                  3D interativo
                </span>
                <button
                  type="button"
                  id="mobile-media-toggle"
                  class="hidden rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:border-white lg:hidden"
                >
                  Ver fotos reais
                </button>
              </div>

              <div id="product-viewer-stage" class="relative overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_50%_20%,_rgba(255,255,255,0.11),_transparent_56%),linear-gradient(180deg,#1a1d22_0%,#25282d_100%)]">
                <div
                  id="product-viewer"
                  tabindex="0"
                  role="img"
                  aria-label="Visualização 3D interativa do bloco de concreto. Use o mouse, toque ou setas do teclado para girar."
                  class="h-72 w-full sm:h-[28rem] lg:h-[26rem]"
                ></div>

                <div
                  id="viewer-loading"
                  class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-onyx-deep/85 text-xs font-semibold text-ink-muted-on-dark backdrop-blur-xs transition-opacity duration-200"
                >
                  <span class="h-6 w-6 animate-spin rounded-full border-2 border-white/25 border-t-accent" aria-hidden="true"></span>
                  <span>Carregando modelo 3D…</span>
                </div>
              </div>

              <div
                id="viewer-controls"
                class="mt-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div class="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    id="viewer-mode-toggle"
                    aria-pressed="false"
                    class="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-bold text-white transition hover:border-white/50 hover:bg-white/10 aria-pressed:border-accent aria-pressed:bg-accent"
                  >
                    Ver na parede
                  </button>
                  <button
                    type="button"
                    id="viewer-dimensions-toggle"
                    aria-pressed="true"
                    class="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-bold text-white transition hover:border-white/50 hover:bg-white/10 aria-pressed:border-white/45 aria-pressed:bg-white/15"
                  >
                    Medidas
                  </button>
                </div>
                <button
                  type="button"
                  id="viewer-reset"
                  class="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-transparent px-3 py-1.5 text-xs font-bold text-ink-muted-on-dark transition hover:border-white/45 hover:text-white"
                >
                  Centralizar
                </button>
              </div>
              <div id="modal-mobile-photos" class="hidden lg:hidden"></div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p id="modal-media-help" class="text-xs text-ink-muted-on-dark sm:text-sm">Arraste ou use as setas para girar. No celular, use pinça para zoom.</p>
                <div id="modal-variant-meta" class="tabular text-xs font-bold text-white"></div>
              </div>

              <a
                id="modal-mobile-cta"
                href="/contato"
                class="btn-primary mt-5 w-full lg:hidden"
              >
                Orçar esta medida
              </a>
            </div>

            <div class="order-1 bg-white p-5 pb-4 text-ink sm:p-8 lg:order-none lg:p-9">
              <div class="mb-3 pr-12 lg:hidden">
                <p id="modal-mobile-kicker" class="text-xs font-bold uppercase tracking-[0.12em] text-accent">Produto</p>
                <h3 id="modal-mobile-title" class="mt-1 font-display text-2xl font-extrabold tracking-[-0.02em] text-ink"></h3>
              </div>

              <p id="modal-description" class="text-sm leading-6 text-ink-muted sm:text-base lg:pr-12"></p>

              <div class="mt-5 pb-4 lg:mt-6 lg:pb-0">
                <p class="text-xs font-bold uppercase tracking-[0.1em] text-ink">Escolha a largura</p>
                <div id="modal-variants" class="mt-3 flex flex-wrap gap-2.5"></div>
                <p id="modal-variant-hint" class="mt-2.5 text-xs font-medium text-ink-muted"></p>
              </div>

              <div id="modal-photos" class="mt-5 hidden lg:mt-6"></div>

              <dl id="modal-specs" class="mt-6 hidden space-y-2.5 text-sm lg:block"></dl>

              <div class="mt-6 hidden flex-col gap-3 lg:flex sm:flex-row">
                <a
                  id="modal-cta"
                  href="/contato"
                  class="btn-primary flex-1 text-center"
                >
                  Orçar esta medida
                </a>
                <button
                  type="button"
                  id="modal-close-secondary"
                  class="btn-outline-dark"
                >
                  Continuar vendo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderVariantPhotos(photos: ProductPhoto[], layout: "mobile" | "desktop"): string {
  const isMobile = layout === "mobile";
  const listClass = isMobile
    ? "mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
    : "mt-3 grid grid-cols-2 gap-3";
  const figureClass = isMobile
    ? "min-w-full snap-center overflow-hidden rounded-lg border border-white/15 bg-onyx-deep"
    : "overflow-hidden rounded-md border border-line bg-surface-subtle";
  const imageClass = isMobile ? "h-72 w-full object-cover sm:h-[26rem]" : "h-36 w-full object-cover sm:h-40";
  const captionClass = isMobile
    ? "px-3.5 py-2.5 text-xs font-semibold text-ink-muted-on-dark"
    : "px-3 py-2 text-xs font-semibold text-ink-muted";

  return `
    <div>
      <p class="text-xs font-bold uppercase tracking-[0.1em] ${isMobile ? "text-ink-muted-on-dark" : "text-ink"}">Fotos reais desta medida</p>
      <div class="${listClass}">
        ${photos
          .map(
            (photo) => `
              <figure class="${figureClass}">
                <button
                  type="button"
                  data-lightbox-trigger
                  data-lightbox-group="modal-product-${layout}"
                  data-lightbox-src="${photo.src}"
                  data-lightbox-alt="${photo.alt}"
                  data-lightbox-label="${photo.label}"
                  data-lightbox-category="Foto real"
                  aria-label="Ampliar foto: ${photo.alt}"
                  class="group relative block w-full cursor-zoom-in overflow-hidden text-left"
                >
                  ${renderPicture({
                    src: photo.src,
                    alt: photo.alt,
                    className: `${imageClass} transition-transform duration-300 group-hover:scale-[1.03]`,
                    sizes: isMobile ? "92vw" : "(min-width: 1024px) 220px, 45vw",
                    position: photo.position,
                  })}
                  <span
                    aria-hidden="true"
                    class="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded bg-onyx-deep/75 text-white opacity-85 transition group-hover:bg-accent group-hover:opacity-100"
                  >
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <circle cx="11" cy="11" r="7" />
                      <path stroke-linecap="round" d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                    </svg>
                  </span>
                </button>
                <figcaption class="${captionClass}">${photo.label}</figcaption>
              </figure>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}
