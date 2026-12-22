/* Ensambla la portada del laboratorio, una página por idioma.
   Uso: node portada-build.js                  en ../dist/ (portada.html y home.html), enlazada con las exposiciones y las
                                               notas ensambladas allí; las imágenes, las de ../site/portada/
        node portada-build.js --sitio <dir>    en su ruta pública dentro de <dir> (la raíz y en/), con cabecera. Es lo que
                                               usa el despliegue, después de las exposiciones y las notas y antes de
                                               base/base-sitio.js, que copia las imágenes. Falla si a la rejilla le falta
                                               una exposición de <dir> o si enlaza con una que no está
        node portada-build.js --suelto [dir]   con las imágenes dentro, sin enlace de idioma y con enlaces a la dirección
                                               pública, para probarla como artefacto; por defecto ../dist/sueltos/
   Hay un idioma por cada portada-textos.<idioma>.js. */
const fs = require('fs'), path = require('path');
const S = require('../base/base-sitio.js'), N = require('../notas/notas-lib.js'), P = require('./portada-lib.js');

const argv = process.argv.slice(2);
const mode = argv[0] === '--sitio' ? 'sitio' : argv[0] === '--suelto' ? 'suelto' : argv.length ? null : 'dist';
if (!mode || (mode === 'sitio' && !argv[1])) { console.log('uso: node portada-build.js [--sitio <dir> | --suelto [dir]]'); process.exit(2); }
const root = mode === 'dist' ? path.join(__dirname, '..', 'dist') : path.resolve(argv[1] || path.join(__dirname, '..', 'dist', 'sueltos'));

/* en el sitio, la rejilla de cada idioma y las exposiciones ensambladas tienen que ser las mismas */
if (mode === 'sitio') {
  const hechas = S.paginas(root).filter(p => !p.noindex && !p.expo && !S.esPortada(p.route));   /* las notas y su índice dicen de qué exposición salen: p.expo */
  for (const lang of P.idiomas()) {
    const en = P.datos().LISTA.map(x => N.lugar.expo(x.id, lang).route);
    for (const p of hechas) if (p.lang === lang && !en.includes(p.route)) throw new Error('/' + p.route + ' está en el sitio y no en la portada: ponla en LISTA (portada-data.js)');
    for (const r of en) if (!hechas.some(p => p.route === r)) throw new Error('la portada enlaza con /' + r + ' y no está en ' + root + ': ensambla antes las exposiciones');
  }
}
for (const lang of P.idiomas()) {
  const { route, file } = N.lugar.portada(lang), out = mode === 'sitio' ? path.join(root, route, 'index.html') : path.join(root, file), html = P.pagina(lang, mode);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('escrito', out, (html.length / 1024).toFixed(1) + ' KB');
}
