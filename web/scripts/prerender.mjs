// Writes one HTML file per public page and language into dist/, with its own title, description, canonical and hreflang.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { localize, NEWS, render, ROUTES, SITE } from '../dist-ssr/entry-server.js';

const dist = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('index.html', dist), 'utf8');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const alternates = (path) => [['en', path], ['fr', localize(path, 'fr')], ['x-default', path]];

// Preloading the two Latin fonts stops text from reflowing when they arrive.
const fonts = readdirSync(new URL('assets/', dist)).filter((name) => /^(inter|source-serif-4)-latin-wght-normal-.*\.woff2$/.test(name))
  .map((name) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${name}">`);

for (const route of ROUTES) {
  for (const lang of ['en', 'fr']) {
    const address = localize(route.path, lang);
    const [title, description] = route[lang].map(escape);
    const url = SITE + address;
    // Drafts have no PNG and no date: they fall back to the site image and get no article data.
    const image = `${SITE}${route.image && route.date ? route.image : '/og.png'}`;
    const og = { 'og:type': route.type && route.date ? 'article' : 'website', 'og:site_name': 'QuantumGuard Bridge', 'og:locale': lang === 'fr' ? 'fr_CA' : 'en_CA', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': image, 'og:image:width': '1200', 'og:image:height': '627' };
    const org = { '@type': 'Organization', name: 'QuantumGuard Bridge', url: SITE };
    const head = [
      ...fonts,
      `<link rel="canonical" href="${url}">`,
      ...alternates(route.path).map(([code, to]) => `<link rel="alternate" hreflang="${code}" href="${SITE}${to}">`),
      `<link rel="alternate" type="application/rss+xml" title="QuantumGuard Bridge" href="${SITE}${localize('/feed.xml', lang)}">`,
      ...Object.entries(og).map(([property, content]) => `<meta property="${property}" content="${content}">`),
      '<meta name="twitter:card" content="summary_large_image">',
      ...(route.type && route.date ? [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': route.type, headline: route[lang][0].replace(' · QuantumGuard Bridge', ''), description: route[lang][1], datePublished: route.date, inLanguage: lang, mainEntityOfPage: url, image, author: org, publisher: { ...org, logo: { '@type': 'ImageObject', url: `${SITE}/logo.jpg` } } }).replace(/</g, '\\u003c')}</script>`] : []),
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
// One RSS 2.0 feed per language: published articles and news, newest first.
const newsLinks = Object.fromEntries(NEWS.map((n) => [`/insights/${n.slug}/`, n]));
for (const lang of ['en', 'fr']) {
  const items = [
    ...ROUTES.filter((r) => r.type === 'Article' && r.date).map((r) => ({ title: r[lang][0].replace(' · QuantumGuard Bridge', ''), text: r[lang][1], date: r.date, link: SITE + localize(r.path, lang) })),
    ...NEWS.map((n) => ({ title: n.title[lang], text: n.body[lang], date: n.date, link: newsLinks[`/insights/${n.slug}/`]?.article ? SITE + localize(`/insights/${n.slug}/`, lang) : n.url })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const file = new URL(`.${localize('/feed.xml', lang)}`, dist);
  writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>QuantumGuard Bridge</title><link>${SITE}${localize('/insights/', lang)}</link><description>${escape(ROUTES.find((r) => r.path === '/insights/')[lang][1])}</description><language>${lang === 'fr' ? 'fr-ca' : 'en-ca'}</language>\n${items.map((i) => `<item><title>${escape(i.title)}</title><link>${escape(i.link)}</link><guid>${escape(i.link)}</guid><pubDate>${new Date(`${i.date}T12:00:00Z`).toUTCString()}</pubDate><description>${escape(i.text)}</description></item>`).join('\n')}\n</channel></rss>\n`);
}
rmSync(new URL('../dist-ssr/', import.meta.url), { recursive: true, force: true });
console.log(`pre-rendered ${ROUTES.length * 2} pages`);
