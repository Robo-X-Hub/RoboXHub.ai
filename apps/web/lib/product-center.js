import { productCategories } from './product-catalog.js';
import { productSearchLabels, searchRank } from './search.js';

export const productFacets = {
  category: ['Development boards', 'Sensors', 'Actuators', 'Mobility bases'],
  platform: ['ROS 2', 'Arduino', 'MicroPython', 'Orbbec SDK v1', 'Orbbec SDK v2'],
  scenario: ['Mapping & navigation', 'Depth sensing', 'Grasping & manipulation', 'Control & debugging'],
};

const gemini2XlMetadata = { platform: 'Orbbec SDK v1', scenario: 'Depth sensing' };

const productCenterInfo = {
  'orbbec-gemini-2': {
    platform: 'Orbbec SDK v2',
    scenario: 'Depth sensing',
    specs: {
      'Depth range (unbinned mode)': '0.15–10 m',
      Interface: 'USB 3.0 Type-C (data and power)',
    },
    compatibility: 'Check the Gemini 2 firmware requirements for the chosen Orbbec SDK version. The quickstart uses Ubuntu and a USB 3.0 host connection.',
  },
  'orbbec-gemini-2xl': gemini2XlMetadata,
  'orbbec-gemini-2xl-poe': gemini2XlMetadata,
};

export function productCenterMetadata(sku) {
  return Object.hasOwn(productCenterInfo, sku) ? productCenterInfo[sku] : undefined;
}

function productPlatform({ sku, brand, platform }) {
  return platform ?? productCenterMetadata(sku)?.platform ?? (brand === 'Orbbec' ? 'Orbbec SDK v2' : undefined);
}

export function productSearchRank(query, product) {
  return searchRank(query, productSearchLabels(product), [product.summary, productPlatform(product), product.scenario,
    productCategories[product.category]?.name ?? product.category]);
}

export function productsForCenter(catalog) {
  return Object.entries(catalog).map(([sku, product]) => ({
    ...product,
    sku,
    category: 'Sensors',
    scenario: product.category === 'camera' ? 'Depth sensing' : 'Mapping & navigation',
    platform: productPlatform({ ...product, sku }),
    specs: product.depthRange ? { 'Depth range': product.depthRange }
      : { [productCategories[product.category].metric]: product.value + ' ' + product.unit },
    ...productCenterMetadata(sku),
  }));
}

export function readProductFilters(search) {
  const params = new URLSearchParams(search);
  const filters = { q: params.get('q')?.trim() ?? '', sort: params.get('sort') === 'name' ? 'name' : '' };
  for (const [key, options] of Object.entries(productFacets)) {
    const value = params.get(key);
    filters[key] = options.includes(value) ? value : '';
  }
  return filters;
}

export function filterCenterProducts(products, filters) {
  const matches = products.flatMap(product => {
    if (!Object.keys(productFacets).every(key => !filters[key] || filters[key] === product[key])) return [];
    const rank = productSearchRank(filters.q, product);
    return rank ? [{ product, rank }] : [];
  });
  return matches.sort((first, second) => filters.sort === 'name'
    ? first.product.name.localeCompare(second.product.name, 'en')
    : second.rank - first.rank).map(({ product }) => product);
}
