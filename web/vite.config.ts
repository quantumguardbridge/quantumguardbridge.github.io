/// <reference types="node" />
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const PAGES = ['index.html', 'assessment/index.html', 'scan/index.html', 'upgrade/index.html', 'privacy/index.html', 'insights/index.html', 'insights/first-90-days/index.html', 'insights/what-is-a-cbom/index.html', 'insights/harvest-now-decrypt-later/index.html'];

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const api = (env.VITE_API_BASE ?? '').replace(/\/$/, '');
  // A meta policy still applies on static hosts that cannot send headers (GitHub Pages); frame-ancestors needs a real header.
  const csp = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://script.google.com https://script.googleusercontent.com${api ? ` ${new URL(api).origin}` : ''}; object-src 'none'; base-uri 'self'; form-action 'self'`;
  return {
    plugins: [
      react(),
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
