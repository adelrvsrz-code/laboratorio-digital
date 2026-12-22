/* Herramienta de desarrollo de «Cuánto tarda en irse el CO₂»: escribe co2-tablas.js. No entra en el HTML.

   La exposición necesita dos series publicadas que no están en el repositorio. Esta herramienta las lee de una carpeta
   donde se hayan bajado y escribe un resumen, que es lo único que entra (qué es cada una, de dónde se baja y con qué
   condiciones, en «Las tablas y sus condiciones» de co2-NOTAS.md):

     el pulso     qué parte de 100 GtC soltadas de golpe sigue en el aire, y cuánta ha ido al mar y a la tierra, año a
                  año: la media de los modelos de Joos y otros (2013, doi:10.5194/acp-13-2793-2013) y su desviación
                  típica. De la Universidad de Berna, los archivos IRF_PD100.zip (el pulso, sobre el aire de 2010, que
                  son 389 ppm) e IRF_PI100.zip (sobre el de antes de la industria):
                  https://climatehomes.unibe.ch/~joos/IRF_Intercomparison/results.html
     las bombas   el carbono 14 del CO₂ del aire del hemisferio norte, año a año: la tabla S1 del suplemento de Graven
                  y otros (2017, doi:10.5194/gmd-10-4405-2017):
                  https://gmd.copernicus.org/articles/10/4405/2017/gmd-10-4405-2017-supplement.zip

   El resumen del pulso son 31 fechas repartidas por igual en el logaritmo del tiempo, de 1 a 1 000 años, y en cada una la
   media y dos desviaciones típicas, en tanto por ciento de lo que se soltó. La fila de los archivos que dice «19.5» es la
   media del año número 20, y aquí es «a los 20 años», que es como cuenta el artículo. Los modelos que se ofrecen son
   dieciséis columnas de quince modelos (de uno hay dos versiones), y no todos llegan a los 1 000 años: `modelos` dice
   cuántos hay en cada fecha. Con los mismos archivos da siempre el mismo resultado: no escribe ni la fecha ni nada que
   cambie de una vez a otra.

   Uso:  node co2-tablas-gen.js <carpeta>             calcula, compara con el co2-tablas.js que haya y no escribe
         node co2-tablas-gen.js <carpeta> --escribe   escribe co2-tablas.js
   <carpeta> es donde están los cinco archivos, ya descomprimidos y con los nombres de ARCHIVOS. */
'use strict';
const fs = require('fs'), path = require('path');

const DECADAS = 3, POR_DECADA = 10;       /* de 1 a 10³ años, diez fechas por década */
const PPM = 2.123;                        /* GtC que hay en una parte por millón de CO₂ en el aire: la cifra que usa el artículo */
const PULSO = 100;                        /* GtC */
const FALTA = 1e10;                       /* los archivos escriben 1e20 donde un modelo ya no tiene datos */
const DOBLE = ['Bern3D-LPJ (reference)', 'Bern3D-LPJ (ensemble median)'];      /* dos versiones del mismo modelo */
const BOMBA = [1950, 2015];               /* primer y último año de la serie del carbono 14 */
const ARCHIVOS = {
  aire: 'IRF_PD100_SMOOTHED_CO2.dat',      /* ppm de más en el aire */
  mar: 'IRF_PD100_SMOOTHED_FASCUM.dat',    /* GtC que han pasado del aire al mar, en total */
  tierra: 'IRF_PD100_SMOOTHED_FABCUM.dat', /* GtC que han pasado del aire a la tierra, en total */
  antes: 'IRF_PI100_SMOOTHED_CO2.dat',     /* ppm de más en el aire, sobre el de antes de la industria */
  bomba: 'TableS1.csv',                    /* año (con ,5) y Δ¹⁴C (‰) del hemisferio norte, los trópicos y el sur */
};

/* ---------- lectura ---------- */
/* Un archivo de Berna: las líneas de la cabecera, que empiezan por «#», dicen qué es cada columna; las dos últimas son
   la media de los modelos y su desviación típica. */
function deBerna(txt, nombre) {
  const cols = [], filas = [];
  for (const l of txt.split(/\r?\n/)) {
    const c = /^#\s*COLUMN\s+(\d+)\s*:\s*(.+?)\s*$/.exec(l);
    if (c) cols[+c[1] - 1] = c[2]; else if (l.trim() && !l.startsWith('#')) filas.push(l.trim().split(/\s+/).map(Number));
  }
  const n = cols.length;
  if (cols[0] !== 'YEAR' || cols[n - 2] !== 'MULTI-MODEL MEAN' || cols[n - 1] !== 'MULTI-MODEL STDEV') throw new Error(nombre + ': las columnas no son las que se esperaban');
  filas.forEach((f, i) => { if (f.length !== n || f[0] !== i + .5) throw new Error(nombre + ': la fila ' + (i + 1) + ' no es la del año ' + (i + .5)); });
  return { cols, filas };
}
/* el valor de una columna «a los t años»: la fila t − 0,5, con las filas vecinas unidas por una recta */
function en(A, col, t) {
  const x = t - 1, i = Math.min(Math.floor(x + 1e-9), A.filas.length - 2), w = x - i;
  return A.filas[i][col] * (1 - w) + A.filas[i + 1][col] * w;
}

