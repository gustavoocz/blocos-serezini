import type { CalculatorQuoteOption, Product } from "../types";

export const BLOCKS_PER_SQUARE_METER = 12.5;

export const CALCULATOR_QUOTE_OPTIONS: CalculatorQuoteOption[] = [
  { id: "vedacao-9", product: "Bloco de Vedação", label: "Vedação 9 cm", dimensions: "9×19×39 cm" },
  { id: "vedacao-14", product: "Bloco de Vedação", label: "Vedação 14 cm", dimensions: "14×19×39 cm" },
  { id: "vedacao-19", product: "Bloco de Vedação", label: "Vedação 19 cm", dimensions: "19×19×39 cm" },
  { id: "estrutural-12", product: "Bloco Estrutural", label: "Estrutural 12 cm", dimensions: "12×19×39 cm" },
  { id: "estrutural-14", product: "Bloco Estrutural", label: "Estrutural 14 cm", dimensions: "14×19×39 cm" },
  { id: "estrutural-19", product: "Bloco Estrutural", label: "Estrutural 19 cm", dimensions: "19×19×39 cm" },
  { id: "canaleta-14", product: "Canaleta", label: "Canaleta 14 cm", dimensions: "14×19×39 cm" },
  { id: "canaleta-19", product: "Canaleta", label: "Canaleta 19 cm", dimensions: "19×19×39 cm" },
];

export const PRODUCT_PHOTOS = {
  vedacao9Close: "/photos/products/bloco-vedacao-9-close.jpeg",
  vedacao9Chao: "/photos/products/bloco-vedacao-9-chao.jpeg",
  vedacao14Close: "/photos/products/bloco-vedacao-14-close.jpeg",
  vedacao14Chao: "/photos/products/bloco-vedacao-14-chao.jpeg",
  vedacao19Close: "/photos/products/bloco-vedacao-19-close.jpeg",
  vedacao19Chao: "/photos/products/bloco-vedacao-19-chao.jpeg",
  estrutural12Close: "/photos/products/bloco-estrutural-12-close.jpeg",
  estrutural14Close: "/photos/products/bloco-estrutural-14-close.jpeg",
  estrutural19Close: "/photos/products/bloco-estrutural-19-close.jpeg",
  estrutural19Chao: "/photos/products/bloco-estrutural-19-chao.jpeg",
  canaleta14Close: "/photos/products/canaleta-14-close.jpeg",
  canaleta19Close: "/photos/products/canaleta-19-close.jpeg",
} as const;

