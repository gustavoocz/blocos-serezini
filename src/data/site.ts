import type { ContactItem, Highlight, NavItem, RouteMeta } from "../types";

export const SITE_URL = "https://www.blocosserezini.com.br";
export const SITE_NAME = "Blocos Serezini";
export const WHATSAPP_NUMBER = "5528999822728";
export const WHATSAPP_DISPLAY = "(28) 99982-2728";
export const CONTACT_EMAIL = "blocosserezini@gmail.com";
export const INSTAGRAM_HANDLE = "@blocosserezini";
export const INSTAGRAM_URL = "https://www.instagram.com/blocosserezini/";
export const GOOGLE_MAPS_URL = "https://share.google/WKNEyn6HIj3eceY6j";
export const GOOGLE_REVIEW_URL = "https://g.page/r/CbOi7idut43WEBM/review";
export const FACTORY_ADDRESS =
  "R. José Dias Lobato, 155 - Otton Marins, Cachoeiro de Itapemirim - ES, 29301-816";

export const FACTORY_PHOTOS = {
  patio: "/photos/patio-fabrica.jpeg",
  fachada: "/photos/fachada-fabrica.jpeg",
  caminhao: "/photos/caminhao-entrega.jpeg",
} as const;

export const DEFAULT_TITLE =
  "Blocos Serezini | Blocos de Concreto em Cachoeiro de Itapemirim - ES";
export const DEFAULT_DESCRIPTION =
  "Fábrica de blocos de concreto em Cachoeiro de Itapemirim - ES desde 1995. Blocos de vedação, estruturais e canaletas direto da fábrica com calculadora online e orçamento pelo WhatsApp.";

export type AudienceCard = {
  id: string;
  tag: string;
  title: string;
  description: string;
  ctaLabel: string;
  whatsappMessage: string;
  actionType: "whatsapp" | "calculator";
};

export const AUDIENCES: AudienceCard[] = [
  {
    id: "construtoras",
    tag: "B2B • Obras de médio e grande porte",
    title: "Construtoras e Engenheiros",
    description:
      "Compra direto da fábrica com linha casada de vedação, estrutural e canaletas nas mesmas bitolas, alinhando cronograma de entregas no canteiro.",
    ctaLabel: "Cotar fornecimento",
    whatsappMessage:
      "Olá, Blocos Serezini! Sou de construtora/engenharia e gostaria de cotar blocos para minha obra.",
    actionType: "whatsapp",
  },
  {
    id: "pedreiros",
    tag: "Canteiro • Rendimento e praticidade",
    title: "Pedreiros e Mestres de Obra",
    description:
      "Blocos no esquadro com padrão 39×19 cm, firmes no manuseio e canaletas da mesma bitola para ganhar tempo no assentamento e reduzir retrabalho.",
    ctaLabel: "Orçar no WhatsApp",
    whatsappMessage:
      "Olá, Blocos Serezini! Sou pedreiro/mestre de obra e preciso de um orçamento de blocos.",
    actionType: "whatsapp",
  },
  {
    id: "revendas",
    tag: "Parceria • Alto giro",
    title: "Lojas de Material de Construção",
    description:
      "Parceria direta com fábrica tradicional em Cachoeiro desde 1995 (Zé do Bloco), catálogo enxuto de maior procura e reposição combinada.",
    ctaLabel: "Falar sobre revenda",
    whatsappMessage:
      "Olá, Blocos Serezini! Tenho loja de material de construção e gostaria de conversar sobre fornecimento para revenda.",
    actionType: "whatsapp",
  },
  {
    id: "obra-propria",
    tag: "Reforma ou construção própria",
    title: "Quem está construindo ou reformando",
    description:
      "Atendemos pedidos pequenos ou grandes, com orientação simples para não errar na escolha e calculadora grátis para descobrir quantos blocos pedir.",
    ctaLabel: "Calcular meus blocos",
    whatsappMessage: "",
    actionType: "calculator",
  },
];

export const NAV_ITEMS: NavItem[] = [
  { href: "/produtos", label: "Produtos" },
  { href: "/calculadora", label: "Calculadora" },
  { href: "/sobre", label: "Sobre" },
  { href: "/galeria", label: "Galeria" },
  { href: "/faq", label: "Dúvidas" },
  { href: "/contato", label: "Contato" },
];

