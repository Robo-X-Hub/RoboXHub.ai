import { defineConfig } from '@rspress/core';
import { fileURLToPath } from 'node:url';
import { loadCatalog, loadProjectArticles, loadWikiArticles } from './src/public-content.js';
import { wikiSubmissionChecks } from './src/wiki-submission-checks.ts';
import { depthMaskPlayerScript } from './lib/depth-mask-player.js';

const app = fileURLToPath(new URL('./', import.meta.url));
const root = fileURLToPath(new URL('../../content/en/', import.meta.url));
const catalog = loadCatalog();
const coverAssets = new Map<string, string>();
const wikiText = Object.create(null);
const wiki = loadWikiArticles(undefined, coverAssets).map(({ productImage, body, ...article }) => {
  wikiText[article.href] = body;
  const product = catalog[article.products[0]];
  if (product && productImage) product.image ??= productImage;
  return article;
});
const projects = loadProjectArticles(root, coverAssets);
const siteOrigin = 'https://roboxhub.ai';
const preview = process.env.ROBOXHUB_PREVIEW === '1';
const filteredSearchScript = '<script id="roboxhub-filtered-search">if (/[?&](q|brand|product|topic)=/.test(location.search)) document.documentElement.setAttribute("data-rx-filtered-search", "");</script>';

export default defineConfig({
  root,
  themeDir: app + 'theme',
  globalStyles: app + 'components/home.css',
  title: 'RoboXHub',
  logo: '/images/brand/roboxhub-logo.png',
  icon: '/favicon.svg',
  lang: 'en',
  search: false,
  siteOrigin,
  sitemap: !preview,
  llms: false,
  route: { cleanUrls: false, exclude: ['**/assets/**/*', '**/_drafts/**/*'] },
  head: [
    ...(preview ? ['<meta name="robots" content="noindex, nofollow">'] : []),
    ({ routePath }: { routePath: string }) => /^\/(search|wiki\/browse)(\.html)?$/.test(routePath) ? filteredSearchScript : undefined,
    `<script id="roboxhub-depth-mask-player">${depthMaskPlayerScript}</script>`,
  ],
  themeConfig: {
    fallbackHeadingTitle: false,
    nav: [
      { text: 'Home', link: '/index.html' },
      { text: 'Hardware', link: '/products/index.html', activeMatch: '^/products/(?!brands/)' },
      { text: 'Brands', link: '/products/brands/index.html', activeMatch: '^/products/brands/' },
      { text: 'Wiki', link: '/wiki/index.html', activeMatch: '^/wiki/' },
      { text: 'Projects', link: 'https://forum.roboxhub.ai/', activeMatch: '^/projects/' },
      { text: 'Search', link: '/search.html' },
    ],
  },
  plugins: [wikiSubmissionChecks(root), {
    name: 'published-product-pages',
    addPages: () => Object.entries(catalog).map(([sku, product]) => ({
      routePath: '/products/' + sku,
      content: `---\ntitle: ${JSON.stringify(product.name)}\ndescription: ${JSON.stringify(product.summary || product.name)}\npageType: doc-wide\nsidebar: false\noutline: false\n---\n\nimport CatalogProduct from '@site/components/CatalogProduct.jsx';\n\n<CatalogProduct sku={${JSON.stringify(sku)}} />`,
    })),
  }],
  builderConfig: {
    plugins: [{
      name: 'roboxhub-robots',
      setup(api) {
        api.processAssets({ stage: 'additional', environments: ['web'] }, ({ compilation, sources }) => {
          const policy = preview ? 'Disallow: /\n' : `Allow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`;
          compilation.emitAsset('robots.txt', new sources.RawSource('User-agent: *\n' + policy));
        });
      },
    }],
    resolve: { alias: { '@site': app } },
    output: { copy: [...coverAssets].map(([url, from]) => ({ from, to: decodeURIComponent(url.slice(1)) })) },
    source: { define: {
      __ROBOXHUB_CATALOG__: JSON.stringify(catalog),
      __ROBOXHUB_WIKI_ARTICLES__: JSON.stringify(wiki),
      __ROBOXHUB_WIKI_TEXT__: JSON.stringify(wikiText),
      __ROBOXHUB_PROJECT_ARTICLES__: JSON.stringify(projects),
    } },
  },
});
