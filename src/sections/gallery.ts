import { GALLERY_PHOTOS } from "../data/gallery";
import { renderPicture } from "../data/image-meta";
import { buildWhatsAppUrl } from "../lib/whatsapp";
import { whatsappIcon } from "../components/icons";

const GALLERY_CATEGORIES = ["Todos", "Fábrica", "Produtos", "Entrega"] as const;

export function renderGallerySection(): string {
  const whatsappUrl = buildWhatsAppUrl(
    "Olá, Blocos Serezini! Vi as fotos na galeria do site e quero pedir um orçamento.",
  );

  return `
    <section id="galeria" data-page="gallery" class="shell min-h-screen pt-32 pb-20 sm:pt-36 lg:pt-40 lg:pb-24">
      <nav aria-label="Breadcrumb" class="mb-5 text-xs font-semibold text-ink-muted">
        <a href="/" class="link-underline hover:text-ink">Início</a>
        <span class="mx-2 text-ink-muted/60" aria-hidden="true">/</span>
        <span class="text-ink">Galeria</span>
      </nav>

      <div class="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 class="section-heading">Galeria da fábrica e produtos</h1>
          <p class="section-lead mt-3">
            Fotos reais do pátio em Cachoeiro de Itapemirim, fachada, caminhão carregado e todas as larguras fabricadas.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a
            href="${whatsappUrl}"
            target="_blank"
            rel="noreferrer"
            data-track-event="whatsapp_click"
            data-track-source="gallery_header"
            class="btn-primary"
          >
            ${whatsappIcon("h-4 w-4")}
            <span>Pedir orçamento</span>
          </a>
          <a href="/produtos" class="btn-outline-dark">
            Ver produtos e 3D
          </a>
        </div>
      </div>

      <!-- Filtros de categoria -->
      <div class="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar fotos por categoria">
        ${GALLERY_CATEGORIES.map(
          (category, idx) => `
            <button
              type="button"
              data-gallery-filter="${category}"
              aria-pressed="${idx === 0 ? "true" : "false"}"
              class="calc-pill ${idx === 0 ? "is-active" : ""}"
            >
              ${category}
            </button>
          `,
        ).join("")}
      </div>

      <!-- Grid uniforme sem buracos vazios -->
      <div id="gallery-grid" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${GALLERY_PHOTOS.map((photo) => {
          const filterGroup = photo.category === "Endereço" ? "Fábrica" : photo.category;
          return `
            <figure
              data-gallery-item
              data-gallery-category="${filterGroup}"
              class="group overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-card)]"
            >
              <button
                type="button"
                data-lightbox-trigger
                data-lightbox-group="gallery"
                data-lightbox-src="${photo.src}"
                data-lightbox-alt="${photo.alt}"
                data-lightbox-label="${photo.label}"
                data-lightbox-category="${photo.category}"
                aria-label="Ampliar foto: ${photo.label}"
                class="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-surface-subtle text-left"
              >
                ${renderPicture({
                  src: photo.src,
                  alt: photo.alt,
                  className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                  sizes: "(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 94vw",
                  position: photo.position,
                })}
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-md bg-onyx-deep/75 text-white opacity-80 backdrop-blur-xs transition group-hover:bg-accent group-hover:opacity-100"
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
                    <circle cx="11" cy="11" r="7" />
                    <path stroke-linecap="round" d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                  </svg>
                </span>
              </button>
              <figcaption class="flex items-center justify-between gap-3 border-t border-line px-4 py-3.5">
                <span class="text-sm font-bold text-ink">${photo.label}</span>
                <span class="rounded bg-surface-subtle px-2.5 py-1 text-[0.7rem] font-bold text-ink-muted">${photo.category}</span>
              </figcaption>
            </figure>
          `;
        }).join("")}
      </div>
    </section>
  `;
}
