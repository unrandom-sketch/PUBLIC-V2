import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = 'dist';
const noindex = (process.env.VITE_NOINDEX || 'true').toLowerCase() === 'true';
const siteUrl = (process.env.VITE_SITE_URL || '').replace(/\/$/, '');
const routes = [
  '/', '/services', '/audiovisuel', '/graphisme', '/evenementiel', '/marketing',
  '/creation', '/streaming', '/portfolio', '/collaborateurs', '/evenements', '/contact'
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const route of routes) {
  const file = route === '/' ? join(dist, 'index.html') : join(dist, route.slice(1), 'index.html');
  const html = await readFile(file, 'utf8');
  assert(html.includes('<title>') && html.includes('</title>'), 'Missing title: ' + route);
  assert(html.includes('name="description"'), 'Missing description: ' + route);
  assert(html.includes('property="og:title"'), 'Missing Open Graph title: ' + route);
  assert(html.includes('application/ld+json'), 'Missing JSON-LD: ' + route);
  assert(html.includes('id="seo-fallback"'), 'Missing static page fallback: ' + route);
  assert(html.includes(noindex ? 'noindex,nofollow' : 'index,follow'), 'Incorrect robots metadata: ' + route);
  if (siteUrl) assert(html.includes('rel="canonical"') && html.includes(siteUrl + route), 'Missing canonical: ' + route);
}

const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
assert(noindex ? robots.includes('Disallow: /') : robots.includes('Allow: /'), 'robots.txt does not match the deployment indexing mode.');

if (!noindex && siteUrl) {
  const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
  for (const route of routes) assert(sitemap.includes(siteUrl + route), 'Missing sitemap route: ' + route);
}

console.log('Static SEO checks passed for ' + routes.length + ' routes.');
