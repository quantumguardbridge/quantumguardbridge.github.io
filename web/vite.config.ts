/// <reference types="node" />
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const PAGES = ['index.html', 'about/index.html', 'assessment/index.html', 'scan/index.html', 'upgrade/index.html', 'privacy/index.html', 'insights/index.html', 'insights/first-90-days/index.html', 'insights/what-is-a-cbom/index.html', 'insights/harvest-now-decrypt-later/index.html'];

const SITE = 'https://quantumguardbridge.com';

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const api = (env.VITE_API_BASE ?? '').replace(/\/$/, '');
  // A meta policy still applies on static hosts that cannot send headers (GitHub Pages); frame-ancestors needs a real header.
  const csp = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://script.google.com https://script.googleusercontent.com${api ? ` ${new URL(api).origin}` : ''}; object-src 'none'; base-uri 'self'; form-action 'self'`;
  return {
    plugins: [
      react(),
      {
        // Link previews (LinkedIn and others) read these tags from the static HTML; they do not run scripts.
        name: 'share-meta',
        transformIndexHtml(html: string, ctx: { path: string }) {
          const url = `${SITE}${ctx.path.replace(/index\.html$/, '')}`;
          const title = /<title>(.*?)<\/title>/.exec(html)?.[1] ?? 'QuantumGuard Bridge';
          const description = /name="description" content="(.*?)"/.exec(html)?.[1] ?? '';
          const tags = { 'og:type': 'website', 'og:site_name': 'QuantumGuard Bridge', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': `${SITE}/og.png`, 'og:image:width': '1200', 'og:image:height': '627' };
          return [
            { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' as const },
            ...Object.entries(tags).map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' as const })),
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' as const },
          ];
        },
      },
      {
        name: 'csp-meta',
        transformIndexHtml: () => command === 'build'
          ? [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' as const }]
          : [],
      },
    ],
    build: { rollupOptions: { input: PAGES.map((page) => fileURLToPath(new URL(page, import.meta.url))) } },
    server: { proxy: { '/api': 'http://127.0.0.1:8000' }, fs: { allow: ['..'] } },
    preview: { proxy: { '/api': 'http://127.0.0.1:8000' } },
    test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test-setup.ts'] },
  };
});
