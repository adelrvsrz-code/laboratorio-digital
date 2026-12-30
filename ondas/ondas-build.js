/* Ensambla la exposición «Suma de ondas»: un HTML autocontenido por idioma.
   Uso: node ondas-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node ondas-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node ondas-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada ondas-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'ondas-template.html',
  texts: lang => 'ondas-textos.' + lang + '.js',
  parts: {
    CSS: ['ondas-styles.css', '../base/base-idioma.css', '../base/base-tutorial.css', '../base/base-errores.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'ondas-mat.js', DATA: 'ondas-data.js', APP: 'ondas-app.js',
  },
  names: { es: 'suma-de-ondas', en: 'sum-of-waves' },                  /* archivo en dist/ */
  routes: { es: 'suma-de-ondas/', en: 'en/sum-of-waves/' },            /* ruta pública */
  notas: 'ondas',                                                      /* su id en notas/notas-data.js */
  vecinas: ['encuesta', 'mareas'],                                     /* la ayuda enlaza con otra curva que solo se conoce por unas muestras y con la suma de ondas que mueve el mar */
  tutorial: { es: { id: 'ymSq-zofyBc', dura: '2:33' } },               /* el vídeo de YouTube, solo en los idiomas en que está grabado */
}, process.argv.slice(2));
