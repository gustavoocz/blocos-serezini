import "./style.css";
import { renderAppShell } from "./app-shell";
import { renderCalculatorWallRow } from "./components/calculator-widget";
import { renderVariantPhotos } from "./components/product-modal";
import { BLOCKS_PER_SQUARE_METER, PRODUCTS } from "./data/catalog";
import { bindTrackedLinks, initAnalytics, trackEvent } from "./lib/analytics";
import {
  buildCalculatorQuoteText,
  calculateBlocks,
  clamp,
  formatDecimal,
  parseLocalizedNumber,
} from "./lib/calculator-math";
import { createRouter, getRouteMeta, normalizeRoutePath } from "./lib/router";
import { buildWhatsAppUrl } from "./lib/whatsapp";
import type { CalculatorResult, MobileProductView, Product } from "./types";
import type { BlockViewer } from "./viewer/block-viewer";

initAnalytics();

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Elemento #app não encontrado.");
}

// Reaproveita HTML pré-renderizado (SSG) sem piscar, ou renderiza no cliente
if (!app.querySelector("[data-ssr-page]")) {
  const initialMeta = getRouteMeta(window.location.pathname);
  app.innerHTML = renderAppShell(initialMeta?.pageView ?? "home");
}

bindTrackedLinks();

const header = document.querySelector<HTMLElement>("header");
const headerTopbar = document.querySelector<HTMLElement>("#header-topbar");
const menuToggle = document.querySelector<HTMLButtonElement>("#menu-toggle");
const nav = document.querySelector<HTMLElement>("#primary-nav");
const navLinks = document.querySelectorAll<HTMLElement>("[data-nav-link]");
const pageContainers = document.querySelectorAll<HTMLElement>("[data-page]");
const productMap = new Map(PRODUCTS.map((product) => [product.id, product]));
const productModal = document.querySelector<HTMLDivElement>("#product-modal");
const productModalBackdrop = document.querySelector<HTMLDivElement>("[data-modal-backdrop]");
const productModalClose = document.querySelector<HTMLButtonElement>("#product-modal-close");
const productModalCloseSecondary = document.querySelector<HTMLButtonElement>("#modal-close-secondary");
const modalKicker = document.querySelector<HTMLParagraphElement>("#modal-kicker");
const modalTitle = document.querySelector<HTMLHeadingElement>("#modal-title");
const modalMobileKicker = document.querySelector<HTMLParagraphElement>("#modal-mobile-kicker");
const modalMobileTitle = document.querySelector<HTMLHeadingElement>("#modal-mobile-title");
const modalMobileMediaLabel = document.querySelector<HTMLParagraphElement>("#modal-mobile-media-label");
const modalDescription = document.querySelector<HTMLParagraphElement>("#modal-description");
const modalPhotos = document.querySelector<HTMLDivElement>("#modal-photos");
const modalMobilePhotos = document.querySelector<HTMLDivElement>("#modal-mobile-photos");
const modalSpecs = document.querySelector<HTMLDListElement>("#modal-specs");
const modalVariants = document.querySelector<HTMLDivElement>("#modal-variants");
const modalVariantHint = document.querySelector<HTMLParagraphElement>("#modal-variant-hint");
const modalVariantMeta = document.querySelector<HTMLDivElement>("#modal-variant-meta");
const modalMediaHelp = document.querySelector<HTMLParagraphElement>("#modal-media-help");
const modalCta = document.querySelector<HTMLAnchorElement>("#modal-cta");
const modalMobileCta = document.querySelector<HTMLAnchorElement>("#modal-mobile-cta");
const productViewerPanel = document.querySelector<HTMLDivElement>("#product-viewer-panel");
const mobileMediaToggle = document.querySelector<HTMLButtonElement>("#mobile-media-toggle");
const viewerHost = document.querySelector<HTMLDivElement>("#product-viewer");
const form = document.querySelector<HTMLFormElement>("#contact-form");
const formFeedback = document.querySelector<HTMLParagraphElement>("#form-feedback");
const productField = document.querySelector<HTMLSelectElement>('select[name="product"]');
const messageField = document.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
const year = document.querySelector<HTMLSpanElement>("#year");
const backToTop = document.querySelector<HTMLButtonElement>("#back-to-top");
const whatsappFab = document.querySelector<HTMLAnchorElement>("#whatsapp-fab");
const contactSection = document.querySelector<HTMLElement>("#contato");

