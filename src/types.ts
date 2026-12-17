import type * as THREE from "three";

export type ThreeModule = typeof import("three");

export type ProductPhoto = {
  src: string;
  alt: string;
  label: string;
  position?: string;
};

export type ProductVariant = {
  label: string;
  widthCm: number;
  dimensions: string;
  useHint: string;
  photos?: ProductPhoto[];
};

export type ProductModelKind = "vedacao" | "estrutural" | "canaleta";

export type PageViewId =
  | "home"
  | "gallery"
  | "calculator"
  | "product-vedacao"
  | "product-estrutural"
  | "product-canaleta";

export type Product = {
  id: string;
  slug: string;
  pageView: PageViewId;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  specs: Array<[string, string]>;
  highlights: string[];
  iconKind: "flat" | "structural" | "stack";
  cardPhoto?: ProductPhoto;
  modelKind: ProductModelKind;
  variants: ProductVariant[];
};

export type GalleryPhoto = ProductPhoto & {
  category: string;
  featured?: boolean;
};

export type MobileProductView = "photos" | "viewer";

export type ViewerDisplayMode = "single" | "wall";

export type ConcreteTextureKit = {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
};

export type Highlight = {
  title: string;
  description: string;
};

export type CalculatorWall = {
  label: string;
  length: number;
  height: number;
  openings: number;
  grossArea: number;
  netArea: number;
};

export type CalculatorResult = {
  walls: CalculatorWall[];
  waste: number;
  grossArea: number;
  openings: number;
  netArea: number;
  quantity: number;
  canaletaMeters: number;
  canaletas: number;
  canaletaWidthCm: number;
};

export type CalculatorQuoteOption = {
  id: string;
  product: string;
  label: string;
  dimensions: string;
};

export type ContactItem = {
  label: string;
  value: string;
  href?: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type NavItem = {
  href: string;
  label: string;
};

export type RouteBreadcrumb = {
  name: string;
  path: string;
};

export type RouteMeta = {
  sectionId: string;
  pageView: PageViewId;
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  ogImageAlt?: string;
  breadcrumbs?: RouteBreadcrumb[];
};
