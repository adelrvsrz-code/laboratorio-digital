/* Comprueba las cifras derivadas, los textos, las fuentes, los recorridos y la plantilla sin navegador.
   Uso: node precio-check.js */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { PRUEBA: P, TEXTOS: T } = require('./precio-data.js');
const L = require('./precio-app.js');
const { F } = L;

let n = 0;
const ok = (cond, msg) => { n++; assert.ok(cond, msg); };
const igual = (a, b, msg) => { n++; assert.strictEqual(a, b, msg); };
const N = P.escaleras.length, TOPE = P.precios, D = L.derivados(P);

/* 1. Lo que se deduce de las fechas y cifras de referencia */
igual(N, 3, 'tres escaleras');
igual(TOPE, 3, 'tres precios por escalera (los textos de la carta nombran «tres»)');
igual(D.aniosResto, 4, 'aprendizaje corto: 1834 a 1838');
igual(D.aniosCampo, 6, 'aprendizaje del campo: 1834 a 1840');
igual(D.aniosHastaLibres, 5, 'de la ley a la libertad completa');
igual(D.semanas, 6, 'semanas completas entre el 11 de septiembre y el voto de la Cámara');
igual(L.diasEntre(P.cifras.eeuu2001.atentado, P.cifras.eeuu2001.votoCamara), 43, 'días hasta el voto de la Cámara');
igual(D.diasPresentadaVoto, 1, 'presentada un día, votada al siguiente');
ok(D.senadoCuadra, 'Senado: a favor + en contra + sin votar = 100');
igual(D.mayoriaComision, 3, 'mayoría de la comisión de supervisión');
igual(D.aniosPreso, 3, 'años completos entre la condena de Dreyfus y la carta');
igual(D.mesesExilio, 11, 'meses de Zola en Inglaterra');
igual(D.mesesPicquart, 11, 'meses de prisión de Picquart');
igual(D.diasIndulto, 10, 'días entre el veredicto de Rennes y el indulto');
igual(D.aniosTrasZola, 4, 'años entre la muerte de Zola y la rehabilitación');
ok(P.cifras.eeuu2001.permanentes < P.cifras.eeuu2001.caducaban, 'menos poderes permanentes que poderes con caducidad');
ok(P.escaleras[1].situacion.toLowerCase().indexOf(F.palabra(D.semanas) + ' semanas') !== -1, 'el supuesto de la privacidad usa las mismas semanas que la carta');

/* 2. Formato */
igual(F.entero(3000), '3000', 'cuatro cifras sin separación');
igual(F.entero(300000), '300\u202F000', 'seis cifras con espacio fino');
igual(F.entero(800000), '800\u202F000', 'seis cifras con espacio fino');
igual(F.pct(40), '40\u00A0%', 'porcentaje con espacio sin salto');
igual(F.pct(-14.1, 1), '−14,1\u00A0%', 'menos tipográfico y coma decimal');
igual(F.millones(20e6, 0), '20\u00A0millones', 'millones sin decimales, con espacio duro');
igual(F.palabra(16), 'dieciséis', 'números en letra');
igual(F.mayus('seis'), 'Seis', 'mayúscula inicial');
igual(F.fecha([2001, 10, 23]), '23 de octubre', 'fecha corta');
igual(F.fechaLarga([1906, 7, 12]), '12 de julio de 1906', 'fecha larga');
assert.throws(() => F.palabra(21), /sin palabra/, 'no hay palabra para 21'); n++;

