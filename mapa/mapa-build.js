/* Ensambla «El mapa que miente»: un HTML autocontenido por idioma. Uso:
     node mapa-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node mapa-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node mapa-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   La tierra y el mar del fondo son las costas de «La misma Luna» (luna-mapa.js) y su rasterizado (luna-render.js),
   leídos de sus archivos. Las siluetas de las piezas (mapa-piezas.js) las escribe mapa-piezas-gen.js a partir de
   Natural Earth; aquí entran ya hechas. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'mapa-template.html',
  texts: lang => 'mapa-textos.' + lang + '.js',
  parts: {
    CSS: ['mapa-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    GEO: ['../luna/luna-mapa.js', '../luna/luna-render.js', 'mapa-geo.js', 'mapa-ras.js'],
    DATA: ['mapa-piezas.js', 'mapa-data.js'],
    APP: 'mapa-app.js',
  },
  names: { es: 'el-mapa-que-miente', en: 'the-map-that-lies' },
  routes: { es: 'el-mapa-que-miente/', en: 'en/the-map-that-lies/' },
  notas: 'mapa',
  vecinas: ['mareas'],                                                 /* la ayuda enlaza con un mapa que conserva las superficies, y por qué le hace falta */
}, process.argv.slice(2));
