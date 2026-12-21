/* Herramienta de desarrollo de «Por qué el cielo es azul»: escribe cielo-tablas.js. No entra en el HTML.

   Las cuentas de la exposición necesitan cuatro tablas publicadas que no están en el repositorio. Esta herramienta
   las lee de una carpeta donde se hayan bajado, las promedia en bandas de 5 nm entre 380 y 780 nm y escribe el
   resultado, que es lo único que entra en el repositorio (qué es cada una, de dónde se baja y con qué condiciones,
   en «Las tablas y sus condiciones» de cielo-NOTAS.md):

     sol      la luz del Sol fuera del aire, a una unidad astronómica, en W m⁻² nm⁻¹: el espectro de referencia
              TSIS-1 HSRS, versión 2 (Coddington y otros, 2021 y 2023), a toda su resolución. Del LASP:
              https://lasp.colorado.edu/lisird/latis/dap/tsis1_hsrs.csv?&wavelength>=379&wavelength<=781
     x y z    las funciones de igualación del color del observador patrón de la CIE de 1931, con un campo de 2°,
              de nanómetro en nanómetro (doi:10.25039/CIE.DS.xvudnb9b). De la CIE:
              https://files.cie.co.at/Publications-datasets/CIE_xyz_1931_2deg.csv
     l m s    los fundamentales de conos de la CIE de 2006, con un campo de 2°, por unidad de energía y con el máximo
              de cada uno en 1, cada 5 nm (doi:10.25039/CIE.DS.tijidesg). La tabla empieza en 390 nm, y la del cono S
              acaba en 615 nm: fuera de eso van a cero, que es lo que piden sus metadatos. De la CIE:
              https://files.cie.co.at/Publications-datasets/CIE_lms_cf_2deg.csv
     o3       la sección eficaz de absorción del ozono a 223 K, en unidades de 10⁻²⁵ m² (10⁻²¹ cm²): Serdyuchenko,
              Gorshelev y otros (2014). De la Universidad de Bremen:
              https://www.iup.uni-bremen.de/gruppen/molspec/downloads/serdyuchenkogorshelev5digits.dat

   Las tablas del Sol y del ozono vienen en longitudes de onda del vacío y se promedian tal cual, sin pasarlas a las
   del aire (cuánto cambiaría, en «Límites conocidos» de las NOTAS).

   La media de una banda es la integral de la curva entre los dos bordes de la banda, con los puntos de la tabla
   unidos por rectas, partida por el ancho de la banda. Con los mismos archivos da siempre el mismo resultado: no
   escribe ni la fecha ni nada que cambie de una vez a otra.

   Uso:  node cielo-tablas-gen.js <carpeta>             calcula, compara con el cielo-tablas.js que haya y no escribe
         node cielo-tablas-gen.js <carpeta> --escribe   escribe cielo-tablas.js
   <carpeta> es donde están los cuatro archivos, con los nombres de ARCHIVOS. */
'use strict';
const fs = require('fs'), path = require('path');

const DESDE = 380, PASO = 5, N = 80, HASTA = DESDE + PASO * N;
const CIFRAS = 6;                 /* cifras significativas con que se escribe cada media */
const O3_K = 223;                 /* la temperatura de la columna del ozono que se usa, K */
const ARCHIVOS = {
  sol: 'tsis1_hsrs.csv',                         /* longitud de onda (nm), irradiancia (W m⁻² nm⁻¹), … cada 0,001 nm */
  xyz: 'CIE_xyz_1931_2deg.csv',                  /* nm, x̄, ȳ, z̄, de nanómetro en nanómetro */
  lms: 'CIE_lms_cf_2deg.csv',                    /* nm, l̄, m̄, s̄, cada 5 nm; s̄ solo hasta 615 nm */
  o3: 'serdyuchenkogorshelev5digits.dat',        /* longitud de onda en el vacío (nm) y una columna por temperatura, en cm² por molécula, cada 0,01 nm */
};

/* ---------- lectura ---------- */
/* Las filas de números de un archivo de texto: se saltan las líneas que no empiezan por una cifra (las cabeceras).
   Un campo vacío o que no es un número queda como NaN. */
function filas(txt) {
  const out = [];
  for (const linea of txt.split(/\r?\n/)) {
    const l = linea.trim(); if (!/^[-+.]?\d/.test(l)) continue;
    out.push(l.split(/\s*[,;\t]\s*|\s+/).map(c => c === '' ? NaN : Number(c)));
  }
  return out;
}
/* de las filas, la columna de las longitudes de onda y otra: solo las filas con las dos, y en orden creciente */
function curva(F, col, nombre) {
  const xs = [], ys = [];
  for (const f of F) if (Number.isFinite(f[0]) && Number.isFinite(f[col])) { xs.push(f[0]); ys.push(f[col]); }
  if (xs.length < 2) throw new Error(nombre + ': no hay datos en la columna ' + col);
  for (let i = 1; i < xs.length; i++) if (!(xs[i] > xs[i - 1])) throw new Error(nombre + ': las longitudes de onda no van en orden creciente en la fila ' + i);
  return { xs, ys, nombre };
}
/* En la tabla del ozono, la columna de cada temperatura la dice la cabecera: «COLUMN 9: cross section (cm^2/molecule) @223K».
   Devuelve su posición en la fila contando desde cero (la de las longitudes de onda es la 0). */
