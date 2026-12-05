import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import redirects from '../../apps/web/edge/redirects.js';
import { loadWikiArticles } from '../../apps/web/src/public-content.js';

const site = 'https://roboxhub.ai';
const build = 'doc_build';
const preview = process.env.ROBOXHUB_PREVIEW === '1';
const pages = readdirSync(build, { recursive: true }).filter(name => name.endsWith('.html'));
const robots = readFileSync(join(build, 'robots.txt'), 'utf8');
const sitemapPath = join(build, 'sitemap.xml');
assert.match(robots, preview ? /^User-agent: \*\nDisallow: \/\n$/ : /^User-agent: \*\nAllow: \/\nSitemap: https:\/\/roboxhub\.ai\/sitemap\.xml\n$/);
if (preview) {
  assert.ok(!existsSync(sitemapPath), 'Preview must not ship a sitemap');
} else {
  const urls = [...readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, value]) => value);
  assert.ok(urls.length > 0 && urls.every(value => value.startsWith(site + '/')), 'Sitemap must use absolute production URLs');
}
for (const name of ['index.html', 'wiki/index.html', 'products/orbbec-gemini-2.html', 'projects/depth-mask.html']) {
  assert.ok(existsSync(join(build, name)), `${name} is missing`);
}
for (const name of ['projects/index.html', 'projects/browse.html', 'design-review.html', 'en/wiki/index.html']) {
  assert.ok(!existsSync(join(build, name)), `${name} should not have a public page`);
}
const wikiContents = readFileSync(join(build, 'wiki/index.html'), 'utf8');
const wikiBrowse = readFileSync(join(build, 'wiki/browse.html'), 'utf8');
for (const { id, topic } of loadWikiArticles()) {
  const card = wikiContents.split(`id="${id}"`)[1]?.split('</h3>')[0] ?? '';
  assert.ok(card.includes(`class="rx-wiki-topic">${topic}</span>`), `${id}: missing the Wiki topic on its card`);
  assert.ok(wikiBrowse.includes(`<option value="${topic}"`), `${topic}: missing from the Wiki filter`);
}
for (const name of pages) {
  const html = readFileSync(join(build, name), 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, '');
  assert.match(html, /<html\b[^>]*\blang="en"/, `${name} is missing English document metadata`);
  assert.equal(/<meta\b[^>]*name="robots"[^>]*content="noindex, nofollow"/.test(html), preview || name === '404.html', `${name}: wrong indexing policy`);
  assert.doesNotMatch(html, /\p{Script=Han}/u, `${name} contains Chinese page text`);
  const pageUrl = new URL(name.replaceAll('\\', '/'), site);
  for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = new URL(value, pageUrl);
    if (url.origin !== site || url.pathname === pageUrl.pathname) continue;
    const destination = decodeURIComponent(url.pathname.slice(1));
    const candidates = [destination, join(destination, 'index.html'), destination + '.html'];
    assert.ok(candidates.some(path => path && existsSync(join(build, path))), `${name}: missing ${value}`);
  }
}
for (const path of ['/projects', '/projects/', '/projects/index.html', '/projects/browse.html', '/projects/browse/']) {
  const response = await redirects.fetch(new Request(site + path));
  assert.equal(response.status, 301, path);
  assert.equal(response.headers.get('location'), 'https://forum.roboxhub.ai/', path);
}
for (const [oldPath, newPath] of [
  ['/wiki/orbbec-gemini-2-quickstart.html', '/wiki/orbbec-gemini-2-quickstart/'],
  ['/en/wiki/orbbec-gemini-2/', '/wiki/orbbec-gemini-2/'],
]) {
  const response = await redirects.fetch(new Request(site + oldPath));
  assert.equal(response.status, 301, oldPath);
  assert.equal(response.headers.get('location'), site + newPath, oldPath);
}
console.log(`Checked ${pages.length} English pages, built links and legacy redirects.`);