let viewerInstance: BlockViewer | null = null;
let viewerLoadPromise: Promise<BlockViewer> | null = null;

async function getViewer(): Promise<BlockViewer> {
  if (viewerInstance) {
    return viewerInstance;
  }
  viewerLoadPromise ??= import("./viewer/block-viewer").then(({ BlockViewer: ViewerClass }) => {
    viewerInstance = new ViewerClass(viewerHost);
    return viewerInstance;
  });
  return viewerLoadPromise;
}

let activeProduct: Product | null = null;
let activeVariantIndex = 0;
let mobileProductView: MobileProductView = "photos";
let lastFocusedBeforeModal: HTMLElement | null = null;

function isDesktopViewport(): boolean {
  return window.matchMedia("(min-width: 1024px)").matches;
}

const router = createRouter({
  pageContainers,
  form,
  isDesktopViewport,
  onRouteChange: (_view, pathname) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isCurrent = href && normalizeRoutePath(href) === normalizeRoutePath(pathname);
      if (isCurrent) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  },
});

if (year) {
  year.textContent = new Date().getFullYear().toString();
}

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

router.bindGlobalRouteInterception();

backToTop?.addEventListener("click", () => {
  const currentMeta = getRouteMeta(window.location.pathname);
  if (currentMeta && currentMeta.pageView !== "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  router.navigateToRoute("/");
});

requestAnimationFrame(() => {
  router.scrollToRoute(window.location.pathname, "auto");
});

// Subtle below-the-fold reveals (Hero is never gated by reveal)
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("reveal-ready");
  const revealElements = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

// Hide floating WhatsApp FAB when contact or calculator sections are in view so it never overlaps form controls
const fabHideSections = [
  contactSection,
  document.querySelector<HTMLElement>("#calculadora"),
  document.querySelector<HTMLElement>("#pagina-calculadora"),
].filter((el): el is HTMLElement => Boolean(el));

if (whatsappFab && fabHideSections.length && "IntersectionObserver" in window) {
  const intersecting = new Set<Element>();
  const fabObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          intersecting.add(entry.target);
        } else {
          intersecting.delete(entry.target);
        }
      });
      whatsappFab.classList.toggle("is-hidden-fab", intersecting.size > 0);
    },
    { threshold: 0.15 },
  );
  fabHideSections.forEach((el) => fabObserver.observe(el));
}

// Header scroll behavior
let lastScrollY = window.scrollY;
const scrollDelta = 8;

window.addEventListener(
  "scroll",
  () => {
    if (!header) {
      return;
    }

    const currentScrollY = window.scrollY;
    header.classList.toggle("shadow-md", currentScrollY > 18);

    if (headerTopbar) {
      if (currentScrollY <= 25) {
        headerTopbar.classList.remove("topbar-hidden");
      } else {
        const diff = currentScrollY - lastScrollY;
        if (Math.abs(diff) >= scrollDelta) {
          headerTopbar.classList.toggle("topbar-hidden", diff > 0);
        }
      }
    }

    lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
  },
  { passive: true },
);

// Mobile nav drawer
menuToggle?.addEventListener("click", () => {
  const isHidden = nav?.classList.toggle("hidden");
  menuToggle.setAttribute("aria-expanded", String(!isHidden));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth < 1024) {
      nav?.classList.add("hidden");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });
});

