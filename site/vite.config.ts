import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/* Sitio de Vértice Studio. Se publica en GitHub Pages desde /docs del repo público.
   BASE = ruta donde vive el sitio: '/vertice-studio/' en GitHub Pages; '/' con dominio propio (BASE=/ npm run build). */
const BASE = process.env.BASE || '/vertice-studio/';
const SITE = process.env.SITE || 'https://alanmautone.github.io/vertice-studio/';
const root = import.meta.dirname;
const part = (n: string) => readFileSync(resolve(root, 'partials', n), 'utf8');

/* Botones de descarga: al compilar se busca el instalador del último release de GitHub y los botones bajan el .exe directo.
   Se lee la web de GitHub (no la API, que limita a 60 consultas por hora). Sin conexión, quedan apuntando a la página del release. */
const REPO = 'https://github.com/alanmautone/vertice-studio';
async function latestInstaller() {
  const fallback = { url: REPO + '/releases/latest', version: '', size: '' };
  try {
    const r = await fetch(REPO + '/releases/latest', { redirect: 'manual' });
    const tag = (r.headers.get('location') || '').split('/tag/')[1];
    if (!tag) return fallback;
    const html = await (await fetch(`${REPO}/releases/expanded_assets/${tag}`)).text();
    const path = html.match(/href="([^"]+\/releases\/download\/[^"]+\/VerticeStudio-Instalador-[^"]+\.exe)"/)?.[1];
    if (!path) return fallback;
    const url = 'https://github.com' + path;
    const head = await fetch(url, { method: 'HEAD' });
    const mb = Number(head.headers.get('content-length') || 0) / 1048576;
    return { url, version: tag.replace(/^v/, ''), size: mb ? Math.round(mb) + ' MB' : '' };
  } catch {
    return fallback;
  }
}
const DL = await latestInstaller();
console.log('Descarga:', DL.url);
/* Pro se pide por WhatsApp (mismo número que la app: shared/pro.js CONTACT) */
const WA = '5491164080941';
const WA_TEXT = '+54 9 11 6408-0941';
const WA_LINK = `https://wa.me/${WA}?text=${encodeURIComponent('Hola! Quiero Vertice Pro. ¿Cómo te pago?')}`;
const dlInfo = [DL.version && 'Versión ' + DL.version, DL.size, 'Windows 10 y 11 de 64 bits'].filter(Boolean).join(' · ');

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
          .replaceAll('%SITE%', SITE)
          .replaceAll('%DOWNLOAD%', DL.url)
          .replaceAll('%DOWNLOAD_INFO%', dlInfo)
          .replaceAll('%WA_LINK%', WA_LINK)
          .replaceAll('%WA_TEXT%', WA_TEXT);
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
