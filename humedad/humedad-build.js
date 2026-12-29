/* Ensambla la exposición «Relativa a qué»: un HTML autocontenido por idioma.
   Uso: node humedad-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node humedad-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node humedad-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada humedad-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'humedad-template.html',
  texts: lang => 'humedad-textos.' + lang + '.js',
  parts: {
    CSS: ['humedad-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'humedad-fis.js', DATA: 'humedad-data.js', APP: 'humedad-app.js',
  },
  names: { es: 'relativa-a-que', en: 'relative-to-what' },                 /* archivo en dist/ */
  routes: { es: 'relativa-a-que/', en: 'en/relative-to-what/' },           /* ruta pública */
  notas: 'humedad',                                                        /* su id en notas/notas-data.js */
}, process.argv.slice(2));
