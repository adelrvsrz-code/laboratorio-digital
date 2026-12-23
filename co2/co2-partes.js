/* Lo que el ensamblado de «Cuánto tarda en irse el CO₂» tiene que generar, porque no es un archivo fuente tal cual. Es un
   módulo de Node: lo usan co2-build.js (para ensamblar) y co2-check.js (para comprobarlo). No entra en el HTML.
     hitos(lang)   los sucesos de «Hace cuánto» que caben en el eje de la sala 1, con cuánto hace de cada uno y su nombre
                   en ese idioma, para decir a qué distancia queda, hacia atrás, el momento que se mira hacia delante */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}

/* Los sucesos de «Hace cuánto» no se copian: se leen de sus archivos al ensamblar, con las cuentas de allí (TMP.aAnos) y la
   fecha de cierre de su catálogo. Sale una línea de JavaScript que define HITOS: el año, con decimales, en que se cerró el
   catálogo (hoy) y, de cada suceso de hace entre 5 y 100 000 años, su id, su nombre (n) y los años que hace, del valor
   central o del centro de su intervalo (t), y de sus extremos (v, el más antiguo, y j, el más reciente). */
function lista(lang) {
  const idioma = fs.existsSync(aqui('../tiempo/tiempo-textos.' + lang + '.js')) ? lang : 'es';
  const t = cargar(['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js', '../tiempo/tiempo-textos.' + idioma + '.js'], ['TMP', 'SUCESOS', 'HOY', 'T']);
  const { EJE } = cargar(['../base/base-azar.js', 'co2-fis.js', 'co2-data.js'], ['EJE']), hoy = t.TMP.anoDecimal(t.HOY), dos = x => Math.round(x * 100) / 100;
  return { hoy: dos(hoy), lista: t.SUCESOS.map(s => { const f = t.TMP.aAnos(s, hoy); return { id: s.id, n: t.T.sucesos[s.id].n, t: dos(f.t), v: dos(f.viejo), j: dos(f.joven) }; }).filter(h => h.t >= 5 && h.t <= EJE.max) };
}
const hitos = lang => 'const HITOS = ' + JSON.stringify(lista(lang)).replace(/</g, '\\u003c') + ';';

module.exports = { hitos, lista };
