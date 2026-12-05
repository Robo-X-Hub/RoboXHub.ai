import { articles } from '../lib/site-paths.js';
import './products.css';

export default function ProductDetail({ sku, name, notice, artCategory, image, media, specs = {}, resources = [], relatedArticles = articles, children }) {
  const related = sku ? relatedArticles.filter(article => article.products.includes(sku)) : [];
  const developmentGuides = related.filter(article => article.kind === 'wiki');
  const applicationExamples = related.filter(article => article.kind === 'project');
  const otherResources = resources.filter(([, url]) => !related.some(article => article.href === url));
  return (
    <div className="rx-product-detail">
      {name && <h1>{name}</h1>}
      {notice && <p className="rx-product-notice">{notice}</p>}
      <div className="rx-product-overview">
        {image ? <div><img className="rx-hardware-photo" src={image} alt={name} width="500" height="250" />{media}</div>
          : media || (artCategory && <div className="rx-device-art" data-device={artCategory} aria-hidden="true" />)}
        <section>
          {children}
          <h2>Specifications</h2>
          {Object.keys(specs).length ? (
            <dl className="rx-product-specs">
              {Object.entries(specs).map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          ) : <p>No technical specifications are available.</p>}
        </section>
      </div>
      {developmentGuides.length > 0 && (
        <section>
          <h2>Development guides</h2>
          <ul>{developmentGuides.map(({ title, href }) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
        </section>
      )}
      {applicationExamples.length > 0 && (
        <section>
          <h2>Application examples</h2>
          <ul>{applicationExamples.map(({ title, href }) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
        </section>
      )}
      {otherResources.length > 0 && (
        <section>
          <h2>Product resources</h2>
          <ul>
            {otherResources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}
          </ul>
        </section>
      )}
      <nav className="rx-product-links" aria-label="Explore RoboXHub">
        <a href="./catalog.html">Back to products</a>
        <a href="../wiki/index.html">Browse the Wiki</a>
        <a href="https://forum.roboxhub.ai/">Browse projects</a>
      </nav>
    </div>
  );
}
