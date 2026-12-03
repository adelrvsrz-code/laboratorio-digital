/* Comprueba el escenario, los textos, las fuentes, la puntuación y la plantilla sin navegador.
   Uso: node voto-check.js */
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path');
const { ESCENARIO: E, TEXTOS: T } = require('./voto-data.js');
const { F, derivados, valorHaciaNo, ladoDeRespuesta, puntuar } = require('./voto-app.js');

let n = 0;
const ok = (cond, msg) => { n++; assert.ok(cond, msg); };
const igual = (a, b, msg) => { n++; assert.strictEqual(a, b, msg); };

/* 1. Escrutinio: las partes suman el total y los porcentajes salen del cálculo */
const D = derivados(E.oficial);
ok(D.cuadra, 'Sí + No + nulos + blancos debe dar el total del acta');
igual(D.validos, 7086689, 'votos con opción');
igual(F.pct(D.pctNoValidos, 2), '55,99 %', 'No sobre votos con opción');
igual(F.pct(D.pctSiValidos, 2), '44,01 %', 'Sí sobre votos con opción');
igual(F.pct(D.pctNoTotal, 2), '54,71 %', 'No sobre emitidos, como el acta del 7 de noviembre');
igual(F.pct(D.pctSiTotal, 2), '43,01 %', 'Sí sobre emitidos, como el acta del 7 de noviembre');

/* 2. Formato */
igual(F.entero(1780), '1780', 'cuatro cifras sin separación');
igual(F.entero(38254), '38 254', 'cinco cifras con espacio fino');
igual(F.entero(3967579), '3 967 579', 'millones con espacio fino');
igual(F.pct(-14.1), '−14 %', 'signo menos tipográfico');
igual(F.pct(14.1, 1), '14,1 %', 'coma decimal');
igual(F.millones(5501153), '5,5 millones', 'millones con un decimal');

/* 3. Encuesta: los porcentajes de intención suman 100 */
const it = E.encuesta.intencion;
igual(it.si + it.no + it.indecisos, 100, 'intención de voto');

