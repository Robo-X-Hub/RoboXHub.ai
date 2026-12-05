import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import wikiCards from '../data/wiki-cards.json' with { type: 'json' };
import { validateProductFile } from '../lib/validate-catalog.js';

const content = fileURLToPath(new URL('../../../content/', import.meta.url));
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hanText = /\p{Script=Han}/u;
const wikiTopics = new Set(wikiCards.map(card => card.topic));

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

export function loadWikiArticles(root = join(content, 'en', 'wiki')) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).flatMap(entry => {
    if (!entry.isFile() || !/^index\.mdx?$/.test(entry.name) || entry.parentPath === root) return [];
    const segments = relative(root, entry.parentPath).split(/[\\/]/);
    if (!segments.every(segment => slug.test(segment)) || segments.includes('assets')) return [];
    const path = join(entry.parentPath, entry.name);
    const source = readFileSync(path, 'utf8');
    const metadata = parse(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source)?.[1] ?? '');
    const { title, description, lang, topic, products = [], tags = [] } = metadata ?? {};
    if (typeof title !== 'string' || typeof description !== 'string' || lang !== 'en' || hanText.test(source) ||
        !Array.isArray(products) || !products.every(product => typeof product === 'string' && slug.test(product)) ||
        !Array.isArray(tags) || !tags.every(tag => typeof tag === 'string' && tag.trim())) {
      throw new Error(`${path}: public Wiki needs English text, title, description, lang: en, and valid product and tag lists`);
    }
    if (!wikiTopics.has(topic)) {
      throw new Error(`${path}: topic must match an existing Wiki topic: ${[...wikiTopics].join(', ')}`);
    }
    const articlePath = segments.join('/');
    return [{ kind: 'wiki', id: 'published-' + articlePath.replaceAll('/', '-'), title, summary: description,
      topic, products, tags, href: `/wiki/${articlePath}/index.html` }];
  }).sort((a, b) => a.title.localeCompare(b.title, 'en'));
}
