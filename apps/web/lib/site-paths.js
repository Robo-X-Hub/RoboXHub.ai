import officialProjects from '../data/official-projects.json' with { type: 'json' };
import { productSearchLabels, searchRank } from './search.js';
import wikiCards from '../data/wiki-cards.json' with { type: 'json' };

export { matchesSearch } from './search.js';

export const productHref = sku => '/products/' + sku + '.html';
export const brandHref = slug => '/products/brands/' + slug + '.html';
export const productResultsHref = filters => '/products/catalog.html?' + new URLSearchParams(filters);

const olderWikiTopics = new Map([
  ['传感器产品系列', 'Sensor hardware'],
  ['科普', 'Fundamentals'],
  ['1、getting started', 'Getting started'],
  ['2、科普', 'Fundamentals'],
  ['00入门篇', 'Fundamentals'],
  ['01机器人视觉与三维感知', '3D vision and perception'],
  ['02移动机器人与自主导航', 'Mobile robotics and navigation'],
  ['03机械臂与机器人操作', 'Robot arms and manipulation'],
  ['04AI与具身智能', 'AI and embodied intelligence'],
  ['05仿真与机器人开发工具', 'Simulation and developer tools'],
  ['01快速上手', 'Getting started'],
  ['快速上手', 'Getting started'],
  ['03 robsense', 'LiDAR'],
]);

export const wikiTopicLabel = topic => olderWikiTopics.get(topic) ?? topic;

export const publicArticles = [
  ...__ROBOXHUB_WIKI_ARTICLES__,
  ...wikiCards.map(({ id, href, ...card }) => ({
    ...card, kind: 'wiki', href: href || '/wiki/index.html#' + id,
  })),
  ...officialProjects.map(project => ({
    ...project, kind: 'project', href: '/projects/' + project.slug + '.html',
    category: 'Edge AI',
  })),
];

export const articles = publicArticles;

export function findArticles(kind, { q = '', brand, product, topic, category }, hardware, entries = articles) {
  return entries.flatMap(article => {
    const devices = article.products.filter(sku => hardware[sku]);
    if ((kind && article.kind !== kind) || (brand && !devices.some(sku => hardware[sku].brand === brand)) ||
      (product && !article.products.includes(product)) || (topic && article.topic !== wikiTopicLabel(topic)) ||
      (category && article.category !== category)) return [];

    const related = devices.flatMap(sku => productSearchLabels({ ...hardware[sku], sku }));
    const rank = searchRank(q, [article.title], [article.summary, article.topic, article.category, article.author, ...(article.tags ?? []), ...related]);
    if (!rank) return [];
    const exactRelated = q && related.length && searchRank(q, related) === 5;
    return [{ ...article, rank: exactRelated && article.kind === 'wiki' ? 5 : rank }];
  }).sort((first, second) => second.rank - first.rank);
}

export function filterArticles(kind, filters, hardware, entries = articles) {
  return findArticles(kind, filters, hardware, entries).map(({ rank, ...article }) => article);
}
