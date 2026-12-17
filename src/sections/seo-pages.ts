import { renderCalculatorWidget } from "../components/calculator-widget";
import { whatsappIcon } from "../components/icons";
import { PRODUCTS } from "../data/catalog";
import { renderPicture } from "../data/image-meta";
import { buildWhatsAppUrl } from "../lib/whatsapp";
import type { Product } from "../types";

export function renderDedicatedSeoPage(view: "calculator" | "product-vedacao" | "product-estrutural" | "product-canaleta"): string {
  if (view === "calculator") {
    return renderCalculatorLandingPage();
  }
  const product = PRODUCTS.find((item) => item.pageView === view);
  return product ? renderProductLandingPage(product) : "";
}

function renderCalculatorLandingPage(): string {
  return `
    <section
      id="pagina-calculadora"
      data-page="calculator"
      class="shell min-h-screen pt-32 pb-20 sm:pt-36 lg:pt-40 lg:pb-24"
    >
      <nav aria-label="Breadcrumb" class="mb-5 text-xs font-semibold text-ink-muted">
        <a href="/" class="link-underline hover:text-ink">Início</a>
        <span class="mx-2 text-ink-muted/60" aria-hidden="true">/</span>
        <span class="text-ink">Calculadora de Blocos</span>
      </nav>

      <div class="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <div>
          <h1 class="section-heading">Calculadora de blocos de concreto por m²</h1>
          <p class="section-lead mt-4">
            Simule gratuitamente quantos blocos 39×19 cm e canaletas sua obra precisa, com desconto rápido de portas e janelas e margem de segurança configurável.
          </p>

          <div class="mt-8 rounded-lg border border-line bg-surface-subtle p-6">
            <h2 class="font-display text-lg font-bold text-ink">Tabela rápida de rendimento</h2>
            <dl class="mt-4 divide-y divide-line text-sm">
              <div class="flex justify-between gap-4 py-2.5">
                <dt class="text-ink-muted">Bloco 39×19 cm (junta 1 cm)</dt>
                <dd class="tabular font-bold text-ink">12,5 blocos / m²</dd>
              </div>
              <div class="flex justify-between gap-4 py-2.5">
                <dt class="text-ink-muted">Canaleta 39×19 cm (linear)</dt>
                <dd class="tabular font-bold text-ink">2,5 peças / m</dd>
              </div>
              <div class="flex justify-between gap-4 py-2.5">
                <dt class="text-ink-muted">Margem de perda</dt>
                <dd class="tabular font-bold text-ink">Opcional (0% a 30%)</dd>
              </div>
              <div class="flex justify-between gap-4 py-2.5">
                <dt class="text-ink-muted">Porta padrão / Janela padrão</dt>
                <dd class="tabular font-bold text-ink">1,68 m² / 1,50 m²</dd>
              </div>
            </dl>
          </div>

          <div class="mt-6 rounded-lg border border-line bg-white p-6">
            <h2 class="font-display text-lg font-bold text-ink">Qual bloco escolher?</h2>
            <ul class="mt-3 space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="/bloco-de-vedacao" class="link-underline font-bold text-accent">Bloco de Vedação (9, 14 e 19 cm)</a> — para fechamento de paredes e muros com pilares e vigas.
              </li>
              <li>
                <a href="/bloco-estrutural" class="link-underline font-bold text-accent">Bloco Estrutural (12, 14 e 19 cm)</a> — para alvenaria estrutural seguindo o projeto da obra.
              </li>
              <li>
                <a href="/canaleta-de-concreto" class="link-underline font-bold text-accent">Canaleta de Concreto (14 e 19 cm)</a> — para cintas de amarração, vergas e contravergas.
              </li>
            </ul>
          </div>
        </div>

        <div>
          ${renderCalculatorWidget("dedicated-calc")}
        </div>
      </div>
    </section>
  `;
}

