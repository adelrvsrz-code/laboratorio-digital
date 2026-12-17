/* Herramienta de desarrollo de «Todos somos primos»: vuelve a sacar del árbol fechado de los mamíferos las dieciocho
   fechas que primos-data.js toma de él, y comprueba que el árbol junta a los diecinueve mamíferos del catálogo en el
   mismo orden.

   El árbol es el de Álvarez-Carretero y otros (Nature, 2022), 4705 especies, y no está en el repositorio: se baja del
   depósito del artículo (https://doi.org/10.6084/m9.figshare.14885691, archivo Alvarez-Carretero_etal_SI.zip, carpeta
   timetrees/01_step2/). Son tres árboles en formato Newick con la misma forma: en uno la longitud de cada rama sale de
   la media de la edad de cada nodo (4705sp_mean.nwk) y en los otros dos, de los extremos de su intervalo de
   credibilidad del 95 % (4705sp_ci025.nwk y 4705sp_ci975.nwk). La unidad es 100 millones de años.

   Uso: node primos-mamiferos.js <4705sp_mean.nwk> <4705sp_ci025.nwk> <4705sp_ci975.nwk>
   Sale con error si alguna fecha, redondeada a dos decimales, no es la de primos-data.js. */
const fs = require('fs'), path = require('path'), vm = require('vm');

/* el nombre de cada mamífero del catálogo en el árbol */
const EN_EL_ARBOL = {
  humano: 'homo_sapiens', chimpance: 'pan_troglodytes', gorila: 'gorilla_gorilla', raton: 'mus_musculus',
  murcielago: 'pipistrellus_pipistrellus', gato: 'felis_catus', hiena: 'crocuta_crocuta', perro: 'canis_lupus',
  foca: 'phoca_vitulina', vaca: 'bos_taurus', hipopotamo: 'hippopotamus_amphibius', ballena: 'balaenoptera_musculus',
  delfin: 'tursiops_truncatus', elefante: 'loxodonta_africana', manati: 'trichechus_manatus',
  daman: 'procavia_capensis', armadillo: 'dasypus_novemcinctus', canguro: 'macropus_rufus',
  ornitorrinco: 'ornithorhynchus_anatinus',
};
const ESTUDIO = 'alv22', UNIDAD = 100;

/* Newick → nodos { p: padre, h: hijos, nombre, l: longitud de su rama } */
function leer(s) {
  let i = 0;
  const nodos = [];
  function nodo(p) {
    const n = { p, h: [], nombre: '', l: 0 };
    nodos.push(n);
    if (s[i] === '(') {
      i++;
      for (;;) {
        n.h.push(nodo(n));
        if (s[i] === ',') { i++; continue; }
        if (s[i] === ')') { i++; break; }
        throw new Error('árbol mal formado en el carácter ' + i);
      }
    }
    let j = i;
    while (j < s.length && !':,();'.includes(s[j])) j++;
    n.nombre = s.slice(i, j); i = j;
    if (s[i] === ':') {
      j = ++i;
      while (j < s.length && !',();'.includes(s[j])) j++;
      n.l = parseFloat(s.slice(i, j)); i = j;
    }
    return n;
  }
  const raiz = nodo(null);
  return { raiz, nodos };
}
/* La edad de un nodo es su altura sobre las hojas. Devuelve cuánto se aparta el árbol de tener todas las hojas a la
   misma altura (hoy). */
function fechar(t) {
  let peor = 0;
  (function rec(n) {
    if (!n.h.length) { n.edad = 0; return; }
    let a = null;
    for (const h of n.h) { rec(h); const x = h.edad + h.l; if (a === null) a = x; else { peor = Math.max(peor, Math.abs(a - x)); a = Math.max(a, x); } }
    n.edad = a;
  })(t.raiz);
  return peor;
}
const hoja = (t, nombre) => { const r = t.nodos.filter(n => !n.h.length && n.nombre === nombre); if (r.length !== 1) throw new Error('«' + nombre + '» está ' + r.length + ' veces en el árbol'); return r[0]; };
function comun(nodos) {
  let c = nodos[0];
  for (const n of nodos.slice(1)) { const s = new Set(); for (let x = c; x; x = x.p) s.add(x); let y = n; while (y && !s.has(y)) y = y.p; c = y; }
  return c;
}
const bajo = (n, x) => { for (; x; x = x.p) if (x === n) return true; return false; };

function main(argv) {
  if (argv.length !== 3) { console.error('uso: node primos-mamiferos.js <4705sp_mean.nwk> <4705sp_ci025.nwk> <4705sp_ci975.nwk>'); return 2; }
  const ctx = {}; vm.createContext(ctx);
  const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  vm.runInContext(src('primos-mat.js') + '\n' + src('primos-data.js') + '\nthis.PRI = PRI; this.SERES = SERES; this.CRUCES = CRUCES;', ctx);
  const A = ctx.PRI.arbol(ctx.SERES, ctx.CRUCES), ids = Object.keys(EN_EL_ARBOL);
  const [media, ic025, ic975] = argv.map(f => leer(fs.readFileSync(f, 'utf8').trim()));
  const desv = [media, ic025, ic975].map(fechar);
  console.log('hojas: ' + media.nodos.filter(n => !n.h.length).length + '; lo más que se aparta una hoja de «hoy»: ' + (Math.max(...desv) * UNIDAD).toFixed(4) + ' Ma');
  let mal = desv.some(d => d * UNIDAD > 0.01) ? 1 : 0;
  if (mal) console.log('MAL  los árboles no tienen todas las hojas a la misma altura');
  const propios = ctx.CRUCES.filter(c => c.e.f === ESTUDIO), dos = x => x.toFixed(2);
  if (propios.length !== ids.length - 1) { console.log('MAL  se esperaban ' + (ids.length - 1) + ' cruces de ' + ESTUDIO + ' y hay ' + propios.length); mal++; }
  for (const c of propios) {
    const suyos = A.hojas(c.id);
    if (suyos.some(id => !EN_EL_ARBOL[id])) { console.log('MAL  ' + c.id + ' junta algo que no es un mamífero del catálogo'); mal++; continue; }
    const en = t => comun(suyos.map(id => hoja(t, EN_EL_ARBOL[id])));
    /* el mismo orden: bajo ese nodo del árbol no cuelga ningún otro mamífero del catálogo */
    const intrusos = ids.filter(id => !suyos.includes(id) && bajo(en(media), hoja(media, EN_EL_ARBOL[id])));
    const v = dos(en(media).edad * UNIDAD), a = dos(en(ic975).edad * UNIDAD), b = dos(en(ic025).edad * UNIDAD);
    const ok = !intrusos.length && v === dos(c.e.v) && a === dos(c.e.r[0]) && b === dos(c.e.r[1]);
    if (!ok) mal++;
    console.log((ok ? 'ok   ' : 'MAL  ') + c.id.padEnd(16) + v.padStart(7) + ' (' + a + '–' + b + ')' + (ok ? '' : '   en primos-data.js: ' + dos(c.e.v) + ' (' + dos(c.e.r[0]) + '–' + dos(c.e.r[1]) + ')' + (intrusos.length ? '; en el árbol cuelgan además ' + intrusos.join(', ') : '')));
  }
  console.log(mal ? mal + ' diferencias' : 'las ' + propios.length + ' fechas coinciden con el árbol publicado');
  return mal ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { leer, fechar, comun, EN_EL_ARBOL };
