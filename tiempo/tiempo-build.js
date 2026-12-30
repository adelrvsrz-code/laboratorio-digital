/* Ensambla la exposición «Hace cuánto»: un HTML autocontenido por idioma.
   Uso: node tiempo-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node tiempo-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node tiempo-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada tiempo-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'tiempo-template.html',
  texts: lang => 'tiempo-textos.' + lang + '.js',
  parts: {
    CSS: ['tiempo-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: 'tiempo-mat.js', DATA: 'tiempo-data.js', APP: 'tiempo-app.js',
    A_LA_VEZ: require('../mientras/mientras-partes.js').aLaVez,      /* quién había a la vez que cada suceso de historia escrita, en otros lugares */
    LUZ_HOY: require('../mirada/mirada-partes.js').luzHoy,           /* los sucesos cuya luz sigue «Qué verían hoy de nosotros» */
  },
  names: { es: 'hace-cuanto', en: 'how-long-ago' },             /* archivo en dist/ */
  routes: { es: 'hace-cuanto/', en: 'en/how-long-ago/' },       /* ruta pública */
  notas: 'tiempo',
  /* la ficha de algunos sucesos enlaza con «Todos somos primos», con «El árbol que no cabe», con «Cuánto tarda en irse el CO₂»
     (PRIMOS, ABUELOS y CO2, en tiempo-data.js); la de los de historia escrita, con «Mientras tanto», y la de los de desde que
     hay sistema solar, con «Qué verían hoy de nosotros» */
  vecinas: ['primos', 'abuelos', 'co2', 'mientras', 'mirada'],
}, process.argv.slice(2));