// Product card explicit width selector chips (replaces hidden auto-rotating carousel)
document.querySelectorAll<HTMLElement>("[data-product-card]").forEach((card) => {
  const productId = card.dataset.productCard;
  const product = productId ? productMap.get(productId) : null;
  if (!product) {
    return;
  }

  const variantButtons = card.querySelectorAll<HTMLButtonElement>("[data-card-variant-btn]");
  const photos = card.querySelectorAll<HTMLElement>("[data-card-photo]");
  const badge = card.querySelector<HTMLElement>("[data-card-photo-badge]");
  const hint = card.querySelector<HTMLElement>("[data-card-variant-hint]");
  const actionButtons = card.querySelectorAll<HTMLButtonElement>("[data-product-trigger]");

  variantButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.cardVariantBtn || 0);
      const variant = product.variants[idx];
      if (!variant) {
        return;
      }

      card.dataset.activeVariant = String(idx);

      variantButtons.forEach((b, bIdx) => {
        const active = bIdx === idx;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      photos.forEach((photoEl) => {
        const photoIdx = Number(photoEl.dataset.cardPhoto || 0);
        const visible = photoIdx === idx;
        photoEl.classList.toggle("opacity-100", visible);
        photoEl.classList.toggle("opacity-0", !visible);
        photoEl.classList.toggle("pointer-events-none", !visible);
      });

      if (badge) {
        badge.textContent = variant.dimensions;
      }

      if (hint) {
        hint.textContent = `${variant.useHint} • Rendimento: 12,5 peças/m²`;
      }

      actionButtons.forEach((actionBtn) => {
        actionBtn.dataset.productVariant = String(idx);
      });

      trackEvent("product_variant_select", {
        product: product.name,
        variant: variant.label,
        source: "catalog_card",
      });
    });
  });
});

// Product action buttons across Home + Dedicated SEO pages
document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement | null;
  const trigger = target?.closest<HTMLButtonElement>("[data-product-trigger]");
  if (!trigger) {
    return;
  }

  const productId = trigger.dataset.productTrigger;
  if (!productId) {
    return;
  }

  const variantIndex = Number(trigger.dataset.productVariant || 0);

  if (trigger.hasAttribute("data-product-quote")) {
    prepareProductQuote(productId, variantIndex, true);
    return;
  }

  lastFocusedBeforeModal = trigger;
  openProductModal(productId, variantIndex);
});

// Gallery category filters
const galleryFilterButtons = document.querySelectorAll<HTMLButtonElement>("[data-gallery-filter]");
const galleryItems = document.querySelectorAll<HTMLElement>("[data-gallery-item]");

galleryFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selectedCategory = btn.dataset.galleryFilter || "Todos";

    galleryFilterButtons.forEach((item) => {
      const isActive = item === btn;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    galleryItems.forEach((card) => {
      const itemCat = card.dataset.galleryCategory || "";
      const visible = selectedCategory === "Todos" || itemCat === selectedCategory;
      card.classList.toggle("hidden", !visible);
    });
  });
});

// Calculator 2.0 (supports multiple independent instances: Home + /calculadora-de-blocos)
document.querySelectorAll<HTMLElement>("[data-calculator-root]").forEach(setupCalculatorInstance);

