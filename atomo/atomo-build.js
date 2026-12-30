/* Ensambla la exposición «Vacío para quién»: un HTML autocontenido por idioma.
   Uso: node atomo-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node atomo-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node atomo-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada atomo-textos.<idioma>.js.
   No copia nada de otras exposiciones: lo lee de sus archivos (atomo-partes.js). El diámetro de la Tierra es el de «Órdenes
   de magnitud»; la distancia a Próxima, la de «Qué verían hoy de nosotros», y los nombres de los elementos, los de «Dónde se
   forjó cada elemento». La tabla de las nubes (atomo-nube.js) no se calcula al ensamblar: la hace atomo-nube-gen.js, y
   atomo-check.js comprueba que esté al día. */
const { partes } = require('./atomo-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'atomo-template.html',
  texts: lang => 'atomo-textos.' + lang + '.js',
  parts: {
    CSS: ['atomo-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-azar.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'atomo-fis.js', NUBE: 'atomo-nube.js', PARTES: partes, DATA: 'atomo-data.js', APP: 'atomo-app.js',
  },
  names: { es: 'vacio-para-quien', en: 'empty-for-whom' },                 /* archivo en dist/ */
  routes: { es: 'vacio-para-quien/', en: 'en/empty-for-whom/' },           /* ruta pública */
  notas: 'atomo',                                                          /* su id en notas/notas-data.js */
  vecinas: ['escalas', 'elementos', 'mirada'],      /* la ayuda enlaza con las tres de las que lee sus datos */
}, process.argv.slice(2));