function renderProductLandingPage(product: Product): string {
  const otherProducts = PRODUCTS.filter((item) => item.id !== product.id);
  const directWhatsappUrl = buildWhatsAppUrl(
    `Olá, Blocos Serezini! Estava vendo a página de ${product.name} no site e gostaria de um orçamento.`,
  );

  return `
    <section
      id="pagina-${product.modelKind}"
      data-page="${product.pageView}"
      class="shell min-h-screen pt-32 pb-20 sm:pt-36 lg:pt-40 lg:pb-24"
    >
      <nav aria-label="Breadcrumb" class="mb-5 text-xs font-semibold text-ink-muted">
        <a href="/" class="link-underline hover:text-ink">Início</a>
        <span class="mx-2 text-ink-muted/60" aria-hidden="true">/</span>
        <a href="/produtos" class="link-underline hover:text-ink">Produtos</a>
        <span class="mx-2 text-ink-muted/60" aria-hidden="true">/</span>
        <span class="text-ink">${product.name}</span>
      </nav>

      <div class="grid gap-10 border-b border-line pb-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.12em] text-accent">
            Fabricação própria em Cachoeiro de Itapemirim - ES
          </p>
          <h1 class="section-heading mt-3">${product.name}</h1>
          <p class="section-lead mt-4">${product.longDescription}</p>

          <ul class="mt-6 space-y-2.5 text-sm leading-6 text-ink-muted">
            ${product.highlights
              .map(
                (item) => `
                  <li class="flex items-start gap-2.5">
                    <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
                    <span>${item}</span>
                  </li>
                `,
              )
              .join("")}
          </ul>

          <div class="mt-8 flex flex-wrap gap-3">
            <a
              href="${directWhatsappUrl}"
              target="_blank"
              rel="noreferrer"
              data-track-event="whatsapp_click"
              data-track-source="seo_page_${product.modelKind}"
              class="btn-whatsapp"
            >
              ${whatsappIcon("h-5 w-5")}
              <span>Orçar ${product.name} no WhatsApp</span>
            </a>
            <button
              type="button"
              data-product-trigger="${product.id}"
              data-product-variant="0"
              class="btn-dark"
            >
              Abrir modelo 3D interativo
            </button>
            <a href="/calculadora-de-blocos" class="btn-outline-dark">
              Calcular quantidade
            </a>
          </div>
        </div>

        <div class="rounded-lg border border-line bg-surface-subtle p-6">
          <h2 class="font-display text-xl font-bold text-ink">Especificações da linha</h2>
          <dl class="mt-4 divide-y divide-line text-sm">
            ${product.specs
              .map(
                ([label, value]) => `
                  <div class="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <dt class="font-semibold text-ink-muted">${label}</dt>
                    <dd class="tabular font-bold text-ink sm:text-right">${value}</dd>
                  </div>
                `,
              )
              .join("")}
          </dl>
          <p class="mt-4 text-xs leading-5 text-ink-muted">
            Atualmente entregamos em toda Cachoeiro de Itapemirim - ES com opção de retirada direta no pátio da fábrica na Otton Marins. Para cidades vizinhas, consulte frete ou retirada pelo WhatsApp.
          </p>
        </div>
      </div>

      <!-- Medidas fabricadas com fotos reais -->
      <div class="py-12">
        <h2 class="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Medidas fabricadas de ${product.name}
        </h2>
        <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          ${product.variants
            .map((variant, idx) => {
              const photo = variant.photos?.[0] ?? product.cardPhoto;
              const variantWhatsappUrl = buildWhatsAppUrl(
                `Olá, Blocos Serezini! Quero orçamento para ${product.name} ${variant.dimensions}.`,
              );

              return `
                <article class="flex flex-col overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-card)]">
                  ${
                    photo
                      ? `<button
                          type="button"
                          data-lightbox-trigger
                          data-lightbox-group="seo-${product.modelKind}"
                          data-lightbox-src="${photo.src}"
                          data-lightbox-alt="${photo.alt}"
                          data-lightbox-label="${product.shortName} ${variant.label} (${variant.dimensions})"
                          data-lightbox-category="${product.name}"
                          aria-label="Ampliar foto: ${product.shortName} ${variant.label}"
                          class="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-surface-subtle text-left"
                        >
                          ${renderPicture({
                            src: photo.src,
                            alt: photo.alt,
                            className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]",
                            sizes: "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 94vw",
                            position: photo.position,
                          })}
                          <span
                            aria-hidden="true"
                            class="pointer-events-none absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-md bg-onyx-deep/75 text-white opacity-80 transition group-hover:bg-accent group-hover:opacity-100"
                          >
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
                              <circle cx="11" cy="11" r="7" />
                              <path stroke-linecap="round" d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                            </svg>
                          </span>
                        </button>`
                      : ""
                  }
                  <div class="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p class="tabular text-xs font-bold uppercase tracking-[0.08em] text-accent">${variant.dimensions}</p>
                      <h3 class="mt-1 font-display text-xl font-bold text-ink">${product.shortName} ${variant.label}</h3>
                      <p class="mt-2 text-sm leading-6 text-ink-muted">${variant.useHint}</p>
                    </div>
                    <div class="mt-5 flex flex-wrap gap-2">
                      <a
                        href="${variantWhatsappUrl}"
                        target="_blank"
                        rel="noreferrer"
                        data-track-event="whatsapp_click"
                        data-track-source="seo_variant_${product.modelKind}_${variant.widthCm}"
                        class="btn-primary flex-1 px-4 py-2.5 text-xs"
                      >
                        Orçar ${variant.label}
                      </a>
                      <button
                        type="button"
                        data-product-trigger="${product.id}"
                        data-product-variant="${idx}"
                        class="btn-outline-dark px-3.5 py-2.5 text-xs"
                      >
                        Ver em 3D
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </div>

      <!-- Links internos para o restante da linha -->
      <div class="border-t border-line pt-10">
        <h2 class="font-display text-xl font-bold text-ink">Outras linhas da fábrica</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${otherProducts
            .map(
              (item) => `
                <a href="${item.slug}" class="rounded-lg border border-line bg-surface-subtle p-5 transition hover:border-accent">
                  <p class="font-display text-lg font-bold text-ink">${item.name}</p>
                  <p class="mt-1.5 text-sm text-ink-muted">${item.description}</p>
                  <span class="mt-3 inline-block text-xs font-bold text-accent">Ver medidas &rarr;</span>
                </a>
              `,
            )
            .join("")}
          <a href="/calculadora-de-blocos" class="rounded-lg border border-line bg-onyx p-5 text-white transition hover:bg-onyx-deep">
            <p class="font-display text-lg font-bold text-white">Calculadora de Blocos</p>
            <p class="mt-1.5 text-sm text-ink-muted-on-dark">Descubra quantas peças e canaletas sua parede precisa em menos de 1 minuto.</p>
            <span class="mt-3 inline-block text-xs font-bold text-white underline underline-offset-4">Calcular agora &rarr;</span>
          </a>
        </div>
      </div>
    </section>
  `;
}