function setupCalculatorInstance(root: HTMLElement): void {
  const calcForm = root.querySelector<HTMLFormElement>("[data-calculator-form]");
  const wallsContainer = root.querySelector<HTMLElement>("[data-calc-walls]");
  const addWallBtn = root.querySelector<HTMLButtonElement>("[data-calc-add-wall]");
  const areaEl = root.querySelector<HTMLElement>("[data-calc-area]");
  const quantityEl = root.querySelector<HTMLElement>("[data-calc-quantity]");
  const rateEl = root.querySelector<HTMLElement>("[data-calc-rate]");
  const canaletaSummaryEl = root.querySelector<HTMLElement>("[data-calc-canaleta-summary]");
  const canaletaQtyEl = root.querySelector<HTMLElement>("[data-calc-canaleta-qty]");
  const wasteInput = root.querySelector<HTMLInputElement>('input[name="waste"]');
  const canaletaInput = root.querySelector<HTMLInputElement>('input[name="canaletas"]');
  const canaletaDetails = root.querySelector<HTMLDetailsElement>("[data-calc-canaleta-details]");
  const clearCanaletaButtons = root.querySelectorAll<HTMLButtonElement>("[data-calc-clear-canaletas]");
  const optionSelect = root.querySelector<HTMLSelectElement>("[data-calc-option-select]");
  const whatsappSendLink = root.querySelector<HTMLAnchorElement>("[data-calc-whatsapp-send]");
  const fillFormBtn = root.querySelector<HTMLButtonElement>("[data-calc-fill-form]");

  if (!calcForm || !wallsContainer) {
    return;
  }

  let wallCounter = wallsContainer.querySelectorAll("[data-calc-wall]").length || 1;

  const getSelectedOption = () => {
    const selected = optionSelect?.selectedOptions[0];
    return {
      product: selected?.dataset.product || "Bloco de Vedação",
      label: selected?.dataset.label || "Vedação 14 cm",
      dimensions: selected?.dataset.dimensions || "14×19×39 cm",
    };
  };

  const getCurrentResult = (): CalculatorResult => {
    const waste = parseLocalizedNumber(wasteInput?.value, 0);
    const canaletaMeters = parseLocalizedNumber(canaletaInput?.value, 0);

    const rawWalls = Array.from(wallsContainer.querySelectorAll<HTMLElement>("[data-calc-wall]")).map(
      (row) => ({
        length: parseLocalizedNumber(row.querySelector<HTMLInputElement>("[data-wall-length]")?.value, 0),
        height: parseLocalizedNumber(row.querySelector<HTMLInputElement>("[data-wall-height]")?.value, 0),
        openings: parseLocalizedNumber(row.querySelector<HTMLInputElement>("[data-wall-openings]")?.value, 0),
      }),
    );

    return calculateBlocks(rawWalls, waste, canaletaMeters);
  };

  const syncWalls = () => {
    const rows = Array.from(wallsContainer.querySelectorAll<HTMLElement>("[data-calc-wall]"));
    rows.forEach((row, index) => {
      const title = row.querySelector<HTMLElement>("[data-wall-title]");
      const removeBtn = row.querySelector<HTMLButtonElement>("[data-remove-wall]");
      if (title) {
        title.textContent = `Parede ${index + 1}`;
      }
      if (removeBtn) {
        removeBtn.disabled = rows.length <= 1;
        removeBtn.classList.toggle("opacity-40", rows.length <= 1);
      }
    });
  };

  const recalculate = (): CalculatorResult => {
    const result = getCurrentResult();
    const selectedOption = getSelectedOption();

    if (areaEl) {
      areaEl.textContent = `${formatDecimal(result.netArea)} m²`;
    }
    if (quantityEl) {
      quantityEl.textContent = result.quantity.toLocaleString("pt-BR");
    }
    if (rateEl) {
      rateEl.textContent = `${formatDecimal(BLOCKS_PER_SQUARE_METER)}/m²`;
    }
    if (canaletaSummaryEl && canaletaQtyEl) {
      const showCanaletas = result.canaletas > 0;
      canaletaSummaryEl.classList.toggle("hidden", !showCanaletas);
      canaletaSummaryEl.classList.toggle("flex", showCanaletas);
      canaletaQtyEl.textContent = `${result.canaletas.toLocaleString("pt-BR")} peças`;
    }

    if (whatsappSendLink) {
      const quoteText = buildCalculatorQuoteText(result, selectedOption);
      whatsappSendLink.href = buildWhatsAppUrl(quoteText);
    }

    return result;
  };

  calcForm.addEventListener("submit", (event) => event.preventDefault());
  calcForm.addEventListener("input", recalculate);
  calcForm.addEventListener("change", recalculate);

  addWallBtn?.addEventListener("click", () => {
    wallCounter += 1;
    wallsContainer.insertAdjacentHTML("beforeend", renderCalculatorWallRow(wallCounter, "", "", "0"));
    syncWalls();
    recalculate();
  });

  wallsContainer.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const removeBtn = target.closest<HTMLButtonElement>("[data-remove-wall]");
    if (removeBtn) {
      const rows = wallsContainer.querySelectorAll<HTMLElement>("[data-calc-wall]");
      if (rows.length > 1) {
        removeBtn.closest<HTMLElement>("[data-calc-wall]")?.remove();
        syncWalls();
        recalculate();
      }
    }
  });

  canaletaDetails?.addEventListener("toggle", () => {
    if (!canaletaDetails.open) {
      if (canaletaInput) {
        canaletaInput.value = "0";
      }
      recalculate();
    }
  });

  clearCanaletaButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (canaletaInput) {
        canaletaInput.value = "0";
      }
      if (canaletaDetails) {
        canaletaDetails.open = false;
      }
      recalculate();
    });
  });

  whatsappSendLink?.addEventListener("click", () => {
    const result = recalculate();
    const selectedOption = getSelectedOption();
    trackEvent("whatsapp_click", {
      source: `calculator_direct_${root.dataset.calculatorRoot}`,
      product: selectedOption.product,
      label: selectedOption.label,
      quantity: result.quantity,
      canaletas: result.canaletas,
    });
  });

  fillFormBtn?.addEventListener("click", () => {
    const result = recalculate();
    const selectedOption = getSelectedOption();
    const quoteText = buildCalculatorQuoteText(result, selectedOption);

    trackEvent("calculator_quote_select", {
      product: selectedOption.product,
      label: selectedOption.label,
      dimensions: selectedOption.dimensions,
      quantity: result.quantity,
    });

    if (productField) {
      productField.value = selectedOption.product;
    }
    if (messageField) {
      messageField.value = quoteText;
    }

    router.navigateToRoute("/contato");
  });

  syncWalls();
  recalculate();
}

