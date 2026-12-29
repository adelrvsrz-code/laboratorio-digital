/* Ensambla la exposición «Por qué doce notas»: un HTML autocontenido por idioma.
   Uso: node doce-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node doce-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node doce-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada doce-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'doce-template.html',
  texts: lang => 'doce-textos.' + lang + '.js',
  parts: {
    CSS: ['doce-styles.css', '../base/base-idioma.css', '../base/base-errores.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'doce-mat.js', SON: 'doce-son.js', DATA: 'doce-data.js', APP: 'doce-app.js',
  },
  names: { es: 'por-que-doce-notas', en: 'why-twelve-notes' },                 /* archivo en dist/ */
  routes: { es: 'por-que-doce-notas/', en: 'en/why-twelve-notes/' },           /* ruta pública */
  notas: 'doce',                                                               /* su id en notas/notas-data.js */
}, process.argv.slice(2));
