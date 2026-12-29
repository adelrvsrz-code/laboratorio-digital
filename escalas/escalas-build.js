/* Ensambla la exposición «Órdenes de magnitud»: un HTML autocontenido por idioma.
   Uso: node escalas-build.js                  todos los idiomas en ../dist/ (se enlazan entre sí)
        node escalas-build.js --sitio <dir>    todos los idiomas en su ruta pública dentro de <dir> (lo usa el despliegue)
        node escalas-build.js --suelto [dir]   todos los idiomas sin enlace entre ellos, para probarlos como artefacto
   Hay un idioma por cada escalas-textos.<idioma>.js. */
const fs = require('fs'), path = require('path'), vm = require('vm');

/* Las imágenes (escalas-imagenes/<id>.avif) van incrustadas al final del HTML, cada una en su <script>, que se la pasa a
   la exposición con FOTO(id, base64). Así la página arranca con los iconos, como siempre, y cambia cada uno por su imagen
   según llega el resto del archivo. Primero van las más cercanas a la escala humana, que es donde se empieza. */
let hechas = null;
function fotos() {
  if (hechas) return hechas;
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(['escalas-data.js', 'escalas-imagenes.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\nthis.OBJECTS = OBJECTS; this.IMAGENES = IMAGENES;', ctx);
  const lg = Object.fromEntries(ctx.OBJECTS.map(o => [o.id, Math.log10(o.s)]));
  const ids = Object.keys(ctx.IMAGENES).sort((a, b) => Math.abs(lg[a] - lg.humano) - Math.abs(lg[b] - lg.humano));
  return hechas = ids.map(id => `<script>window.FOTO&&FOTO("${id}","${fs.readFileSync(path.join(__dirname, 'escalas-imagenes', id + '.avif')).toString('base64')}")</script>`).join('\n');
}

require('../base/base-build.js').buildAll({
  dir: __dirname,
  template: 'escalas-template.html',
  texts: lang => 'escalas-textos.' + lang + '.js',
  parts: {
    CSS: ['escalas-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-controles.css'],
    BASE: ['../base/base-fmt.js', '../base/base-idioma.js', '../base/base-errores.js'],
    DATA: ['escalas-data.js', 'escalas-imagenes.js'], ICONS: ['../base/base-azar.js', 'escalas-icons.js'], APP: 'escalas-app.js',
    FOTOS: fotos,
    /* cómo dice «Qué verían hoy de nosotros» «desde» cada uno de sus lugares, para el enlace de la ficha: se lee de sus textos al ensamblar */
    MIRADA: require('../mirada/mirada-partes.js').desdeJs,
  },
  names: { es: 'ordenes-de-magnitud', en: 'orders-of-magnitude' },                  /* archivo en dist/ */
  routes: { es: 'ordenes-de-magnitud/', en: 'en/orders-of-magnitude/' },            /* ruta pública */
  notas: 'escalas',                                                                 /* su id en notas/notas-data.js */
  partes: 'obj',                                                                    /* un objeto se abre también con el nombre que se lee (base/base-salas.js) */
  vecinas: ['mirada'],                                                              /* {{EXPO:mirada}} en la plantilla: la ficha de 18 objetos enlaza con «Qué verían hoy de nosotros» */
}, process.argv.slice(2));
