/* Lo que el ensamblado de «Qué verían hoy de nosotros» tiene que generar, porque no es un archivo fuente tal cual. Es un
   módulo de Node: lo usan mirada-build.js (para ensamblar), mirada-check.js (para comprobarlo) y la nota del sitio. No entra
   en el HTML.
     hitos(lang)     los sucesos de «Hace cuánto» desde que hay sistema solar, con su fecha como la da su fuente y su
                     nombre en ese idioma: por dónde va hoy la luz de cada uno lo calcula la página, con el día en que se abre
     tamanos(lang)   los tamaños de «Órdenes de magnitud» que usa la sala 2, con su nombre en ese idioma
     partes(lang)    las dos cosas, como JavaScript, para el marcador {{PARTES}} de la plantilla */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
const idioma = (prefijo, lang) => fs.existsSync(aqui(`../${prefijo}/${prefijo}-textos.${lang}.js`)) ? lang : 'es';
const datos = () => cargar(['../base/base-cosmos.js', 'mirada-mat.js', 'mirada-data.js'], ['SUCESOS_CLAVE', 'COSAS', 'REFERENCIAS']);

/* Los sucesos de «Hace cuánto» no se copian: se leen de sus archivos al ensamblar. De cada uno va lo que su cuenta
   (TMP.aAnos, de tiempo-mat.js, que la página carga tal cual) necesita para decir cuánto hace de él el día en que se abre
   la página: la fecha en la forma en que la da su fuente (ma, ka, bp, b2k, ano o fecha) y su margen (e, mas, menos); además,
   con cuántos decimales la da (dec), a cuánto se redondea al escribirla (paso), si solo es una fecha mínima (min), su nivel
   de certeza allí (z) y su preferencia (prio). Quedan fuera los anteriores al sistema solar: de entonces no hay luz de
   aquí. cierre: la fecha en que se cerró aquel catálogo. */
const CAMPOS = ['ma', 'ka', 'bp', 'b2k', 'ano', 'fecha', 'e', 'mas', 'menos', 'dec', 'paso', 'min', 'red', 'z', 'prio'];
function hitos(lang) {
  const t = cargar(['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js', '../tiempo/tiempo-textos.' + idioma('tiempo', lang) + '.js'], ['TMP', 'SUCESOS', 'HOY', 'T']);
  const hoy = t.TMP.anoDecimal(t.HOY), sol = t.SUCESOS.find(s => s.id === datos().SUCESOS_CLAVE.sol);
  if (!sol) throw new Error('«Hace cuánto» ya no tiene el suceso del que cuelga esta exposición: ' + datos().SUCESOS_CLAVE.sol);
  const tope = t.TMP.aAnos(sol, hoy).viejo;
  const lista = t.SUCESOS.filter(s => t.TMP.aAnos(s, hoy).t <= tope).map(s => {
    const o = { id: s.id, n: t.T.sucesos[s.id].n }; for (const k of CAMPOS) if (s[k] != null) o[k] = s[k]; return o;
  });
  return { cierre: t.HOY, lista };
}

/* Los tamaños de «Órdenes de magnitud», en metros, con su nombre: lo que se mira en la sala 2 y las referencias de su
   regla de espejos. */
function tamanos(lang) {
  const e = cargar(['../escalas/escalas-data.js', '../escalas/escalas-textos.' + idioma('escalas', lang) + '.js'], ['OBJECTS', 'T']), d = datos(), o = {};
  for (const id of [...d.COSAS.map(c => c.de), ...d.REFERENCIAS.map(r => r.de)]) {
    const x = e.OBJECTS.find(q => q.id === id); if (!x || !e.T.obj[id]) throw new Error('«Órdenes de magnitud» ya no tiene «' + id + '»');
    o[id] = { s: x.s, n: e.T.obj[id].n };
  }
  return o;
}

const js = (nombre, valor) => 'const ' + nombre + ' = ' + JSON.stringify(valor).replace(/</g, '\\u003c') + ';';
const partes = lang => js('HITOS', hitos(lang)) + '\n' + js('TAMANOS', tamanos(lang));

module.exports = { hitos, tamanos, partes };
