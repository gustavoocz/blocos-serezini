import { renderBrandLogo } from "../data/image-meta";
import {
  CONTACT_EMAIL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  NAV_ITEMS,
  WHATSAPP_DISPLAY,
} from "../data/site";
import { buildWhatsAppUrl } from "../lib/whatsapp";
import { instagramIcon, mailIcon, mapPinIcon, whatsappIcon } from "./icons";

export function renderHeader(): string {
  const topbarWhatsappUrl = buildWhatsAppUrl(
    "Olá, Blocos Serezini! Vim pelo site e gostaria de solicitar um orçamento.",
  );

  return `
    <header id="topo" class="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-onyx/95 text-white backdrop-blur-md transition-[border-color,box-shadow] duration-200">
      <div id="header-topbar" class="header-topbar border-b border-white/10 bg-onyx-deep text-xs text-ink-muted-on-dark">
        <div class="shell flex items-center justify-between gap-4 py-2">
          <div class="flex items-center gap-4 sm:gap-6">
            <a
              href="${topbarWhatsappUrl}"
              target="_blank"
              rel="noreferrer"
              data-track-event="whatsapp_click"
              data-track-source="header_topbar"
              class="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-ink-muted-on-dark"
            >
              ${whatsappIcon("h-3.5 w-3.5 text-[#4ade80]")}
              <span class="tabular">${WHATSAPP_DISPLAY}</span>
            </a>
            <a
              href="mailto:${CONTACT_EMAIL}"
              class="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              ${mailIcon("h-3.5 w-3.5 text-accent")}
              <span>${CONTACT_EMAIL}</span>
            </a>
            <span class="hidden items-center gap-1.5 md:inline-flex">
              ${mapPinIcon("h-3.5 w-3.5 text-accent")}
              <span>Cachoeiro de Itapemirim - ES</span>
            </span>
          </div>

          <div class="flex items-center gap-3">
            <span class="hidden text-ink-muted-on-dark lg:inline">Desde 1995</span>
            <span class="hidden text-white/25 lg:inline" aria-hidden="true">•</span>
            <a
              href="${INSTAGRAM_URL}"
              target="_blank"
              rel="noreferrer"
              data-track-event="instagram_click"
              data-track-source="header_topbar"
              class="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-ink-muted-on-dark"
              aria-label="Instagram da Blocos Serezini"
            >
              ${instagramIcon("h-3.5 w-3.5 text-accent", "2")}
              <span>${INSTAGRAM_HANDLE}</span>
            </a>
          </div>
        </div>
      </div>

      <div class="shell flex items-center justify-between gap-4 py-3.5">
        <a href="/" class="flex shrink-0 items-center" aria-label="Blocos Serezini — Ir para o início">
          ${renderBrandLogo("dark", "h-10 w-auto object-contain sm:h-11")}
        </a>

        <button
          type="button"
          id="menu-toggle"
          class="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/20 bg-white/5 text-white transition hover:border-white/40 hover:bg-white/10 lg:hidden"
          aria-expanded="false"
          aria-controls="primary-nav"
          aria-label="Abrir navegação"
        >
          <span class="sr-only">Abrir menu</span>
          <svg data-menu-icon-open class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg data-menu-icon-close class="hidden h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <nav
          id="primary-nav"
          aria-label="Navegação principal"
          class="absolute left-5 right-5 top-[calc(100%+0.5rem)] hidden rounded-lg border border-white/15 bg-onyx-deep p-5 shadow-[var(--shadow-elevated)] lg:static lg:flex lg:items-center lg:gap-6 xl:gap-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        >
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-5 xl:gap-7">
            ${NAV_ITEMS.map(
              (item) => `
                <a
                  href="${item.href}"
                  data-nav-link
                  class="whitespace-nowrap text-sm font-semibold tracking-[0.02em] text-ink-muted-on-dark transition hover:text-white"
                >
                  ${item.label}
                </a>
              `,
            ).join("")}
          </div>
          <a
            href="/contato"
            data-nav-link
            class="btn-primary mt-5 w-full whitespace-nowrap px-5 py-2.5 text-sm lg:mt-0 lg:w-auto"
          >
            Pedir orçamento
          </a>
        </nav>
      </div>
    </header>
  `;
}
