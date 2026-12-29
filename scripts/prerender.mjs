// Runs after `vite build`. Writes static HTML for every public route, a sitemap,
// and app.html: the empty shell that logged-in and unknown routes fall back to.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { render, publicRoutes, SITE_URL } from '../dist-ssr/entry-server.js';

const dist = path.resolve('dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const canonical = (p) => `${SITE_URL}${p}`;

function replaceOnce(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html no longer matches ${pattern}`);
  return html.replace(pattern, () => value);
}

function page(route, body) {
  const title = escape(route.title);
  const description = escape(route.description);
  let html = template;
  html = replaceOnce(html, /<title>.*?<\/title>/s, `<title>${title}</title>`);
  html = replaceOnce(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical(route.path)}" />`);
  for (const [attr, value] of [
    ['name="description"', description], ['property="og:title"', title], ['property="og:description"', description],
    ['property="og:url"', canonical(route.path)], ['name="twitter:title"', title], ['name="twitter:description"', description],
  ]) html = replaceOnce(html, new RegExp(`<meta ${attr}[^>]*>`), `<meta ${attr} content="${value}" />`);
  const schema = route.schema.map((s) =>
    `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n    ');
  html = replaceOnce(html, /<!--structured-data-->/, schema);
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
}

for (const route of publicRoutes) {
  const html = page(route, await render(route.path));
  const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}/index.html`;
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), html);
  console.log(`prerendered ${route.path} (${Math.round(html.length / 1024)} kB)`);
}

const shell = replaceOnce(template, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*<link rel="canonical"[^>]*>/, '').replace('<!--structured-data-->', '');
await writeFile(path.join(dist, 'app.html'), shell);

const today = new Date().toISOString().slice(0, 10);
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes.map((r) => `  <url><loc>${canonical(r.path)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

await rm('dist-ssr', { recursive: true });
process.exit(0); // Firebase keeps handles open
