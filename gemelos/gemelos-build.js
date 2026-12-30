/* Ensambla la exposición «El gemelo que vuelve más joven»: un HTML autocontenido por idioma.
   Uso: node gemelos-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node gemelos-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node gemelos-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada gemelos-textos.<idioma>.js. La física son dos archivos: el de «El reloj que adelanta», tal
   cual, del que salen las velocidades de las dos órbitas, y el propio. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'gemelos-template.html',
  texts: lang => 'gemelos-textos.' + lang + '.js',
  parts: {
    CSS: ['gemelos-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: ['../reloj/reloj-fis.js', 'gemelos-fis.js'], DATA: 'gemelos-data.js', APP: 'gemelos-app.js',
  },
  names: { es: 'el-gemelo-que-vuelve-mas-joven', en: 'the-twin-who-comes-back-younger' },             /* archivo en dist/ */
  routes: { es: 'el-gemelo-que-vuelve-mas-joven/', en: 'en/the-twin-who-comes-back-younger/' },       /* ruta pública */
  notas: 'gemelos',
  vecinas: ['mirada'],                                               /* la ayuda enlaza con «Qué verían hoy de nosotros» */
  partes: 'velocidades',                                              /* el nombre de una velocidad también la abre: #satelite-gps es #luz&vel=gps */
}, process.argv.slice(2));
