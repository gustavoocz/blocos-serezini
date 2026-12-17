import { CALCULATOR_QUOTE_OPTIONS } from "../data/catalog";
import { whatsappIcon } from "./icons";

export function renderCalculatorWidget(instanceId: string, defaultOptionId = "vedacao-14"): string {
  const vedacaoOptions = CALCULATOR_QUOTE_OPTIONS.filter((o) => o.product === "Bloco de Vedação");
  const estruturalOptions = CALCULATOR_QUOTE_OPTIONS.filter((o) => o.product === "Bloco Estrutural");

  const renderOpt = (option: (typeof CALCULATOR_QUOTE_OPTIONS)[number]) => `
    <option
      value="${option.id}"
      data-product="${option.product}"
      data-label="${option.label}"
      data-dimensions="${option.dimensions}"
      ${option.id === defaultOptionId ? "selected" : ""}
    >
      ${option.label} (${option.dimensions})
    </option>
  `;

  return `
    <div class="rounded-lg border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8" data-calculator-root="${instanceId}">
      <form class="grid gap-5" data-calculator-form novalidate>
        <!-- Paredes -->
        <div class="grid gap-3">
          <div class="flex items-center justify-between gap-3">
            <p class="field-label">Paredes</p>
            <button
              type="button"
              data-calc-add-wall
              class="link-underline text-xs font-bold text-accent"
            >
              + Adicionar parede
            </button>
          </div>

          <div data-calc-walls class="grid gap-3">
            ${renderCalculatorWallRow(1, "10", "2.8", "0")}
          </div>

          <p class="text-xs text-ink-muted">
            Referência para desconto de vãos: 1 porta ≈ 1,7 m² · 1 janela ≈ 1,5 m².
          </p>
        </div>

        <!-- Perda + Bloco desejado em 2 campos limpos -->
        <div class="grid gap-4 sm:grid-cols-[0.7fr_1.3fr]">
          <div>
            <label class="field-label" for="${instanceId}-waste">Margem de perda</label>
            <div class="mt-2 flex overflow-hidden rounded-md border border-line-strong bg-surface-subtle focus-within:border-accent focus-within:bg-white focus-within:ring-3 focus-within:ring-accent/15">
              <input
                id="${instanceId}-waste"
                type="number"
                name="waste"
                value="0"
                min="0"
                max="30"
                step="1"
                inputmode="decimal"
                class="tabular min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-base font-medium text-ink outline-none"
              />
              <span class="grid min-w-11 place-items-center border-l border-line px-2 text-xs font-bold text-ink-muted">%</span>
            </div>
          </div>

          <div>
            <label class="field-label" for="${instanceId}-product">Bloco para orçamento</label>
            <select
              id="${instanceId}-product"
              name="option"
              data-calc-option-select
              class="field-input mt-2 py-2.5 text-sm"
            >
              <optgroup label="Bloco de Vedação">
                ${vedacaoOptions.map(renderOpt).join("")}
              </optgroup>
              <optgroup label="Bloco Estrutural">
                ${estruturalOptions.map(renderOpt).join("")}
              </optgroup>
            </select>
          </div>
        </div>

        <!-- Canaletas recolhido por padrão para manter o layout limpo -->
        <details data-calc-canaleta-details class="rounded-md border border-line bg-surface-subtle/60 px-4 py-3 text-sm">
          <summary class="cursor-pointer list-none font-semibold text-ink-muted transition hover:text-ink">
            + Incluir estimativa de canaletas para cinta/verga (opcional)
          </summary>
          <div class="mt-3 flex flex-wrap items-end gap-3">
            <div class="w-40">
              <label class="field-label" for="${instanceId}-canaletas">Metros lineares</label>
              <div class="mt-1.5 flex overflow-hidden rounded-md border border-line-strong bg-white focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
                <input
                  id="${instanceId}-canaletas"
                  type="number"
                  name="canaletas"
                  value="0"
                  min="0"
                  step="0.5"
                  inputmode="decimal"
                  class="tabular min-w-0 flex-1 bg-transparent px-3.5 py-2 text-sm font-medium text-ink outline-none"
                />
                <span class="grid place-items-center border-l border-line px-3 text-xs font-bold text-ink-muted">m</span>
              </div>
            </div>
            <div class="w-36">
              <label class="field-label" for="${instanceId}-canaleta-width">Largura</label>
              <select
                id="${instanceId}-canaleta-width"
                name="canaletaWidth"
                data-calc-canaleta-width
                class="mt-1.5 w-full rounded-md border border-line-strong bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-accent focus:ring-3 focus:ring-accent/15"
              >
                <option value="14" selected>14 cm (14×19×39)</option>
                <option value="19">19 cm (19×19×39)</option>
              </select>
            </div>
            <button
              type="button"
              data-calc-clear-canaletas
              class="rounded-md border border-line-strong bg-white px-3 py-2 text-xs font-bold text-ink-muted transition hover:border-accent hover:text-accent"
            >
              Remover canaletas
            </button>
          </div>
        </details>

        <!-- Resultado -->
        <div class="rounded-lg bg-onyx px-5 py-4 text-white">
          <div class="grid gap-4 sm:grid-cols-3">
            <div>
              <p class="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink-muted-on-dark">Área líquida</p>
              <p data-calc-area class="tabular mt-1 font-display text-3xl font-extrabold text-white">28 m²</p>
            </div>
            <div>
              <p class="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink-muted-on-dark">Blocos estimados</p>
              <p data-calc-quantity class="tabular mt-1 font-display text-4xl font-extrabold text-accent">350</p>
            </div>
            <div>
              <p class="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink-muted-on-dark">Base</p>
              <p data-calc-rate class="tabular mt-1 font-display text-3xl font-extrabold text-ink-muted-on-dark">12,5/m²</p>
            </div>
          </div>
          <div data-calc-canaleta-summary class="mt-3 hidden flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-sm text-ink-muted-on-dark">
            <span>Canaletas estimadas: <strong data-calc-canaleta-qty class="tabular text-white">0 peças</strong></span>
            <button
              type="button"
              data-calc-clear-canaletas
              class="text-xs font-bold text-ink-muted-on-dark underline underline-offset-2 transition hover:text-white"
            >
              Remover
            </button>
          </div>
        </div>

        <!-- Ações -->
        <div class="flex flex-col gap-3 sm:flex-row">
          <a
            href="#"
            target="_blank"
            rel="noreferrer"
            data-calc-whatsapp-send
            class="btn-whatsapp flex-1 text-center"
          >
            ${whatsappIcon("h-5 w-5 shrink-0")}
            <span>Enviar lista no WhatsApp</span>
          </a>
          <button
            type="button"
            data-calc-fill-form
            class="btn-outline-dark whitespace-nowrap"
          >
            Usar no formulário
          </button>
        </div>
      </form>
    </div>
  `;
}

