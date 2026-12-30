/* Ensambla la exposición «El reloj que adelanta»: un HTML autocontenido por idioma.
   Uso: node reloj-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node reloj-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node reloj-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada reloj-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'reloj-template.html',
  texts: lang => 'reloj-textos.' + lang + '.js',
  parts: {
    CSS: ['reloj-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'reloj-fis.js', DATA: 'reloj-data.js', APP: 'reloj-app.js',
  },
  names: { es: 'el-reloj-que-adelanta', en: 'the-clock-that-runs-fast' },                 /* archivo en dist/ */
  routes: { es: 'el-reloj-que-adelanta/', en: 'en/the-clock-that-runs-fast/' },           /* ruta pública */
  notas: 'reloj',                                                                         /* su id en notas/notas-data.js */
}, process.argv.slice(2));
