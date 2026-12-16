import { renderBrandLogo } from "../data/image-meta";
import {
  CONTACT_EMAIL,
  FACTORY_ADDRESS,
  FOOTER_PAGES,
  GOOGLE_MAPS_URL,
  GOOGLE_REVIEW_URL,
  INSTAGRAM_URL,
  PRODUCT_PAGE_LINKS,
  WHATSAPP_DISPLAY,
} from "../data/site";
import { buildWhatsAppUrl } from "../lib/whatsapp";
import { instagramIcon, whatsappIcon } from "./icons";

export function renderFooter(): string {
  const footerWhatsappUrl = buildWhatsAppUrl(
    "Olá, Blocos Serezini! Vim pelo site e gostaria de solicitar um orçamento.",
  );

  return `
    <footer class="border-t border-white/10 bg-onyx text-white">
      <div class="shell py-14 lg:py-16">
        <div class="grid gap-10 md:grid-cols-2 xl:grid-cols-[0.85fr_1.15fr_1fr_1.25fr_0.75fr]">
          <div>
            <p class="font-display text-lg font-bold tracking-[-0.01em] text-white">Navegação</p>
            <nav aria-label="Links de navegação do rodapé" class="mt-5 grid gap-2.5 text-sm text-ink-muted-on-dark">
              ${FOOTER_PAGES.map(
                (item) => `<a href="${item.href}" class="link-underline w-fit hover:text-white">${item.label}</a>`,
              ).join("")}
            </nav>
          </div>

          <div>
            <p class="font-display text-lg font-bold tracking-[-0.01em] text-white">Produtos e Ferramentas</p>
            <nav aria-label="Links de produtos do rodapé" class="mt-5 grid gap-2.5 text-sm text-ink-muted-on-dark">
              ${PRODUCT_PAGE_LINKS.map(
                (item) => `<a href="${item.href}" class="link-underline w-fit hover:text-white">${item.label}</a>`,
              ).join("")}
            </nav>
          </div>

          <div>
            <p class="font-display text-lg font-bold tracking-[-0.01em] text-white">Contato direto</p>
            <div class="mt-5 grid gap-2.5 text-sm text-ink-muted-on-dark">
              <a
                href="${footerWhatsappUrl}"
                target="_blank"
                rel="noreferrer"
                data-track-event="whatsapp_click"
                data-track-source="footer_phone"
                class="link-underline tabular w-fit font-semibold text-white hover:text-white"
              >${WHATSAPP_DISPLAY}</a>
              <a href="mailto:${CONTACT_EMAIL}" class="link-underline w-fit break-words hover:text-white">${CONTACT_EMAIL}</a>
              <p class="pt-1">Seg a sex: 7h às 17h</p>
              <p>Sábado: 7h às 11h</p>
            </div>
          </div>

          <div>
            <p class="font-display text-lg font-bold tracking-[-0.01em] text-white">Fábrica em Cachoeiro</p>
            <div class="mt-5 text-sm leading-6 text-ink-muted-on-dark">
              <p class="font-semibold text-white">Retirada no pátio e entregas</p>
              <p class="mt-1 max-w-xs">${FACTORY_ADDRESS}</p>
              <div class="mt-4 flex flex-wrap gap-2.5">
                <a
                  href="${GOOGLE_MAPS_URL}"
                  target="_blank"
                  rel="noreferrer"
                  data-track-event="maps_click"
                  data-track-source="footer"
                  class="btn-outline-light px-4 py-2.5 text-xs"
                >
                  Ver no Google Maps
                </a>
                <a
                  href="${GOOGLE_REVIEW_URL}"
                  target="_blank"
                  rel="noreferrer"
                  data-track-event="google_review_click"
                  data-track-source="footer"
                  class="btn-outline-light px-4 py-2.5 text-xs"
                >
                  Avaliar no Google
                </a>
              </div>
            </div>
          </div>

          <div>
            <p class="font-display text-lg font-bold tracking-[-0.01em] text-white">Canais</p>
            <div class="mt-5 flex gap-3">
              <a
                href="${INSTAGRAM_URL}"
                target="_blank"
                rel="noreferrer"
                data-track-event="instagram_click"
                data-track-source="footer"
                aria-label="Abrir Instagram da Blocos Serezini"
                class="grid h-11 w-11 place-items-center rounded-md bg-accent text-white transition hover:bg-accent-hover"
              >
                ${instagramIcon("h-5 w-5", "1.8")}
              </a>
              <a
                href="${footerWhatsappUrl}"
                target="_blank"
                rel="noreferrer"
                data-track-event="whatsapp_click"
                data-track-source="footer_icon"
                aria-label="Abrir WhatsApp da Blocos Serezini"
                class="grid h-11 w-11 place-items-center rounded-md bg-whatsapp text-white transition hover:bg-whatsapp-hover"
              >
                ${whatsappIcon("h-5 w-5")}
              </a>
            </div>
          </div>
        </div>

        <div class="mt-12 flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-4">
            ${renderBrandLogo("dark", "h-10 w-auto object-contain")}
          </div>
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p class="text-sm text-ink-muted-on-dark">© <span id="year">2026</span> Blocos Serezini. Fabricação própria desde 1995.</p>
            <button
              type="button"
              id="back-to-top"
              class="inline-flex w-fit items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-xs font-bold text-white transition hover:border-white/50 hover:bg-white/10"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m12 19 0-14M6 11l6-6 6 6" />
              </svg>
              Topo
            </button>
          </div>
        </div>
      </div>
    </footer>

    <a
      id="whatsapp-fab"
      href="${footerWhatsappUrl}"
      target="_blank"
      rel="noreferrer"
      data-track-event="whatsapp_click"
      data-track-source="floating_fab"
      aria-label="Abrir WhatsApp da Blocos Serezini"
      class="whatsapp-fab fixed z-40 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-white shadow-[0_14px_32px_rgba(21,128,61,0.34)] hover:scale-105 hover:bg-whatsapp-hover"
    >
      ${whatsappIcon("h-7 w-7")}
    </a>
  `;
}