export const FOOTER_PAGES: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Produtos" },
  { href: "/calculadora-de-blocos", label: "Calculadora de Blocos" },
  { href: "/galeria", label: "Galeria" },
  { href: "/sobre", label: "Nossa História" },
  { href: "/faq", label: "Dúvidas Frequentes" },
  { href: "/contato", label: "Contato" },
];

export const PRODUCT_PAGE_LINKS: NavItem[] = [
  { href: "/bloco-de-vedacao", label: "Bloco de Vedação (9, 14 e 19 cm)" },
  { href: "/bloco-estrutural", label: "Bloco Estrutural (12, 14 e 19 cm)" },
  { href: "/canaleta-de-concreto", label: "Canaleta de Concreto (14 e 19 cm)" },
  { href: "/calculadora-de-blocos", label: "Calculadora de Blocos Online" },
];

export const ROUTE_META: Record<string, RouteMeta> = {
  "/": {
    sectionId: "hero",
    pageView: "home",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalPath: "/",
  },
  "/sobre": {
    sectionId: "sobre",
    pageView: "home",
    title: "Nossa História desde 1995 | Blocos Serezini - Cachoeiro de Itapemirim",
    description:
      "Conheça a história da Blocos Serezini, fábrica familiar de blocos de concreto fundada em 1995 em Cachoeiro de Itapemirim - ES.",
    canonicalPath: "/",
  },
  "/produtos": {
    sectionId: "produtos",
    pageView: "home",
    title: "Blocos de Vedação, Estruturais e Canaletas | Blocos Serezini",
    description:
      "Linha completa de blocos de concreto (vedação 9/14/19, estrutural 12/14/19 e canaletas 14/19) com fotos reais e visualização 3D em Cachoeiro de Itapemirim - ES.",
    canonicalPath: "/",
  },
  "/calculadora": {
    sectionId: "calculadora",
    pageView: "home",
    title: "Calculadora de Blocos de Concreto Online | Blocos Serezini",
    description:
      "Calcule gratuitamente a quantidade estimada de blocos de concreto 39x19 cm para sua obra, descontando portas e janelas, e peça orçamento no WhatsApp.",
    canonicalPath: "/calculadora-de-blocos",
  },
  "/diferenciais": {
    sectionId: "diferenciais",
    pageView: "home",
    title: "Diferenciais da Fábrica | Blocos Serezini - Cachoeiro de Itapemirim",
    description:
      "Atendimento direto com quem fabrica, orientação na escolha da medida, linha completa e prazo combinado em Cachoeiro de Itapemirim - ES.",
    canonicalPath: "/",
  },
  "/faq": {
    sectionId: "faq",
    pageView: "home",
    title: "Dúvidas Frequentes sobre Blocos e Entregas | Blocos Serezini",
    description:
      "Tire dúvidas sobre pedido mínimo, entregas em Cachoeiro de Itapemirim, diferença entre bloco de vedação e estrutural, rendimento por m² e retirada na fábrica.",
    canonicalPath: "/",
  },
  "/contato": {
    sectionId: "contato",
    pageView: "home",
    title: "Contato e Orçamento pelo WhatsApp | Blocos Serezini",
    description:
      "Peça seu orçamento de blocos de concreto direto com a fábrica Blocos Serezini em Cachoeiro de Itapemirim - ES pelo WhatsApp (28) 99982-2728.",
    canonicalPath: "/",
  },
  "/galeria": {
    sectionId: "galeria",
    pageView: "gallery",
    title: "Galeria da Fábrica e Produtos | Blocos Serezini - Cachoeiro de Itapemirim",
    description:
      "Fotos reais do pátio de produção, fachada, entregas e blocos de vedação, estruturais e canaletas da Blocos Serezini em Cachoeiro de Itapemirim - ES.",
    canonicalPath: "/galeria",
    ogImage: "/photos/fachada-fabrica.jpeg",
    ogImageAlt: "Fachada e pátio da fábrica Blocos Serezini em Cachoeiro de Itapemirim - ES",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Galeria", path: "/galeria" },
    ],
  },
  "/calculadora-de-blocos": {
    sectionId: "pagina-calculadora",
    pageView: "calculator",
    title: "Calculadora de Blocos de Concreto por m² Grátis | Blocos Serezini",
    description:
      "Calcule quantos blocos de concreto 39x19 cm e canaletas você precisa na sua obra, com desconto rápido de portas e janelas, margem de perda e envio direto no WhatsApp.",
    canonicalPath: "/calculadora-de-blocos",
    ogImage: "/photos/patio-fabrica.jpeg",
    ogImageAlt: "Calculadora online de blocos de concreto 39x19 cm da Blocos Serezini",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Calculadora de Blocos", path: "/calculadora-de-blocos" },
    ],
  },
  "/bloco-de-vedacao": {
    sectionId: "pagina-vedacao",
    pageView: "product-vedacao",
    title: "Bloco de Vedação 9, 14 e 19 cm em Cachoeiro de Itapemirim | Blocos Serezini",
    description:
      "Bloco de concreto de vedação nas medidas 9x19x39, 14x19x39 e 19x19x39 cm direto da fábrica em Cachoeiro de Itapemirim - ES. Fotos reais, modelo 3D e orçamento no WhatsApp.",
    canonicalPath: "/bloco-de-vedacao",
    ogImage: "/photos/products/bloco-vedacao-14-close.jpeg",
    ogImageAlt: "Bloco de concreto de vedação 14x19x39 cm fabricado pela Blocos Serezini",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Produtos", path: "/produtos" },
      { name: "Bloco de Vedação", path: "/bloco-de-vedacao" },
    ],
  },
  "/bloco-estrutural": {
    sectionId: "pagina-estrutural",
    pageView: "product-estrutural",
    title: "Bloco Estrutural 12, 14 e 19 cm em Cachoeiro de Itapemirim | Blocos Serezini",
    description:
      "Bloco de concreto estrutural nas medidas 12x19x39, 14x19x39 e 19x19x39 cm direto da fábrica Blocos Serezini em Cachoeiro de Itapemirim - ES. Veja em 3D e peça orçamento.",
    canonicalPath: "/bloco-estrutural",
    ogImage: "/photos/products/bloco-estrutural-19-close.jpeg",
    ogImageAlt: "Bloco de concreto estrutural 19x19x39 cm fabricado pela Blocos Serezini",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Produtos", path: "/produtos" },
      { name: "Bloco Estrutural", path: "/bloco-estrutural" },
    ],
  },
  "/canaleta-de-concreto": {
    sectionId: "pagina-canaleta",
    pageView: "product-canaleta",
    title: "Canaleta de Concreto 14 e 19 cm em Cachoeiro de Itapemirim | Blocos Serezini",
    description:
      "Canaleta de concreto em U (14x19x39 e 19x19x39 cm) para cintas, vergas e contravergas direto da fábrica em Cachoeiro de Itapemirim - ES. Fotos reais, 3D e orçamento rápido.",
    canonicalPath: "/canaleta-de-concreto",
    ogImage: "/photos/products/canaleta-19-close.jpeg",
    ogImageAlt: "Canaleta de concreto em U 19x19x39 cm fabricada pela Blocos Serezini",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Produtos", path: "/produtos" },
      { name: "Canaleta de Concreto", path: "/canaleta-de-concreto" },
    ],
  },
};

