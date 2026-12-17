/* Herramienta de desarrollo de «Todos somos primos»: vuelve a sacar del árbol fechado de las aves las cuatro fechas que
   primos-data.js toma de él, y comprueba que el árbol junta a las cinco aves del catálogo en el mismo orden. Es la
   hermana de primos-mamiferos.js, y toma de ella cómo se fecha un árbol y cómo se busca un antepasado común.

   El árbol es el de Stiller y otros (Nature, 2024), 363 especies, y no está en el repositorio: se baja del archivo de
   datos del artículo, en ERDA, de la Universidad de Copenhague (https://doi.org/10.17894/ucph.85624f66-c8e5-4b89-8e8a-fe984ca89e4a),
   carpeta 04_timetree/, archivo main_alternative_mod.tre: «the main time-calibrated phylogeny», el árbol principal
   fechado con MCMCTree. Va en formato NEXUS: las hojas, numeradas (bloque Translate); cada rama, con su duración en
   millones de años; y cada nodo, con el intervalo de credibilidad del 95 % de su edad en un comentario
   (height_95%_HPD). El artículo da sus fechas con un decimal, y con uno se redondean aquí.

   Uso: node primos-aves.js <main_alternative_mod.tre>
   Sale con error si alguna fecha, redondeada a un decimal, no es la de primos-data.js. */

/* el nombre de cada ave del catálogo en el árbol */
const EN_EL_ARBOL_AVES = {
  gallina: 'Gallus_gallus', gorrion: 'Passer_domesticus', halcon: 'Falco_peregrinus', aguila: 'Aquila_chrysaetos',
  avestruz: 'Struthio_camelus',
};
const ESTUDIO_AVES = 'stiller24';

/* NEXUS → nodos { p: padre, h: hijos, nombre (el de la especie en las hojas), l: longitud de su rama, hpd } */
function leerNexus(texto) {
  const nombres = {}, tr = /\btranslate\b([\s\S]*?);/i.exec(texto);
  if (tr) for (const x of tr[1].split(',')) { const m = /^\s*(\S+)\s+'?([^'\s]+)'?\s*$/.exec(x); if (m) nombres[m[1]] = m[2]; }
  const t = /\btree\s+[^=]+=\s*(?:\[[^\]]*\]\s*)*(\([^;]*);/i.exec(texto);
  if (!t) throw new Error('el archivo no lleva ningún árbol');
  const s = t[1].replace(/\s+/g, ''), nodos = [];
  let i = 0;
  const comentarios = n => { while (s[i] === '[') { const j = s.indexOf(']', i); if (j < 0) throw new Error('comentario sin cerrar en el carácter ' + i); n.com += s.slice(i + 1, j); i = j + 1; } };
  function nodo(p) {
    const n = { p, h: [], nombre: '', l: 0, com: '' };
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
    while (j < s.length && !':,();['.includes(s[j])) j++;
    n.nombre = s.slice(i, j); i = j;
    comentarios(n);
    if (s[i] === ':') {
      j = ++i;
      while (j < s.length && !',();['.includes(s[j])) j++;
      n.l = parseFloat(s.slice(i, j)); i = j;
      comentarios(n);
    }
    if (!n.h.length && nombres[n.nombre]) n.nombre = nombres[n.nombre];
    const hpd = /height_95%_HPD=\{([^,}]+),([^,}]+)\}/.exec(n.com);
    if (hpd) n.hpd = [parseFloat(hpd[1]), parseFloat(hpd[2])].sort((a, b) => b - a);
    return n;
  }
  const raiz = nodo(null);
  if (i !== s.length) throw new Error('sobra texto detrás del árbol, en el carácter ' + i);
  return { raiz, nodos };
}

/* Las fechas de los cruces de este estudio. propios: [{ id, hojas: [ids del catálogo], e }]; mam: lo que exporta
   primos-mamiferos.js (fechar, comun). Devuelve las líneas del informe y cuántas fechas no coinciden. */
