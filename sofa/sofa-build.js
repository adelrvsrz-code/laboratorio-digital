/* Ensambla la exposición «Sin moverte del sofá»: un HTML autocontenido por idioma.
   Uso: node sofa-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node sofa-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node sofa-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada sofa-textos.<idioma>.js.
   No copia nada de otras exposiciones: lo lee de sus archivos (sofa-partes.js). Los lugares, con su latitud y su nombre, son
   los de «La misma Luna». */
const { partes } = require('./sofa-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'sofa-template.html',
  texts: lang => 'sofa-textos.' + lang + '.js',
  parts: {
    CSS: ['sofa-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'sofa-fis.js', PARTES: partes, DATA: 'sofa-data.js', APP: 'sofa-app.js',
  },
  names: { es: 'sin-moverte-del-sofa', en: 'without-leaving-the-sofa' },                 /* archivo en dist/ */
  routes: { es: 'sin-moverte-del-sofa/', en: 'en/without-leaving-the-sofa/' },           /* ruta pública */
  notas: 'sofa',                                                                         /* su id en notas/notas-data.js */
  vecinas: ['luna', 'mareas', 'gemelos', 'mirada'],      /* la ayuda enlaza con la que le da los lugares y con otras tres */
}, process.argv.slice(2));
