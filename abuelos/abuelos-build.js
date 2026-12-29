/* Ensambla la exposición «El árbol que no cabe»: un HTML autocontenido por idioma.
   Uso: node abuelos-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node abuelos-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node abuelos-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada abuelos-textos.<idioma>.js. */
const { hitos } = require('./abuelos-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'abuelos-template.html',
  texts: lang => 'abuelos-textos.' + lang + '.js',
  parts: {
    CSS: ['abuelos-styles.css', '../base/base-idioma.css', '../base/base-errores.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: ['../base/base-azar.js', 'abuelos-mat.js'], DATA: 'abuelos-data.js', APP: 'abuelos-app.js',
    HITOS: hitos,                                                /* los sucesos de «Hace cuánto» que caen en el eje de la sala 1 */
  },
  names: { es: 'el-arbol-que-no-cabe', en: 'the-tree-that-doesnt-fit' },             /* archivo en dist/ */
  routes: { es: 'el-arbol-que-no-cabe/', en: 'en/the-tree-that-doesnt-fit/' },       /* ruta pública */
  notas: 'abuelos',
  vecinas: ['tiempo', 'primos', 'encuesta'],                   /* la sala 1 enlaza cada fecha con «Hace cuánto»; el recorrido acaba en «Todos somos primos», y la ayuda, en otro sorteo */
}, process.argv.slice(2));
