// Runs after `vite build`.
// 1. Writes dist/<page>/index.html for every page and every visible project, each with
//    its own <title>, description, canonical link and Open Graph / Twitter tags. Link
//    previews (WhatsApp, Facebook, LinkedIn) and search engines read these without
//    running JavaScript. The React app still loads and takes over as normal.
// 2. Regenerates dist/sitemap.xml from the same list, so projects added from the
//    dashboard appear in the sitemap automatically.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, SITE_URL, SITE_NAME, projectSeo } from '../src/data/seo.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const projects = JSON.parse(readFileSync(join(root, 'src/data/projects.json'), 'utf8'))
    .filter((p) => !p.hidden);

const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function setTag(html, pattern, replacement, label, path) {
    if (!pattern.test(html)) throw new Error(`prerender: ${label} tag not found in index.html (${path})`);
    return html.replace(pattern, replacement);
}

function render(path, seo) {
    const title = esc(`${seo.title} | ${SITE_NAME}`);
    const description = esc(seo.description);
    const url = esc(`${SITE_URL}${path}`);
    const image = esc(seo.image);
    let html = template;
    html = setTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, 'title', path);
    html = setTag(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`, 'description', path);
    html = setTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`, 'canonical', path);
    html = setTag(html, /<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${seo.type || 'website'}" />`, 'og:type', path);
    html = setTag(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`, 'og:title', path);
    html = setTag(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`, 'og:description', path);
    html = setTag(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`, 'og:url', path);
    html = setTag(html, /<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${image}" />`, 'og:image', path);
    html = setTag(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${title}" />`, 'twitter:title', path);
    html = setTag(html, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${description}" />`, 'twitter:description', path);
    html = setTag(html, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${image}" />`, 'twitter:image', path);
    // The home page's large banner preload only helps the home page.
    if (path !== '/') html = html.replace(/\s*<link rel="preload" as="image" href="\/images\/Home-banner\.jpg"[^>]*>/, '');
    return html;
}

const routes = [
    ...Object.entries(PAGES).map(([path, seo]) => ({ path, seo, priority: path === '/' ? '1.0' : '0.8', freq: 'monthly' })),
    ...projects.map((p) => ({ path: `/projects/${p.id}`, seo: projectSeo(p), priority: '0.7', freq: 'monthly' })),
];

for (const { path, seo } of routes) {
    const file = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, render(path, seo));
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url>
    <loc>${esc(`${SITE_URL}${r.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.freq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
console.log(`prerender: wrote ${routes.length} pages and sitemap.xml`);
