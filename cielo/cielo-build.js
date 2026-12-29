/* Ensambla «Por qué el cielo es azul»: un HTML autocontenido por idioma. Uso:
     node cielo-build.js                  todos los idiomas en ../dist/, enlazados entre sí
     node cielo-build.js --sitio <dir>    todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node cielo-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos (para probar como artefacto)
   La atmósfera es la de la base (base-atm.js), la misma que usa la herramienta de «El espectro». Las tablas del Sol,
   del ojo y del ozono (cielo-tablas.js) las escribe cielo-tablas-gen.js a partir de sus fuentes; aquí entran ya
   hechas. Enlaza con «El espectro», que cuenta qué luz deja pasar el aire. */
require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'cielo-template.html',
  texts: lang => 'cielo-textos.' + lang + '.js',
  parts: {
    CSS: ['cielo-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-apriete.js', '../base/base-idioma.js', '../base/base-errores.js'],
    FIS: ['../base/base-atm.js', 'cielo-fis.js'],
    DATA: ['cielo-tablas.js', 'cielo-data.js'],
    APP: 'cielo-app.js',
  },
  names: { es: 'por-que-el-cielo-es-azul', en: 'why-the-sky-is-blue' },
  routes: { es: 'por-que-el-cielo-es-azul/', en: 'en/why-the-sky-is-blue/' },
  notas: 'cielo',
  vecinas: ['espectro'],
}, process.argv.slice(2));
