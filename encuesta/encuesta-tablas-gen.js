/* Herramienta de desarrollo de «Cuánto margen tiene una encuesta»: escribe encuesta-tablas.js. No entra en el HTML.

   La exposición necesita dos archivos publicados por otros que no están en el repositorio. Esta herramienta los lee de una
   carpeta donde se hayan bajado y escribe un resumen, que es lo único que entra (más, en «Las tablas y sus condiciones» de
   encuesta-NOTAS.md):

     raw_polls.csv   las encuestas que FiveThirtyEight reunió para puntuar a las encuestadoras de Estados Unidos, con lo que
                     salió después en las urnas. CC BY 4.0:
                     https://raw.githubusercontent.com/fivethirtyeight/data/master/pollster-ratings/raw_polls.csv
     trials.csv      las respuestas de quienes hicieron el experimento de The Pudding sobre el azar, entre abril y agosto de
                     2022. Licencia MIT:
                     https://raw.githubusercontent.com/the-pudding/data/master/random/trials.csv

   De las encuestas entran las generales de presidente, Senado y gobernador, hechas en los 21 días de antes de votar y sin un
   partido detrás; una por encuesta y elección, la primera de la lista. Se mira solo el reparto entre los dos que quedaron
   primeros: cuántas de las personas preguntadas eligieron a uno de ellos (el tamaño de la encuesta por la suma de sus dos
   porcentajes) y cuántos puntos se fue de lo que salió. Donde la fuente no sabe el tamaño, pone la mediana de las elecciones
   de su clase.

   De las tiradas entra cuánta gente escribió cada una de las 4 096 series posibles de doce, y una muestra de cien personas
   que reparte como el total: se prueban semillas, una tras otra, hasta dar con una que clave lo que se enseña de ella
   (COMO_TODAS). En el archivo, 0 es cara y 1 es cruz: lo dice el código del experimento, que guarda el puesto de cada botón
   (src/components/Slide.Test.svelte, en github.com/the-pudding/sixty).

   Con los mismos archivos da siempre el mismo resultado: no escribe ni la fecha ni nada que cambie de una vez a otra.

   Uso:  node encuesta-tablas-gen.js <carpeta>             calcula, compara con el encuesta-tablas.js que haya y no escribe
         node encuesta-tablas-gen.js <carpeta> --escribe   escribe encuesta-tablas.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
/* sin contexto aparte, donde estas cuentas van diez veces más despacio */
const { BASEAZAR, ENC } = vm.runInThisContext('(() => {' + ['../base/base-azar.js', 'encuesta-mat.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\nreturn { BASEAZAR, ENC }; })()');

const ARCHIVOS = { encuestas: 'raw_polls.csv', tiradas: 'trials.csv' };
const TIPOS = ['Pres-G', 'Sen-G', 'Gov-G'], DIAS = 21, TIRADAS = 12, MUESTRA = 100;

/* ---------- lectura ---------- */
/* un CSV con comillas: una lista de objetos, con las columnas de la primera línea */
function csv(txt, columnas) {
  const filas = []; let f = [], c = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const x = txt[i];
    if (q) { if (x !== '"') c += x; else if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else if (x === '"') q = true;
    else if (x === ',') { f.push(c); c = ''; } else if (x === '\n') { f.push(c.replace(/\r$/, '')); filas.push(f); f = []; c = ''; } else c += x;
  }
  if (c || f.length) { f.push(c); filas.push(f); }
  const cab = filas.shift(), falta = columnas.filter(k => !cab.includes(k)); if (falta.length) throw new Error('faltan columnas: ' + falta.join(', '));
  return filas.filter(l => l.length > 1).map((l, n) => { if (l.length !== cab.length) throw new Error('la fila ' + (n + 2) + ' no tiene ' + cab.length + ' columnas'); const o = {}; for (const k of columnas) o[k] = l[cab.indexOf(k)]; return o; });
}

/* ---------- cálculo ---------- */
function encuestas(txt) {
  const vistas = new Set(), l = [], elecciones = new Set(), anos = [];
  for (const r of csv(txt, ['poll_id', 'race_id', 'cycle', 'type_simple', 'partisan', 'time_to_election', 'samplesize', 'cand1_pct', 'cand1_actual', 'cand2_pct', 'cand2_actual'])) {
    if (!TIPOS.includes(r.type_simple) || +r.time_to_election > DIAS || !['', 'NA'].includes(r.partisan)) continue;
    const id = r.poll_id + '|' + r.race_id; if (vistas.has(id)) continue; vistas.add(id);
    const [a, b, A, B] = ['cand1_pct', 'cand2_pct', 'cand1_actual', 'cand2_actual'].map(k => Number(r[k])), m = Math.round(Number(r.samplesize) * (a + b) / 100), e = Math.round(1e4 * (a / (a + b) - A / (A + B)));
    if (![m, e].every(Number.isInteger) || m < 1 || Math.abs(e) > 32767) throw new Error('la encuesta ' + id + ' no se entiende');
    l.push([m, e]); elecciones.add(r.race_id); anos.push(+r.cycle);
  }
  l.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const b = []; let ya = 0; for (const [m, e] of l) { let d = m - ya; ya = m; while (d > 127) { b.push(128 | (d & 127)); d = Math.floor(d / 128); } b.push(d, (e & 65535) >> 8, e & 255); }
  return { urnas: Buffer.from(b).toString('base64'), elecciones: elecciones.size, desde: Math.min(...anos), hasta: Math.max(...anos) };
}
/* lo que se enseña de cien personas, y cuántas lo cumplen de cada cien del total */
const COMO_TODAS = [s => ENC.larga(s) >= 4, s => ENC.larga(s) >= 5, s => ENC.larga(s) >= 6, s => Math.abs(ENC.cruces(s) - 6) <= 1, s => ENC.cruces(s) === 6, s => s[0] === '0'];
function tiradas(txt) {
  const l = csv(txt, ['toss']).map(r => r.toss), malas = l.filter(s => s.length !== TIRADAS || /[^01]/.test(s)); if (malas.length) throw new Error(malas.length + ' series no son doce ceros o unos');
  const n = Array(2 ** TIRADAS).fill(0); for (const s of l) n[parseInt(s, 2)]++; if (Math.max(...n) > 4095) throw new Error('una cuenta no cabe en dos signos');
  const cumple = l.map(s => COMO_TODAS.map(f => f(s))), quiere = COMO_TODAS.map((_, k) => Math.round(MUESTRA * cumple.filter(c => c[k]).length / l.length));
  for (let semilla = 1; ; semilla++) {
    const r = BASEAZAR.azar(semilla), van = new Set(); while (van.size < MUESTRA) van.add(Math.floor(r() * l.length));
    if (quiere.every((q, k) => { let c = 0; for (const i of van) if (cumple[i][k]) c++; return c === q; })) return { tiradas: ENC.escribe(n), gente: ENC.escribe([...van].map(i => parseInt(l[i], 2))), semilla, quiere };
  }
}
const calcular = dir => Object.assign(encuestas(fs.readFileSync(path.join(dir, ARCHIVOS.encuestas), 'utf8')), tiradas(fs.readFileSync(path.join(dir, ARCHIVOS.tiradas), 'utf8')));

/* ---------- escritura ---------- */
const CABECERA = `/* Tablas de «Cuánto margen tiene una encuesta». No se edita a mano: lo escribe encuesta-tablas-gen.js. Son datos, no código: el
   resumen de dos archivos publicados por otros, que no están en el repositorio (más, en encuesta-NOTAS.md y en
   LICENSE-CONTENIDOS.md). Los lee encuesta-mat.js.
     urnas      las encuestas de Estados Unidos que se pudieron comprobar, de menos a más gente: cuántas personas eligieron a
                uno de los dos primeros y cuántos puntos se fue su reparto de lo que salió en las urnas (ENC.urnas)
     elecciones, desde, hasta   de cuántas elecciones son, y de qué años
                De FiveThirtyEight, «pollster-ratings/raw_polls.csv», https://github.com/fivethirtyeight/data, con licencia
                CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Aquí van seleccionadas y resumidas
     tiradas    cuánta gente escribió cada una de las 4 096 series de doce tiradas al pedirle que imitara a una moneda; la
                número n es n en binario, y 0 es cara (ENC.cuentas)
     gente      cien de esas personas, que reparten como el total: el número de la serie de cada una (ENC.cuentas). La
                semilla que las saca, en \`semilla\`
                De The Pudding, «random/trials.csv», https://github.com/the-pudding/data, con licencia MIT:

   Copyright (c) 2019 The Pudding

   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
   files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
   modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
   Software is furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
   Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
   WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
   COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
   ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
`;
/* una cadena larga, partida en renglones */
const larga = s => s.length < 200 ? `'${s}'` : s.match(/.{1,150}/g).map(l => `\n    '${l}'`).join(' +');
const texto = T => CABECERA + `const TABLAS = {
  elecciones: ${T.elecciones}, desde: ${T.desde}, hasta: ${T.hasta},
  urnas:${larga(T.urnas)},
  tiradas:${larga(T.tiradas)},
  semilla: ${T.semilla},
  gente:${larga(T.gente)},
};
`;

module.exports = { ARCHIVOS, calcular, texto };
if (require.main === module) {
  const [dir, modo] = process.argv.slice(2), out = path.join(__dirname, 'encuesta-tablas.js');
  if (!dir || (modo && modo !== '--escribe')) { console.error('uso: node encuesta-tablas-gen.js <carpeta> [--escribe]'); process.exit(1); }
  const T = calcular(dir), s = texto(T), hay = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (modo) { fs.writeFileSync(out, s); console.log('escrito', out, '· semilla', T.semilla, '· la muestra cumple', T.quiere.join(' ')); }
  else if (s === hay) console.log('encuesta-tablas.js es lo que sale de estos archivos');
  else { console.log('encuesta-tablas.js no es lo que sale de estos archivos'); process.exitCode = 1; }
}