function columnaDe(txt, kelvin) {
  const m = new RegExp('COLUMN\\s+(\\d+):[^\\n]*cross section[^\\n]*@' + kelvin + 'K').exec(txt);
  if (!m) throw new Error('no encuentro en la cabecera del ozono la columna de ' + kelvin + ' K');
  return +m[1] - 1;
}

/* ---------- la media de una banda ---------- */
/* Integral entre a y b de la curva que une con rectas los puntos (xs, ys), partida por b − a. Donde la tabla no
   llega, la curva vale `fuera`; si no se da, que la tabla no cubra la banda es un error. */
function media(c, a, b, fuera) {
  const { xs, ys } = c, n = xs.length;
  const cubre = xs[0] <= a && xs[n - 1] >= b;
  if (!cubre && fuera === undefined) throw new Error(c.nombre + ': la tabla (de ' + xs[0] + ' a ' + xs[n - 1] + ' nm) no cubre la banda de ' + a + ' a ' + b + ' nm');
  const en = x => {                       /* el valor de la curva en x, dentro de la tabla */
    let i = 0, j = n - 1; while (j - i > 1) { const m = (i + j) >> 1; if (xs[m] <= x) i = m; else j = m; }
    return ys[i] + (ys[j] - ys[i]) * (x - xs[i]) / (xs[j] - xs[i]);
  };
  const A = Math.max(a, xs[0]), B = Math.min(b, xs[n - 1]);
  let s = 0;
  if (B > A) {
    let x0 = A, y0 = en(A);
    let i = 0, j = n - 1; while (j - i > 1) { const m = (i + j) >> 1; if (xs[m] <= A) i = m; else j = m; }
    for (let k = i + 1; k < n && xs[k] < B; k++) { if (xs[k] <= A) continue; s += (y0 + ys[k]) / 2 * (xs[k] - x0); x0 = xs[k]; y0 = ys[k]; }
    s += (y0 + en(B)) / 2 * (B - x0);
  }
  if (!cubre) s += fuera * ((b - a) - Math.max(0, B - A));
  return s / (b - a);
}
const bandas = (c, { fuera, escala = 1, suelo } = {}) => Array.from({ length: N }, (_, i) => {
  let v = media(c, DESDE + PASO * i, DESDE + PASO * (i + 1), fuera) * escala;
  if (suelo !== undefined && v < suelo) v = suelo;
  return Number(v.toPrecision(CIFRAS));
});

/* ---------- las cuatro tablas ---------- */
/* cada archivo, en la carpeta o en una de sus subcarpetas (bajarlos cada uno a la suya es una buena costumbre) */
function busca(dir, nombre) {
  const aqui = path.join(dir, nombre); if (fs.existsSync(aqui)) return aqui;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) if (d.isDirectory() && fs.existsSync(path.join(dir, d.name, nombre))) return path.join(dir, d.name, nombre);
  throw new Error('falta ' + nombre + ' en ' + dir);
}
function calcula(dir) {
  const lee = k => fs.readFileSync(busca(dir, ARCHIVOS[k]), 'utf8');
  const sol = filas(lee('sol')), xyz = filas(lee('xyz')), lms = filas(lee('lms')), o3txt = lee('o3'), o3 = filas(o3txt), col = columnaDe(o3txt, O3_K);
  const T = { desde: DESDE, paso: PASO, n: N };
  T.sol = bandas(curva(sol, 1, 'sol'));
  T.x = bandas(curva(xyz, 1, 'x')); T.y = bandas(curva(xyz, 2, 'y')); T.z = bandas(curva(xyz, 3, 'z'));
  /* los conos: la tabla no baja de 390 nm, y la del cono S no pasa de 615 nm */
  T.l = bandas(curva(lms, 1, 'l'), { fuera: 0 }); T.m = bandas(curva(lms, 2, 'm'), { fuera: 0 }); T.s = bandas(curva(lms, 3, 's'), { fuera: 0 });
  /* el ozono: de cm² a unidades de 10⁻²⁵ m² (10⁻²¹ cm²). Junto a su mínimo, hacia 380 nm, la medida tiene ruido y
     alguna media podría salir por debajo de cero: se deja en cero */
  T.o3 = bandas(curva(o3, col, 'o3'), { escala: 1e21, suelo: 0 });
  return T;
}

