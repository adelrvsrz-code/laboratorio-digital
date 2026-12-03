/* Ensambla la prueba «¿A qué precio sueltas un principio?» en un único HTML autocontenido.
   Uso: node precio-build.js [ruta-de-salida]   (por defecto ../dist/a-que-precio.html) */
const fs = require('fs'), path = require('path');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let html = read('precio-template.html');
const parts = { CSS: read('precio-styles.css'), DATA: read('precio-data.js'), APP: read('precio-app.js') };
for (const [k, v] of Object.entries(parts)) {
  if (/<\/script/i.test(v)) throw new Error('hay una etiqueta </script> dentro de ' + k);
  if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace('{{' + k + '}}', () => v);
}
if (/\{\{\w+\}\}/.test(html)) throw new Error('queda algún marcador {{...}} sin sustituir');
const out = process.argv[2] || path.join(here, '..', 'dist', 'a-que-precio.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('escrito', out, (html.length / 1024).toFixed(1) + ' KB');