export const CONTACT_ITEMS: ContactItem[] = [
  {
    label: "Localização",
    value: FACTORY_ADDRESS,
    href: GOOGLE_MAPS_URL,
  },
  {
    label: "Telefone / WhatsApp",
    value: WHATSAPP_DISPLAY,
    href: `https://wa.me/${WHATSAPP_NUMBER}`,
  },
  {
    label: "E-mail",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    label: "Instagram",
    value: INSTAGRAM_HANDLE,
    href: INSTAGRAM_URL,
  },
  {
    label: "Horário da fábrica",
    value: "Seg a sex: 7h às 17h | Sáb: 7h às 11h",
  },
];

export const DIFFERENTIALS: Highlight[] = [
  {
    title: "Orientação na medida certa",
    description:
      "Você informa o tipo de parede e recebe retorno claro de quem fabrica para escolher a bitola adequada.",
  },
  {
    title: "Atendimento sem intermediário",
    description:
      "Orçamento rápido direto pelo WhatsApp com quem acompanha a produção e o estoque no pátio.",
  },
  {
    title: "Linha completa casada",
    description:
      "Blocos de vedação, estruturais e canaletas nas mesmas bitolas para manter o padrão da obra.",
  },
  {
    title: "Entrega ou retirada combinada",
    description:
      "Prazo combinado antes de fechar, com entrega em Cachoeiro ou carregamento direto no pátio.",
  },
];