// Modal variants & controls + focus trap
modalVariants?.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLButtonElement>("[data-variant-index]");

  if (!button || !activeProduct) {
    return;
  }

  activeVariantIndex = Number(button.dataset.variantIndex || 0);
  const variant = activeProduct.variants[activeVariantIndex];

  trackEvent("product_variant_select", {
    product: activeProduct.name,
    variant: variant?.label,
    source: "modal",
  });

  renderModalContent();
  if (variant && viewerInstance) {
    viewerInstance.renderModel(activeProduct.modelKind, variant.widthCm);
  }
});

mobileMediaToggle?.addEventListener("click", () => {
  setMobileProductView(mobileProductView === "viewer" ? "photos" : "viewer");
});

modalCta?.addEventListener("click", handleModalQuoteClick);
modalMobileCta?.addEventListener("click", handleModalQuoteClick);

function handleModalQuoteClick(event: Event): void {
  event.preventDefault();
  if (!activeProduct) {
    return;
  }

  prepareProductQuote(activeProduct.id, activeVariantIndex, false);
  closeProductModal();
  router.navigateToRoute("/contato");
}

productModalBackdrop?.addEventListener("click", closeProductModal);
productModalClose?.addEventListener("click", closeProductModal);
productModalCloseSecondary?.addEventListener("click", closeProductModal);