export function renderCalculatorWallRow(
  index: number,
  length: string,
  height: string,
  openings: string,
): string {
  return `
    <div data-calc-wall class="rounded-md border border-line bg-surface-subtle p-4">
      <div class="mb-3 flex items-center justify-between gap-3">
        <p data-wall-title class="text-xs font-bold uppercase tracking-[0.08em] text-ink">Parede ${index}</p>
        <button
          type="button"
          data-remove-wall
          class="text-xs font-semibold text-ink-muted transition hover:text-accent"
        >
          Remover
        </button>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <label class="grid gap-1.5 text-xs font-semibold text-ink">
          <span>Comprimento</span>
          <span class="flex overflow-hidden rounded-md border border-line-strong bg-white focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
            <input
              type="number"
              data-wall-length
              value="${length}"
              min="0"
              step="0.1"
              inputmode="decimal"
              class="tabular min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base font-medium text-ink outline-none"
            />
            <span class="grid min-w-9 place-items-center border-l border-line px-2 text-xs font-bold text-ink-muted">m</span>
          </span>
        </label>

        <label class="grid gap-1.5 text-xs font-semibold text-ink">
          <span>Altura</span>
          <span class="flex overflow-hidden rounded-md border border-line-strong bg-white focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
            <input
              type="number"
              data-wall-height
              value="${height}"
              min="0"
              step="0.1"
              inputmode="decimal"
              class="tabular min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base font-medium text-ink outline-none"
            />
            <span class="grid min-w-9 place-items-center border-l border-line px-2 text-xs font-bold text-ink-muted">m</span>
          </span>
        </label>

        <label class="grid gap-1.5 text-xs font-semibold text-ink">
          <span>Portas / janelas</span>
          <span class="flex overflow-hidden rounded-md border border-line-strong bg-white focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
            <input
              type="number"
              data-wall-openings
              value="${openings}"
              min="0"
              step="0.1"
              inputmode="decimal"
              class="tabular min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base font-medium text-ink outline-none"
            />
            <span class="grid min-w-9 place-items-center border-l border-line px-2 text-xs font-bold text-ink-muted">m²</span>
          </span>
        </label>
      </div>
    </div>
  `;
}
