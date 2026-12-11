/* Ensambla las notas del laboratorio: una página por nota y por idioma, el índice de cada idioma y su feed Atom.
   Uso: node notas-build.js                  todo en ../dist/ (nota-<slug>.html, notas.html, notes.html), enlazado con las
                                             exposiciones ensambladas allí
        node notas-build.js --sitio <dir>    todo en su ruta pública dentro de <dir>, con cabecera y feed (lo usa el
                                             despliegue; las exposiciones tienen que estar ya ensambladas en <dir>)
        node notas-build.js --suelto [dir]   las páginas sin enlace de idioma y con enlaces a la dirección pública, para
                                             probarlas como artefacto; por defecto ../dist/sueltos/
   Hay un idioma por cada notas-textos.<idioma>.js. */
const fs = require('fs'), path = require('path');
const N = require('./notas-lib.js');

const argv = process.argv.slice(2);
const mode = argv[0] === '--sitio' ? 'sitio' : argv[0] === '--suelto' ? 'suelto' : argv.length ? null : 'dist';
if (!mode || (mode === 'sitio' && !argv[1])) { console.log('uso: node notas-build.js [--sitio <dir> | --suelto [dir]]'); process.exit(2); }
const root = mode === 'dist' ? path.join(__dirname, '..', 'dist') : path.resolve(argv[1] || path.join(__dirname, '..', 'dist', 'sueltos'));
const D = N.datos(), langs = N.idiomas();
if (!langs.includes('es')) throw new Error('falta el archivo de textos en español: notas-textos.es.js');

function write(lugar, text) {
  const out = mode === 'sitio' ? path.join(root, lugar.route.endsWith('/') || lugar.route === '' ? lugar.route + 'index.html' : lugar.route) : path.join(root, lugar.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  console.log('escrito', out, (text.length / 1024).toFixed(1) + ' KB');
}
for (const lang of langs) {
  for (const nota of D.NOTAS) {
    /* en el sitio, la exposición a la que lleva la nota tiene que estar ya ensamblada */
    const ex = N.lugar.expo(nota.expo, lang);
    if (mode === 'sitio' && !fs.existsSync(path.join(root, ex.route, 'index.html'))) throw new Error('la nota «' + nota.id + '» enlaza a /' + ex.route + ' y no está en ' + root + ': ensambla antes las exposiciones');
    write(N.lugar.nota(nota, lang), N.paginaNota(nota, lang, mode));
  }
  write(N.lugar.indice(lang), N.paginaIndice(lang, mode));
  if (mode === 'sitio') write(N.lugar.feed(lang), N.feed(lang));
}
