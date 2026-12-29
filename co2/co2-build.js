/* Ensambla «Cuánto tarda en irse el CO₂»: un HTML autocontenido por idioma. Uso:
     node co2-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node co2-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node co2-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   Las series de los modelos y del carbono 14 (co2-tablas.js) las escribe co2-tablas-gen.js a partir de los archivos que
   publican sus autores; aquí entran ya hechas. */
const { hitos } = require('./co2-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'co2-template.html',
  texts: lang => 'co2-textos.' + lang + '.js',
  parts: {
    CSS: ['co2-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: ['../base/base-azar.js', 'co2-fis.js'],
    DATA: ['co2-tablas.js', 'co2-data.js'],
    HITOS: hitos,                                                /* los sucesos de «Hace cuánto» de hace menos de 100 000 años */
    APP: 'co2-app.js',
  },
  names: { es: 'cuanto-tarda-en-irse-el-co2', en: 'how-long-co2-stays' },
  routes: { es: 'cuanto-tarda-en-irse-el-co2/', en: 'en/how-long-co2-stays/' },
  notas: 'co2',
  vecinas: ['tiempo', 'cuerpo'],                                 /* la sala 1 enlaza con lo que pasó hace ese mismo tiempo; la ayuda, con las células que fecha el carbono 14 */
}, process.argv.slice(2));