/* 4. Dilemas: dos voces, una por lado; fichas completas; fuentes existentes */
const idsFuente = new Set(Object.keys(E.fuentes));
const usadas = new Set();
const usar = (ids, donde) => { ok(Array.isArray(ids) && ids.length > 0, 'faltan fuentes en ' + donde); ids.forEach((id) => { ok(idsFuente.has(id), `fuente desconocida «${id}» en ${donde}`); usadas.add(id); }); };
const visibles = [];
igual(E.dilemas.length, 5, 'cinco dilemas');
E.dilemas.forEach((d) => {
  igual(d.voces.length, 2, d.id + ': dos voces');
  igual(d.voces.map((v) => v.lado).sort().join(), 'no,si', d.id + ': una voz por lado');
  d.voces.forEach((v) => { ok(v.texto.length >= 90 && v.texto.length <= 220, `${d.id}: voz de ${v.texto.length} caracteres`); visibles.push(v.texto); });
  visibles.push(d.tema, d.contexto(F, E));
  ['si', 'no'].forEach((l) => { usar(d.ficha[l].fuentes, d.id + '.' + l); visibles.push(d.ficha[l].texto(F, E)); });
  ok(d.ficha.entonces.length >= 3, d.id + ': al menos tres datos de entonces');
  d.ficha.entonces.forEach((x, i) => { ok(T.certeza[x.certeza], `${d.id}: certeza desconocida «${x.certeza}»`); usar(x.fuentes, `${d.id}.entonces[${i}]`); visibles.push(x.texto(F, E)); });
  usar(d.ficha.despues.fuentes, d.id + '.despues');
  visibles.push(d.ficha.despues.texto(F, E));
});
usar(E.despues.fuentes, 'despues');
usar(E.fuentesVotacion, 'votacion');
visibles.push(E.despues.texto(F, E), T.votacion.texto(F, E, D), T.aviso);
Object.keys(T.explicacion).forEach((k) => visibles.push(T.explicacion[k](F, E, D)));
Object.keys(T.bandas).forEach((k) => visibles.push(T.bandas[k].titular, T.copia(T.bandas[k], F, E, D)));
idsFuente.forEach((id) => { ok(usadas.has(id), `fuente sin usar: ${id}`); ok(/^https:\/\//.test(E.fuentes[id].url), `URL no https: ${id}`); ok(E.fuentes[id].corto && E.fuentes[id].titulo, `fuente incompleta: ${id}`); });

/* El orden de las voces no delata el lado: ni siempre igual ni alternancia perfecta */
const primeras = E.dilemas.map((d) => d.voces[0].lado).join('');
ok(/si/.test(primeras) && /no/.test(primeras), 'las dos posiciones aparecen primero alguna vez');
ok(primeras !== 'sinosinosi' && primeras !== 'nosinosino', 'el orden no alterna de forma regular');

/* 5. Higiene de textos visibles */
visibles.forEach((t) => {
  ok(typeof t === 'string' && t.trim() === t && t.length > 0, 'texto vacío o con espacios sobrantes');
  ok(!/ {2}/.test(t), 'doble espacio: ' + t);
  ok(!/\d %|\d%/.test(t), 'porcentaje sin espacio fino: ' + t);
  ok(!/undefined|NaN|\[object/.test(t), 'valor sin resolver: ' + t);
  ok(!/"|'/.test(t), 'comillas rectas: ' + t);
  ok(!/\d\.\d/.test(t), 'punto decimal: ' + t);
});

/* 6. Puntuación */
const todas = (v) => E.dilemas.map(() => v);
const haciaSi = E.dilemas.map((d) => (d.voces[0].lado === 'si' ? 0 : 4));
const haciaNo = E.dilemas.map((d) => (d.voces[0].lado === 'no' ? 0 : 4));
igual(puntuar(E, haciaSi, -1).banda, 'si-claro', 'todo Sí');
igual(puntuar(E, haciaSi, -1).suma, -10, 'todo Sí suma −10');
igual(puntuar(E, haciaNo, -1).banda, 'no-claro', 'todo No');
igual(puntuar(E, haciaNo, 2).max, 12, 'con peso doble el máximo es 12');
igual(puntuar(E, todas(2), -1).banda, 'indeciso', 'todo en duda');
E.dilemas.forEach((d, i) => {
  igual(valorHaciaNo(d, 2), 0, 'la duda vale cero');
  [0, 1, 3, 4].forEach((idx) => {
    const lado = ladoDeRespuesta(d, idx), v = valorHaciaNo(d, idx);
    ok((lado === 'no') === (v > 0), `${d.id}: signo coherente con el lado en ${idx}`);
    igual(Math.abs(v), idx === 0 || idx === 4 ? 2 : 1, `${d.id}: intensidad en ${idx}`);
  });
  const r = todas(2); r[i] = d.voces[0].lado === 'no' ? 0 : 4;
  igual(puntuar(E, r, -1).suma, 2, 'una sola respuesta firme hacia el No, sin peso');
  igual(puntuar(E, r, i).suma, 4, 'la misma, contando doble');
});

/* Recorrido completo: 5^5 respuestas × 6 pesos. Simetría y umbrales. */
const recuento = {};
for (let c = 0; c < 3125; c++) {
  const r = [0, 1, 2, 3, 4].map((k) => Math.floor(c / Math.pow(5, k)) % 5);
  for (let p = -1; p < 5; p++) {
    const a = puntuar(E, r, p);
    const b = puntuar(E, r.map((x) => 4 - x), p);
    igual(a.suma + b.suma, 0, 'invertir todas las respuestas invierte la suma');
    const abs = Math.abs(a.suma);
    const esperada = 10 * abs <= a.max ? 'indeciso' : (a.suma > 0 ? 'no' : 'si') + (2 * abs > a.max ? '-claro' : '-cerca');
    igual(a.banda, esperada, 'banda según umbrales');
    recuento[a.banda] = (recuento[a.banda] || 0) + 1;
  }
}
igual(recuento['si-claro'], recuento['no-claro'], 'bandas claras simétricas');
igual(recuento['si-cerca'], recuento['no-cerca'], 'bandas cercanas simétricas');

/* 7. Plantilla: un marcador por archivo fuente y, mientras sea una prueba, fuera de los buscadores */
const plantilla = fs.readFileSync(path.join(__dirname, 'voto-template.html'), 'utf8');
['{{CSS}}', '{{DATA}}', '{{APP}}'].forEach((m) => igual(plantilla.split(m).length - 1, 1, 'la plantilla debe tener una vez ' + m));
ok(/<meta name="robots" content="noindex">/.test(plantilla), 'la prueba debe llevar noindex');
ok(!/laboratorio-digital\/(?!pruebas)/.test(plantilla), 'la prueba no enlaza a las portadas ni a las exposiciones');

console.log(`voto-check: ${n} comprobaciones, sin problemas`);
console.log('Reparto de las 18 750 combinaciones:', JSON.stringify(recuento));
