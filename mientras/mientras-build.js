/* Ensambla «Mientras tanto»: un HTML autocontenido por idioma. Uso:
     node mientras-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node mientras-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node mientras-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   Los sucesos que ya estaban en «Hace cuánto» no se copian: mientras-partes.js los lee de allí, con su fecha y su nombre. */
const { deTiempo } = require('./mientras-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'mientras-template.html',
  texts: lang => 'mientras-textos.' + lang + '.js',
  parts: {
    CSS: ['mientras-styles.css', '../base/base-idioma.css', '../base/base-errores.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'mientras-mat.js',
    DATA: 'mientras-data.js',
    DE_TIEMPO: deTiempo,
    APP: 'mientras-app.js',
  },
  names: { es: 'mientras-tanto', en: 'meanwhile' },
  routes: { es: 'mientras-tanto/', en: 'en/meanwhile/' },
  notas: 'mientras',
  vecinas: ['tiempo'],
}, process.argv.slice(2));
