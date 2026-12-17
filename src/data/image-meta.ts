export type ResponsiveImageEntry = {
  fallback: string;
  webp480: string;
  webp800: string;
  webp1400: string;
  width: number;
  height: number;
};

function makeImageEntry(fallback: string, width: number, height: number): ResponsiveImageEntry {
  const base = fallback.replace(/\.jpeg$/i, "");
  return {
    fallback,
    webp480: `${base}-480.webp`,
    webp800: `${base}-800.webp`,
    webp1400: `${base}-1400.webp`,
    width,
    height,
  };
}

export const IMAGE_MANIFEST: Record<string, ResponsiveImageEntry> = {
  "/photos/patio-fabrica.jpeg": makeImageEntry("/photos/patio-fabrica.jpeg", 1200, 1600),
  "/photos/fachada-fabrica.jpeg": makeImageEntry("/photos/fachada-fabrica.jpeg", 1400, 1050),
  "/photos/caminhao-entrega.jpeg": makeImageEntry("/photos/caminhao-entrega.jpeg", 900, 1600),
  "/photos/products/bloco-vedacao-9-close.jpeg": makeImageEntry("/photos/products/bloco-vedacao-9-close.jpeg", 960, 1280),
  "/photos/products/bloco-vedacao-9-chao.jpeg": makeImageEntry("/photos/products/bloco-vedacao-9-chao.jpeg", 960, 1280),
  "/photos/products/bloco-vedacao-14-close.jpeg": makeImageEntry("/photos/products/bloco-vedacao-14-close.jpeg", 960, 1280),
  "/photos/products/bloco-vedacao-14-chao.jpeg": makeImageEntry("/photos/products/bloco-vedacao-14-chao.jpeg", 960, 1280),
  "/photos/products/bloco-vedacao-19-close.jpeg": makeImageEntry("/photos/products/bloco-vedacao-19-close.jpeg", 960, 1280),
  "/photos/products/bloco-vedacao-19-chao.jpeg": makeImageEntry("/photos/products/bloco-vedacao-19-chao.jpeg", 960, 1280),
  "/photos/products/bloco-estrutural-12-close.jpeg": makeImageEntry("/photos/products/bloco-estrutural-12-close.jpeg", 1200, 1600),
  "/photos/products/bloco-estrutural-14-close.jpeg": makeImageEntry("/photos/products/bloco-estrutural-14-close.jpeg", 960, 1280),
  "/photos/products/bloco-estrutural-19-close.jpeg": makeImageEntry("/photos/products/bloco-estrutural-19-close.jpeg", 1200, 1600),
  "/photos/products/bloco-estrutural-19-chao.jpeg": makeImageEntry("/photos/products/bloco-estrutural-19-chao.jpeg", 1200, 1600),
  "/photos/products/canaleta-14-close.jpeg": makeImageEntry("/photos/products/canaleta-14-close.jpeg", 960, 1280),
  "/photos/products/canaleta-19-close.jpeg": makeImageEntry("/photos/products/canaleta-19-close.jpeg", 960, 1280),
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
        srcset="${entry.webp480} 480w, ${entry.webp800} 800w, ${entry.webp1400} ${entry.width}w"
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
