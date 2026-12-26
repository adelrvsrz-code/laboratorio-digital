/* Ensambla la exposición «El espectro»: un HTML autocontenido por idioma.
   Uso: node espectro-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node espectro-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node espectro-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada espectro-textos.<idioma>.js. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'espectro-template.html',
  texts: lang => 'espectro-textos.' + lang + '.js',
  parts: {
    CSS: ['espectro-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: 'espectro-fis.js', DATA: 'espectro-data.js', APP: 'espectro-app.js',
  },
  names: { es: 'el-espectro', en: 'the-spectrum' },                    /* archivo en dist/ */
  routes: { es: 'el-espectro/', en: 'en/the-spectrum/' },              /* ruta pública */
  notas: 'espectro',                                                   /* su id en notas/notas-data.js */
  vecinas: ['cielo'],                                                  /* la ayuda enlaza con «Por qué el cielo es azul» */
  partes: 'bandas',                                                    /* el nombre de una banda también la abre: #microondas es #micro */
}, process.argv.slice(2));
