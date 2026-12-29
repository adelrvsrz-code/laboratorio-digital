/* Ensambla «Dos mareas al día»: un HTML autocontenido por idioma. Uso:
     node mareas-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node mareas-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node mareas-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   La astronomía y las costas son las de «La misma Luna», y se leen de sus archivos. Las ondas de los puertos (mareas-puertos.js) y
   las del mar entero (mareas-mar.js) las escriben mareas-puertos-gen.js y mareas-mar-gen.py a partir de los archivos que publican
   sus autores; aquí entran ya hechas. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'mareas-template.html',
  texts: lang => 'mareas-textos.' + lang + '.js',
  parts: {
    CSS: ['mareas-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    MAT: ['../luna/luna-astro.js', '../luna/luna-mapa.js', 'mareas-mat.js', 'mareas-mapa.js'],
    DATA: ['mareas-mar.js', 'mareas-puertos.js', 'mareas-data.js'],
    APP: 'mareas-app.js',
  },
  names: { es: 'dos-mareas-al-dia', en: 'two-tides-a-day' },
  routes: { es: 'dos-mareas-al-dia/', en: 'en/two-tides-a-day/' },
  notas: 'mareas',
  vecinas: ['luna', 'ondas', 'mapa'],                            /* la Luna de esa hora, la suma de ondas y el mapa que no agranda nada */
  partes: 'modos',                                                /* el nombre de una manera de mirar también la abre: #suelta es #caer&v=suelta */
}, process.argv.slice(2));