/* 3. Escaleras, cartas y fuentes */
const idsFuente = new Set(Object.keys(P.fuentes));
const usadas = new Set();
const usar = (ids, donde, puedeVacia) => {
  ok(Array.isArray(ids) && (puedeVacia || ids.length > 0), 'faltan fuentes en ' + donde);
  ids.forEach((id) => { ok(idsFuente.has(id), `fuente desconocida «${id}» en ${donde}`); usadas.add(id); });
};
const visibles = [T.titulo, T.marca, T.resultado.aviso, T.resultado.ajeno, T.estante.leyenda, T.estante.leyendaAjena];
const nombres = new Set(), cortos = new Set();
P.escaleras.forEach((e) => {
  ok(/^[a-z]+$/.test(e.id), 'identificador simple: ' + e.id);
  ok(e.nombre.length >= 6 && e.nombre.length <= 18, `${e.id}: nombre de ${e.nombre.length} caracteres`);
  ok(!nombres.has(e.nombre), 'nombre repetido: ' + e.nombre); nombres.add(e.nombre);
  ok(e.situacion.length >= 60 && e.situacion.length <= 200, `${e.id}: situación de ${e.situacion.length} caracteres`);
  ok(e.principio.length >= 50 && e.principio.length <= 110, `${e.id}: principio de ${e.principio.length} caracteres`);
  igual(e.precios.length, TOPE, e.id + ': un texto por precio');
  visibles.push(e.nombre, e.situacion, e.principio);
  e.precios.forEach((pr, k) => {
    ok(pr.texto.length >= 60 && pr.texto.length <= 260, `${e.id}, precio ${k + 1}: texto de ${pr.texto.length} caracteres`);
    ['mantener', 'soltar'].forEach((op) => {
      ok(pr[op].length >= 25 && pr[op].length <= 70, `${e.id}, precio ${k + 1}, ${op}: ${pr[op].length} caracteres`);
      visibles.push(pr[op]);
    });
    // las dos opciones pesan parecido a la vista: ninguna dobla a la otra
    ok(Math.max(pr.mantener.length, pr.soltar.length) <= 2 * Math.min(pr.mantener.length, pr.soltar.length), `${e.id}, precio ${k + 1}: opciones descompensadas`);
    visibles.push(pr.texto);
  });
  const c = e.carta;
  ok(Number.isInteger(c.nivel) && c.nivel >= 0 && c.nivel <= TOPE, e.id + ': nivel del caso real');
  ok(/^\d{4}$/.test(c.corto) && c.lugar.indexOf(c.corto) !== -1, e.id + ': el año corto figura en el lugar');
  ok(!cortos.has(c.corto), 'año repetido: ' + c.corto); cortos.add(c.corto);
  usar(c.texto.fuentes, e.id + '.texto');
  ok(c.datos.length >= 3 && c.datos.length <= 4, e.id + ': tres o cuatro datos');
  c.datos.forEach((x, i) => { ok(T.certeza[x.certeza], `${e.id}: certeza desconocida «${x.certeza}»`); usar(x.fuentes, `${e.id}.datos[${i}]`); visibles.push(x.texto(F, P, D)); });
  igual(c.lecturas.length, 2, e.id + ': dos lecturas');
  c.lecturas.forEach((x, i) => { usar(x.fuentes, `${e.id}.lecturas[${i}]`, true); visibles.push(x.titulo, x.texto(F, P, D)); });
  usar(c.despues.fuentes, e.id + '.despues');
  visibles.push(c.lugar, c.titular, c.ellos, c.analogia, c.texto.texto(F, P, D), c.despues.texto(F, P, D));
});
/* Los supuestos no delatan el caso real antes de la carta */
P.escaleras.forEach((e) => {
  const previo = [e.situacion, e.principio].concat(e.precios.map((pr) => pr.texto + ' ' + pr.mantener + ' ' + pr.soltar)).join(' ');
  ok(!/\b(1[89]\d\d|20\d\d)\b/.test(previo), e.id + ': un supuesto contiene un año');
  ok(!/Zola|Dreyfus|esclav|PATRIOT|Estados Unidos|Reino Unido|Francia|británic|11 de septiembre/i.test(previo), e.id + ': un supuesto nombra el caso real');
});
idsFuente.forEach((id) => {
  ok(usadas.has(id), `fuente sin usar: ${id}`);
  ok(/^https:\/\/[a-z0-9.-]+\//.test(P.fuentes[id].url), `URL no https: ${id}`);
  ok(!/\s/.test(P.fuentes[id].url), `URL con espacios: ${id}`);
  ok(P.fuentes[id].corto && P.fuentes[id].titulo, `fuente incompleta: ${id}`);
});

/* 4. Textos que dependen del resultado */
for (let k = 0; k <= TOPE; k++) visibles.push(T.carta.tu(k, TOPE), T.estante.sellada(k, TOPE), T.resultado.iguales(k, TOPE));
igual(new Set([0, 1, 2, 3].map((k) => T.carta.tu(k, TOPE))).size, 4, 'una frase distinta por nivel');
const nom = P.escaleras.map((e) => '«' + e.nombre + '»');
visibles.push(
  T.resultado.mas([nom[0]], 3, TOPE), T.resultado.mas([nom[0], nom[1]], 3, TOPE), T.resultado.mas([nom[0]], 2, TOPE), T.resultado.mas([nom[0], nom[1]], 2, TOPE),
  T.resultado.menos([nom[2]], 0), T.resultado.menos([nom[1], nom[2]], 0), T.resultado.menos([nom[2]], 1), T.resultado.menos([nom[1], nom[2]], 1),
  T.resultado.fila(2, TOPE, 'Francia, 1898', 3), T.resultado.filaAjena(2, TOPE, 'Francia, 1898', 3),
  T.estante.historia('1833', 0, TOPE), T.copia('«A», 2 de 3', '1833: 0 de 3'));
ok(/ ni /.test(T.resultado.mas([nom[0], nom[1]], 3, TOPE)), 'dos pesas sin soltar se unen con «ni»');
Object.keys(T).forEach((grupo) => { if (typeof T[grupo] === 'object') Object.keys(T[grupo]).forEach((k) => { if (typeof T[grupo][k] === 'string') visibles.push(T[grupo][k]); }); });

/* 5. Higiene de textos visibles */
visibles.forEach((t) => {
  ok(typeof t === 'string' && t.trim() === t && t.length > 0, 'texto vacío o con espacios sobrantes');
  ok(!/ {2}/.test(t), 'doble espacio: ' + t);
  ok(!/\d %|\d%/.test(t), 'porcentaje sin espacio de no separación: ' + t);
  ok(!/undefined|NaN|\[object|=>/.test(t), 'valor sin resolver: ' + t);
  ok(!/"|'/.test(t), 'comillas rectas: ' + t);
  ok(!/\d\.\d/.test(t), 'punto decimal: ' + t);
  ok(!/mil millones/.test(t), 'escala corta: ' + t);
  ok(!/\d{5,}/.test(t), 'cifra larga sin separar: ' + t);
  ok(!/—/.test(t), 'raya: ' + t);
});

/* 6. Estado: todas las formas de recorrer las tres escaleras */
const e0 = L.vacio(N);
ok(L.valido(e0, N, TOPE) && L.sinEmpezar(e0) && L.pendiente(e0) === 0, 'estado inicial');
igual(L.dondeSeguir(e0), 'inicio', 'sin empezar se sigue en el inicio');
const finales = {};
const vistas = ['inicio', 'escalera-0', 'escalera-1', 'escalera-2', 'escalera-3', 'escalera-4', 'carta-0', 'carta-1', 'carta-2', 'carta-3', 'carta-4',
  'resultado', 'resultado-000', 'resultado-333', 'resultado-203', 'resultado-444', 'resultado-12', 'resultado-1234', 'resultado-abc', 'otra', '', 'carta-x', 'escalera-1-2'];
let estados = 0;
(function recorrer(e, i) {
  estados++;
  ok(L.valido(e, N, TOPE), 'todo estado alcanzable es válido');
  const pen = L.pendiente(e);
  vistas.forEach((v) => {
    const r = L.vistaPermitida(e, v, N, TOPE);
    igual(L.vistaPermitida(e, r, N, TOPE), r, `la vista permitida es estable (${v} → ${r})`);
    let m;
    if ((m = /^escalera-(\d+)$/.exec(r))) igual(Number(m[1]) - 1, pen, 'solo se abre la escalera pendiente');
    else if ((m = /^carta-(\d+)$/.exec(r))) ok(e.h[Number(m[1]) - 1], 'solo se abre la carta de una escalera cerrada');
    else if ((m = /^resultado-(\d+)$/.exec(r))) ok(L.deCodigo(m[1], N, TOPE), 'el resultado lleva un código válido');
    else igual(r, 'inicio', 'cualquier otra cosa lleva al inicio');
  });
  if (i === N) {
    igual(pen, -1, 'al final no queda nada pendiente');
    const cod = L.codigo(e.n);
    igual(L.dondeSeguir(e), 'resultado-' + cod, 'con todo cerrado se sigue en el resultado');
    igual(L.deCodigo(cod, N, TOPE).join(), e.n.join(), 'el código del enlace se lee de vuelta');
    ok(!L.esAjeno(e, cod), 'el propio resultado no es ajeno');
    finales[cod] = (finales[cod] || 0) + 1;
    return;
  }
  igual(pen, i, 'la escalera pendiente es la que toca');
  if (i > 0 || e.n[0] > 0) igual(L.dondeSeguir(e), 'escalera-' + (i + 1), 'a medias se sigue en la escalera abierta');
  ok(L.esAjeno(e, '000'), 'sin terminar, cualquier resultado es ajeno');
  // soltar ahora
  const s = L.soltar(e, i);
  ok(s !== e && e.h[i] === false, 'soltar no modifica el estado recibido');
  igual(s.n[i], e.n[i], 'soltar no cambia el nivel');
  recorrer(s, i + 1);
  // o aguantar una subida más
  const m2 = L.mantener(e, i, TOPE);
  igual(m2.n[i], e.n[i] + 1, 'mantener sube un nivel');
  igual(m2.h[i], m2.n[i] === TOPE, 'llegar arriba cierra la escalera');
  recorrer(m2, m2.h[i] ? i + 1 : i);
})(e0, 0);
igual(Object.keys(finales).length, Math.pow(TOPE + 1, N), 'se alcanzan los 64 resultados posibles');
ok(Object.keys(finales).every((k) => finales[k] === 1), 'cada resultado se alcanza por un solo camino');
igual(L.mantener(L.soltar(e0, 0), 0, TOPE).n[0], 0, 'una escalera cerrada ya no sube');

/* Estados que no deben aceptarse al leer del almacenamiento */
[null, {}, { n: [0, 0, 0] }, { n: [0, 0], h: [false, false] }, { n: [4, 0, 0], h: [true, false, false] }, { n: [1.5, 0, 0], h: [false, false, false] },
  { n: [3, 0, 0], h: [false, false, false] }, { n: [0, 1, 0], h: [false, false, false] }, { n: [0, 0, 0], h: [false, true, false] },
  { n: [0, 0, 0], h: [1, 0, 0] }, { n: ['1', 0, 0], h: [false, false, false] }
].forEach((o) => ok(!L.valido(o, N, TOPE), 'estado inválido aceptado: ' + JSON.stringify(o)));
[undefined, '', '12', '1234', '4000', '12a', '-12', '1 2'].forEach((s) => igual(L.deCodigo(s, N, TOPE), null, 'código inválido aceptado: ' + s));

/* 7. Extremos y tamaños */
let x = L.extremos([2, 0, 3]);
ok(x.max === 3 && x.min === 0 && !x.iguales && x.idxMax.join() === '2' && x.idxMin.join() === '1', 'extremos de 2, 0, 3');
x = L.extremos([1, 1, 1]);
ok(x.iguales && x.idxMax.length === 3, 'tres pesas iguales');
x = L.extremos([3, 3, 0]);
ok(x.idxMax.join() === '0,1' && x.idxMin.join() === '2', 'empate arriba');
igual(L.escala(0, TOPE), 0.46, 'la pesa más pequeña');
igual(L.escala(TOPE, TOPE), 1, 'la pesa completa');
for (let k = 0; k < TOPE; k++) ok(L.escala(k + 1, TOPE) - L.escala(k, TOPE) > 0.15, 'cada subida se nota a la vista');

/* 8. Plantilla: un marcador por archivo fuente y, mientras sea una prueba, fuera de los buscadores */
const plantilla = fs.readFileSync(path.join(__dirname, 'precio-template.html'), 'utf8');
['{{CSS}}', '{{DATA}}', '{{APP}}'].forEach((m) => igual(plantilla.split(m).length, 2, 'la plantilla contiene una vez ' + m));
ok(plantilla.indexOf('<title>' + T.titulo + '</title>') !== -1, 'el título de la página coincide con el de los textos');
ok(plantilla.indexOf('<h1 tabindex="-1">' + T.titulo + '</h1>') !== -1, 'el titular inicial coincide con el de los textos');
ok(/<meta name="robots" content="noindex">/.test(plantilla), 'la prueba debe llevar noindex');
ok(!/laboratorio-digital\/(?!pruebas)/.test(plantilla), 'la prueba no enlaza a las portadas ni a las exposiciones');
['id="cab"', 'id="estante"', 'id="inicio"', 'id="vista"', 'id="arranque-botones"', 'id="lista-fuentes"'].forEach((id) => ok(plantilla.indexOf(id) !== -1, 'falta ' + id));
ok(plantilla.indexOf(F.entero(P.cifras.uk1833.liberados)) !== -1, 'el pie cita la estimación de liberados con el mismo formato');

console.log(`precio-check: ${n} comprobaciones, sin problemas`);
console.log(`Estados recorridos: ${estados}; resultados posibles: ${Object.keys(finales).length}`);
