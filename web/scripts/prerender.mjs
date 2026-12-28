// Writes one HTML file per public page and language into dist/, with its own title, description, canonical and hreflang.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { localize, render, ROUTES, SITE } from '../dist-ssr/entry-server.js';

const dist = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('index.html', dist), 'utf8');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const alternates = (path) => [['en', path], ['fr', localize(path, 'fr')], ['x-default', path]];

for (const route of ROUTES) {
  for (const lang of ['en', 'fr']) {
    const address = localize(route.path, lang);
    const [title, description] = route[lang].map(escape);
    const url = SITE + address;
    const og = { 'og:type': 'website', 'og:site_name': 'QuantumGuard Bridge', 'og:locale': lang === 'fr' ? 'fr_CA' : 'en_CA', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': `${SITE}/og.png`, 'og:image:width': '1200', 'og:image:height': '627' };
    const head = [
      `<link rel="canonical" href="${url}">`,
      ...alternates(route.path).map(([code, to]) => `<link rel="alternate" hreflang="${code}" href="${SITE}${to}">`),
      ...Object.entries(og).map(([property, content]) => `<meta property="${property}" content="${content}">`),
      '<meta name="twitter:card" content="summary_large_image">',
      // Dated news pages (not the list itself) are described to search engines as articles.
      ...(route.date && route.path !== '/insights/' ? [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: route[lang][0].replace(' · QuantumGuard Bridge', ''), description: route[lang][1], datePublished: route.date, inLanguage: lang, mainEntityOfPage: url, image: `${SITE}/og.png`, author: { '@type': 'Organization', name: 'QuantumGuard Bridge', url: SITE }, publisher: { '@type': 'Organization', name: 'QuantumGuard Bridge', logo: { '@type': 'ImageObject', url: `${SITE}/logo.jpg` } } }).replace(/</g, '\\u003c')}</script>`] : []),
    ].join('\n    ');
    const body = render(address);
    const html = template
      .replace('<html lang="en">', () => `<html lang="${lang}">`)
      .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, (_, start) => start + description)
      .replace('</head>', () => `  ${head}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    const folder = new URL(`.${address}`, dist);
    mkdirSync(folder, { recursive: true });
    writeFileSync(new URL('index.html', folder), html);
  }
}

// The scan page needs the API, so it is not advertised.
const entries = ROUTES.filter((route) => route.path !== '/scan/').flatMap((route) => ['en', 'fr'].map((lang) => `  <url><loc>${SITE}${localize(route.path, lang)}</loc>${route.date ? `<lastmod>${route.date}</lastmod>` : ''}${alternates(route.path).map(([code, to]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${SITE}${to}"/>`).join('')}</url>`));
writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
rmSync(new URL('../dist-ssr/', import.meta.url), { recursive: true, force: true });
console.log(`pre-rendered ${ROUTES.length * 2} pages`);
