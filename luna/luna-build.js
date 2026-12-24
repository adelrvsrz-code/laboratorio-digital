/* Ensambla la exposición «La misma Luna»: un HTML autocontenido por idioma.
   Uso: node luna-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node luna-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node luna-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada luna-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'luna-template.html',
  texts: lang => 'luna-textos.' + lang + '.js',
  parts: {
    CSS: ['luna-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-idioma.js', '../base/base-errores.js'],
    DATA: 'luna-data.js', MAPA: 'luna-mapa.js', ASTRO: 'luna-astro.js', RENDER: 'luna-render.js', APP: 'luna-app.js',
  },
  names: { es: 'la-misma-luna', en: 'the-same-moon' },                 /* archivo en dist/ */
  routes: { es: 'la-misma-luna/', en: 'en/the-same-moon/' },           /* ruta pública */
  notas: 'luna',                                                       /* su id en notas/notas-data.js */
  vecinas: ['mareas'],                                                 /* la ayuda enlaza con lo que hacen en el mar esas mismas fases */
}, process.argv.slice(2));
