/* Ensambla la exposición «Cuánto hay que apretar»: un HTML autocontenido por idioma.
   Uso: node gravedad-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node gravedad-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node gravedad-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada gravedad-textos.<idioma>.js.
   No copia nada de otras exposiciones: lo lee de sus archivos (gravedad-partes.js). El objeto que acompaña a la bola, con su
   nombre, su tamaño y su icono, es de «Órdenes de magnitud»; la masa de la Tierra, de «El reloj que adelanta», y la de la
   Luna y su distancia, de «Dos mareas al día». */
const { partes } = require('./gravedad-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'gravedad-template.html',
  texts: lang => 'gravedad-textos.' + lang + '.js',
  parts: {
    CSS: ['gravedad-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'gravedad-fis.js', PARTES: partes, DATA: 'gravedad-data.js', APP: 'gravedad-app.js',
  },
  names: { es: 'cuanto-hay-que-apretar', en: 'how-hard-to-squeeze' },                 /* archivo en dist/ */
  routes: { es: 'cuanto-hay-que-apretar/', en: 'en/how-hard-to-squeeze/' },           /* ruta pública */
  notas: 'gravedad',                                                                   /* su id en notas/notas-data.js */
  vecinas: ['escalas', 'reloj', 'mareas'],      /* la ayuda enlaza con las tres de las que toma datos */
}, process.argv.slice(2));
