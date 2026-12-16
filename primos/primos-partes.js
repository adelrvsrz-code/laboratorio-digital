/* Lo que el ensamblado de «Todos somos primos» tiene que generar, porque no es un archivo fuente tal cual. Es un módulo
   de Node: lo usan primos-build.js (para ensamblar) y primos-check.js (para comprobarlo). No entra en el HTML.
     hitos(lang)   los sucesos de «Hace cuánto» que caen en la regla, con sus fechas de allí y su nombre en ese idioma
     fotos()       las imágenes, cada una en su <script>
     IMAGENES      de qué seres vivos hay imagen, y en qué archivo */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}

/* Los sucesos de «Hace cuánto» no se copian: se leen de sus archivos al ensamblar, con las cuentas de allí (TMP.aAnos)
   y la fecha de cierre de su catálogo. Sale una línea de JavaScript que define HITOS: de cada suceso que cae entre los
   dos extremos de la regla, su id, su nombre (n), su fecha en Ma (c: el valor central o el centro del intervalo; v y
   j: lo más antiguo y lo más reciente) y la preferencia con la que se rotula allí (prio). */
function hitos(lang) {
  const idioma = fs.existsSync(aqui('../tiempo/tiempo-textos.' + lang + '.js')) ? lang : 'es';
  const t = cargar(['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js', '../tiempo/tiempo-textos.' + idioma + '.js'], ['TMP', 'SUCESOS', 'HOY', 'T']);
  const { EJE } = cargar(['primos-data.js'], ['EJE']), hoy = t.TMP.anoDecimal(t.HOY), seis = x => Number((x / 1e6).toPrecision(7));
  const lista = t.SUCESOS.map(s => { const f = t.TMP.aAnos(s, hoy); return { id: s.id, n: t.T.sucesos[s.id].n, c: seis(f.t), v: seis(f.viejo), j: seis(f.joven), prio: s.prio }; })
    .filter(h => h.c >= EJE.min && h.c <= EJE.max);
  return 'const HITOS = ' + JSON.stringify(lista).replace(/</g, '\\u003c') + ';';
}

/* Las imágenes. Las de primos-imagenes/<id>.avif son las propias; mientras llegan por lotes, las de estos seres vivos
   (y la de la mitocondria, para el recorrido) son las de «Órdenes de magnitud», que ya estaban hechas. */
const DE_ESCALAS = ['humano', 'gato', 'elefante', 'ballena', 'hormiga', 'tardigrado', 'ecoli', 'secuoya', 'arroz', 'mitocondria'];
let _img;
function imagenes() {
  if (_img) return _img;
  const { SERES } = cargar(['primos-data.js'], ['SERES']);
  _img = {};
  for (const id of SERES.map(s => s.id).concat('mitocondria')) {
    const propia = aqui('primos-imagenes/' + id + '.avif'), ajena = aqui('../escalas/escalas-imagenes/' + id + '.avif');
    if (fs.existsSync(propia)) _img[id] = propia; else if (DE_ESCALAS.includes(id)) _img[id] = ajena;
  }
  return _img;
}
/* cada una en su <script>, al final del HTML: la página arranca con los iconos y cambia cada uno por su imagen */
const fotos = () => Object.entries(imagenes()).map(([id, f]) => `<script>window.FOTO&&FOTO("${id}","${fs.readFileSync(f).toString('base64')}")</script>`).join('\n');

module.exports = { hitos, fotos, imagenes, DE_ESCALAS };