/* ---------- cálculo ---------- */
const dos = x => Math.round(x * 100) / 100;
function calcular(dir) {
  const lee = k => fs.readFileSync(path.join(dir, ARCHIVOS[k]), k === 'bomba' ? 'latin1' : 'utf8');
  const A = {}; for (const k of ['aire', 'mar', 'tierra', 'antes']) A[k] = deBerna(lee(k), ARCHIVOS[k]);
  const T = { desde: 0, porDecada: POR_DECADA, modelos: [] }, n = DECADAS * POR_DECADA;
  for (const k of Object.keys(A)) { T[k] = []; T[k + 'D'] = []; }
  for (let i = 0; i <= n; i++) {
    const t = 10 ** (i / POR_DECADA);
    for (const k of Object.keys(A)) {
      const a = A[k], c = a.cols.length, pc = 100 / PULSO * (k === 'aire' || k === 'antes' ? PPM : 1);
      T[k].push(dos(en(a, c - 2, t) * pc)); T[k + 'D'].push(dos(2 * en(a, c - 1, t) * pc));
    }
    /* los modelos que tienen dato en esa fecha, contando una vez el que sale dos */
    const fila = A.aire.filas[Math.min(Math.ceil(t - 1e-9), A.aire.filas.length) - 1], hay = A.aire.cols.filter((c, j) => j > 0 && j < A.aire.cols.length - 2 && Math.abs(fila[j]) < FALTA);
    T.modelos.push(hay.length - (DOBLE.every(d => hay.includes(d)) ? 1 : 0));
  }
  const b = []; for (const l of lee('bomba').split(/\r?\n/)) { const c = l.split(','); if (/^\d{4}\.5$/.test(c[0]) && +c[0] >= BOMBA[0] && +c[0] < BOMBA[1] + 1) b.push([Math.floor(+c[0]), +c[1]]); }
  b.forEach((f, i) => { if (f[0] !== BOMBA[0] + i || !Number.isFinite(f[1])) throw new Error(ARCHIVOS.bomba + ': falta el año ' + (BOMBA[0] + i)); });
  if (b.length !== BOMBA[1] - BOMBA[0] + 1) throw new Error(ARCHIVOS.bomba + ': la serie no llega a ' + BOMBA[1]);
  T.bomba = { desde: BOMBA[0], v: b.map(f => f[1]) };
  return T;
}

/* ---------- escritura ---------- */
const CABECERA = `/* Tablas de «Cuánto tarda en irse el CO₂». No se edita a mano: lo escribe co2-tablas-gen.js. Son datos, no código: el
   resumen de dos series publicadas por otros, que no están en el repositorio (más, en co2-NOTAS.md y en
   LICENSE-CONTENIDOS.md).
     aire, mar, tierra   de 100 GtC soltadas de golpe sobre el aire de 2010 (389 ppm), qué parte (en tanto por ciento)
                         sigue en el aire, ha ido al mar y ha ido a la tierra: la media de los modelos. Con D detrás,
                         dos desviaciones típicas. Son medias de conjuntos de modelos algo distintos: no suman 100
     antes, antesD       lo mismo, solo el aire, si se sueltan sobre el aire de antes de la industria
     modelos             cuántos modelos hay detrás de cada fecha de aire, mar y tierra
                         La fecha número i es 10^(desde + i / porDecada) años. Resumen de los archivos que acompañan a
                         Joos y otros, Atmospheric Chemistry and Physics 13, 2793 (2013), doi:10.5194/acp-13-2793-2013;
                         su página pide que se cite el artículo y no dice otras condiciones
     bomba               el carbono 14 del CO₂ del aire en el hemisferio norte, media de cada año desde \`desde\`, en tantos
                         por mil por encima (o por debajo) del patrón (Δ¹⁴C). De la tabla S1 de Graven y otros,
                         Geoscientific Model Development 10, 4405 (2017), doi:10.5194/gmd-10-4405-2017, con licencia
                         CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ */
`;
function texto(T) {
  const fila = k => '  ' + k + ': [' + T[k].join(', ') + '],\n';
  let s = CABECERA + 'const TABLAS = {\n  desde: ' + T.desde + ', porDecada: ' + T.porDecada + ',\n';
  for (const k of ['aire', 'aireD', 'mar', 'marD', 'tierra', 'tierraD', 'antes', 'antesD', 'modelos']) s += fila(k);
  return s + '  bomba: { desde: ' + T.bomba.desde + ', v: [' + T.bomba.v.join(', ') + '] },\n};\n';
}

module.exports = { ARCHIVOS, calcular, texto };
if (require.main === module) {
  const [dir, modo] = process.argv.slice(2), out = path.join(__dirname, 'co2-tablas.js');
  if (!dir || (modo && modo !== '--escribe')) { console.error('uso: node co2-tablas-gen.js <carpeta> [--escribe]'); process.exit(1); }
  const s = texto(calcular(dir)), hay = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (modo) { fs.writeFileSync(out, s); console.log('escrito', out); }
  else if (s === hay) console.log('co2-tablas.js es lo que sale de estos archivos');
  else { console.log('co2-tablas.js no es lo que sale de estos archivos'); process.exitCode = 1; }
}
