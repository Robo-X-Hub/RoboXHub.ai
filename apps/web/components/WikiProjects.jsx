import { useEffect, useState } from 'react';
import wikiCards from '../data/wiki-cards.json';
import wikiLanding from '../data/wiki-landing.json';
import { articles, productHref } from '../lib/site-paths.js';
import SensingDiagram from './SensingDiagram.jsx';
import './wiki.css';

const catalog = __ROBOXHUB_CATALOG__;
const wikiProductReturnKey = 'roboxhub-wiki-product-return:';

const topicDiagrams = {
  'team-wiki-1': 'comparison',
  'team-wiki-2': 'power',
  'team-wiki-18': 'ros',
  'team-wiki-50': 'python',
  'team-wiki-51': 'opencv',
};

function ExternalResourceLink({ url, children }) {
  return url ? <a href={url}>{children}</a> : null;
}


function WikiCard({ id, href, title, summary, image, topic, products }) {
  const productLinks = [...new Set(products)].filter(sku => Object.hasOwn(catalog, sku) && !catalog[sku].demo);
  const cardHref = productLinks.length ? undefined : href;
  const Card = cardHref ? 'a' : 'article';
  const diagram = topicDiagrams[id];
  return (
    <Card id={id} className={image ? 'rx-wiki-card' : 'rx-wiki-card rx-wiki-card-text'} href={cardHref || undefined} tabIndex={cardHref ? undefined : -1}>
      {image && <img src={image} alt="" loading="lazy" width="500" height="250" />}
      <div>
        <span className="rx-wiki-topic">{topic}</span>
        {!href && <p>Wiki summary</p>}
        <h3>{title}</h3>
        {summary && <p>{summary}</p>}
        {diagram && <SensingDiagram kind={diagram} />}
        {cardHref && <span className="rx-wiki-action" aria-hidden="true">↗</span>}
        {productLinks.length > 0 && (
          <div className="rx-wiki-product-links">
            {href && <a href={href} className="rx-wiki-article-link">Open Wiki article</a>}
            {productLinks.map(sku => (
              <a className="rx-wiki-product-link" key={sku} href={productHref(sku)} tabIndex={0} onClick={rememberProductLink}>
                {'View ' + catalog[sku].name + ' product details'}
              </a>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function rememberProductLink(event) {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.currentTarget;
  const card = link.closest('.rx-wiki-card:target');
  if (!card) return;
  // Focus history belongs to the Wiki entry, including its exact fragment.
  history.replaceState({ ...history.state, wikiProductPath: link.pathname }, '');
  try { sessionStorage.setItem(wikiProductReturnKey + card.id, link.pathname); } catch {}
}

const plannedGuides = wikiLanding.latest.flatMap(({ id, href, cover, tone, image }) => {
  const guide = id ? wikiCards.find(card => card.id === id) : articles.find(article => article.href === href);
  return guide ? [{ ...guide, href: guide.href || '#' + id, cover, tone, image: guide.image || image }] : [];
});
const latestGuides = [
  ...__ROBOXHUB_WIKI_ARTICLES__.filter(article => !plannedGuides.some(guide => guide.href === article.href)),
  ...plannedGuides.filter(guide => !guide.href.startsWith('#')),
];
const guidesPerPage = 8;

function LatestGuides() {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(latestGuides.length / guidesPerPage);
  const guides = latestGuides.slice(page * guidesPerPage, (page + 1) * guidesPerPage);

  function move(direction) {
    setPage(current => Math.min(pageCount - 1, Math.max(0, current + direction)));
  }

  if (!guides.length) return null;
  return (
    <section className="rx-wiki-section rx-wiki-docs" aria-labelledby="rx-wiki-latest">
      <div className="rx-section-heading">
        <h2 id="rx-wiki-latest">Latest Docs</h2>
        {pageCount > 1 && (
          <div className="rx-wiki-controls" role="group" aria-label="Latest Docs pages">
            <span role="status" className="rx-wiki-page-count">Page {page + 1} of {pageCount}</span>
            <button type="button" aria-label="Previous documents" aria-controls="rx-wiki-latest-grid"
              aria-disabled={page === 0} onClick={() => move(-1)}><span aria-hidden="true">‹</span></button>
            <button type="button" aria-label="Next documents" aria-controls="rx-wiki-latest-grid"
              aria-disabled={page === pageCount - 1} onClick={() => move(1)}><span aria-hidden="true">›</span></button>
          </div>
        )}
      </div>
      <ul className="rx-wiki-latest-grid" id="rx-wiki-latest-grid" role="list">
        {guides.map(({ href, title, image, cover, tone }) => (
          <li key={href}>
            <a href={href} className="rx-wiki-latest-card">
              <span className="rx-wiki-cover" data-tone={tone} aria-hidden="true">
                {image ? <img src={image} alt="" loading="lazy" /> : cover && <span>{cover}</span>}
              </span>
              <strong>{title}</strong>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SupportCard({ title, href, action, unavailable, featured, children }) {
  return (
    <article className="rx-wiki-support-card" data-featured={featured ? '' : undefined}>
      <h3>{title}</h3>
      <p>{children}</p>
      {href
        ? <a className="rx-wiki-support-action" href={href}>{action} <span aria-hidden="true">→</span></a>
        : <small>{unavailable}</small>}
    </article>
  );
}

export default function WikiProjects() {
  useEffect(() => {
    function restoreFocus(event) {
      const card = document.querySelector('.rx-wiki-card:target');
      if (!card || (document.activeElement !== document.body && document.activeElement !== card)) return;
      let productPath = history.state?.wikiProductPath;
      // ESA may restore the document without its custom history fields.
      if (!productPath && (event?.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward')) {
        try { productPath = sessionStorage.getItem(wikiProductReturnKey + card.id); } catch {}
      }
      const link = [...card.querySelectorAll('.rx-wiki-product-link')].find(item =>
        item.pathname === productPath);
      if (link) {
        try { sessionStorage.removeItem(wikiProductReturnKey + card.id); } catch {}
      }
      (link ?? card).focus({ preventScroll: true });
    }
    restoreFocus();
    window.addEventListener('pageshow', restoreFocus);
    return () => window.removeEventListener('pageshow', restoreFocus);
  }, []);

  const { supportEmail } = wikiLanding;
  return (
    <>
      <section className="rx-wiki-preview" aria-label="Guide preview">
        <nav className="rx-wiki-preview-nav" aria-label="Wiki navigation">
          <a href="/wiki/index.html">Wiki home</a>
          <a href="/wiki/browse.html">Browse guides</a>
        </nav>
        {[...__ROBOXHUB_WIKI_ARTICLES__, ...wikiCards].map(card => <WikiCard key={card.id} {...card} />)}
      </section>
      <div className="rx-wiki-landing">
        <header className="rx-page-intro rx-wiki-hero">
          <div>
            <h1>RoboXHub Wiki</h1>
            <p>Find hardware setup guides and robotics documentation.</p>
            <nav className="rx-wiki-hero-actions" aria-label="Wiki quick links">
              <a className="rx-wiki-primary" href="/wiki/browse.html">Browse Docs <span aria-hidden="true">→</span></a>
              <a className="rx-wiki-secondary" href="/wiki/orbbec-gemini-2-quickstart/index.html">Gemini 2 Quickstart</a>
            </nav>
          </div>
          <div className="rx-wiki-wordmark" aria-hidden="true"><span>Wiki</span></div>
        </header>
        <LatestGuides />
        <section className="rx-wiki-section rx-wiki-support" aria-labelledby="rx-wiki-support">
          <div className="rx-section-heading"><h2 id="rx-wiki-support">Support &amp; Resources</h2></div>
          <p className="rx-wiki-support-intro">Reproduce a project, get help with your hardware, or report an issue in the docs.</p>
          <div className="rx-wiki-support-grid">
            <SupportCard title="Projects" href="https://forum.roboxhub.ai/" action="Browse Projects" featured>
              Reproduce a robotics project using its bill of materials (BOM), source code, and step-by-step deployment instructions. Compare your results with the documented output to verify your setup.
            </SupportCard>
            <SupportCard title="Technical Support" href={supportEmail && 'mailto:' + supportEmail}
              action="Email Support" unavailable="Support email coming soon.">
              Having trouble connecting a device, using the SDK, or following a setup guide? Email us with your device model, software versions, and any error messages.
            </SupportCard>
            <SupportCard title="Documentation Feedback" href="https://github.com/Robo-X-Hub/RoboXHub.ai/issues" action="Send Doc Feedback">
              Share the article URL and describe what needs to be fixed.
            </SupportCard>
          </div>
          <ExternalResourceLink url="https://github.com/Robo-X-Hub/RoboXHub.ai/tree/main/content/en/wiki">Browse code on GitHub</ExternalResourceLink>
        </section>
      </div>
    </>
  );
}
