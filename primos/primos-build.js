/* Ensambla la exposición «Todos somos primos»: un HTML autocontenido por idioma.
   Uso: node primos-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node primos-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node primos-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada primos-textos.<idioma>.js. Dos partes no son un archivo sino lo que genera primos-partes.js:
   los sucesos de «Hace cuánto» que acompañan a la regla (HITOS) y las imágenes (FOTOS). */
const { hitos, fotos } = require('./primos-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'primos-template.html',
  texts: lang => 'primos-textos.' + lang + '.js',
  parts: {
    CSS: ['primos-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'primos-mat.js', DATA: ['primos-data.js', 'primos-iconos.js'], APP: 'primos-app.js',
    HITOS: hitos, FOTOS: fotos,
  },
  names: { es: 'todos-somos-primos', en: 'we-are-all-cousins' },             /* archivo en dist/ */
  routes: { es: 'todos-somos-primos/', en: 'en/we-are-all-cousins/' },       /* ruta pública */
  notas: 'primos',                                                           /* su id en notas/notas-data.js */
  vecinas: ['tiempo', 'abuelos'],                                            /* la regla y los sucesos son los de «Hace cuánto», y cada ficha enlaza con ella; la ayuda, con «El árbol que no cabe» */
}, process.argv.slice(2));
