/* Ensambla la exposición «El espectro» en un único HTML autocontenido (solo en español hasta que migre a textos separados).
   Uso: node espectro-build.js [ruta-de-salida]   por defecto ../dist/el-espectro.html, sin cabecera para el sitio
        node espectro-build.js --sitio <dir>       en <dir>/el-espectro/index.html, con canonical, Open Graph y analítica (lo usa el despliegue) */
const fs = require('fs'), path = require('path');
const { rellenar } = require('../base/base-sitio.js');
const ROUTE = 'el-espectro/';                                   /* ruta pública */
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
const argv = process.argv.slice(2), sitio = argv[0] === '--sitio';
if (sitio && !argv[1]) throw new Error('uso: node espectro-build.js [ruta-de-salida | --sitio <dir>]');
let html = rellenar(read('espectro-template.html'), sitio ? { lang: 'es', route: ROUTE } : {});
const parts = { CSS: read('espectro-styles.css'), FIS: read('espectro-fis.js'), DATA: read('espectro-data.js'), APP: read('espectro-app.js') };
for (const [k, v] of Object.entries(parts)) {
  if (/<\/script/i.test(v)) throw new Error('hay una etiqueta </script> dentro de ' + k);
  if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace('{{' + k + '}}', () => v);
}
/* enlace a las notas del laboratorio que salen de la exposición; un HTML con otra salida no tiene vecinos y va sin él */
if (!html.includes('{{NOTAS}}')) throw new Error('la plantilla no tiene el marcador {{NOTAS}}');
html = html.replace('{{NOTAS}}', () => require('../notas/notas-lib.js').enlacesExpo('espectro', 'es', sitio ? 'sitio' : argv[0] ? 'suelto' : 'dist', ROUTE));
if (/\{\{\w+\}\}/.test(html)) throw new Error('queda algún marcador {{...}} sin sustituir');
const out = sitio ? path.resolve(argv[1], ROUTE, 'index.html') : argv[0] || path.join(here, '..', 'dist', 'el-espectro.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('escrito', out, (html.length / 1024).toFixed(1) + ' KB');
