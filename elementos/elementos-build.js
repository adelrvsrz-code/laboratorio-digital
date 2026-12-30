/* Ensambla la exposición «Dónde se forjó cada elemento»: un HTML autocontenido por idioma.
   Uso: node elementos-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node elementos-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node elementos-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada elementos-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'elementos-template.html',
  texts: lang => 'elementos-textos.' + lang + '.js',
  parts: {
    CSS: ['elementos-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'elementos-mat.js', DATA: 'elementos-data.js', APP: 'elementos-app.js',
  },
  names: { es: 'donde-se-forjo-cada-elemento', en: 'where-each-element-was-forged' },              /* archivo en dist/ */
  routes: { es: 'donde-se-forjo-cada-elemento/', en: 'en/where-each-element-was-forged/' },        /* ruta pública */
  notas: 'elementos',                                                                              /* su id en notas/notas-data.js */
  vecinas: ['cuerpo'],                                                                             /* la ayuda enlaza con el mismo cuerpo, contado por células */
}, process.argv.slice(2));
