/* Ensambla «El censo de tu cuerpo»: un HTML autocontenido por idioma. Uso:
     node cuerpo-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node cuerpo-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node cuerpo-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   El sitio de cada grano se calcula aquí, siempre igual (tarda unos segundos), y la curva del carbono 14 se lee de los
   archivos de «Cuánto tarda en irse el CO₂»: cuerpo-partes.js hace las dos cosas. */
const { granos, bomba } = require('./cuerpo-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'cuerpo-template.html',
  texts: lang => 'cuerpo-textos.' + lang + '.js',
  parts: {
    CSS: ['cuerpo-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'cuerpo-mat.js',
    DATA: 'cuerpo-data.js',
    GRANOS: () => granos() + '\n' + bomba(),
    APP: 'cuerpo-app.js',
  },
  names: { es: 'el-censo-de-tu-cuerpo', en: 'a-census-of-your-body' },
  routes: { es: 'el-censo-de-tu-cuerpo/', en: 'en/a-census-of-your-body/' },
  notas: 'cuerpo',
  vecinas: ['co2', 'elementos'],                                 /* la curva que fecha las células, y el mismo cuerpo contado por átomos */
}, process.argv.slice(2));