window.addEventListener("keydown", (event) => {
  if (!productModal || productModal.classList.contains("hidden")) {
    return;
  }

  if (event.key === "Escape") {
    closeProductModal();
    return;
  }

  // Focus trap inside modal
  if (event.key === "Tab") {
    const focusables = Array.from(
      productModal.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null);

    if (!focusables.length) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener("resize", () => {
  if (!productModal?.classList.contains("hidden") && activeProduct) {
    applyMobileProductView();

    if (isDesktopViewport()) {
      const variant = activeProduct.variants[activeVariantIndex];
      void getViewer().then((v) => v.initialize(activeProduct!.modelKind, variant.widthCm));
      return;
    }

    viewerInstance?.resize();
  }
});

// Contact form submission (preserves input, offers fallback link)
form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const city = String(data.get("city") || "").trim();
  const deliveryMode = String(data.get("deliveryMode") || "").trim();
  const profile = String(data.get("profile") || "").trim();
  const product = String(data.get("product") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (!name) {
    if (formFeedback) {
      formFeedback.textContent = "Informe seu nome para montar o orçamento.";
      formFeedback.className = "min-h-5 text-sm font-semibold text-accent";
    }
    form.querySelector<HTMLInputElement>("#contact-name")?.focus();
    return;
  }

  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) {
    if (formFeedback) {
      formFeedback.textContent = "Informe um telefone ou WhatsApp válido com DDD (ex.: 28 99982-2728).";
      formFeedback.className = "min-h-5 text-sm font-semibold text-accent";
    }
    form.querySelector<HTMLInputElement>("#contact-phone")?.focus();
    return;
  }

  const lines = [
    "Olá, Blocos Serezini!",
    "",
    "Quero orçamento para blocos:",
    `• Nome: ${name}`,
    `• Telefone: ${phone}`,
    deliveryMode ? `• Recebimento: ${deliveryMode}` : "",
    city ? `• Bairro / Cidade: ${city}` : "",
    profile ? `• Perfil: ${profile}` : "",
    product ? `• Produto: ${product}` : "",
    message ? `\nDetalhes:\n${message}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = buildWhatsAppUrl(lines);

  trackEvent("quote_form_submit", {
    product: product || "nao_informado",
    delivery_mode: deliveryMode || "nao_informado",
    profile: profile || "nao_informado",
  });

  const openedWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

  if (formFeedback) {
    formFeedback.innerHTML = openedWindow
      ? `Mensagem pronta! Abrimos o WhatsApp em uma nova aba. <a href="${whatsappUrl}" target="_blank" rel="noreferrer" class="underline">Abrir novamente</a>`
      : `Mensagem pronta! <a href="${whatsappUrl}" target="_blank" rel="noreferrer" class="underline font-bold">Clique aqui para abrir no WhatsApp</a>`;
    formFeedback.className = "min-h-5 text-sm font-semibold text-whatsapp";
  }
});

// FAQ accordion
document.querySelectorAll<HTMLButtonElement>("[data-faq-trigger]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const index = trigger.dataset.faqTrigger;
    const answer = document.querySelector<HTMLElement>(`[data-faq-answer="${index}"]`);
    const icon = trigger.querySelector(".faq-icon");

    if (answer) {
      const isOpening = answer.classList.contains("hidden");
      answer.classList.toggle("hidden", !isOpening);
      trigger.setAttribute("aria-expanded", String(isOpening));
      icon?.classList.toggle("rotate-180", isOpening);

      if (isOpening) {
        trackEvent("faq_toggle", { question_index: Number(index || 0) });
      }
    }
  });
});

function openProductModal(productId: string, variantIndex = 0): void {
  const product = productMap.get(productId);
  if (!product || !productModal) {
    return;
  }

  activeProduct = product;
  activeVariantIndex = clamp(variantIndex, 0, product.variants.length - 1);
  viewerInstance?.resetOrientation();
  productModal.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
  resetMobileProductViewer();
  renderModalContent();
  productModalClose?.focus();

  const variant = product.variants[activeVariantIndex];
  trackEvent("product_modal_open", {
    product: product.name,
    variant: variant.label,
  });

  if (isDesktopViewport() || mobileProductView === "viewer") {
    trackEvent("product_3d_open", {
      product: product.name,
      variant: variant.label,
      device: isDesktopViewport() ? "desktop" : "mobile",
    });

    requestAnimationFrame(() => {
      void getViewer().then((v) => {
        v.resetOrientation();
        return v.initialize(product.modelKind, variant.widthCm);
      });
    });
  }
}

function prepareProductQuote(productId: string, variantIndex = 0, scroll = true): void {
  const product = productMap.get(productId);
  if (!product) {
    return;
  }

  const variant = product.variants[clamp(variantIndex, 0, product.variants.length - 1)];

  if (productField) {
    productField.value = product.modelKind === "canaleta" ? "Canaleta" : product.name;
  }

  if (messageField) {
    messageField.value = `Olá, gostaria de um orçamento para ${product.name} na medida ${variant.dimensions}.`;
  }

  if (scroll) {
    router.navigateToRoute("/contato");
  }
}

function closeProductModal(): void {
  if (!productModal) {
    return;
  }

  productModal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
  viewerInstance?.stop();
  lastFocusedBeforeModal?.focus();
  lastFocusedBeforeModal = null;
}

function activeVariantHasPhotos(): boolean {
  return Boolean(activeProduct?.variants[activeVariantIndex]?.photos?.length);
}

function resetMobileProductViewer(): void {
  if (isDesktopViewport()) {
    return;
  }

  mobileProductView = activeVariantHasPhotos() ? "photos" : "viewer";
  applyMobileProductView();
}

function setMobileProductView(view: MobileProductView): void {
  const product = activeProduct;
  if (isDesktopViewport() || !product) {
    return;
  }

  mobileProductView = activeVariantHasPhotos() ? view : "viewer";
  applyMobileProductView();

  if (mobileProductView === "viewer") {
    const variant = product.variants[activeVariantIndex];
    trackEvent("product_3d_open", {
      product: product.name,
      variant: variant.label,
      device: "mobile",
    });

    requestAnimationFrame(() => {
      void getViewer().then((v) => v.initialize(product.modelKind, variant.widthCm));
    });
    return;
  }

  viewerInstance?.stop();
}

function applyMobileProductView(): void {
  if (isDesktopViewport()) {
    productViewerPanel?.classList.remove("hidden");
    viewerHost?.classList.remove("hidden");
    modalMobilePhotos?.classList.add("hidden");
    mobileMediaToggle?.classList.add("hidden");
    if (modalMediaHelp) {
      modalMediaHelp.textContent = "Arraste ou use as setas do teclado para girar.";
    }
    return;
  }

  const hasPhotos = activeVariantHasPhotos();
  const showViewer = mobileProductView === "viewer" || !hasPhotos;

  productViewerPanel?.classList.remove("hidden");
  viewerHost?.classList.toggle("hidden", !showViewer);
  modalMobilePhotos?.classList.toggle("hidden", showViewer || !hasPhotos);
  mobileMediaToggle?.classList.toggle("hidden", !hasPhotos);

  if (mobileMediaToggle) {
    mobileMediaToggle.textContent = showViewer ? "Ver fotos reais" : "Ver 3D interativo";
  }

  if (modalMobileMediaLabel) {
    modalMobileMediaLabel.textContent = showViewer ? "Modelo 3D interativo" : "Fotos reais do produto";
  }

  if (modalMediaHelp) {
    modalMediaHelp.textContent = showViewer
      ? "Arraste para girar ou use pinça com dois dedos para zoom."
      : "Arraste para o lado para ver as fotos reais desta medida.";
  }
}

function renderModalContent(): void {
  const product = activeProduct;
  if (!product) {
    return;
  }

  const variant = product.variants[activeVariantIndex];
  const variantPhotos = variant.photos ?? [];
  const specs = product.specs.map(([label, value]) =>
    label === "Dimensões" ? [label, variant.dimensions] : [label, value],
  );

  if (modalKicker) {
    modalKicker.textContent = `${product.name} • Visualização 3D`;
  }
  if (modalTitle) {
    modalTitle.textContent = product.name;
  }
  if (modalMobileKicker) {
    modalMobileKicker.textContent = variant.dimensions;
  }
  if (modalMobileTitle) {
    modalMobileTitle.textContent = product.name;
  }
  if (modalDescription) {
    modalDescription.textContent = product.description;
  }
  if (modalVariantHint) {
    modalVariantHint.textContent = variant.useHint;
  }

  if (modalPhotos) {
    modalPhotos.classList.toggle("lg:block", variantPhotos.length > 0);
    modalPhotos.innerHTML = variantPhotos.length ? renderVariantPhotos(variantPhotos, "desktop") : "";
  }

  if (modalMobilePhotos) {
    modalMobilePhotos.innerHTML = variantPhotos.length ? renderVariantPhotos(variantPhotos, "mobile") : "";
  }

  if (modalVariantMeta) {
    modalVariantMeta.textContent = variant.dimensions;
  }

  if (modalVariants) {
    modalVariants.innerHTML = product.variants
      .map(
        (item, index) => `
          <button
            type="button"
            data-variant-index="${index}"
            aria-pressed="${index === activeVariantIndex ? "true" : "false"}"
            class="variant-chip tabular ${index === activeVariantIndex ? "is-active" : ""}"
          >
            ${item.label}
          </button>
        `,
      )
      .join("");
  }

  if (modalSpecs) {
    modalSpecs.innerHTML = specs
      .map(
        ([label, value]) => `
          <div class="flex items-start justify-between gap-4 border-b border-line pb-2.5">
            <dt class="text-xs font-bold uppercase tracking-[0.06em] text-ink-muted">${label}</dt>
            <dd class="tabular text-right font-semibold text-ink">${value}</dd>
          </div>
        `,
      )
      .join("");
  }

  if (modalCta) {
    modalCta.textContent = `Orçar ${product.shortName} ${variant.label}`;
  }
  if (modalMobileCta) {
    modalMobileCta.textContent = `Orçar ${product.shortName} ${variant.label}`;
  }

  applyMobileProductView();
}
