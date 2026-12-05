import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { parse } from 'yaml';
import officialProjects from '../data/official-projects.json' with { type: 'json' };
import wikiCards from '../data/wiki-cards.json' with { type: 'json' };
import { validateProductFile } from '../lib/validate-catalog.js';

const content = fileURLToPath(new URL('../../../content/', import.meta.url));
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hanText = /\p{Script=Han}/u;
const wikiTopics = new Set(wikiCards.map(card => card.topic));
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
const imageExtension = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

function* markdownNodes(node) {
  yield node;
  for (const child of node.children ?? []) yield* markdownNodes(child);
}

function articleCover(source, cover, stem, path, publicRoot, coverAssets, saveFirst = false) {
  function resolveImage(value) {
    const relativeAsset = typeof value === 'string' && value.startsWith('./assets/');
    const publicImage = typeof value === 'string' && value.startsWith('/images/');
    if ((!relativeAsset && !publicImage) || !imageExtension.test(value)) return undefined;

    const base = relativeAsset ? dirname(path) : publicRoot;
    const directory = resolve(base, relativeAsset ? 'assets' : 'images');
    const file = resolve(base, relativeAsset ? value : value.slice(1));
    const within = relative(directory, file);
    if (!within || isAbsolute(within) || within.startsWith('..') || !statSync(file, { throwIfNoEntry: false })?.isFile()) return undefined;
    const realWithin = relative(realpathSync(base), realpathSync(file));
    if (isAbsolute(realWithin) || realWithin.startsWith('..')) return undefined;
    if (publicImage) return value;

    const target = '/images/article-covers/' + stem + '/' + within.split(/[\\/]/).map(encodeURIComponent).join('/');
    coverAssets.set(target, file);
    return target;
  }

  const image = cover === undefined ? undefined : resolveImage(cover);
  if (cover !== undefined && !image) throw new Error(`${path}: cover must name an existing image in ./assets/ or /images/`);
  if (image && !saveFirst) return { image };

  const nodes = [...markdownNodes(fromMarkdown(source.replace(frontmatter, '')))];
  const definitions = new Map(nodes.filter(node => node.type === 'definition').map(node => [node.identifier, node.url]));
  const first = nodes.find(node => node.type === 'image' || node.type === 'imageReference');
  const firstImage = resolveImage(first?.url ?? definitions.get(first?.identifier));
  return { image: image ?? firstImage, firstImage };
}

export function loadCatalog(root = join(content, 'products')) {
  const products = [];
  const seen = new Set();
  for (const brand of readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory() && slug.test(entry.name))) {
    const brandDir = join(root, brand.name);
    for (const model of readdirSync(brandDir, { withFileTypes: true }).filter(entry => entry.isDirectory() && slug.test(entry.name))) {
      const path = join(brandDir, model.name, 'product.yaml');
      const record = parse(readFileSync(path, 'utf8'));
      if (record?.status === 'draft') continue;
      const { id, status, sources, ...data } = record ?? {};
      if (status !== 'published' || id !== `${brand.name}/${model.name}`) {
        throw new Error(`${path}: expected a matching id and draft or published status`);
      }
      const { sku, product } = validateProductFile(JSON.stringify({ ...data, public: true }), `${data.sku}.json`);
      if (seen.has(sku) || hanText.test(JSON.stringify(product))) throw new Error(`${path}: duplicate SKU or non-English public copy`);
      seen.add(sku);
      products.push([sku, product]);
    }
  }
  return Object.fromEntries(products.sort(([a], [b]) => a.localeCompare(b)));
}

export function loadWikiArticles(root = join(content, 'en', 'wiki'), coverAssets = new Map()) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).flatMap(entry => {
    if (!entry.isFile() || !/^index\.mdx?$/.test(entry.name) || entry.parentPath === root) return [];
    const segments = relative(root, entry.parentPath).split(/[\\/]/);
    if (!segments.every(segment => slug.test(segment)) || segments.includes('assets')) return [];
    const path = join(entry.parentPath, entry.name);
    const source = readFileSync(path, 'utf8');
    const metadata = parse(frontmatter.exec(source)?.[1] ?? '');
    const { title, description, lang, topic, products = [], tags = [], cover } = metadata ?? {};
    if (typeof title !== 'string' || typeof description !== 'string' || lang !== 'en' || hanText.test(source) ||
        !Array.isArray(products) || !products.every(product => typeof product === 'string' && slug.test(product)) ||
        !Array.isArray(tags) || !tags.every(tag => typeof tag === 'string' && tag.trim())) {
      throw new Error(`${path}: public Wiki needs English text, title, description, lang: en, and valid product and tag lists`);
    }
    if (!wikiTopics.has(topic)) {
      throw new Error(`${path}: topic must match an existing Wiki topic: ${[...wikiTopics].join(', ')}`);
    }
    const articlePath = segments.join('/');
    const body = [...markdownNodes(fromMarkdown(source.replace(frontmatter, '')))]
      .flatMap(node => ['text', 'code', 'inlineCode'].includes(node.type) ? [node.value]
        : node.type === 'html' ? [node.value.replace(/<!--[^]*?-->/g, '').replace(/<[^>]*>/g, ' ')] : [])
      .join(' ').replace(/\s+/g, ' ').trim();
    const isProductArticle = products.length === 1 && products[0] === articlePath;
    const { image, firstImage } = articleCover(source, cover, `wiki/${articlePath}`, path,
      join(root, '..', 'public'), coverAssets, isProductArticle);
    return [{ kind: 'wiki', id: 'published-' + articlePath.replaceAll('/', '-'), title, summary: description,
      topic, products, tags, image, body, productImage: isProductArticle ? firstImage : undefined, href: `/wiki/${articlePath}/index.html` }];
  }).sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

export function loadProjectArticles(root, coverAssets) {
  return officialProjects.map(project => {
    const path = join(root, 'projects', project.slug + '.mdx');
    const source = readFileSync(path, 'utf8');
    const { cover } = parse(frontmatter.exec(source)?.[1] ?? '') ?? {};
    const { image } = articleCover(source, cover, `projects/${project.slug}`, path, join(root, 'public'), coverAssets);
    return { ...project, image, kind: 'project', category: 'Edge AI', href: `/projects/${project.slug}.html` };
  });
}
