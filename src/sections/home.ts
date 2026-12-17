import { renderCalculatorWidget } from "../components/calculator-widget";
import { mapPinIcon, phoneIcon, whatsappIcon } from "../components/icons";
import { PRODUCTS } from "../data/catalog";
import { FAQ_ITEMS } from "../data/faq";
import { renderPicture } from "../data/image-meta";
import {
  AUDIENCES,
  CONTACT_ITEMS,
  DIFFERENTIALS,
  FACTORY_PHOTOS,
  GOOGLE_MAPS_URL,
  WHATSAPP_DISPLAY,
} from "../data/site";
import { buildWhatsAppUrl } from "../lib/whatsapp";
import type { Product } from "../types";

export function renderHomeSections(): string {
  const heroWhatsappUrl = buildWhatsAppUrl(
    "Olá, Blocos Serezini! Vim pelo site e gostaria de pedir um orçamento de blocos.",
  );
  const faqWhatsappUrl = buildWhatsAppUrl(
    "Olá, Blocos Serezini! Tenho uma dúvida sobre os blocos de concreto.",
  );

  return `
    <div data-page="home">
      <!-- HERO: tela cheia, visível imediatamente sem fade-in atrasando LCP -->
      <section id="hero" class="relative flex min-h-screen items-center overflow-hidden bg-onyx text-white">
        <div class="absolute inset-0">
          ${renderPicture({
            src: FACTORY_PHOTOS.patio,
            alt: "Pátio da Blocos Serezini com blocos de concreto organizados",
            className: "h-full w-full object-cover",
            sizes: "100vw",
            position: "center 72%",
            eager: true,
          })}
          <div class="absolute inset-0 bg-gradient-to-r from-onyx-deep/95 via-onyx/88 to-onyx/55"></div>
        </div>

        <div class="relative z-10 w-full pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
          <div class="shell">
            <div class="max-w-4xl">
              <div class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-white/20 bg-onyx-deep/75 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm">
                <span class="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true"></span>
                <span>Desde 1995 em Cachoeiro</span>
                <span class="text-white/35" aria-hidden="true">•</span>
                <span class="text-ink-muted-on-dark">Tradição Zé do Bloco</span>
              </div>

              <h1 class="mt-6 font-display text-[3.15rem] font-extrabold leading-[0.98] tracking-[-0.03em] text-white text-balance sm:text-[4.4rem] lg:text-[5.4rem]">
                <span class="text-accent">Blocos</span> de concreto para <span class="text-accent">sua obra</span>
              </h1>

              <p class="mt-5 max-w-xl text-base leading-7 text-ink-muted-on-dark sm:text-lg">
                Excelência e qualidade em soluções para alvenaria, de pequenas obras a grandes projetos.
              </p>

              <div class="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <a
                  href="${heroWhatsappUrl}"
                  target="_blank"
                  rel="noreferrer"
                  data-track-event="whatsapp_click"
                  data-track-source="hero_cta"
                  class="btn-primary px-7 py-4 text-base"
                >
                  ${whatsappIcon("h-5 w-5 shrink-0")}
                  <span>Orçamento no WhatsApp</span>
                </a>
                <a
                  href="/produtos"
                  class="btn-outline-light px-7 py-4 text-base"
                >
                  Ver produtos
                </a>
              </div>

              <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-ink-muted-on-dark">
                <span class="inline-flex items-center gap-2">
                  ${mapPinIcon("h-4 w-4 shrink-0 text-accent")}
                  <span>Otton Marins, Cachoeiro de Itapemirim - ES</span>
                </span>
                <a
                  href="${heroWhatsappUrl}"
                  target="_blank"
                  rel="noreferrer"
                  data-track-event="whatsapp_click"
                  data-track-source="hero_phone"
                  class="tabular inline-flex items-center gap-2 font-semibold text-white transition hover:text-ink-muted-on-dark"
                >
                  ${phoneIcon("h-4 w-4 shrink-0 text-accent")}
                  <span>${WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4 PÚBLICOS ATENDIDOS (grade arquitetônica com divisórias limpas) -->
      <section aria-labelledby="audiences-heading" class="border-b border-line bg-surface-subtle py-16 lg:py-20">
        <div class="shell">
          <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 id="audiences-heading" class="section-heading">Para quem atendemos</h2>
              <p class="section-lead mt-3">
                Do muro de reforma ao fornecimento recorrente de obras — você fala direto com quem produz.
              </p>
            </div>
            <a href="/produtos" class="link-underline w-fit text-sm font-bold text-accent">
              Ver catálogo completo &rarr;
            </a>
          </div>

          <div class="mt-10 grid overflow-hidden rounded-lg border border-line bg-white md:grid-cols-2 lg:grid-cols-4">
            ${AUDIENCES.map((audience) => {
              const ctaHref =
                audience.actionType === "calculator"
                  ? "/calculadora"
                  : buildWhatsAppUrl(audience.whatsappMessage);
              const externalAttrs =
                audience.actionType === "whatsapp"
                  ? `target="_blank" rel="noreferrer" data-track-event="whatsapp_click" data-track-source="audience_${audience.id}"`
                  : "";

              return `
                <article class="flex flex-col justify-between border-b border-line p-6 last:border-b-0 md:odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
                  <div>
                    <p class="text-xs font-bold text-accent">${audience.tag}</p>
                    <h3 class="mt-2.5 font-display text-xl font-bold leading-snug text-ink">${audience.title}</h3>
                    <p class="mt-3 text-sm leading-6 text-ink-muted">${audience.description}</p>
                  </div>
                  <div class="mt-6 pt-4 border-t border-line">
                    <a
                      href="${ctaHref}"
                      ${externalAttrs}
                      class="link-underline inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-accent"
                    >
                      <span>${audience.ctaLabel}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </a>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>
      </section>

      <!-- PRODUTOS COM BITOLAS CLICÁVEIS -->
      <section id="produtos" class="shell scroll-mt-24 py-16 lg:py-24">
        <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 class="section-heading">Escolha o bloco e a largura</h2>
            <p class="section-lead mt-3">
              Clique na medida desejada para conferir a foto real, abrir o modelo 3D interativo ou pedir orçamento da bitola exata.
            </p>
          </div>
          <a href="/galeria" class="link-underline w-fit text-sm font-bold text-ink hover:text-accent">
            Ver todas as fotos na galeria &rarr;
          </a>
        </div>

        <div class="mt-10 overflow-hidden rounded-lg border border-line shadow-[var(--shadow-card)]">
          ${PRODUCTS.map((product) => renderProductCatalogRow(product)).join("")}
        </div>
      </section>

      <!-- FAIXA DE ATENDIMENTO DIRETO -->
      <section class="bg-onyx py-12 text-white lg:py-14">
        <div class="shell flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div class="max-w-2xl">
            <h2 class="section-heading-on-dark text-2xl sm:text-3xl lg:text-4xl">Já tem a lista de materiais da obra?</h2>
            <p class="section-lead-on-dark mt-2.5 text-base">
              Mande a medida e a quantidade aproximada no WhatsApp para receber o orçamento direto da fábrica e combinar entrega em Cachoeiro ou retirada no pátio.
            </p>
          </div>
          <a
            href="${heroWhatsappUrl}"
            target="_blank"
            rel="noreferrer"
            data-track-event="whatsapp_click"
            data-track-source="mid_banner"
            class="btn-white w-full shrink-0 sm:w-auto"
          >
            ${whatsappIcon("h-5 w-5 text-whatsapp")}
            <span>Enviar lista no WhatsApp</span>
          </a>
        </div>
      </section>

      <!-- CALCULADORA 2.0 -->
      <section id="calculadora" class="shell scroll-mt-24 py-16 lg:py-24">
        <div class="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <div data-reveal>
            <h2 class="section-heading">Calcule quantos blocos você precisa</h2>
            <p class="section-lead mt-4">
              Informe comprimento e altura das paredes, desconte portas e janelas e envie sua estimativa pronta no WhatsApp.
            </p>

            <div class="mt-8 rounded-lg border border-line bg-surface-subtle p-6">
              <h3 class="text-sm font-bold text-ink">Como funciona o cálculo</h3>
              <ol class="mt-4 space-y-3 text-sm leading-6 text-ink-muted">
                <li class="flex items-start gap-3">
                  <span class="tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent text-xs font-bold text-white">1</span>
                  <span>Informe comprimento e altura de cada parede em metros.</span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent text-xs font-bold text-white">2</span>
                  <span>Desconte a área de portas e janelas (se houver).</span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent text-xs font-bold text-white">3</span>
                  <span>Informe a margem de perda (se desejar) e selecione o bloco.</span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent text-xs font-bold text-white">4</span>
                  <span>Clique em <strong>Enviar lista no WhatsApp</strong> para receber o orçamento.</span>
                </li>
              </ol>

              <div class="mt-5 border-t border-line pt-4">
                <a href="/calculadora-de-blocos" class="link-underline text-xs font-bold text-accent">
                  Abrir página dedicada da calculadora &rarr;
                </a>
              </div>
            </div>
          </div>

          <div data-reveal>
            ${renderCalculatorWidget("home-calc")}
          </div>
        </div>
      </section>

      <!-- NOSSA HISTÓRIA (PROVA DE AUTORIDADE REAL DESDE 1995) -->
      <section id="sobre" class="border-y border-line bg-surface-subtle scroll-mt-24 py-16 lg:py-24">
        <div class="shell grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div data-reveal>
            <h2 class="section-heading">Uma fábrica de família em Cachoeiro desde 1995.</h2>

            <div class="mt-6 space-y-4 text-base leading-7 text-ink-muted">
              <p>
                A Blocos Serezini começou em 1995, fundada pelo avô da família, conhecido na cidade como <strong class="font-bold text-ink">Zé do Bloco</strong>.
              </p>
              <p>
                A produção seguiu de geração em geração no mesmo endereço na Otton Marins, sem perder a rotina de atendimento direto: o cliente fala com quem conhece o bloco, a medida e a entrega.
              </p>
              <p>
                Hoje combinamos mais de 30 anos de pátio com ferramentas práticas como a calculadora online e a visualização 3D para facilitar o pedido de quem está construindo.
              </p>
            </div>
          </div>

          <div data-reveal>
            <figure class="overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-card)]">
              ${renderPicture({
                src: FACTORY_PHOTOS.fachada,
                alt: "Entrada da fábrica Blocos Serezini em Cachoeiro de Itapemirim",
                className: "h-72 w-full object-cover sm:h-[26rem]",
                sizes: "(min-width: 1024px) 50vw, 95vw",
                position: "center 55%",
              })}
              <figcaption class="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs font-semibold text-ink-muted">
                <span>Pátio e fachada — Otton Marins, Cachoeiro de Itapemirim - ES</span>
                <span class="font-bold text-ink">Retirada aberta no local</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- DIFERENCIAIS / COMO FUNCIONA -->
      <section id="diferenciais" class="shell scroll-mt-24 py-16 lg:py-24">
        <div class="grid overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-card)] lg:grid-cols-2" data-reveal>
          <div class="divide-y divide-line">
            ${DIFFERENTIALS.map(
              (item, index) => `
                <article class="grid gap-2 p-6 sm:grid-cols-[3rem_1fr] sm:items-start sm:gap-4 sm:p-7">
                  <span class="tabular font-display text-2xl font-extrabold text-accent">0${index + 1}</span>
                  <div>
                    <h3 class="font-display text-lg font-bold text-ink">${item.title}</h3>
                    <p class="mt-1.5 text-sm leading-6 text-ink-muted">${item.description}</p>
                  </div>
                </article>
              `,
            ).join("")}
          </div>

          <div class="flex flex-col justify-center bg-onyx p-8 text-white sm:p-10 lg:p-12">
            <h2 class="font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl">
              Menos <span class="text-accent">dúvida</span> no pedido.<br />
              Menos <span class="text-accent">atraso</span> na obra.
            </h2>
            <p class="mt-5 max-w-md text-base leading-7 text-ink-muted-on-dark">
              Comprar bloco não precisa ser complicado: medida correta, quantidade alinhada na calculadora e entrega ou retirada combinada direto com a fábrica.
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a href="/contato" class="btn-white">
                Pedir orçamento &rarr;
              </a>
              <a href="/calculadora" class="btn-outline-light">
                Ir para calculadora
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="border-t border-line bg-surface-subtle scroll-mt-24 py-16 lg:py-24">
        <div class="shell grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <div data-reveal>
            <h2 class="section-heading">Dúvidas frequentes</h2>
            <p class="section-lead mt-4">
              Respostas diretas sobre entregas em Cachoeiro de Itapemirim, consulta para cidades vizinhas, diferença entre blocos e retirada no pátio.
            </p>
            <div class="mt-7 rounded-lg border border-line bg-white p-5">
              <p class="text-sm font-bold text-ink">Ficou alguma dúvida sobre o seu projeto?</p>
              <p class="mt-1.5 text-sm leading-6 text-ink-muted">
                Chame nossa equipe no WhatsApp e tire sua dúvida direto com quem entende da produção.
              </p>
              <a
                href="${faqWhatsappUrl}"
                target="_blank"
                rel="noreferrer"
                data-track-event="whatsapp_click"
                data-track-source="faq_card"
                class="btn-dark mt-4 px-5 py-2.5 text-xs"
              >
                ${whatsappIcon("h-4 w-4 text-[#4ade80]")}
                <span>Tirar dúvida no WhatsApp</span>
              </a>
            </div>
          </div>

          <div class="space-y-3" data-reveal>
            ${FAQ_ITEMS.map(
              (item, index) => `
                <div class="overflow-hidden rounded-lg border border-line bg-white">
                  <button
                    type="button"
                    data-faq-trigger="${index}"
                    class="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-bold text-ink transition hover:text-accent sm:px-6 sm:text-base"
                    aria-expanded="false"
                  >
                    <span>${item.question}</span>
                    <span class="faq-icon grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-accent transition-transform duration-200">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </span>
                  </button>
                  <div
                    data-faq-answer="${index}"
                    class="hidden border-t border-line px-5 pb-5 pt-3.5 text-sm leading-6 text-ink-muted sm:px-6"
                  >
                    <p>${item.answer}</p>
                  </div>
                </div>
              `,
            ).join("")}
          </div>
        </div>
      </section>

      <!-- CONTATO & FORMULÁRIO QUALIFICADO -->
      <section id="contato" class="shell scroll-mt-24 py-16 lg:py-24">
        <div class="grid overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-card)] lg:grid-cols-[0.88fr_1.12fr]" data-reveal>
          <div class="flex flex-col justify-between bg-onyx p-6 text-white sm:p-8 lg:p-10">
            <div>
              <div
                data-factory-status
                class="mb-4 hidden w-fit items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white"
              >
                <span data-factory-status-dot class="h-2 w-2 rounded-full bg-[#4ade80]" aria-hidden="true"></span>
                <span data-factory-status-text></span>
              </div>
              <h2 class="section-heading-on-dark">Peça seu orçamento direto no WhatsApp.</h2>
              <p class="section-lead-on-dark mt-4 text-base">
                Preencha o produto, a quantidade e se prefere entrega em Cachoeiro ou retirada na fábrica. A mensagem já abre pronta.
              </p>
            </div>

            <div class="mt-8">
              <div class="divide-y divide-white/15 border-y border-white/15">
                ${CONTACT_ITEMS.map(
                  ({ label, value, href }) => `
                    <div class="py-3.5">
                      <p class="text-xs font-bold uppercase tracking-[0.1em] text-ink-muted-on-dark">${label}</p>
                      ${
                        href
                          ? `<a href="${href}" target="_blank" rel="noreferrer" class="link-underline mt-1 inline-block text-base font-semibold text-white hover:text-white">${value}</a>`
                          : `<p class="mt-1 text-base font-medium text-white">${value}</p>`
                      }
                    </div>
                  `,
                ).join("")}
              </div>

              <a
                href="${GOOGLE_MAPS_URL}"
                target="_blank"
                rel="noreferrer"
                data-track-event="maps_click"
                data-track-source="contact_card"
                class="btn-outline-light mt-5 w-full justify-center px-4 py-3 text-xs sm:w-auto"
              >
                ${mapPinIcon("h-4 w-4 text-accent")}
                <span>Traçar rota no Google Maps</span>
              </a>
            </div>
          </div>

          <div class="p-6 sm:p-8 lg:p-10">
            <h3 class="font-display text-xl font-bold text-ink">Montar mensagem de orçamento</h3>
            <p class="mt-1 text-sm text-ink-muted">Campos marcados com * são obrigatórios.</p>

            <form id="contact-form" class="mt-6 grid gap-5" novalidate>
              <!-- Entrega vs Retirada -->
              <fieldset>
                <legend class="field-label">Como pretende receber?</legend>
                <div class="mt-2 grid grid-cols-2 gap-2.5">
                  <label class="flex cursor-pointer items-center gap-2.5 rounded-md border border-line-strong bg-surface-subtle px-3.5 py-2.5 text-sm font-semibold text-ink has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                    <input type="radio" name="deliveryMode" value="Entrega em Cachoeiro" checked class="accent-accent" />
                    <span>Entrega na obra</span>
                  </label>
                  <label class="flex cursor-pointer items-center gap-2.5 rounded-md border border-line-strong bg-surface-subtle px-3.5 py-2.5 text-sm font-semibold text-ink has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                    <input type="radio" name="deliveryMode" value="Retirada na fábrica (Otton Marins)" class="accent-accent" />
                    <span>Retirar na fábrica</span>
                  </label>
                </div>
              </fieldset>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="field-label" for="contact-name">Nome <span class="text-accent">*</span></label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    autocomplete="name"
                    placeholder="Seu nome…"
                    class="field-input mt-2"
                  />
                </div>
                <div>
                  <label class="field-label" for="contact-phone">Telefone / WhatsApp <span class="text-accent">*</span></label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    required
                    autocomplete="tel"
                    inputmode="tel"
                    placeholder="(28) 99982-2728"
                    class="field-input tabular mt-2"
                  />
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="field-label" for="contact-city">Bairro ou cidade</label>
                  <input
                    id="contact-city"
                    type="text"
                    name="city"
                    autocomplete="address-level2"
                    placeholder="Ex.: Aeroporto, Baiminas…"
                    class="field-input mt-2"
                  />
                </div>
                <div>
                  <label class="field-label" for="contact-profile">Seu perfil (opcional)</label>
                  <select id="contact-profile" name="profile" class="field-input mt-2">
                    <option value="">Selecione…</option>
                    <option value="Obra / Reforma própria">Obra ou reforma própria</option>
                    <option value="Pedreiro / Mestre de Obra">Pedreiro / Mestre de obra</option>
                    <option value="Construtora / Engenheiro">Construtora / Engenheiro</option>
                    <option value="Loja / Revenda">Loja de material / Revenda</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="field-label" for="contact-product">Produto de interesse</label>
                <select id="contact-product" name="product" class="field-input mt-2">
                  <option value="">Selecione um produto…</option>
                  <option value="Bloco de Vedação">Bloco de Vedação (9, 14 ou 19 cm)</option>
                  <option value="Bloco Estrutural">Bloco Estrutural (12, 14 ou 19 cm)</option>
                  <option value="Canaleta">Canaleta de Concreto (14 ou 19 cm)</option>
                  <option value="Múltiplos produtos">Múltiplos produtos</option>
                </select>
              </div>

              <div>
                <label class="field-label" for="contact-message">Lista de blocos ou observação</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  placeholder="Ex.: 800 blocos 14×19×39 cm e 40 canaletas 14 cm…"
                  class="field-input mt-2 min-h-24 resize-y"
                ></textarea>
              </div>

              <div class="grid gap-3 pt-1">
                <button
                  type="submit"
                  class="btn-whatsapp w-full py-4 text-base"
                >
                  ${whatsappIcon("h-5 w-5 shrink-0")}
                  <span>Enviar orçamento no WhatsApp</span>
                </button>
                <p id="form-feedback" class="min-h-5 text-sm font-semibold text-ink-muted" aria-live="polite"></p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderProductCatalogRow(product: Product): string {
  const isFeatured = product.id === "02";
  const defaultVariantIndex = product.variants.length > 1 && product.modelKind !== "canaleta" ? 1 : 0;
  const defaultVariant = product.variants[defaultVariantIndex];
  const yieldSummary =
    product.modelKind === "canaleta"
      ? "Rendimento: 2,5 peças/m linear"
      : "Rendimento: 12,5 peças/m²";

  return `
    <article
      class="product-row ${isFeatured ? "product-row-featured" : ""}"
      data-product-card="${product.id}"
      data-active-variant="${defaultVariantIndex}"
    >
      <!-- Foto sincronizada com a bitola selecionada -->
      <div class="relative min-h-60 overflow-hidden ${isFeatured ? "bg-onyx-deep" : "bg-surface-subtle"} lg:min-h-full">
        ${product.variants
          .map((variant, idx) => {
            const photo = variant.photos?.[0] ?? product.cardPhoto;
            if (!photo) {
              return "";
            }
            return `
              <div
                data-card-photo="${idx}"
                class="absolute inset-0 transition-opacity duration-300 ${idx === defaultVariantIndex ? "opacity-100" : "pointer-events-none opacity-0"}"
              >
                ${renderPicture({
                  src: photo.src,
                  alt: photo.alt,
                  className: "h-full w-full object-cover",
                  sizes: "(min-width: 1024px) 280px, 95vw",
                  position: photo.position,
                })}
              </div>
            `;
          })
          .join("")}
        <span
          data-card-photo-badge
          class="tabular absolute bottom-3 left-3 z-10 rounded bg-onyx-deep/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm"
        >
          ${defaultVariant.dimensions}
        </span>
      </div>

      <!-- Conteúdo + Bitolas clicáveis -->
      <div class="flex flex-col justify-center gap-4 border-y ${isFeatured ? "border-line-dark" : "border-line"} p-6 lg:border-x lg:border-y-0 lg:p-7">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h3 class="font-display text-2xl font-extrabold tracking-[-0.015em] ${isFeatured ? "text-white" : "text-ink"}">
            ${product.name}
          </h3>
          <a
            href="${product.slug}"
            class="link-underline text-xs font-bold ${isFeatured ? "text-ink-muted-on-dark hover:text-white" : "text-accent"}"
          >
            Ver ficha completa &rarr;
          </a>
        </div>

        <p class="text-sm leading-6 ${isFeatured ? "text-ink-muted-on-dark" : "text-ink-muted"}">
          ${product.description}
        </p>

        <div>
          <p class="text-xs font-bold uppercase tracking-[0.08em] ${isFeatured ? "text-white" : "text-ink"}">
            Selecione a largura:
          </p>
          <div class="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Larguras disponíveis de ${product.name}">
            ${product.variants
              .map(
                (variant, idx) => `
                  <button
                    type="button"
                    data-card-variant-btn="${idx}"
                    data-variant-dimensions="${variant.dimensions}"
                    data-variant-hint="${variant.useHint}"
                    aria-pressed="${idx === defaultVariantIndex ? "true" : "false"}"
                    class="variant-chip tabular ${idx === defaultVariantIndex ? "is-active" : ""}"
                  >
                    ${variant.label}
                  </button>
                `,
              )
              .join("")}
          </div>
          <p
            data-card-variant-hint
            class="mt-2.5 text-xs font-medium ${isFeatured ? "text-ink-muted-on-dark" : "text-ink-muted"}"
          >
            ${defaultVariant.useHint} • ${yieldSummary}
          </p>
        </div>
      </div>

      <!-- Ações explícitas -->
      <div class="flex flex-col justify-center gap-2.5 p-6 lg:p-6">
        <button
          type="button"
          data-product-trigger="${product.id}"
          data-product-variant="${defaultVariantIndex}"
          data-product-quote
          class="btn-primary w-full px-4 py-3 text-sm"
        >
          Orçar esta medida
        </button>
        <button
          type="button"
          data-product-trigger="${product.id}"
          data-product-variant="${defaultVariantIndex}"
          class="${isFeatured ? "btn-outline-light" : "btn-outline-dark"} w-full px-4 py-3 text-sm"
        >
          Ver em 3D e fotos
        </button>
      </div>
    </article>
  `;
}