const CABECERA = `/* Tablas de «Por qué el cielo es azul»: ${N} bandas de ${PASO} nm, de ${DESDE} a ${HASTA} nm. No se edita a mano: lo escribe
   cielo-tablas-gen.js. Son datos, no código: cada número es la media en una banda de una tabla publicada por otros,
   que no está en el repositorio (más, en cielo-NOTAS.md y en LICENSE-CONTENIDOS.md).
     sol      la luz del Sol fuera del aire, a 1 ua, en W m⁻² nm⁻¹. Adaptado del TSIS-1 Hybrid Solar Reference
              Spectrum (HSRS), versión 2, de Coddington y otros (2021, doi:10.1029/2020GL091709; 2023,
              doi:10.1029/2022EA002637), que distribuye el LASP de la Universidad de Colorado con licencia CC BY 4.0
     x, y, z  el observador colorimétrico patrón de 2°. Adaptado de «Colour-matching functions of CIE 1931 standard
              colorimetric observer», de la Comisión Internacional de Iluminación (CIE, 2019),
              doi:10.25039/CIE.DS.xvudnb9b, con licencia CC BY-SA 4.0
     l, m, s  los tres conos, por unidad de energía; cero donde su tabla no llega. Adaptado de «CIE 2006 LMS cone
              fundamentals for 2° field size in terms of energy», de la CIE, doi:10.25039/CIE.DS.tijidesg, con
              licencia CC BY-SA 4.0
     o3       la sección eficaz de absorción del ozono a ${O3_K} K, en 10⁻²⁵ m². De las medidas de Serdyuchenko,
              Gorshelev, Weber, Chehade y Burrows (Atmospheric Measurement Techniques 7, 625, 2014), tomadas del
              archivo que ofrece la Universidad de Bremen, cuya página no dice con qué condiciones
   Las licencias: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ y CC BY-SA 4.0,
   https://creativecommons.org/licenses/by-sa/4.0/. Las medias del Sol, del observador y de los conos se publican
   aquí con la segunda, sin garantía de ninguna clase. */
`;
const escribe = T => CABECERA + 'const TABLAS = {\n  desde: ' + T.desde + ', paso: ' + T.paso + ', n: ' + T.n + ',\n'
  + ['sol', 'x', 'y', 'z', 'l', 'm', 's', 'o3'].map(k => '  ' + k + ': [' + T[k].join(', ') + '],\n').join('') + '};\n';

/* ---------- programa ---------- */
if (require.main === module) {
  const args = process.argv.slice(2), dir = args.find(a => !a.startsWith('--'));
  if (!dir) { console.error('uso: node cielo-tablas-gen.js <carpeta con los cuatro archivos> [--escribe]'); process.exit(2); }
  const T = calcula(dir), destino = path.join(__dirname, 'cielo-tablas.js'), txt = escribe(T);
  const suma = v => v.reduce((a, b) => a + b, 0);
  console.log('Sol, de', DESDE, 'a', HASTA, 'nm:', (suma(T.sol) * PASO).toFixed(2), 'W/m²');
  console.log('observador: x̄, ȳ, z̄ suman', [T.x, T.y, T.z].map(v => (suma(v) * PASO).toFixed(3)).join(', '));
  console.log('conos: máximos de banda', ['l', 'm', 's'].map(k => k + ' ' + Math.max(...T[k]) + ' a ' + (DESDE + PASO * (T[k].indexOf(Math.max(...T[k])) + .5)) + ' nm').join('; '));
  console.log('ozono a', O3_K, 'K: máximo de banda', Math.max(...T.o3), '× 10⁻²⁵ m² a', DESDE + PASO * (T.o3.indexOf(Math.max(...T.o3)) + .5), 'nm');
  if (fs.existsSync(destino)) {
    const antes = fs.readFileSync(destino, 'utf8');
    if (antes === txt) console.log('cielo-tablas.js: idéntico al que hay');
    else {
      let viejo = null; try { viejo = new Function(antes + '\nreturn TABLAS;')(); } catch (e) { console.log('cielo-tablas.js: el que hay no se puede leer (' + e.message + ')'); }
      if (viejo) for (const k of ['sol', 'x', 'y', 'z', 'l', 'm', 's', 'o3']) {
        let peor = 0, donde = -1;
        T[k].forEach((v, i) => { const w = viejo[k] && viejo[k][i], d = Math.abs(v - w) / Math.max(Math.abs(v), Math.abs(w), 1e-12); if (!(d <= peor)) { peor = d; donde = i; } });
        console.log('  ' + k.padEnd(3), peor ? 'difiere del que hay como mucho un ' + (100 * peor).toPrecision(3) + ' % (banda de ' + (DESDE + PASO * donde) + ' nm)' : 'igual que el que hay');
      }
    }
  }
  if (args.includes('--escribe')) { fs.writeFileSync(destino, txt); console.log('escrito', destino); }
  else console.log('no se ha escrito nada (--escribe para escribir)');
}
module.exports = { calcula, media, filas, curva, columnaDe, escribe, ARCHIVOS };
