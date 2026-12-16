export type ResponsiveImageEntry = {
  fallback: string;
  webp800: string;
  webp1400: string;
  width: number;
  height: number;
};

export const IMAGE_MANIFEST: Record<string, ResponsiveImageEntry> = {
  "/photos/patio-fabrica.jpeg": {
    fallback: "/photos/patio-fabrica.jpeg",
    webp800: "/photos/patio-fabrica-800.webp",
    webp1400: "/photos/patio-fabrica-1400.webp",
    width: 1200,
    height: 1600,
  },
  "/photos/fachada-fabrica.jpeg": {
    fallback: "/photos/fachada-fabrica.jpeg",
    webp800: "/photos/fachada-fabrica-800.webp",
    webp1400: "/photos/fachada-fabrica-1400.webp",
    width: 1400,
    height: 1050,
  },
  "/photos/caminhao-entrega.jpeg": {
    fallback: "/photos/caminhao-entrega.jpeg",
    webp800: "/photos/caminhao-entrega-800.webp",
    webp1400: "/photos/caminhao-entrega-1400.webp",
    width: 900,
    height: 1600,
  },
  "/photos/products/bloco-vedacao-9-close.jpeg": {
    fallback: "/photos/products/bloco-vedacao-9-close.jpeg",
    webp800: "/photos/products/bloco-vedacao-9-close-800.webp",
    webp1400: "/photos/products/bloco-vedacao-9-close-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-vedacao-9-chao.jpeg": {
    fallback: "/photos/products/bloco-vedacao-9-chao.jpeg",
    webp800: "/photos/products/bloco-vedacao-9-chao-800.webp",
    webp1400: "/photos/products/bloco-vedacao-9-chao-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-vedacao-14-close.jpeg": {
    fallback: "/photos/products/bloco-vedacao-14-close.jpeg",
    webp800: "/photos/products/bloco-vedacao-14-close-800.webp",
    webp1400: "/photos/products/bloco-vedacao-14-close-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-vedacao-14-chao.jpeg": {
    fallback: "/photos/products/bloco-vedacao-14-chao.jpeg",
    webp800: "/photos/products/bloco-vedacao-14-chao-800.webp",
    webp1400: "/photos/products/bloco-vedacao-14-chao-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-vedacao-19-close.jpeg": {
    fallback: "/photos/products/bloco-vedacao-19-close.jpeg",
    webp800: "/photos/products/bloco-vedacao-19-close-800.webp",
    webp1400: "/photos/products/bloco-vedacao-19-close-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-vedacao-19-chao.jpeg": {
    fallback: "/photos/products/bloco-vedacao-19-chao.jpeg",
    webp800: "/photos/products/bloco-vedacao-19-chao-800.webp",
    webp1400: "/photos/products/bloco-vedacao-19-chao-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-estrutural-12-close.jpeg": {
    fallback: "/photos/products/bloco-estrutural-12-close.jpeg",
    webp800: "/photos/products/bloco-estrutural-12-close-800.webp",
    webp1400: "/photos/products/bloco-estrutural-12-close-1400.webp",
    width: 1200,
    height: 1600,
  },
  "/photos/products/bloco-estrutural-14-close.jpeg": {
    fallback: "/photos/products/bloco-estrutural-14-close.jpeg",
    webp800: "/photos/products/bloco-estrutural-14-close-800.webp",
    webp1400: "/photos/products/bloco-estrutural-14-close-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/bloco-estrutural-19-close.jpeg": {
    fallback: "/photos/products/bloco-estrutural-19-close.jpeg",
    webp800: "/photos/products/bloco-estrutural-19-close-800.webp",
    webp1400: "/photos/products/bloco-estrutural-19-close-1400.webp",
    width: 1200,
    height: 1600,
  },
  "/photos/products/bloco-estrutural-19-chao.jpeg": {
    fallback: "/photos/products/bloco-estrutural-19-chao.jpeg",
    webp800: "/photos/products/bloco-estrutural-19-chao-800.webp",
    webp1400: "/photos/products/bloco-estrutural-19-chao-1400.webp",
    width: 1200,
    height: 1600,
  },
  "/photos/products/canaleta-14-close.jpeg": {
    fallback: "/photos/products/canaleta-14-close.jpeg",
    webp800: "/photos/products/canaleta-14-close-800.webp",
    webp1400: "/photos/products/canaleta-14-close-1400.webp",
    width: 960,
    height: 1280,
  },
  "/photos/products/canaleta-19-close.jpeg": {
    fallback: "/photos/products/canaleta-19-close.jpeg",
    webp800: "/photos/products/canaleta-19-close-800.webp",
    webp1400: "/photos/products/canaleta-19-close-1400.webp",
    width: 960,
    height: 1280,
  },
};

export type PictureOptions = {
  src: string;
  alt: string;
  className: string;
  sizes: string;
  position?: string;
  eager?: boolean;
  attrs?: string;
};

export function renderPicture(options: PictureOptions): string {
  const entry = IMAGE_MANIFEST[options.src];
  const styleAttr = options.position ? `style="object-position: ${options.position};"` : "";
  const loadingAttr = options.eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const extraAttrs = options.attrs ? ` ${options.attrs}` : "";

  if (!entry) {
    return `<img src="${options.src}" alt="${options.alt}" class="${options.className}" ${styleAttr} ${loadingAttr} decoding="async"${extraAttrs} />`;
  }

  return `
    <picture>
      <source
        type="image/webp"
        srcset="${entry.webp800} 800w, ${entry.webp1400} ${entry.width}w"
        sizes="${options.sizes}"
      />
      <img
        src="${entry.fallback}"
        width="${entry.width}"
        height="${entry.height}"
        alt="${options.alt}"
        class="${options.className}"
        ${styleAttr}
        ${loadingAttr}
        decoding="async"${extraAttrs}
      />
    </picture>
  `;
}

export function renderBrandLogo(variant: "dark" | "light", className: string): string {
  const src1x = variant === "dark" ? "/brand/logo-dark.webp" : "/brand/logo-light.webp";
  const src2x = variant === "dark" ? "/brand/logo-dark-2x.webp" : "/brand/logo-light-2x.webp";

  return `
    <picture>
      <source type="image/webp" srcset="${src1x} 1x, ${src2x} 2x" />
      <img
        src="/brand/logo.png"
        width="420"
        height="118"
        alt="Blocos Serezini"
        class="${className}"
        decoding="async"
      />
    </picture>
  `;
}
