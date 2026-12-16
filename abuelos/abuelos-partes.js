/* Lo que el ensamblado de «El árbol que no cabe» tiene que generar, porque no es un archivo fuente tal cual. Es un
   módulo de Node: lo usan abuelos-build.js (para ensamblar) y abuelos-check.js (para comprobarlo). No entra en el HTML.
     hitos(lang)   los sucesos de «Hace cuánto» que caen en el eje del tiempo de la sala 1, con sus fechas de allí y
                   su nombre en ese idioma */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}

/* Los sucesos de «Hace cuánto» no se copian: se leen de sus archivos al ensamblar, con las cuentas de allí (TMP.aAnos)
   y la fecha de cierre de su catálogo. Sale una línea de JavaScript que define HITOS: de cada suceso que cabe en el
   eje más largo de la sala 1, su id, su nombre (n), su fecha como año con decimales en la cuenta de los astrónomos
   (y: el valor central o el centro del intervalo; v y j: lo más antiguo y lo más reciente) y la preferencia con la
   que se rotula allí (prio). */
function lista(lang) {
  const idioma = fs.existsSync(aqui('../tiempo/tiempo-textos.' + lang + '.js')) ? lang : 'es';
  const t = cargar(['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js', '../tiempo/tiempo-textos.' + idioma + '.js'], ['TMP', 'SUCESOS', 'HOY', 'T']);
  const { EJE, NACE } = cargar(['abuelos-data.js'], ['EJE', 'NACE']), hoy = t.TMP.anoDecimal(t.HOY), dos = x => Math.round(x * 100) / 100;
  return t.SUCESOS.map(s => { const f = t.TMP.aAnos(s, hoy); return { id: s.id, n: t.T.sucesos[s.id].n, y: dos(hoy - f.t), v: dos(hoy - f.viejo), j: dos(hoy - f.joven), prio: s.prio }; })
    .filter(h => h.y >= NACE.min + EJE.aire - EJE.lejos && h.y <= NACE.max + EJE.aire);
}
const hitos = lang => 'const HITOS = ' + JSON.stringify(lista(lang)).replace(/</g, '\\u003c') + ';';

module.exports = { hitos, lista };
