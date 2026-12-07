import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/* Sitio de Vértice Studio. Se publica en GitHub Pages desde /docs del repo público.
   BASE = ruta donde vive el sitio: '/vertice-studio/' en GitHub Pages; '/' con dominio propio (BASE=/ npm run build). */
const BASE = process.env.BASE || '/vertice-studio/';
const SITE = process.env.SITE || 'https://alanmautone.github.io/vertice-studio/';
const root = import.meta.dirname;
const part = (n: string) => readFileSync(resolve(root, 'partials', n), 'utf8');

/* Encabezado y pie compartidos, insertados al compilar: las páginas legales se leen sin JavaScript. */
function partials(): Plugin {
  return {
    name: 'vertice-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace('<!--header-->', part('header.html'))
          .replace('<!--footer-->', part('footer.html'))
          .replaceAll('%BASE%', BASE)
          .replaceAll('%SITE%', SITE);
      }
    }
  };
}

export default defineConfig({
  base: BASE,
  plugins: [partials()],
  build: {
    outDir: resolve(root, '..', 'docs'),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        inicio: resolve(root, 'index.html'),
        terminos: resolve(root, 'terminos/index.html'),
        reembolsos: resolve(root, 'reembolsos/index.html'),
        privacidad: resolve(root, 'privacidad/index.html')
      }
    }
  }
});
