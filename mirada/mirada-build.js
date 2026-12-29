/* Ensambla la exposición «Qué verían hoy de nosotros»: un HTML autocontenido por idioma.
   Uso: node mirada-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node mirada-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node mirada-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada mirada-textos.<idioma>.js.
   No copia nada de otras exposiciones: lo lee de sus archivos. El universo es el de la base (base-cosmos.js); los sucesos y
   su cuenta, los de «Hace cuánto» (tiempo-mat.js tal cual, y de sus datos, lo que escoge mirada-partes.js); los tamaños,
   los de «Órdenes de magnitud» (también mirada-partes.js), y la Tierra de la ventana, las costas y el rasterizado de
   «La misma Luna» (luna-mapa.js y luna-render.js). */
const { partes } = require('./mirada-partes.js');
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'mirada-template.html',
  texts: lang => 'mirada-textos.' + lang + '.js',
  parts: {
    CSS: ['mirada-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    COSMOS: '../base/base-cosmos.js',
    TIEMPO: '../tiempo/tiempo-mat.js',
    GEO: ['../luna/luna-mapa.js', '../luna/luna-render.js'],
    PARTES: partes,
    MAT: 'mirada-mat.js', DATA: 'mirada-data.js', APP: 'mirada-app.js',
  },
  names: { es: 'que-verian-hoy-de-nosotros', en: 'what-they-would-see-of-us-today' },             /* archivo en dist/ */
  routes: { es: 'que-verian-hoy-de-nosotros/', en: 'en/what-they-would-see-of-us-today/' },       /* ruta pública */
  notas: 'mirada',                                                                                /* su id en notas/notas-data.js */
  vecinas: ['tiempo', 'escalas', 'gemelos'],      /* la ayuda enlaza con las dos de las que lee sus datos y con la que cuenta qué es «a la vez» para quien viaja deprisa */
}, process.argv.slice(2));
