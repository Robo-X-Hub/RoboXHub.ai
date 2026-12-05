import { productCategories } from './product-catalog.js';

const reservedSkus = new Set(['index', 'catalog', 'brands', 'demobench-r1', 'robox-demo-001']);
const required = ['sku', 'public', 'name', 'brand', 'category', 'value', 'unit'];
const optional = ['demo', 'model', 'summary', 'resources', 'image', 'depthRange'];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const siteResourcePattern = /^\/(?:wiki|projects)\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/;

function isSingleLineText(value) {
  return typeof value === 'string' && value.trim() !== '' && value === value.trim() && !/[\u0000-\u001f\u007f\u0085\u2028\u2029]/u.test(value);
}

function isResourceUrl(value) {
  if (!isSingleLineText(value) || value.includes('\\')) return false;
  if (siteResourcePattern.test(value)) return !value.startsWith('/wiki/review/');
  const url = URL.parse(value);
  return value.startsWith('https://') && url?.protocol === 'https:' && !url.username && !url.password;
}

/**
 * Validate a product JSON file before it can enter the public catalog.
 */
export function validateProductFile(source, filename = 'data/products/demo-depth-camera.json') {
  const fail = message => { throw new Error(filename + ': ' + message); };
  const basename = filename.replace(/\\/g, '/').split('/').pop() ?? '';
  if (!basename.endsWith('.json')) fail('expected a .json product file');
  const fileSlug = basename.slice(0, -'.json'.length);
  if (!slugPattern.test(fileSlug)) fail('filename must match <sku>.json using lowercase letters, digits, and hyphens');

  let product;
  try {
    product = JSON.parse(source);
  } catch (error) {
    const location = /line \d+ column \d+/.exec(error.message)?.[0];
    fail('invalid JSON' + (location ? ' (' + location + ')' : ''));
  }

  // JSON.parse discards duplicate keys, so check key tokens in the original text.
  const objects = [];
  for (const token of source.matchAll(/("(?:\\.|[^"\\])*")\s*(:)?|[{}]/g)) {
    if (token[0] === '{') objects.push(new Set());
    else if (token[0] === '}') objects.pop();
    else if (token[2]) {
      const key = JSON.parse(token[1]);
      const keys = objects.at(-1);
      if (keys.has(key)) fail('duplicate key "' + key + '" at line ' + source.slice(0, token.index).split('\n').length);
      keys.add(key);
    }
  }

  if (!product || typeof product !== 'object' || Array.isArray(product)) fail('expected a product object');
  if (!Object.hasOwn(product, 'sku')) fail(fileSlug + '.sku: required');
  if (typeof product.sku !== 'string' || !product.sku) fail(fileSlug + '.sku: expected a non-empty string');
  if (product.sku !== fileSlug) fail(product.sku + '.sku: must match filename "' + fileSlug + '.json"');
  if (reservedSkus.has(product.sku)) fail(product.sku + ': reserved product route');

  const invalid = (field, message) => fail(product.sku + '.' + field + ': ' + message);
  for (const field of required) if (!Object.hasOwn(product, field)) invalid(field, 'required');
  for (const field of Object.keys(product)) {
    if (!required.includes(field) && !optional.includes(field)) invalid(field, 'unknown public product field');
  }
  if (product.public !== true) invalid('public', 'expected true for an approved public product');
  if (Object.hasOwn(product, 'demo') && typeof product.demo !== 'boolean') invalid('demo', 'expected a boolean');
  for (const field of ['name', 'brand', 'model', 'summary', 'depthRange']) {
    if (Object.hasOwn(product, field) && !isSingleLineText(product[field])) invalid(field, 'expected non-empty single-line text');
  }
  if (Object.hasOwn(product, 'image') && (!isResourceUrl(product.image) || !product.image.startsWith('https://'))) {
    invalid('image', 'expected a public HTTPS image URL');
  }
  if (typeof product.category !== 'string' || !Object.hasOwn(productCategories, product.category)) {
    invalid('category', 'expected one of ' + Object.keys(productCategories).join(', '));
  }
  const { unit, maximum, step } = productCategories[product.category];
  if (product.unit !== unit) invalid('unit', 'expected ' + unit);
  if (!Number.isFinite(product.value) || product.value <= 0 || product.value > maximum ||
      (step === '1' && !Number.isSafeInteger(product.value))) {
    const range = step === '1' ? 'an integer from 1 to ' : 'a number greater than 0 and at most ';
    invalid('value', 'expected ' + range + maximum + ' ' + unit);
  }
  if (Object.hasOwn(product, 'resources')) {
    if (!Array.isArray(product.resources)) invalid('resources', 'expected a list of links');
    const urls = new Set();
    for (const [index, link] of product.resources.entries()) {
      if (!link || typeof link !== 'object' || Object.keys(link).length !== 2 ||
          !Object.hasOwn(link, 'label') || !Object.hasOwn(link, 'url') ||
          !isSingleLineText(link.label) || !isResourceUrl(link.url) || urls.has(link.url)) {
        invalid('resources[' + index + ']', 'expected a label and a unique HTTPS or public Wiki/Projects URL');
      }
      urls.add(link.url);
    }
  }

  const details = { ...product };
  delete details.sku;
  delete details.public;
  return { sku: product.sku, product: details };
}
