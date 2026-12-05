import { useEffect, useRef, useState } from 'react';
import { filterCenterProducts, productFacets, productsForCenter, readProductFilters } from '../lib/product-center.js';
import { productHref, publicArticles } from '../lib/site-paths.js';
import './product-center.css';

const products = productsForCenter(__ROBOXHUB_CATALOG__);

const facetLabels = {
  category: ['Category', 'All categories'],
  platform: ['Development platform', 'All platforms'],
  scenario: ['Use case', 'All use cases'],
};

const defaults = readProductFilters('');

function CardSpecs({ specs }) {
  return (
    <dl className="rx-center-specs">
      {Object.entries(specs).map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

function ProductPreview({ dialog, product, onClose }) {
  const resources = new Map(product?.resources?.map(({ url, label }) => [url, label]));
  if (product) {
    for (const article of publicArticles.filter(item => item.products.includes(product.sku))) {
      resources.set(article.href, article.title);
    }
  }

  return (
    <dialog ref={dialog} className="rx-center-dialog" aria-labelledby="rx-product-preview-title" onClose={onClose}>
      {product && <>
        <h2 id="rx-product-preview-title">{product.name}</h2>
        {product.model && <p>{product.model}</p>}
        {product.demo && <p>Fictional demo</p>}
        {product.summary && <p>{product.summary}</p>}
        <CardSpecs specs={product.specs} />
        <dl className="rx-center-specs">
          <div><dt>Category</dt><dd>{product.category}</dd></div>
          {product.platform && <div><dt>Development platform</dt><dd>{product.platform}</dd></div>}
          {product.scenario && <div><dt>Use case</dt><dd>{product.scenario}</dd></div>}
        </dl>
        {product.compatibility && <>
          <h3>Compatibility</h3>
          <p>{product.compatibility}</p>
        </>}
        {(product.guide || resources.size > 0) && (
          <details>
            <summary>View related materials</summary>
            {product.guide && <p>{product.guide}</p>}
            {resources.size > 0 && (
              <ul>{[...resources].map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
            )}
          </details>
        )}
        <div className="rx-center-actions">
          <button type="button" data-back-to-list="" onClick={() => dialog.current.close()}>Back to list</button>
          <a href={productHref(product.sku)} onClick={() => dialog.current.close()}>Open full details</a>
        </div>
      </>}
    </dialog>
  );
}

export default function ProductCenter() {
  const [filters, setFilters] = useState(defaults);
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(null);
  const dialog = useRef(null);
  const activeCard = useRef(null);
  const keywordInput = useRef(null);

  useEffect(() => {
    function readLocation() {
      const next = readProductFilters(window.location.search);
      setFilters(next);
      setQuery(next.q);
    }
    readLocation();
    window.addEventListener('popstate', readLocation);
    return () => window.removeEventListener('popstate', readLocation);
  }, []);

  useEffect(() => {
    if (!preview) return;
    dialog.current.showModal();
    dialog.current.querySelector('[data-back-to-list]')?.focus({ preventScroll: true });
  }, [preview]);

  function updateFilters(next) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(next)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
    setFilters(next);
  }

  function clearKeywords() {
    setQuery('');
    updateFilters({ ...filters, q: '' });
    keywordInput.current?.focus();
  }

  function reset() {
    setQuery('');
    updateFilters(defaults);
    keywordInput.current?.focus();
  }

  const matches = filterCenterProducts(products, filters);
  const canReset = Boolean(query || Object.values(filters).some(Boolean));

  return (
    <section className="rx-product-center" aria-label="Product browser">
      <form className="rx-center-filters" aria-label="Filter products" onSubmit={event => {
        event.preventDefault();
        updateFilters({ ...filters, q: query.trim() });
      }}>
        <div className="rx-center-search">
          <label>
            Search products
            <input ref={keywordInput} type="search" placeholder="Name, model or description" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <button className="rx-center-primary" type="submit">Search</button>
          {(query || filters.q) && <button type="button" onClick={clearKeywords}>Clear keywords</button>}
        </div>
        <div className="rx-center-facets">
          {Object.entries(productFacets).map(([key, options]) => (
            <label key={key}>
              {facetLabels[key][0]}
              <select value={filters[key]} onChange={event => updateFilters({ ...filters, [key]: event.target.value })}>
                <option value="">{facetLabels[key][1]}</option>
                {options.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
          ))}
          <button type="button" onClick={reset} disabled={!canReset}>Reset filters</button>
        </div>
      </form>
      <div className="rx-center-toolbar">
        <p role="status">{matches.length === 1 ? '1 product' : matches.length + ' products'}</p>
        <label>
          Sort by
          <select value={filters.sort} onChange={event => updateFilters({ ...filters, sort: event.target.value })}>
            <option value="">{filters.q ? 'Best match' : 'Recommended order'}</option>
            <option value="name">Product name</option>
          </select>
        </label>
      </div>
      {matches.length ? (
        <ul className="rx-center-product-grid" role="list">
          {matches.map(product => (
            <li key={product.sku}>
              <article className="rx-center-card">
                {product.image && <img className="rx-hardware-photo" src={product.image} alt={product.name} loading="lazy" width="500" height="250" />}
                <div className="rx-center-card-body">
                  <p className="rx-center-category">{product.category}</p>
                  <h2>{product.name}</h2>
                  <p className="rx-center-model">{[product.model, product.demo && 'Fictional demo'].filter(Boolean).join(' · ')}</p>
                  {product.summary && <p>{product.summary}</p>}
                  <CardSpecs specs={product.specs} />
                  <button className="rx-center-primary" type="button" aria-haspopup="dialog" aria-label={'View details: ' + product.name} onClick={event => {
                    activeCard.current = event.currentTarget;
                    setPreview(product);
                  }}>View details <span aria-hidden="true">→</span></button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rx-center-empty">
          <p>No products match your search.</p>
          <button type="button" onClick={reset}>Clear filters</button>
        </div>
      )}
      <ProductPreview dialog={dialog} product={preview} onClose={() => {
        setPreview(null);
        activeCard.current?.focus({ preventScroll: true });
      }} />
    </section>
  );
}
