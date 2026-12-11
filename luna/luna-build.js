/* Ensambla la exposición «La misma Luna» en un único HTML autocontenido (solo en español hasta que migre a textos separados).
   Uso: node luna-build.js [ruta-de-salida]   por defecto ../dist/la-misma-luna.html, sin cabecera para el sitio
        node luna-build.js --sitio <dir>       en <dir>/la-misma-luna/index.html, con canonical, Open Graph y analítica (lo usa el despliegue) */
const fs = require('fs'), path = require('path');
const { rellenar } = require('../base/base-sitio.js');
const ROUTE = 'la-misma-luna/';                                   /* ruta pública */
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
const argv = process.argv.slice(2), sitio = argv[0] === '--sitio';
if (sitio && !argv[1]) throw new Error('uso: node luna-build.js [ruta-de-salida | --sitio <dir>]');
let html = rellenar(read('luna-template.html'), sitio ? { lang: 'es', route: ROUTE } : {});
const parts = { CSS: read('luna-styles.css'), DATA: read('luna-data.js'), MAPA: read('luna-mapa.js'), ASTRO: read('luna-astro.js'), RENDER: read('luna-render.js'), APP: read('luna-app.js') };
for (const [k, v] of Object.entries(parts)) {
  if (/<\/script/i.test(v)) throw new Error('hay una etiqueta </script> dentro de ' + k);
  if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace('{{' + k + '}}', () => v);
}
/* enlace a las notas del laboratorio que salen de la exposición; un HTML con otra salida no tiene vecinos y va sin él */
if (!html.includes('{{NOTAS}}')) throw new Error('la plantilla no tiene el marcador {{NOTAS}}');
html = html.replace('{{NOTAS}}', () => require('../notas/notas-lib.js').enlacesExpo('luna', 'es', sitio ? 'sitio' : argv[0] ? 'suelto' : 'dist', ROUTE));
if (/\{\{\w+\}\}/.test(html)) throw new Error('queda algún marcador {{...}} sin sustituir');
const out = sitio ? path.resolve(argv[1], ROUTE, 'index.html') : argv[0] || path.join(here, '..', 'dist', 'la-misma-luna.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('escrito', out, (html.length / 1024).toFixed(1) + ' KB');
