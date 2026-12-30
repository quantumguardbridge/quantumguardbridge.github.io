/// <reference types="node" />
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const api = (env.VITE_API_BASE ?? '').replace(/\/$/, '');
  // A meta policy still applies on static hosts that cannot send headers (GitHub Pages); frame-ancestors needs a real header.
  const csp = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://get.geojs.io https://open.er-api.com${api ? ` ${new URL(api).origin}` : ''}; object-src 'none'; base-uri 'self'; form-action 'self'`;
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
    // Drafts are compiled in only with DRAFTS=1 (local review); published builds get an empty list.
    resolve: { alias: {
      '@drafts-meta': fileURLToPath(new URL(process.env.DRAFTS ? './drafts/meta.ts' : './src/articles/no-drafts.ts', import.meta.url)),
      '@drafts-body': fileURLToPath(new URL(process.env.DRAFTS ? './drafts/body.ts' : './src/articles/no-drafts.ts', import.meta.url)),
    } },
    // Bundle everything into the pre-render step so Node needs no resolution rules of its own.
    ssr: command === 'build' ? { noExternal: true as const } : {},
    server: { proxy: { '/api': 'http://127.0.0.1:8000' }, fs: { allow: ['..'] } },
    preview: { proxy: { '/api': 'http://127.0.0.1:8000' } },
    test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test-setup.ts'] },
  };
});
