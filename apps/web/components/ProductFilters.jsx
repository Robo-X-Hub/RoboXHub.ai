import { useEffect, useState } from 'react';
import { filterProducts } from '../lib/filter-products.js';
import { productCategories } from '../lib/product-catalog.js';
import { productHref } from '../lib/site-paths.js';
import { productSearchRank } from '../lib/product-center.js';
import ProductCards from './ProductCards.jsx';

const productsForBuild = __ROBOXHUB_CATALOG__;

export default function ProductFilters() {
  const [category, setCategory] = useState('camera');
  const [brand, setBrand] = useState('');
  const [query, setQuery] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get('category');
    if (initialCategory === 'all' || Object.hasOwn(productCategories, initialCategory)) {
      setCategory(initialCategory);
    } else if (params.has('q') || params.has('brand')) {
      setCategory('all');
    }
    setBrand(params.get('brand') ?? '');
    setQuery(params.get('q') ?? '');
    setMin(params.get('min') ?? '');
    setMax(params.get('max') ?? '');
  }, []);

  const metric = Object.hasOwn(productCategories, category) ? productCategories[category] : null;
  const categoryProducts = metric
    ? filterProducts(productsForBuild, category, '', '')
    : category === 'all' ? Object.entries(productsForBuild) : [];
  const brands = new Set(categoryProducts.map(([, product]) => product.brand));
  const products = (metric ? filterProducts(productsForBuild, category, min, max, brand) : categoryProducts)
    .flatMap(([sku, product]) => {
      if (brand && product.brand !== brand) return [];
      const rank = productSearchRank(query, { ...product, sku });
      return rank ? [{ sku, product, rank }] : [];
    }).sort((first, second) => second.rank - first.rank).map(({ sku, product }) => [sku, product]);

  const resultCount = products.length;

  function updateFilters(changes) {
    const next = { category, brand, q: query, min, max, ...changes };
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(next)) {
      if (value !== '') url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
    setCategory(next.category);
    setBrand(next.brand);
    setQuery(next.q);
    setMin(next.min);
    setMax(next.max);
  }

  return (
    <>
      <div className="rx-product-filter">
        <div className="rx-product-controls">
          <label>
            Search products
            <input type="search" value={query} onChange={event => updateFilters({ q: event.target.value })} />
          </label>
          <label>
            Category
            <select value={category} onChange={event => updateFilters({ category: event.target.value, brand: '', min: '', max: '' })}>
              <option value="all">All categories</option>
              {Object.entries(productCategories).map(([id, item]) => (
                <option key={id} value={id}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            Brand
            <select value={brand} onChange={event => updateFilters({ brand: event.target.value })}>
              <option value="">All brands</option>
              {[...brands].map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {metric && <fieldset>
          <legend>{metric.metric}{category === 'camera' && ' (' + metric.unit + ')'}</legend>
          {category === 'camera' && <p>For a published maximum such as 20 m+, this filter uses 20 m. Check each model’s operating conditions before selecting a camera.</p>}
          <div className="rx-product-controls">
            <label>Minimum<input type="number" step={metric.step} value={min} onChange={event => updateFilters({ min: event.target.value })} /></label>
            <label>Maximum<input type="number" step={metric.step} value={max} onChange={event => updateFilters({ max: event.target.value })} /></label>
          </div>
        </fieldset>}
      </div>
      <p role="status">{resultCount ? 'Results: ' + resultCount : 'No products match these filters.'}</p>
      {products.length > 0 && <ProductCards products={products} productPath="/products/" />}
    </>
  );
}