export const PRODUCTS: Product[] = [
  {
    id: "01",
    slug: "/bloco-de-vedacao",
    pageView: "product-vedacao",
    name: "Bloco de Vedação",
    shortName: "Vedação",
    description:
      "Indicado para fechamento de paredes internas, externas e muros em obras com pilares e vigas. Assentamento rápido e bom acabamento.",
    longDescription:
      "O Bloco de Vedação da Blocos Serezini é produzido no padrão modular de 39×19 cm nas larguras de 9, 14 e 19 cm. Ideal para fechamento de alvenaria convencional (com pilares e vigas), entrega rendimento aproximado de 12,5 peças por m² e facilita a passagem de tubulações e o acabamento da parede.",
    specs: [
      ["Dimensões", "9×19×39 / 14×19×39 / 19×19×39 cm"],
      ["Rendimento", "12,5 peças/m² (junta de 1 cm)"],
      ["Aplicação", "Fechamento de paredes e muros"],
      ["Orientação", "Alvenaria convencional (pilares e vigas)"],
    ],
    highlights: [
      "Padrão modular 39×19 cm com rendimento aproximado de 12,5 peças por m².",
      "Três larguras (9, 14 e 19 cm) para divisórias internas, fachadas e muros.",
      "Linha combinada com canaletas de 14 e 19 cm para vergas e cintas.",
      "Disponível para entrega em Cachoeiro de Itapemirim ou retirada na fábrica.",
    ],
    iconKind: "flat",
    cardPhoto: {
      src: PRODUCT_PHOTOS.vedacao14Close,
      alt: "Bloco de vedação 14 cm segurado na mão",
      label: "Foto real do bloco 14 cm",
      position: "center 60%",
    },
    modelKind: "vedacao",
    variants: [
      {
        label: "9 cm",
        widthCm: 9,
        dimensions: "9×19×39 cm",
        useHint: "Paredes internas e divisórias leves",
        photos: [
          {
            src: PRODUCT_PHOTOS.vedacao9Close,
            alt: "Close do bloco de vedação 9 cm",
            label: "Close do produto",
            position: "center 52%",
          },
          {
            src: PRODUCT_PHOTOS.vedacao9Chao,
            alt: "Blocos de vedação 9 cm apoiados no chão",
            label: "Blocos no pátio",
            position: "center 50%",
          },
        ],
      },
      {
        label: "14 cm",
        widthCm: 14,
        dimensions: "14×19×39 cm",
        useHint: "Medida mais usada em paredes externas e muros",
        photos: [
          {
            src: PRODUCT_PHOTOS.vedacao14Close,
            alt: "Close do bloco de vedação 14 cm",
            label: "Close do produto",
            position: "center 60%",
          },
          {
            src: PRODUCT_PHOTOS.vedacao14Chao,
            alt: "Blocos de vedação 14 cm apoiados no chão",
            label: "Blocos no pátio",
            position: "center 50%",
          },
        ],
      },
      {
        label: "19 cm",
        widthCm: 19,
        dimensions: "19×19×39 cm",
        useHint: "Paredes robustas, galpões e muros de divisa",
        photos: [
          {
            src: PRODUCT_PHOTOS.vedacao19Close,
            alt: "Close do bloco de vedação 19 cm",
            label: "Close do produto",
            position: "center 60%",
          },
          {
            src: PRODUCT_PHOTOS.vedacao19Chao,
            alt: "Blocos de vedação 19 cm apoiados no chão",
            label: "Blocos no pátio",
            position: "center 50%",
          },
        ],
      },
    ],
  },
  {
    id: "02",
    slug: "/bloco-estrutural",
    pageView: "product-estrutural",
    name: "Bloco Estrutural",
    shortName: "Estrutural",
    description:
      "Paredes mais espessas para uso em alvenaria estrutural conforme o projeto, agilizando o andamento da obra com menos fôrmas.",
    longDescription:
      "O Bloco Estrutural da Blocos Serezini possui paredes mais espessas e furos vazados no padrão 39×19 cm, fabricado nas larguras 12, 14 e 19 cm. Projetado para sistemas de alvenaria estrutural (sempre seguindo a especificação do projeto e do responsável técnico da obra), combina diretamente com nossas canaletas de 14 e 19 cm.",
    specs: [
      ["Dimensões", "12×19×39 / 14×19×39 / 19×19×39 cm"],
      ["Rendimento", "12,5 peças/m² (junta de 1 cm)"],
      ["Aplicação", "Alvenaria estrutural conforme projeto"],
      ["Orientação", "Seguir especificação do profissional da obra"],
    ],
    highlights: [
      "Paredes mais espessas e furos vazados para passagem de graute e instalações.",
      "Disponível nas larguras 12, 14 e 19 cm no padrão modular 39×19 cm.",
      "Casamento perfeito com canaletas 14 e 19 cm fabricadas no mesmo pátio.",
      "Recomendamos sempre validar a bitola e especificação com o responsável técnico da obra.",
    ],
    iconKind: "structural",
    modelKind: "estrutural",
    variants: [
      {
        label: "12 cm",
        widthCm: 12,
        dimensions: "12×19×39 cm",
        useHint: "Paredes estruturais mais esbeltas conforme projeto",
        photos: [
          {
            src: PRODUCT_PHOTOS.estrutural12Close,
            alt: "Close do bloco estrutural 12 cm",
            label: "Close do produto",
            position: "center 60%",
          },
        ],
      },
      {
        label: "14 cm",
        widthCm: 14,
        dimensions: "14×19×39 cm",
        useHint: "Medida mais procurada para alvenaria estrutural",
        photos: [
          {
            src: PRODUCT_PHOTOS.estrutural14Close,
            alt: "Close do bloco estrutural 14 cm",
            label: "Close do produto",
            position: "center 60%",
          },
        ],
      },
      {
        label: "19 cm",
        widthCm: 19,
        dimensions: "19×19×39 cm",
        useHint: "Maior espessura para galpões, muros e obras maiores",
        photos: [
          {
            src: PRODUCT_PHOTOS.estrutural19Close,
            alt: "Close do bloco estrutural 19 cm",
            label: "Close do produto",
            position: "center 60%",
          },
          {
            src: PRODUCT_PHOTOS.estrutural19Chao,
            alt: "Blocos estruturais 19 cm apoiados no chão",
            label: "Blocos no pátio",
            position: "center 50%",
          },
        ],
      },
    ],
  },
  {
    id: "03",
    slug: "/canaleta-de-concreto",
    pageView: "product-canaleta",
    name: "Canaleta de Concreto",
    shortName: "Canaleta",
    description:
      "Peça em U para passagem de ferragens e concreto em cintas de amarração, vergas e contravergas — menos madeira e fôrma na obra.",
    longDescription:
      "A Canaleta de Concreto em U (14×19×39 e 19×19×39 cm) serve como fôrma permanente para passagem de aço e concretagem em cintas de amarração, vergas acima de portas e janelas e contravergas. Cada peça cobre cerca de 40 cm lineares (39 cm + 1 cm de junta), mantendo o mesmo alinhamento dos blocos da obra.",
    specs: [
      ["Formato", "Canaleta em U"],
      ["Dimensões", "14×19×39 / 19×19×39 cm"],
      ["Rendimento", "2,5 peças por metro linear"],
      ["Uso", "Cintas, vergas e contravergas"],
    ],
    highlights: [
      "Reduz uso de tábuas e caixarias em cintas, vergas e contravergas.",
      "Mesma largura dos blocos 14 e 19 cm para manter a parede alinhada.",
      "Cobertura média de 2,5 canaletas por metro linear (bloco 39 cm + junta 1 cm).",
      "Pode ser incluída junto no mesmo pedido e entrega dos blocos.",
    ],
    iconKind: "stack",
    modelKind: "canaleta",
    variants: [
      {
        label: "14 cm",
        widthCm: 14,
        dimensions: "14×19×39 cm",
        useHint: "Para paredes construídas com bloco de 14 cm",
        photos: [
          {
            src: PRODUCT_PHOTOS.canaleta14Close,
            alt: "Close da canaleta 14 cm",
            label: "Close do produto",
            position: "center 65%",
          },
        ],
      },
      {
        label: "19 cm",
        widthCm: 19,
        dimensions: "19×19×39 cm",
        useHint: "Para paredes construídas com bloco de 19 cm",
        photos: [
          {
            src: PRODUCT_PHOTOS.canaleta19Close,
            alt: "Close da canaleta 19 cm",
            label: "Close do produto",
            position: "center 65%",
          },
        ],
      },
    ],
  },
];
