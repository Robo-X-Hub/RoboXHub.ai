import { useEffect, useState } from 'react';
import { publicArticles as articles, findArticles, productHref, wikiTopicLabel } from '../lib/site-paths.js';
import { productSearchRank } from '../lib/product-center.js';
const hardware = Object.fromEntries(Object.entries(
  __ROBOXHUB_CATALOG__
).filter(([, product]) => !product.demo));
const searchableArticles = articles.map(article => ({ ...article, body: __ROBOXHUB_WIKI_TEXT__[article.href] }));

const searchPaths = {
  all: '/search.html',
  wiki: '/wiki/browse.html',
  project: 'https://forum.roboxhub.ai/',
};

const hardwareInArticles = Object.entries(hardware).filter(([sku]) =>
  articles.some(article => article.kind === 'wiki' && article.products.includes(sku)));

function Filter({ name, label, options, value }) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value ?? ''}>
        <option value="">All</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}

function Results({ title, items }) {
  if (!items.length) return null;
  return (
    <section className="rx-section">
      <h2>{title}</h2>
      <ul>
        {items.map(({ href, title, summary, image }) => (
          <li key={href}>
            <a className="rx-search-result-link" href={href}>
              {image && <img className="rx-search-thumbnail" src={image} alt="" loading="lazy" width="128" height="72" />}
              {title}
            </a>
            {summary && <span>{summary}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ContentResults({ kind = 'all' }) {
  const [queryFilters, setQueryFilters] = useState(null);
  useEffect(() => {
    setQueryFilters(Object.fromEntries(new URLSearchParams(window.location.search)));
  }, []);

  const filters = queryFilters ?? {};
  const keyword = filters.q ?? '';
  const matchingArticles = kind === 'all'
    ? findArticles(null, { q: keyword }, hardware, searchableArticles)
    : findArticles(kind, filters, hardware, searchableArticles);
  const products = kind === 'all' ? Object.entries(hardware).flatMap(([sku, item]) => {
    const rank = productSearchRank(keyword, { ...item, sku });
    return rank ? [{ href: productHref(sku), title: item.name, summary: item.brand, image: item.image, rank }] : [];
  }).sort((first, second) => second.rank - first.rank) : [];
  const groups = [
    { title: 'Products', items: products },
    { title: 'Wiki articles', items: matchingArticles.filter(item => item.kind === 'wiki' && !item.summaryOnly) },
    { title: 'Wiki summaries', items: matchingArticles.filter(item => item.kind === 'wiki' && item.summaryOnly) },
    { title: 'Projects', items: matchingArticles.filter(item => item.kind === 'project') },
  ].sort((first, second) => (second.items[0]?.rank ?? 0) - (first.items[0]?.rank ?? 0));
  const options = values => [...new Set(values)].map(value => [value, value]);
  const action = searchPaths[kind];

  return (
    <>
      {!queryFilters && <p className="rx-search-pending" role="status">Loading search results…</p>}
      <div className="rx-search-results" data-query-ready={queryFilters ? '' : undefined}>
        <form action={action} className="rx-path-form" role="search" key={JSON.stringify(filters)}>
          <label>Search<input type="search" name="q" defaultValue={filters.q ?? ''} /></label>
          {kind === 'wiki' && <>
            <Filter name="brand" label="Brand" options={options(hardwareInArticles.map(([, item]) => item.brand))} value={filters.brand} />
            <Filter name="product" label="Product" options={hardwareInArticles.map(([sku, item]) => [sku, item.name])} value={filters.product} />
            <Filter name="topic" label="Technical topic" options={options(articles.filter(item => item.kind === 'wiki' && item.topic).map(item => item.topic))} value={wikiTopicLabel(filters.topic)} />
          </>}
          {kind === 'project' &&
            <Filter name="category" label="Category" options={options(articles.filter(item => item.category).map(item => item.category))} value={filters.category} />}
          <button type="submit">Search</button>
          {Object.values(filters).some(Boolean) && <a href={action}>Clear</a>}
        </form>
        {groups.map(({ title, items }) => <Results key={title} title={title} items={items} />)}
        {!products.length && !matchingArticles.length && (
          <p role="status">No results match your search. Try a model number or a shorter topic, or <a href={action}>browse all results</a>.</p>
        )}
      </div>
    </>
  );
}
