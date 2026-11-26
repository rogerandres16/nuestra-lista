// Convierte el build web (dist/) en una app instalable (PWA):
//  - crea manifest.webmanifest (nombre, colores, íconos)
//  - agrega las etiquetas para "Agregar a pantalla de inicio" en iPhone y Android
//  - copia index.html a 404.html para que GitHub Pages abra bien las rutas (p. ej. /deseo/123)
// Uso: node scripts/pwa.mjs   (lo corre `npm run build:web`)
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const base = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, ''); // '' o '/nuestra-lista'
const url = (p) => `${base}/${p}`;

const manifest = {
  name: 'Nuestra lista',
  short_name: 'Nuestra lista',
  description: 'Lista de deseos compartida, con modo sorpresa.',
  lang: 'es-CO',
  start_url: url(''),
  scope: url(''),
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#F3F3F0',
  theme_color: '#F3F3F0',
  icons: [
    { src: url('icons/icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: url('icons/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: url('icons/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const head = [
  `<link rel="manifest" href="${url('manifest.webmanifest')}">`,
  `<link rel="apple-touch-icon" href="${url('icons/icon-180.png')}">`,
  `<meta name="apple-mobile-web-app-capable" content="yes">`,
  `<meta name="mobile-web-app-capable" content="yes">`,
  `<meta name="apple-mobile-web-app-title" content="Nuestra lista">`,
  `<meta name="apple-mobile-web-app-status-bar-style" content="default">`,
].join('\n');

const indexPath = join(dist, 'index.html');
let html = readFileSync(indexPath, 'utf8');
// viewport-fit=cover: respeta el notch del iPhone cuando se abre desde la pantalla de inicio
html = html.replace(/<meta name="viewport" content="([^"]*)"/, (m, c) =>
  c.includes('viewport-fit') ? m : `<meta name="viewport" content="${c}, viewport-fit=cover"`,
);
html = html.replace('<html lang="en"', '<html lang="es"');
html = html.replace('</head>', `${head}\n</head>`);
writeFileSync(indexPath, html);
copyFileSync(indexPath, join(dist, '404.html'));

console.log(`PWA lista (base: "${base || '/'}")`);
