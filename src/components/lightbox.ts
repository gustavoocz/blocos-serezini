import { whatsappIcon } from "./icons";

export function renderLightboxModal(): string {
  return `
    <div
      id="photo-lightbox"
      class="fixed inset-0 z-[140] hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-caption"
    >
      <div data-lightbox-backdrop class="absolute inset-0 bg-onyx-deep/95 backdrop-blur-md"></div>

      <div class="relative z-10 flex h-full w-full flex-col justify-between p-4 sm:p-6">
        <!-- Top bar -->
        <div class="flex items-center justify-between gap-4 text-white">
          <div class="min-w-0">
            <p id="lightbox-counter" class="tabular text-xs font-bold uppercase tracking-[0.12em] text-ink-muted-on-dark"></p>
            <h2 id="lightbox-caption" class="mt-0.5 truncate font-display text-base font-bold text-white sm:text-lg"></h2>
          </div>
          <button
            type="button"
            id="lightbox-close"
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition hover:border-white hover:bg-white/20"
            aria-label="Fechar foto ampliada"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <!-- Image stage -->
        <div id="lightbox-stage" class="relative my-3 flex min-h-0 flex-1 items-center justify-center">
          <button
            type="button"
            id="lightbox-prev"
            class="absolute left-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-onyx-deep/80 text-white backdrop-blur-sm transition hover:border-white hover:bg-onyx sm:left-2 sm:h-12 sm:w-12"
            aria-label="Foto anterior"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <img
            id="lightbox-image"
            src=""
            alt=""
            class="max-h-full max-w-full rounded-lg border border-white/10 object-contain shadow-[0_24px_60px_rgba(0,0,0,0.55)] select-none"
          />

          <button
            type="button"
            id="lightbox-next"
            class="absolute right-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-onyx-deep/80 text-white backdrop-blur-sm transition hover:border-white hover:bg-onyx sm:right-2 sm:h-12 sm:w-12"
            aria-label="Próxima foto"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <!-- Bottom bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <span id="lightbox-category" class="rounded bg-white/10 px-3 py-1 text-xs font-bold text-ink-muted-on-dark"></span>
          <a
            id="lightbox-whatsapp"
            href="#"
            target="_blank"
            rel="noreferrer"
            data-track-event="whatsapp_click"
            data-track-source="lightbox"
            class="btn-whatsapp px-5 py-2.5 text-xs sm:text-sm"
          >
            ${whatsappIcon("h-4 w-4 shrink-0")}
            <span>Orçar no WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  `;
}