function comprobarAves(t, propios, mam) {
  const lineas = [], uno = x => x.toFixed(1), ids = Object.keys(EN_EL_ARBOL_AVES);
  const desv = mam.fechar(t);
  lineas.push('hojas: ' + t.nodos.filter(n => !n.h.length).length + '; lo más que se aparta una hoja de «hoy»: ' + desv.toFixed(4) + ' Ma');
  let mal = desv > 0.01 ? 1 : 0;
  if (mal) lineas.push('MAL  el árbol no tiene todas las hojas a la misma altura');
  const hoja = nombre => { const r = t.nodos.filter(n => !n.h.length && n.nombre === nombre); if (r.length !== 1) throw new Error('«' + nombre + '» está ' + r.length + ' veces en el árbol'); return r[0]; };
  const bajo = (n, x) => { for (; x; x = x.p) if (x === n) return true; return false; };
  for (const c of propios) {
    if (c.hojas.some(id => !EN_EL_ARBOL_AVES[id])) { lineas.push('MAL  ' + c.id + ' junta algo que no es un ave del catálogo'); mal++; continue; }
    const n = mam.comun(c.hojas.map(id => hoja(EN_EL_ARBOL_AVES[id])));
    /* el mismo orden: bajo ese nodo del árbol no cuelga ninguna otra ave del catálogo */
    const intrusos = ids.filter(id => !c.hojas.includes(id) && bajo(n, hoja(EN_EL_ARBOL_AVES[id])));
    if (!n.hpd) { lineas.push('MAL  ' + c.id + ': el nodo del árbol no lleva su intervalo'); mal++; continue; }
    const v = uno(n.edad), a = uno(n.hpd[0]), b = uno(n.hpd[1]);
    const ok = !intrusos.length && c.e.r && v === uno(c.e.v) && a === uno(c.e.r[0]) && b === uno(c.e.r[1]);
    if (!ok) mal++;
    lineas.push((ok ? 'ok   ' : 'MAL  ') + c.id.padEnd(16) + v.padStart(6) + ' (' + a + '–' + b + ')' + (ok ? '' : '   en primos-data.js: ' + uno(c.e.v) + (c.e.r ? ' (' + uno(c.e.r[0]) + '–' + uno(c.e.r[1]) + ')' : '') + (intrusos.length ? '; en el árbol cuelgan además ' + intrusos.join(', ') : '')));
  }
  lineas.push(mal ? mal + ' diferencias' : 'las ' + propios.length + ' fechas coinciden con el árbol publicado');
  return { lineas, mal };
}

function main(argv) {
  if (argv.length !== 1) { console.error('uso: node primos-aves.js <main_alternative_mod.tre>'); return 2; }
  const fs = require('fs'), path = require('path'), vm = require('vm'), mam = require('./primos-mamiferos.js');
  const ctx = {}; vm.createContext(ctx);
  const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  vm.runInContext(src('primos-mat.js') + '\n' + src('primos-data.js') + '\nthis.PRI = PRI; this.SERES = SERES; this.CRUCES = CRUCES;', ctx);
  const A = ctx.PRI.arbol(ctx.SERES, ctx.CRUCES);
  const propios = ctx.CRUCES.filter(c => c.e.f === ESTUDIO_AVES).map(c => ({ id: c.id, hojas: A.hojas(c.id), e: c.e }));
  const aves = Object.keys(EN_EL_ARBOL_AVES);
  let extra = 0;
  if (propios.length !== aves.length - 1) { console.log('MAL  se esperaban ' + (aves.length - 1) + ' cruces de ' + ESTUDIO_AVES + ' y hay ' + propios.length); extra++; }
  const { lineas, mal } = comprobarAves(leerNexus(fs.readFileSync(argv[0], 'utf8')), propios, mam);
  for (const l of lineas) console.log(l);
  return mal + extra ? 1 : 0;
}

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) process.exit(main(process.argv.slice(2)));
if (typeof module !== 'undefined') module.exports = { leerNexus, comprobarAves, EN_EL_ARBOL_AVES };
