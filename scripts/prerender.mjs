import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
const TEMP_SSR_DIR = path.join(ROOT, ".ssg-temp");

const STATIC_ROUTES = [
  "/",
  "/galeria",
  "/calculadora-de-blocos",
  "/bloco-de-vedacao",
  "/bloco-estrutural",
  "/canaleta-de-concreto",
];

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function updateJsonLdForRoute(html, meta, siteUrl) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) {
    return html;
  }

  const ld = JSON.parse(match[1]);
  if (!Array.isArray(ld["@graph"])) {
    return html;
  }

  const isHome = meta.canonicalPath === "/";
  // Keep FAQPage only on the homepage where the FAQ visibly renders
  let graph = isHome
    ? ld["@graph"]
    : ld["@graph"].filter((node) => node["@type"] !== "FAQPage");

  // Add route-specific BreadcrumbList on dedicated subpages
  if (!isHome && Array.isArray(meta.breadcrumbs) && meta.breadcrumbs.length > 0) {
    graph = [
      ...graph,
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}${meta.canonicalPath}#breadcrumb`,
        itemListElement: meta.breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.path === "/" ? `${siteUrl}/` : `${siteUrl}${crumb.path}`,
        })),
      },
    ];
  }

  const updated = JSON.stringify({ ...ld, "@graph": graph });
  return html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${updated}</script>`,
  );
}

function applyMetaToHtml(template, meta, siteUrl, appHtml) {
  const isHome = meta.canonicalPath === "/";
  const canonicalUrl = isHome ? `${siteUrl}/` : `${siteUrl}${meta.canonicalPath}`;
  const ogImageUrl = `${siteUrl}${meta.ogImage ?? "/photos/patio-fabrica.jpeg"}`;
  const ogImageAlt =
    meta.ogImageAlt ?? "Pátio de produção da fábrica Blocos Serezini em Cachoeiro de Itapemirim - ES";
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeOgAlt = escapeHtmlAttr(ogImageAlt);

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${ogImageUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"[\s\S]*?\/>/,
    `<meta property="og:image:alt" content="${safeOgAlt}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${ogImageUrl}" />`,
  );

  // Remove homepage Hero image preload on non-home subpages to avoid unused preload overhead
  if (!isHome) {
    html = html.replace(/\s*<link\s+rel="preload"\s+as="image"[\s\S]*?\/>\s*/g, "\n");
  }

  html = updateJsonLdForRoute(html, meta, siteUrl);
  html = html.replace('<div id="app"></div>', `<div id="app">${appHtml}</div>`);
  return html;
}

async function run() {
  const templatePath = path.join(DIST_DIR, "index.html");
  const template = await fs.readFile(templatePath, "utf8");

  await build({
    configFile: false,
    logLevel: "silent",
    build: {
      ssr: path.join(ROOT, "src/entry-ssg.ts"),
      outDir: TEMP_SSR_DIR,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          entryFileNames: "entry-ssg.mjs",
        },
      },
    },
  });

  const entryUrl = pathToFileURL(path.join(TEMP_SSR_DIR, "entry-ssg.mjs")).href;
  const { renderAppShell, ROUTE_META, SITE_URL } = await import(entryUrl);

  for (const route of STATIC_ROUTES) {
    const meta = ROUTE_META[route];
    if (!meta) {
      throw new Error(`Metadados não encontrados para a rota estática ${route}`);
    }

    const appHtml = renderAppShell(meta.pageView);
    const fullHtml = applyMetaToHtml(template, meta, SITE_URL, appHtml);

    if (route === "/") {
      await fs.writeFile(templatePath, fullHtml, "utf8");
    } else {
      const routeDir = path.join(DIST_DIR, route.replace(/^\//, ""));
      await fs.mkdir(routeDir, { recursive: true });
      await fs.writeFile(path.join(routeDir, "index.html"), fullHtml, "utf8");
    }

    console.log(`SSG prerendered: ${route} (${(Buffer.byteLength(fullHtml) / 1024).toFixed(1)} kB)`);
  }

  await fs.rm(TEMP_SSR_DIR, { recursive: true, force: true });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
