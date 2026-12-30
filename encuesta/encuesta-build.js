/* Ensambla «Cuánto margen tiene una encuesta»: un HTML autocontenido por idioma. Uso:
     node encuesta-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node encuesta-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node encuesta-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   Las encuestas de Estados Unidos y las tiradas inventadas (encuesta-tablas.js) las escribe encuesta-tablas-gen.js a partir de
   los archivos que publican sus autores; aquí entran ya hechas. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'encuesta-template.html',
  texts: lang => 'encuesta-textos.' + lang + '.js',
  parts: {
    CSS: ['encuesta-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: ['../base/base-azar.js', 'encuesta-mat.js'],
    DATA: ['encuesta-tablas.js', 'encuesta-data.js'],
    APP: 'encuesta-app.js',
  },
  names: { es: 'cuanto-margen-tiene-una-encuesta', en: 'how-far-off-a-poll-can-be' },
  routes: { es: 'cuanto-margen-tiene-una-encuesta/', en: 'en/how-far-off-a-poll-can-be/' },
  notas: 'encuesta',
  vecinas: ['abuelos', 'ondas'],                                 /* otro azar con semilla, y otra manera de medir solo unos cuantos puntos */
  partes: 'modos',                                               /* el nombre de lo que se compara en la sala 3 también lo abre: #las-urnas es #dos&modo=urnas */
}, process.argv.slice(2));
