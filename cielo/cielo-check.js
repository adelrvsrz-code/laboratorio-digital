/* Comprueba «Por qué el cielo es azul» sin navegador: lo que el aire desvía de cada color, contra la tabla de su
   fuente tecleada otra vez; el aire que cruza un rayo, contra la secante, contra la fórmula de Kasten y Young y contra
   la fuerza bruta; el cielo de la sala 2, contra dos casos con solución exacta (aire muy tenue y capas planas) y contra
   el mismo cálculo hecho punto a punto y sin tablas, también en el crepúsculo; el color, contra la norma de sRGB y
   contra mezclas de receta conocida; las tablas del Sol, del ojo y del ozono, contra valores de sus fuentes tecleados
   aquí; los datos, la plantilla, los textos de cada idioma y que cada texto traducido diga las mismas cifras que el
   original. Cada cifra que dicen los textos se vuelve a calcular.
   Uso: node cielo-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('../base/base-atm.js') + '\n' + read('cielo-tablas.js') + '\n' + read('cielo-fis.js') + '\n' + read('cielo-data.js')
  + '\nthis.X = { ATM76, TABLAS, CIELO, VISTAS, MASA, ALTURAS, COLOR, SUPUESTOS, ESPECTRO, SOL, SOLES, AIRE, LUGARES, PUNTOS, IMAGEN, LECTURA, SUELO, DISCO, ACIMUT, TONOS, PUREZA, SMITH, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { ATM76, TABLAS, CIELO: C, VISTAS, MASA, ALTURAS, COLOR, SUPUESTOS, ESPECTRO, SOL, SOLES, AIRE, LUGARES, PUNTOS, IMAGEN, LECTURA, SUELO, DISCO, ACIMUT, TONOS, PUREZA, SMITH, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const RAD = Math.PI / 180, KM = 1000;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, sig = (x, n) => Number(x.toPrecision(n));
const pc = x => (x * 100).toFixed(3) + ' %';

/* ---------- 1. el aire: cuánto desvía cada color ---------- */
/* La tabla 3 de Bodhaine, Wood, Dutton y Slusser (1999), tecleada otra vez: sección eficaz de Rayleigh del aire seco
   con 360 ppm de CO₂, en cm² por molécula */
const BODHAINE = [[400, 1.6738e-26], [450, 1.0274e-26], [500, 6.6614e-27], [550, 4.5105e-27], [600, 3.1640e-27], [650, 2.2856e-27], [700, 1.6926e-27]];
let peorB = 0, peorBu = 0;
for (const [nm, cm2] of BODHAINE) { const e = Math.abs(C.sigma(nm) * 1e4 / cm2 - 1); peorB = Math.max(peorB, e); if (e > 1e-4) fail('la sección eficaz a', nm, 'nm se aparta de la tabla de Bodhaine:', pc(e)); }
/* el ajuste de Bucholtz (1995), que parte de otro índice de refracción: debe quedar cerca en todo el visible */
for (let nm = TABLAS.desde; nm <= TABLAS.desde + TABLAS.paso * TABLAS.n; nm += 10) { const e = Math.abs(C.sigmaBucholtz(nm) / C.sigma(nm) - 1); peorBu = Math.max(peorBu, e); if (e > .01) fail('la sección eficaz a', nm, 'nm se aparta del ajuste de Bucholtz:', pc(e)); }
const razon = C.sigma(COLOR.azul) / C.sigma(COLOR.rojo), cuarta = (COLOR.rojo / COLOR.azul) ** 4;
if (!(razon > cuarta && razon < cuarta * 1.06)) fail('el azul debería desviarse algo más de lo que da la cuarta potencia:', razon, cuarta);
if (C.NS !== 2.546899e25 || C.CO2 !== 360e-6) fail('NS o CO2 no son los de la tabla de Bodhaine');
/* la corrección de King a 550 nm (1,049 en su tabla) y la función de fase, cuya media en la esfera es 1 */
if (!igual(C.king(.55), 1.049, 5e-4)) fail('la corrección de King a 550 nm debería ser 1,049:', C.king(.55));
if (!igual((6 + 3 * C.RHO) / (6 - 7 * C.RHO), C.king(.55), 1e-12)) fail('la despolarización no corresponde a la corrección de King');
{ let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += C.fase(-1 + 2 * (i + .5) / n) / n; if (!igual(s, 1, 1e-8)) fail('la función de fase no promedia 1 en la esfera:', s);
  if (!(C.fase(1) > C.fase(0) && igual(C.fase(1), C.fase(-1), 1e-15) && C.fase(1) / C.fase(0) < 2 && C.fase(1) / C.fase(0) > 1.9)) fail('la función de fase no tiene la forma de la de Rayleigh'); }

/* ---------- 2. dónde está el aire y cuánto cruza un rayo ---------- */
const P0 = ATM76.pressure(0), n0 = ATM76.density(0);
if (!rel(n0, 2.5470e25, 1e-4)) fail('la densidad del aire al nivel del mar debería ser 2,547 × 10²⁵ m⁻³:', n0);
/* la tabla de la norma, a 11 km geométricos: 0,36480 kg/m³, frente a 1,2250 en el suelo */
if (!igual(ATM76.density(11) / n0, .36480 / 1.2250, 1e-4)) fail('a 11 km la densidad debería ser 0,2978 veces la del suelo (tabla de la norma):', ATM76.density(11) / n0);
/* hidrostática: la presión del suelo es el peso del aire que hay encima (entre el suelo y el techo). Liga la
   densidad con la presión por un camino que no pasa por cielo-fis.js */
{ let peso = 0; const dz = .005, mMol = ATM76.M0 * 1e-3 / 6.02214076e23;
  for (let z = dz / 2; z < C.TOP; z += dz) peso += ATM76.density(z) * mMol * ATM76.gravity(z) * dz * KM;
  if (!rel(peso, P0 - ATM76.pressure(C.TOP), 2e-4)) fail('el peso del aire no da la presión del suelo:', peso, P0 - ATM76.pressure(C.TOP)); }
/* el aire sobre nuestras cabezas, sumado aquí con otra regla (Simpson) */
{ const n = 86000, h = C.TOP / n; let s = ATM76.density(0) + ATM76.density(C.TOP);
  for (let i = 1; i < n; i++) s += ATM76.density(i * h) * (i % 2 ? 4 : 2);
  if (!rel(s * h / 3 * KM, C.N0, 2e-5)) fail('N0 no es la suma del aire que hay encima:', C.N0, s * h / 3 * KM); }
const capa = C.N0 / n0 / KM;                         /* km de aire a la densidad del suelo */
if (!(capa > ATM76.H0 && capa < ATM76.H0 * 1.004)) fail('todo el aire, a la densidad del suelo, debería ocupar algo más que la altura de escala:', capa, ATM76.H0);
const encima = ATM76.pressure(C.TOP) / P0;           /* la parte del aire que queda por encima del techo */
if (C.TOP !== ATM76.TOP || C.R !== ATM76.R0) fail('el techo y el radio deben ser los de la atmósfera de la base');
for (const z of [0, .3, 5, 11, 33.33, 60, 85.99]) if (!rel(C.aire(z), ATM76.density(z), 3e-4)) fail('la tabla de densidades se aparta de la atmósfera a', z, 'km');
if (C.aire(C.TOP) !== 0 || C.aire(200) !== 0 || C.ozono(C.TOP) !== 0) fail('por encima del techo no debe contarse aire ni ozono');
/* el ozono: su columna son las unidades Dobson declaradas, y su máximo está donde se dice */
{ let s = 0, mx = 0, zmx = 0; const dz = .01;
  for (let z = dz / 2; z < C.TOP; z += dz) { const o = C.perfilOzono(z); s += o * dz * KM; if (o > mx) { mx = o; zmx = z; } if (!rel(C.ozono(z), o, 2e-3) && o > mx * 1e-3) fail('la tabla del ozono se aparta de su perfil a', z, 'km'); }
  if (!rel(s, C.OZONO.du * C.DU, 1e-4)) fail('la columna de ozono no son', C.OZONO.du, 'unidades Dobson:', s / C.DU);
  if (!igual(zmx, C.OZONO.pico, .02)) fail('el máximo del ozono no está a', C.OZONO.pico, 'km:', zmx); }
/* una unidad Dobson: una capa de 0,01 mm a 0 °C y 1 atm (el número de Loschmidt por 10⁻⁵ m) */
if (!rel(C.DU, 101325 / (1.380649e-23 * 273.15) * 1e-5, 1e-4)) fail('DU no es una capa de 0,01 mm en condiciones normales');

/* lo que cruza un rayo, por la fuerza bruta: a pasos cortos e iguales, con la atmósfera de la base y el perfil del
   ozono sin tabular. Sale de r km del centro con coseno cenital mu; null si choca con el suelo */
function bruta(r, mu, h = .25) {
  if (mu < 0 && r * Math.sqrt(1 - mu * mu) < C.R) return null;
  const sMax = -r * mu + Math.sqrt(r * r * (mu * mu - 1) + (C.R + C.TOP) ** 2), n = Math.max(1, Math.ceil(sMax / h)), ds = sMax / n;
  let a = 0, o = 0;
  for (let i = 0; i < n; i++) { const s = (i + .5) * ds, z = Math.sqrt(r * r + s * s + 2 * r * s * mu) - C.R; if (z < C.TOP && z >= 0) { a += ATM76.density(z) * ds; o += C.perfilOzono(z) * ds; } }
  return [a * KM, o * KM];
}
let peorSub = 0, peorTab = 0;
for (const [z, mu] of [[0, 1], [0, .5], [0, .1], [0, 0], [8.8, .02], [20, 0], [35, .3], [70, 0]]) {
  const a = C.subida(z, mu), b = bruta(C.R + z, mu, .02);
  for (const i of [0, 1]) { const e = Math.abs(a[i] / b[i] - 1); peorSub = Math.max(peorSub, e); if (e > 2e-3) fail('subida(', z, mu, ') se aparta de la fuerza bruta:', pc(e)); }
}
/* y la tabla de la que salen todos los rayos del cielo, también los que bajan, rozan la Tierra y vuelven a subir */
for (const [z, mu] of [[0, 1], [0, .37], [0, .013], [3.3, 0], [12.7, .2], [25.1, -.02], [40, -.05], [60.3, -.1], [85, -.15], [10, -.03], [.2, .001]]) {
  const a = C.columna(z, mu), b = bruta(C.R + z, mu, .05);
  if ((a === null) !== (b === null)) { fail('columna(', z, mu, ') no acierta si el rayo choca con el suelo'); continue; }
  if (a) for (const i of [0, 1]) { const e = Math.abs(a[i] / b[i] - 1); peorTab = Math.max(peorTab, e); if (e > 6e-3) fail('columna(', z, mu, ') se aparta de la fuerza bruta:', pc(e)); }
}
if (C.columna(0, -.01) !== null || C.columna(30, -.05) === null) fail('columna() no distingue el rayo que choca con el suelo del que lo libra');

/* la masa de aire. En línea recta: 1 en el cenit; lejos del horizonte, casi la secante; y, en el horizonte, entre lo
   que darían dos atmósferas exponenciales con la misma densidad en el suelo (n0·√(πRH/2)): una con el mismo aire en
   total, H = capa, y otra que se enrareciera siempre tan despacio como la de verdad junto al suelo */
const rectaH = C.masaRecta(0), MMAX = C.masaRefractada(0);
if (!igual(C.masaRecta(90), 1, 1e-6)) fail('la masa de aire del cenit debe ser 1');
for (const e of [60, 30, 15]) { const m = C.masaRecta(e), s = 1 / Math.sin(e * RAD); if (!(m < s && m > s * (1 - 1.5e-3 / Math.sin(e * RAD) ** 2))) fail('la masa de aire a', e, '° no es casi la secante:', m, s); }
{ const hSuelo = n0 / ((n0 - ATM76.density(.01)) / .01), expo = H => Math.sqrt(Math.PI * C.R * H / 2) / capa;
  if (!(rectaH > expo(capa) && rectaH < expo(hSuelo))) fail('la masa de aire del horizonte, en línea recta, no cuadra:', expo(capa), rectaH, expo(hSuelo)); }
/* con refracción: más aire que en línea recta cerca del horizonte, lo mismo arriba, y cerca de la fórmula de Kasten
   y Young (1989), que resume sus tablas (0,07 % de error según sus autores; aquí se pide el 1 %) */
let peorKY = 0;
for (const e of [0, 1, 2, 5, 10, 20, 30, 60, 90]) {
  const m = C.masaRefractada(e), ky = C.kastenYoung(e), d = Math.abs(m / ky - 1); peorKY = Math.max(peorKY, d);
  if (d > .01) fail('la masa de aire con refracción a', e, '° se aparta de Kasten y Young:', m, ky);
  if (!(m >= C.masaRecta(e) * (1 - 1e-4))) fail('con refracción no puede cruzarse menos aire que en línea recta, a', e, '°');
}
if (!(MMAX > rectaH * 1.05 && igual(C.masaRefractada(90), 1, 1e-4))) fail('la refracción debería añadir aire en el horizonte y nada en el cenit');
if (r2(C.kastenYoung(0)) !== 37.92) fail('la fórmula de Kasten y Young da 37,92 en el horizonte:', C.kastenYoung(0));
if (!(C.masaRefractada(0, 450) > C.masaRefractada(0, 700))) fail('el azul se curva algo más que el rojo');
for (const m of [1.3, 2, 5.584, 17, 30]) if (!igual(C.masaRefractada(C.alturaDeMasa(m), 550, 4000), m, 2e-3 * m)) fail('alturaDeMasa no deshace masaRefractada en', m);
if (C.alturaDeMasa(1) !== 90 || C.alturaDeMasa(MMAX + 1) !== 0) fail('alturaDeMasa no respeta sus extremos');
/* subir: a qué altitud queda encima cada parte del aire */
for (const f of [.9, .5, .2240, .0057]) { const z = C.altitudDe(f); if (!rel(C.subida(z, 1, 2000)[0] / C.N0, f, 2e-3)) fail('altitudDe no encuentra la altitud de la parte', f); }
if (C.altitudDe(1) !== 0 || C.altitudDe(0) !== C.TOP) fail('altitudDe no respeta sus extremos');

/* ---------- 3. las tablas: el Sol, el ojo y el ozono ---------- */
/* Las escribe cielo-tablas-gen.js promediando sus fuentes en bandas. Aquí se mira que tengan la forma debida y se
   comparan con valores de esas fuentes tecleados a mano (ver la sección de fuentes de cielo-NOTAS.md). */
const NB = TABLAS.n, lamDe = i => TABLAS.desde + TABLAS.paso * (i + .5), banda = nm => Math.floor((nm - TABLAS.desde) / TABLAS.paso);
if (TABLAS.desde !== 380 || TABLAS.paso !== 5 || NB !== 80) fail('las tablas deben ir de 380 a 780 nm en bandas de 5 nm');
for (const k of ['sol', 'x', 'y', 'z', 'l', 'm', 's', 'o3']) if (!Array.isArray(TABLAS[k]) || TABLAS[k].length !== NB || TABLAS[k].some(v => !(v >= 0) || !Number.isFinite(v))) fail('la tabla', k, 'no tiene', NB, 'valores válidos');
const suma = v => v.reduce((a, b) => a + b, 0);
/* El archivo es, letra por letra, el que escribe la herramienta con los números que lleva: nadie lo ha retocado a
   mano, y conserva el aviso de quién publicó cada tabla y con qué licencia, que es condición para usarlas */
{ const txt = read('cielo-tablas.js').replace(/\r\n/g, '\n'), gen = require('./cielo-tablas-gen.js');   /* por si el repositorio se baja con otros finales de línea */
  if (txt !== gen.escribe(TABLAS)) fail('cielo-tablas.js no es lo que escribe cielo-tablas-gen.js con esos números');
  /* Y sus 640 números son los que se cotejaron con las fuentes el 21 de diciembre de 2026. Aquí no caben todos: va la
     suma sha256 de lo que el archivo lleva tras su cabecera. Si se vuelven a generar las tablas y cambia algún número,
     cambia: se cotejan otra vez los valores tecleados más abajo y se pone aquí la suma nueva */
  const HUELLA = 'c48b9c836581e5f3518de863d7a0f098cccd34502d0ce475814ca6722b3e65b8';
  const cab = txt.slice(0, txt.indexOf('const TABLAS'));
  if (require('crypto').createHash('sha256').update(txt.slice(cab.length)).digest('hex') !== HUELLA) fail('los números de cielo-tablas.js han cambiado desde que se cotejaron con sus fuentes: hay que cotejarlos otra vez y poner aquí su suma');
  for (const pide of ['10.1029/2020GL091709', '10.1029/2022EA002637', 'CC BY 4.0', '10.25039/CIE.DS.xvudnb9b', '10.25039/CIE.DS.tijidesg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by/4.0/', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Serdyuchenko', 'Bremen']) if (!cab.includes(pide)) fail('la cabecera de cielo-tablas.js no nombra', pide); }
/* el observador de 1931: sus tres curvas suman lo mismo (un espectro plano es su blanco), y ȳ tiene el máximo a 555 nm */
{ const sx = suma(TABLAS.x), sy = suma(TABLAS.y), sz = suma(TABLAS.z);
  if (!rel(sx, sy, 3e-4) || !rel(sz, sy, 3e-4) || !igual(sy * TABLAS.paso, 106.857, .02)) fail('las curvas del observador no suman lo que deben (106,857 cada una):', sx * 5, sy * 5, sz * 5);
  const i = TABLAS.y.indexOf(Math.max(...TABLAS.y)); if (lamDe(i) !== 557.5 && lamDe(i) !== 552.5) fail('ȳ no tiene el máximo junto a 555 nm');
  /* tres bandas, con las seis filas de la tabla de la CIE que abarca cada una tecleadas otra vez (va de nanómetro en
     nanómetro): la media de la banda es la regla del trapecio. z̄ de 450 a 455 nm, ȳ de 555 a 560 y x̄ de 595 a 600 */
  for (const [nm, k, f] of [[450, 'z', [1.77211, 1.7682589, 1.764039, 1.7589438, 1.7524663, 1.7441]], [555, 'y', [1, .9998567, .9993046, .9983255, .9968987, .995]], [595, 'x', [1.0567, 1.0597944, 1.0617992, 1.0628068, 1.0629096, 1.0622]]]) {
    const v = TABLAS[k][banda(nm)], m = (f[0] / 2 + f[1] + f[2] + f[3] + f[4] + f[5] / 2) / 5; if (!rel(v, m, 2e-6)) fail('la curva', k, 'entre', nm, 'y', nm + 5, 'nm no es la de la CIE:', v, m); }
}
/* los conos: cada curva está normalizada a 1 en su máximo; los máximos, donde los dan Stockman y Sharpe (2000) */
for (const [k, pico] of [['l', 570], ['m', 543], ['s', 442]]) { const i = TABLAS[k].indexOf(Math.max(...TABLAS[k])); if (Math.abs(lamDe(i) - pico) > 5 || !(Math.max(...TABLAS[k]) > .97 && Math.max(...TABLAS[k]) <= 1)) fail('el cono', k, 'no tiene el máximo junto a', pico, 'nm'); }
/* cinco bandas con sus dos filas de la tabla de la CIE tecleadas otra vez (va de 5 en 5 nm, y entre dos filas manda
   unir con una recta: la media de la banda es la de sus dos filas) */
for (const [nm, k, a, b] of [[565, 'l', .994489, 1], [540, 'm', .9952221, .9971948], [440, 's', .9910145, .9915166], [395, 's', .02382484, .05665002], [610, 's', .000008034895, .000005418387]]) {
  const v = TABLAS[k][banda(nm)], m = (a + b) / 2; if (!rel(v, m, 2e-6)) fail('el cono', k, 'entre', nm, 'y', nm + 5, 'nm no es el de la CIE:', v, m); }
/* su tabla no baja de 390 nm y la del cono S no pasa de 615 nm: fuera de eso manda poner cero */
if ([0, 1].some(i => TABLAS.l[i] || TABLAS.m[i] || TABLAS.s[i]) || !(TABLAS.l[2] > 0 && TABLAS.s[2] > 0) || TABLAS.s.slice(banda(615)).some(v => v) || !(TABLAS.s[banda(610)] > 0) || !(TABLAS.l[NB - 1] > 0 && TABLAS.m[NB - 1] > 0)) fail('los conos deben valer cero solo donde su tabla no llega: por debajo de 390 nm y, el cono S, por encima de 615 nm');
/* el Sol: la luz de 380 a 780 nm y lo que ilumina fuera del aire */
const B = C.bandas(TABLAS, LECTURA.bandas), XB = C.xyz(B, B.E), BLANCO = C.crom(XB), LOC = C.lugar(B);
const visible = suma(TABLAS.sol) * TABLAS.paso, lux = XB[1] * C.CD;
if (!igual(visible, 661.2495, .002)) fail('entre 380 y 780 nm el Sol debería dar 661,25 W/m²:', visible);
/* Siete bandas del Sol y nueve del ozono, calculadas por otro camino con los mismos archivos de sus fuentes (otro
   programa, sumando las muestras de cada banda con medio peso en los bordes) y tecleadas aquí */
for (const [nm, v] of [[380, .985896], [450, 2.070309], [500, 1.916714], [550, 1.897411], [600, 1.763645], [700, 1.406285], [775, 1.187782]]) if (!rel(TABLAS.sol[banda(nm)], v, 5e-6)) fail('el Sol entre', nm, 'y', nm + 5, 'nm no es el de su fuente:', TABLAS.sol[banda(nm)], v);
for (const [nm, v] of [[380, .0018682], [450, .182649], [500, 1.38973], [550, 3.35556], [575, 4.65531], [600, 5.13268], [650, 2.33544], [700, .772263], [775, .305196]]) if (!rel(TABLAS.o3[banda(nm)], v, 5e-6)) fail('el ozono entre', nm, 'y', nm + 5, 'nm no es el de su fuente:', TABLAS.o3[banda(nm)], v);
if (!(lux > 128e3 && lux < 137e3)) fail('fuera del aire el Sol debería iluminar con unos 133 000 lux:', lux);
if (!(igual(BLANCO[0], .322, .006) && igual(BLANCO[1], .333, .006))) fail('el blanco del Sol no cae donde debe (x ≈ 0,322, y ≈ 0,333):', BLANCO);
/* el ozono: la banda de Chappuis, con el máximo junto a 600 nm (unos 5 × 10⁻²⁵ m²) y casi nada en el azul */
const iO3 = TABLAS.o3.indexOf(Math.max(...TABLAS.o3));
if (!(lamDe(iO3) >= 590 && lamDe(iO3) <= 610 && TABLAS.o3[iO3] > 4.7 && TABLAS.o3[iO3] < 5.4)) fail('el ozono no tiene el máximo junto a 600 nm, con unos 5 × 10⁻²⁵ m²:', lamDe(iO3), TABLAS.o3[iO3]);
if (!(TABLAS.o3[banda(450)] < TABLAS.o3[iO3] * .06 && TABLAS.o3[banda(700)] < TABLAS.o3[iO3] * .25)) fail('el ozono debería absorber mucho menos en el azul y en el rojo lejano que en el naranja');
/* bandas(): agrupar no cambia los totales, y los dos supuestos son lo que dicen */
{ const B4 = C.bandas(TABLAS, 4), X4 = C.xyz(B4, B4.E);
  if (B4.n !== NB / 4 || B4.d !== 20 || !rel(suma([...B4.E]) * B4.d, visible, 1e-9) || !rel(X4[1], XB[1], .01)) fail('bandas() no conserva la luz al agrupar');
  if (B.sR.some((s, i) => !rel(s, C.sigma(B.lam[i]), 1e-12)) || B.sO.some((s, i) => !rel(s, TABLAS.o3[i] * 1e-25, 1e-12))) fail('bandas() no pone a cada banda su aire y su ozono');
  const Bg = C.bandas(TABLAS, 1, { gris: true }), Bp = C.bandas(TABLAS, 1, { plano: true });
  if (Bg.sR.some(s => s !== C.sigma(550)) || !rel(suma([...Bp.E]), suma(TABLAS.sol), 1e-12) || Bp.E.some(e => e !== Bp.E[0]) || Bg.E.some((e, i) => e !== B.E[i]) || Bp.sR.some((s, i) => s !== B.sR[i])) fail('los supuestos «gris» y «plano» no son lo que dicen'); }

/* ---------- 4. el color ---------- */
/* sRGB: la matriz que sale de sus primarios y de su blanco es la de la norma (IEC 61966-2-1), y su curva también */
{ const N = [[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (!igual(C.SRGB.aXYZ[i][j], N[i][j], 6e-5)) fail('la matriz de sRGB no es la de la norma en', i, j, C.SRGB.aXYZ[i][j]);
  if (!igual(C.curva(.5), .7354, 1e-4) || !igual(C.curva(.002), .02584, 1e-5) || C.curva(1) < .99999 || C.curva(0) !== 0) fail('la curva de sRGB no es la de la norma'); }
/* un color puro mezclado con el blanco, con receta conocida: se recupera su longitud de onda, su pureza y la parte
   del brillo que pone */
for (const [i, parte] of [[24, .16], [43, .5], [10, .03], [50, .9]]) {
  const L = new Float64Array(B.n), Yb = XB[1], yp = B.y[i] * B.d;
  for (let b = 0; b < B.n; b++) L[b] = B.E[b] * (1 - parte);
  L[i] += parte * Yb / yp;                                   /* la banda pura pone `parte` de la luminancia total, Yb */
  const X = C.xyz(B, L), d = C.dominante(C.crom(X), BLANCO, LOC);
  if (!d || !igual(d.lam, B.lam[i], .05) || !rel(X[1], Yb, 1e-9) || !igual(C.parteDelPuro(d.pureza, d.xy[1], BLANCO[1]), parte, 1e-6)) fail('la mezcla de la banda', i, 'con blanco no se recupera:', d && d.lam, d && C.parteDelPuro(d.pureza, d.xy[1], BLANCO[1]), parte);
}
if (C.dominante(BLANCO, BLANCO, LOC) !== null) fail('el blanco no tiene color dominante');
/* los primarios de sRGB, vistos desde su blanco: 612, 547 y 464 nm, que es como suelen darse */
{ const w = [.3127, .3290];
  for (const [xy, nm] of [[[.64, .33], 612], [[.30, .60], 548], [[.15, .06], 464]]) { const d = C.dominante(xy, w, LOC); if (!d || Math.abs(d.lam - nm) > 3) fail('el primario', xy, 'de sRGB debería equivaler a unos', nm, 'nm:', d && d.lam); } }
/* la pantalla: la curva de las luces llega al blanco en TOPE y no pasa de él; un color que cabe conserva su
   luminancia; lo que no cabe queda dentro, y muestra() da siempre toda la luz a algún canal */
if (C.comprime(0) !== 0 || !igual(C.comprime(C.TOPE), 1, 1e-12) || C.comprime(1e6) !== 1 || !(C.comprime(.2) < .2 && C.comprime(.2) > .15)) fail('la curva de las luces no es la que se dice');
{ let sube = true; for (let i = 1; i <= 400; i++) if (!(C.comprime(C.TOPE * i / 400) > C.comprime(C.TOPE * (i - 1) / 400))) sube = false;
  if (!sube || !(C.comprime(C.TOPE * .99) < 1) || !rel(C.comprime(1e-6), 1e-6, 1e-5) || !rel(C.comprime(1), (1 + 1 / C.TOPE ** 2) / 2, 1e-12)) fail('la curva de las luces debe subir sin parar hasta el blanco, que solo se alcanza en TOPE; ser la identidad en lo oscuro y dejar en la mitad lo que vale 1'); }
{ const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, A = C.SRGB.aXYZ;
  for (const [X, Y, Z] of [C.xyz(B, B.E), [.3, .4, .9], [.5, .3, .1]]) { const p = C.pantalla(X, Y, Z, .2 / Y).map(lin), Yl = A[1][0] * p[0] + A[1][1] * p[1] + A[1][2] * p[2]; if (!igual(Yl, C.comprime(.2), 2e-4)) fail('un color que cabe en la pantalla no conserva su luminancia:', Yl); }
  for (let i = 0; i < B.n; i += 3) for (const k of [.01, .3, 2, 40]) { const X = [B.x[i], B.y[i], B.z[i]]; if (!(X[1] > 0)) continue;
    const p = C.pantalla(X[0], X[1], X[2], k / X[1]), q = C.muestra(X);
    if (p.some(v => !(v >= 0 && v <= 1)) || q.some(v => !(v >= 0 && v <= 1)) || !igual(Math.max(...q), 1, 1e-9)) fail('un color puro de', B.lam[i], 'nm se sale de la pantalla'); }
  const g = C.muestra([.3127 / .3290, 1, (1 - .3127 - .3290) / .3290]); if (g.some(v => !igual(v, 1, 2e-4))) fail('el blanco de la pantalla no sale blanco:', g); }

/* ---------- 5. sala 1: un rayo ---------- */
const colorDe = (BB, L, blanco) => {
  const X = C.xyz(BB, L), o = { X, cd: X[1] * C.CD, lam: 0, pureza: 0, parte: 0, tono: null };
  const d = X[1] > 0 ? C.dominante(C.crom(X), blanco, LOC) : null; if (!d) return o;
  return Object.assign(o, { lam: d.lam, pureza: d.pureza, parte: C.parteDelPuro(d.pureza, d.xy[1], blanco[1]), tono: TONOS.find(t => d.lam < t[0])[1] });
};
const conTono = c => !!(c.tono && c.pureza >= PUREZA.blanco);
const Tz = nm => Math.exp(-C.sigma(nm) * C.N0), Th = nm => Math.exp(-C.sigma(nm) * C.N0 * MMAX);
const ry1 = C.rayo(B, 1), ryH = C.rayo(B, MMAX);
for (const r of [ry1, ryH, C.rayo(B, 7.3)]) for (let b = 0; b < B.n; b += 7) if (!rel(r.recto[b] + r.desviado[b], B.E[b], 1e-12) || !(r.desviado[b] > 0)) fail('lo que sigue recto y lo desviado no suman lo que entra');
if (!rel(ry1.tau[banda(550)], C.sigma(552.5) * C.N0, 1e-12) || !rel(ryH.tau[3], ry1.tau[3] * MMAX, 1e-12)) fail('la profundidad óptica del rayo no es σ · N0 · m');
/* la profundidad óptica del aire a 550 nm, al nivel del mar: 0,097 (Bodhaine y otros dan 0,0973 para 1013,25 hPa y 45°
   de latitud) */
if (!igual(C.sigma(550) * C.N0, .0973, .0012)) fail('la profundidad óptica del aire a 550 nm debería ser 0,097:', C.sigma(550) * C.N0);
const des1 = colorDe(B, ry1.desviado, BLANCO), rec1 = colorDe(B, ry1.recto, BLANCO), desH = colorDe(B, ryH.desviado, BLANCO), recH = colorDe(B, ryH.recto, BLANCO);
/* cuánto de lo desviado es violeta (hasta donde TONOS lo llama así), en energía y en brillo; y azul */
const hastaV = TONOS[0][0], hastaA = TONOS[1][0];
let eV = 0, eA = 0, eT = 0, yV = 0, yT = 0;
for (let b = 0; b < B.n; b++) { const d = ry1.desviado[b]; eT += d; yT += d * B.y[b]; if (B.lam[b] < hastaV) { eV += d; yV += d * B.y[b]; } else if (B.lam[b] < hastaA) eA += d; }
if (TONOS[0][1] !== 'violeta' || TONOS[1][1] !== 'azul' || hastaV !== COLOR.azul) fail('el violeta de TONOS debe acabar en el azul que se compara (COLOR.azul)');
if (!(eV > eA)) fail('en lo desviado debería haber más violeta que azul');
/* los dos colores que se comparan se llaman en la gráfica como en la lectura, que los nombra: azul y rojo */
if (['azul', 'rojo'].some(k => TONOS.find(t => COLOR[k] < t[0])[1] !== k)) fail('TONOS no llama azul y rojo a los dos colores que se comparan (COLOR)');
/* los dos supuestos */
const Bp = C.bandas(TABLAS, 1, { plano: true }), Bg = C.bandas(TABLAS, 1, { gris: true });
const desP = colorDe(Bp, C.rayo(Bp, 1).desviado, C.crom(C.xyz(Bp, Bp.E))), rg = C.rayo(Bg, 1), desG = colorDe(Bg, rg.desviado, BLANCO);
if (desG.tono && desG.pureza > 1e-6) fail('con un aire que desvía todo por igual, lo desviado debería ser tan blanco como lo que entra:', desG.pureza);
if (!(des1.tono === 'azul' && desP.tono === 'azul' && conTono(des1) && conTono(desP))) fail('lo desviado debería verse azul, con el Sol de verdad y con uno plano');
/* frente a Smith (2005), que busca el color puro que iguala al cielo: 474 nm con su cálculo y 476 nm con un cielo medido */
if (!(SMITH.ideal === 474 && SMITH.medido === 476 && SMITH.margen > 0 && SMITH.margen <= 5)) fail('SMITH no es lo que da su artículo (474 y 476 nm) o su margen no es de unos pocos nm');
for (const nm of [SMITH.ideal, SMITH.medido]) if (!(Math.abs(des1.lam - nm) <= SMITH.margen)) fail('el tono de lo desviado se aparta de lo que da Smith (' + nm + ' nm) más de', SMITH.margen, 'nm:', des1.lam);
if (!(rec1.tono === 'amarillo' && rec1.pureza < .15)) fail('con el Sol en el cenit, su luz directa debería ser de un amarillo muy rebajado:', rec1.lam, rec1.pureza);
if (!(recH.tono === 'naranja' && recH.pureza > PUREZA.puro)) fail('con el Sol en el horizonte, su luz directa debería ser de un naranja casi puro:', recH.lam, recH.pureza);
if (conTono(desH)) fail('con el Sol en el horizonte, lo desviado debería ser casi blanco:', desH.pureza);
/* lo que responden los conos a lo desviado, respecto a lo que responden al blanco: el S, el que más */
{ const a = C.conos(B, ry1.desviado), b = C.conos(B, B.E), q = a.map((x, i) => x / b[i]); if (!(q[2] > q[1] && q[1] > q[0])) fail('a la luz desviada debería responder más el cono S, luego el M y luego el L:', q); }

/* ---------- 6. sala 2: el cielo ---------- */
const MODS = {};
const mod = (o = {}) => { const k = JSON.stringify(o); return MODS[k] || (MODS[k] = C.modelo(B, Object.assign({ pasos: LECTURA.pasos }, o))); };
const cielo = (o, sol, ev, az = 0) => colorDe(B, C.radiancia(mod(o), sol, ev, az), BLANCO);
/* a) con muy poco aire nada se pierde por el camino: llega E · σ · fase / 4π por cada molécula de la línea de visión */
{ /* un aire diez mil veces más tenue no se pide con `aire` (eso es subir): se escala la sección eficaz, que es lo mismo */
  const Bt = C.bandas(TABLAS, 1); for (let b = 0; b < Bt.n; b++) Bt.sR[b] *= 1e-4;
  const mt = C.modelo(Bt, { pasos: 400, ozono: 0 });
  for (const [es, ev, az] of [[60, 90, 0], [30, 20, 70], [10, 45, 180]]) {
    const L = C.radiancia(mt, es, ev, az), cg = Math.cos(ev * RAD) * Math.cos(az * RAD) * Math.cos(es * RAD) + Math.sin(ev * RAD) * Math.sin(es * RAD), col = bruta(C.R, Math.sin(ev * RAD), .02)[0];
    for (const b of [3, 34, 70]) { const ref = Bt.E[b] * Bt.sR[b] * C.fase(cg) / (4 * Math.PI) * col; if (!rel(L[b], ref, 3e-3)) fail('con aire muy tenue el cielo no es E·σ·fase/4π por la columna, en', es, ev, az, 'banda', b, L[b] / ref); }
  } }
/* b) capas planas: lejos del horizonte y sin ozono, el cielo tiene fórmula:
      L = E · fase/4π · μ0/(μ − μ0) · (e^(−τ/μ) − e^(−τ/μ0)),  con μ y μ0 los senos de las alturas de la mirada y del Sol */
let peorPlano = 0;
{ const m = mod({ ozono: 0 });
  for (const [es, ev, az] of [[60, 90, 0], [60, 45, 0], [35, 70, 120], [50, 30, 60]]) {
    const L = C.radiancia(m, es, ev, az), mu = Math.sin(ev * RAD), mu0 = Math.sin(es * RAD), cg = Math.cos(ev * RAD) * Math.cos(az * RAD) * Math.cos(es * RAD) + mu * mu0;
    for (const b of [5, 20, 34, 55, 75]) { const tau = B.sR[b] * C.N0, ref = B.E[b] * C.fase(cg) / (4 * Math.PI) * mu0 / (mu - mu0) * (Math.exp(-tau / mu) - Math.exp(-tau / mu0)), e = Math.abs(L[b] / ref - 1); peorPlano = Math.max(peorPlano, e); if (e > 6e-3) fail('el cielo se aparta de la fórmula de capas planas en', es, ev, az, 'banda', b, pc(e)); }
  } }
/* c) la fuerza bruta: la misma suma, punto a punto, con pasos cortos e iguales, sin tablas y con el rayo del Sol
   seguido hasta que sale del aire o choca con el suelo. También de noche, que es donde la tabla trabaja más */
function cieloBruto(o, es, ev, az, bs) {
  const z0 = mod(o).z0, k = mod(o).k, oz = mod(o).oz, r0 = C.R + z0, mu = Math.sin(ev * RAD), ses = Math.sin(es * RAD);
  const cg = Math.cos(ev * RAD) * Math.cos(az * RAD) * Math.cos(es * RAD) + mu * ses;
  const tMax = -r0 * mu + Math.sqrt(r0 * r0 * (mu * mu - 1) + (C.R + C.TOP) ** 2), n = 1400, ds = tMax / n, acc = bs.map(() => 0);
  let aV = 0, oV = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + .5) * ds, r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * mu), z = r - C.R; if (z >= C.TOP || z < 0) continue;
    const da = ATM76.density(z) * k * ds * KM, dO = C.perfilOzono(z) * oz * ds * KM, s = bruta(r, (t * cg + r0 * ses) / r, .5);
    if (s) bs.forEach((b, q) => { acc[q] += da * Math.exp(-B.sR[b] * (aV + da / 2 + k * s[0]) - B.sO[b] * (oV + dO / 2 + oz * s[1])); });
    aV += da; oV += dO;
  }
  return bs.map((b, q) => B.E[b] * B.sR[b] * C.fase(cg) / (4 * Math.PI) * acc[q]);
}
let peorBruto = 0;
for (const [o, es, ev, az] of [[{}, 60, 90, 0], [{}, 0, 2, 0], [{}, -4, 90, 0], [{}, -4, 8, 50], [{ ozono: 0 }, -4, 90, 0], [{}, -6, 30, 0], [{ aire: .2240 }, 10, 0, 90], [{ aire: 2 }, 30, 60, 0]]) {
  const bs = [14, 34, 44, 60], a = C.radiancia(mod(o), es, ev, az), b = cieloBruto(o, es, ev, az, bs);
  bs.forEach((i, q) => { const e = Math.abs(a[i] / b[q] - 1); peorBruto = Math.max(peorBruto, e); if (e > .012) fail('el cielo se aparta de la fuerza bruta en', JSON.stringify(o), es, ev, az, 'banda', i, pc(e)); });
}
/* d) simetrías y extremos: el cielo es el mismo a los dos lados del Sol; sin aire no hay cielo; el disco del Sol
   reparte su luz directa en su ángulo sólido y desaparece cuando la Tierra lo tapa */
{ const a = C.radiancia(mod(), 20, 30, 40), b = C.radiancia(mod(), 20, 30, -40); if (a.some((v, i) => v !== b[i])) fail('el cielo no es simétrico respecto al Sol');
  const v = mod({ aire: 0 }); if (v.z0 !== C.TOP || suma([...C.radiancia(v, 60, 90, 0)]) !== 0) fail('por encima de todo el aire el cielo debería ser negro');
  const d = C.disco(v, 60), cd = C.xyz(B, d.L)[1] * C.CD; if (!rel(cd * C.OMEGA_SOL, lux, 1e-9) || d.masa !== 0) fail('el disco del Sol, sin aire, no reparte su luz en su ángulo sólido');
  if (!(cd > 1.85e9 && cd < 2.05e9)) fail('fuera del aire el disco del Sol debería dar unos 2 × 10⁹ cd/m²:', cd);
  if (C.disco(mod(), -1) !== null || C.disco(mod(), 0) === null) fail('el disco del Sol debe taparse bajo el horizonte y no antes');
  const d60 = C.disco(mod(), 60); if (!rel(d60.masa, C.masaRecta(60), 3e-3)) fail('el aire que cruza la luz del disco no es el de su altura');
  if (!igual(2 * Math.sqrt(C.OMEGA_SOL / Math.PI) / RAD, DISCO.diametro, .002)) fail('DISCO.diametro no es el del ángulo sólido del Sol:', 2 * Math.sqrt(C.OMEGA_SOL / Math.PI) / RAD); }
/* e) la imagen es el mismo cielo que las lecturas: cada celda es la radiancia de su dirección, y las dos mitades son
   una el reflejo de la otra; las filas se aprietan junto al horizonte; y el mapa de píxeles lleva cada celda a la
   pantalla con la exposición pedida */
{ const g = IMAGEN.fina, Bf = C.bandas(TABLAS, g.bandas), mf = C.modelo(Bf, { pasos: g.pasos }), W = g.W, H = g.H, out = new Float64Array(W * H * 3);
  C.imagen(mf, -3, W, H, out);
  for (const [j, i] of [[0, W - 1], [H - 1, W / 2], [H >> 1, W / 2 + 7], [H - 3, W - 2]]) {
    const X = C.xyz(Bf, C.radiancia(mf, -3, C.alturaFila(j, H), (i + .5) * 180 / W - 90)), p = (j * W + i) * 3, q = (j * W + W - 1 - i) * 3;
    if (!rel(out[p + 1], X[1], 1e-9) || !rel(out[p], X[0], 1e-9) || out[q] !== out[p] || out[q + 2] !== out[p + 2]) fail('la celda', j, i, 'de la imagen no es el cielo de su dirección');
  }
  if (!(C.alturaFila(0, H) < 90 && C.alturaFila(H - 1, H) > 0 && C.alturaFila(H - 1, H) < .1 && C.alturaFila(H >> 1, H) < 45)) fail('las filas de la imagen no se aprietan junto al horizonte');
  /* una imagen de un solo color sale de ese color en todos sus píxeles */
  const X = C.xyz(Bf, C.radiancia(mf, 30, 60, 30)), liso = new Float64Array(W * H * 3); for (let p = 0; p < liso.length; p += 3) { liso[p] = X[0]; liso[p + 1] = X[1]; liso[p + 2] = X[2]; }
  const k = .4 / (X[1] * C.CD), px = new Uint8ClampedArray(g.Wo * g.Ho * 4), ref = C.pantalla(X[0], X[1], X[2], k * C.CD).map(v => Math.round(v * 255));
  C.pinta(liso, W, H, k, px, g.Wo, g.Ho);
  for (const q of [0, (g.Wo * g.Ho - 1) * 4, (g.Wo * (g.Ho >> 1) + 17) * 4]) if (Math.abs(px[q] - ref[0]) > 1 || Math.abs(px[q + 1] - ref[1]) > 1 || Math.abs(px[q + 2] - ref[2]) > 1 || px[q + 3] !== 255) fail('el mapa de píxeles no lleva el color a la pantalla:', [...px.slice(q, q + 4)], ref);
  /* la exposición lleva a CLAVE la mediana del cielo de referencia */
  if (!rel(C.exposicion(mf, 20) * C.medianaCielo(mf, 20), C.CLAVE, 1e-12) || !(C.medianaCielo(mf, 60) > C.medianaCielo(mf, 0) && C.medianaCielo(mf, 0) > C.medianaCielo(mf, -6) && C.medianaCielo(mf, -6) > 0)) fail('la exposición no sigue al brillo del cielo');
  /* la imagen gruesa y la fina, frente a las lecturas, que se calculan con todas las bandas y muchos más puntos */
  for (const [nombre, q, tol] of [['gruesa', IMAGEN.gruesa, .05], ['fina', IMAGEN.fina, .035]]) {
    const Bq = C.bandas(TABLAS, q.bandas), mq = C.modelo(Bq, { pasos: q.pasos });
    for (const [es, ev, az] of [[60, 90, 0], [10, 20, 45], [0, 5, 0], [-4, 90, 0], [-4, 3, 90]]) {
      const a = C.xyz(Bq, C.radiancia(mq, es, ev, az)), b = C.xyz(B, C.radiancia(mod(), es, ev, az)), e = Math.max(...[0, 1, 2].map(i => Math.abs(a[i] / b[i] - 1)));
      if (e > tol) fail('la imagen', nombre, 'se aparta de la lectura en', es, ev, az, pc(e));
    }
  } }

/* las cifras del cielo que dicen los textos */
const cen60 = cielo({}, SOL.inicial, 90), hor60 = cielo({}, SOL.inicial, 0), cen0 = cielo({}, 0, 90), hor0 = cielo({}, 0, 0);
const cenA = cielo({}, -4, 90), cenS = cielo({ ozono: 0 }, -4, 90), cenFin = cielo({}, SOL.min, 90), cen60S = cielo({ ozono: 0 }, SOL.inicial, 90);
const fDe = l => l.f != null ? l.f : C.subida(l.z, 1, 4000)[0] / C.N0, lugar = id => LUGARES.find(l => l.id === id) || {};
const fGlobo = fDe(lugar('globo')), cenG = cielo({ aire: fGlobo }, SOL.inicial, 90), cen2 = cielo({ aire: 2 }, SOL.inicial, 90);
const veces = C.masaVista(mod(), 0) / C.masaVista(mod(), 90);
const dis60 = colorDe(B, C.disco(mod(), SOL.inicial).L, BLANCO), dis0 = colorDe(B, C.disco(mod(), 0).L, BLANCO);
const cerca0 = [[0, 12], [0, 25], [3, 0], [3, 15], [6, 0]].map(([ev, az]) => cielo({}, 0, ev, az));     /* el cielo que rodea al Sol poniente */
for (const nm of [SMITH.ideal, SMITH.medido]) if (!(Math.abs(cen60.lam - nm) <= SMITH.margen)) fail('el tono del cenit se aparta de lo que da Smith (' + nm + ' nm) más de', SMITH.margen, 'nm:', cen60.lam);
if (!(cen60.tono === 'azul' && conTono(cen60) && !conTono(hor60) && hor60.cd > cen60.cd * 3)) fail('con el Sol alto, el cenit debería ser azul y el horizonte, casi blanco y más brillante');
for (const [ev, az] of [[60, 0], [30, 0], [10, 0], [45, 90], [10, 90]]) if (!(cielo({}, SOL.inicial, ev, az).pureza < cen60.pureza)) fail('con el Sol alto, el cenit debería ser el azul más puro; lo supera el de', ev, az);
if (!(dis0.tono === 'naranja' && dis0.pureza > PUREZA.puro)) fail('el disco del Sol poniente debería ser de un naranja casi puro');
if (!(cen0.cd < cen60.cd / 5 && cen0.pureza < cen60.pureza && cen0.tono === 'azul')) fail('con el Sol en el horizonte, el cenit debería haber perdido brillo y azul');
if (!cerca0.every(c => (c.tono === 'amarillo' || c.tono === 'naranja') && conTono(c))) fail('el cielo que rodea al Sol poniente debería ser amarillo o naranja:', cerca0.map(c => Math.round(c.lam)).join(' '));
if (!(cenA.tono === 'azul' && conTono(cenA))) fail('con el Sol 4° bajo el horizonte y ozono, el cenit debería ser azul');
if (!(cenS.tono === 'amarillo' && cenS.pureza < .15)) fail('sin ozono, el cenit del crepúsculo debería ser de un amarillo muy rebajado:', cenS.lam, cenS.pureza);
if (!(cenS.cd / cenA.cd > 1.8 && cenS.cd / cenA.cd < 2.2)) fail('sin ozono, el cenit del crepúsculo debería ser el doble de brillante:', cenS.cd / cenA.cd);
if (!(Math.abs(cen60S.lam - cen60.lam) < 1 && Math.abs(cen60S.cd / cen60.cd - 1) < .05)) fail('de día, quitar el ozono apenas debería notarse');
if (!(Math.abs(cenG.lam - cen60.lam) < 3 && cenG.tono === 'azul')) fail('desde el globo, el tono del cenit debería ser el mismo:', cenG.lam, cen60.lam);
if (!(cen2.cd > cen60.cd * 1.5 && cen2.pureza < cen60.pureza)) fail('con el doble de aire, el cenit debería ser más brillante y menos puro');
if (!(cen60.cd / cenFin.cd > 1e3 && cen60.cd / cenFin.cd < 1e4)) fail('el cenit de día debería dar miles de veces más luz que el del final del crepúsculo:', cen60.cd / cenFin.cd);
if (!(dis60.cd / cen60.cd > 1e6)) fail('el disco del Sol debería dar más de un millón de veces más luz que el cenit:', dis60.cd / cen60.cd);
if (conTono(colorDe(B, C.disco(mod({ aire: 0 }), 60).L, BLANCO))) fail('sin aire, el Sol debería verse blanco');

/* ---------- 7. datos ---------- */
if (!same(VISTAS, ['rayo', 'cielo']) || VISTAS[0] !== 'rayo') fail('VISTAS debe ser rayo y cielo, en ese orden');
const idOk = id => /^[a-z0-9-]+$/.test(id);
if (!(MASA.pasos >= 100 && MASA.tecla >= 1 && MASA.tecla < MASA.pasos / 10)) fail('MASA mal definido');
if (ALTURAS[0] !== 90 || ALTURAS[ALTURAS.length - 1] !== 0 || ALTURAS.some((e, i) => i && !(e < ALTURAS[i - 1])) || ALTURAS.some(e => !Number.isInteger(e))) fail('ALTURAS debe bajar del cenit (90) al horizonte (0), en grados enteros');
{ const aMando = m => Math.round(MASA.pasos * Math.log(m) / Math.log(MMAX)), pos = ALTURAS.map(e => aMando(e >= 90 ? 1 : e <= 0 ? MMAX : C.masaRefractada(e)));
  if (pos.some((p, i) => i && !(p > pos[i - 1])) || pos[0] !== 0 || pos[pos.length - 1] !== MASA.pasos) fail('dos alturas con marca caen en la misma posición del mando:', pos.join(' ')); }
if (!(COLOR.azul >= TABLAS.desde && COLOR.azul < COLOR.rojo && COLOR.rojo <= 700)) fail('COLOR mal definido');
if (!same(SUPUESTOS, ['gris', 'plano'])) fail('SUPUESTOS debe ser gris y plano');
if (ESPECTRO.desde !== TABLAS.desde || ESPECTRO.hasta !== TABLAS.desde + TABLAS.paso * NB || ESPECTRO.marcas.some(m => m <= ESPECTRO.desde || m >= ESPECTRO.hasta) || !(ESPECTRO.tramos >= 40)) fail('ESPECTRO no abarca las tablas');
const enPaso = (x, m) => igual((x - m.min) / m.paso, Math.round((x - m.min) / m.paso), 1e-6) && x >= m.min && x <= m.max;
if (!(SOL.min < 0 && SOL.min >= -6 && SOL.max === 90 && SOL.paso > 0 && SOL.tecla >= SOL.paso && enPaso(SOL.inicial, SOL) && enPaso(0, SOL))) fail('SOL mal definido (el modelo no pasa del crepúsculo civil, 6° bajo el horizonte)');
const solIds = SOLES.map(o => o.id), lugIds = LUGARES.map(o => o.id);
if (new Set(solIds).size !== solIds.length || solIds.some(id => !idOk(id)) || SOLES.some(o => !enPaso(o.e, SOL)) || SOLES.some((o, i) => i && !(o.e < SOLES[i - 1].e)) || SOLES[0].e !== SOL.inicial) fail('SOLES mal definido: de más alto a más bajo, en pasos del mando, y el primero es el de partida');
if (!(AIRE.min === 0 && AIRE.max >= 2 && AIRE.paso > 0 && enPaso(AIRE.inicial, AIRE) && AIRE.inicial === 1)) fail('AIRE mal definido');
if (new Set(lugIds).size !== lugIds.length || lugIds.some(id => !idOk(id)) || LUGARES.some(l => (l.f != null) === (l.z != null))) fail('LUGARES mal definido: cada uno, por su altitud o por su parte del aire');
{ const fs_ = LUGARES.map(fDe), alPaso = f => Math.round(f / AIRE.paso);
  if (fs_.some((f, i) => !(f >= AIRE.min && f <= AIRE.max) || (i && !(alPaso(f) > alPaso(fs_[i - 1]))))) fail('LUGARES debe ir de menos a más aire, sin dos en la misma posición del mando:', fs_.map(f => f.toFixed(4)).join(' '));
  if (lugar('mar').f !== 1 || lugar('nada').f !== 0 || lugar('doble').f !== 2 || lugar('everest').z !== 8.84886 || lugar('avion').z !== 11 || lugar('globo').z !== 35) fail('algún lugar no es el que dicen las notas'); }
if (!same(PUNTOS, ['cenit', 'horizonte', 'disco'])) fail('PUNTOS mal definido');
for (const [k, g] of Object.entries(IMAGEN)) if (k !== 'espera' && !(g.W % 2 === 0 && g.H >= 16 && g.Wo % 2 === 0 && g.Wo >= g.W && g.Ho >= g.H && NB % g.bandas === 0 && g.pasos >= 16)) fail('IMAGEN.' + k, 'mal definida');
if (!(IMAGEN.fina.W > IMAGEN.gruesa.W && IMAGEN.fina.pasos > IMAGEN.gruesa.pasos && IMAGEN.espera >= 50 && IMAGEN.espera <= 600 && LECTURA.bandas === 1 && LECTURA.pasos >= 200)) fail('IMAGEN o LECTURA mal definidos');
if (!(SUELO > -SOL.min && SUELO <= 15 && DISCO.minimo >= 3 && ACIMUT.max === 90 && ACIMUT.min >= 40 && ACIMUT.min < 90)) fail('SUELO, DISCO o ACIMUT mal definidos (la franja de abajo debe abarcar el Sol más bajo)');
const tonoIds = TONOS.map(t => t[1]);
if (TONOS.some((t, i) => i && !(t[0] > TONOS[i - 1][0])) || TONOS[TONOS.length - 1][0] !== Infinity || new Set(tonoIds).size !== tonoIds.length || tonoIds.some(id => !idOk(id))) fail('TONOS mal definido');
if (!(PUREZA.blanco > 0 && PUREZA.blanco < .1 && PUREZA.puro > .8 && PUREZA.puro < 1)) fail('PUREZA mal definido');

const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z)) fail('ninguna nota usa el nivel de certeza', z);
/* las cifras de las notas que salen de la física o de los datos, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
exige('modelo', [VISTAS.indexOf('cielo') + 1]);
exige('desvio', [COLOR.azul, COLOR.rojo, r2(razon), r2(cuarta)]);
exige('aire', [r1(capa), C.TOP, 250000]);
exige('masa', [Math.round(MMAX), Math.round(rectaH), r2(C.kastenYoung(0))]);
exige('sol', [TABLAS.paso, TABLAS.desde, TABLAS.desde + TABLAS.paso * NB]);
exige('ojo', [SOL.inicial, Math.round(cen60.lam), SMITH.ideal, SMITH.medido]);
exige('ozono', [600, C.OZONO.du, C.OZONO.du / 100, C.OZONO.pico]);
exige('crepusculo', [4]);
exige('pantalla', [1e6, r2(DISCO.diametro)]);
exige('fuera', [-SOL.min]);
if (!(encima < 1 / 250000 && encima > 1 / 400000)) fail('nota aire: por encima del techo debería quedar algo menos de una parte en 250 000:', 1 / encima);

for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.vista === 'rayo' && !(ALTURAS.includes(p.alt) && p.sol == null && p.ozono == null && p.lugar == null && (p.foco == null || p.foco === 'ojo'))) fail('la parada', p.id, 'de la sala 1 debe fijar una altura con marca y, si acaso, el foco en el ojo');
  if (p.vista === 'cielo' && !(enPaso(p.sol, SOL) && p.alt == null && p.gris == null && p.plano == null && p.foco == null && (p.lugar == null || lugIds.includes(p.lugar)))) fail('la parada', p.id, 'de la sala 2 debe fijar la altura del Sol y, si acaso, el ozono y el lugar');
}

/* ---------- 8. plantilla y lógica: qué textos piden ---------- */
const tpl = read('cielo-template.html'), app = read('cielo-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{FIS}}') || tpl.indexOf('{{FIS}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, FIS, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const x of SUPUESTOS) if (!tpl.includes('data-v="' + x + '"')) fail('la plantilla debe tener el interruptor', x);
if (!tpl.includes('{{EXPO:espectro}}')) fail('la plantilla debe enlazar con «El espectro»');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que cielo-app.js pide con la clave escrita entera, T.ui['clave'] */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('cielo-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['cielo-app.js', app], ['cielo-fis.js', read('cielo-fis.js')], ['cielo-data.js', read('cielo-data.js')], ['cielo-tablas.js', read('cielo-tablas.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en cielo-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* el gris del supuesto es el verde que dice su parada: el de 550 nm, escrito en cielo-fis.js */
if (!/opt\.gris \? sigma\(550\)/.test(read('cielo-fis.js'))) fail('el aire «gris» debe desviar lo que desvía el verde de 550 nm, que es lo que dice su parada');
/* La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz. Y lo que se
   esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = tpl.match(/<input type="range"/g) || [];
  if (mandos.length !== 3 || salidas.length !== mandos.length || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(read('cielo-styles.css'))) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* el dibujo se vuelve a medir y a pintar cuando llegan las tipografías y con cada una que llegue después */
if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => measure\(\)\)/.test(app)) fail('cielo-app.js debe volver a pintar cuando llega una tipografía, también con «loadingdone»');
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan
   por «#», no cuentan; «t-» se completa con la sala, y esas pestañas ya se han mirado arriba) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca cielo-app.js:', ids.length);
  for (const m of tpl.matchAll(/ id="([^"]+)"/g)) if (color.test(m[1])) fail('el id', m[1], 'se confunde con un color: esta comprobación no lo vería');
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('cielo-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en mapas sin prototipo («aire=constructor»
   no es un lugar) */
{ const codigo = app.replace(/\/\*[\s\S]*?\*\//g, ''), usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('cielo-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  for (const k of ['ALTDE', 'LUGDE', 'SOLDE']) if (!new RegExp('\\nconst ' + k + ' = Object\\.create\\(null\\);').test(app)) fail('cielo-app.js debe buscar lo que trae un enlace en mapas sin prototipo:', k);
  if (!/\nfunction leer\(str\) \{[\s\S]*?const o = Object\.create\(null\);[\s\S]*?\n\}\n/.test(app)) fail('cielo-app.js debe leer el enlace en un objeto sin prototipo');
  if (!/s = \[S\.gris \? T\.f\.lecGris\(/.test(app) || !/\(S\.ozono \? T\.f\.lecCenit : T\.f\.lecCenitSin\)\(/.test(app)) fail('cielo-app.js: un supuesto que cambia la cifra del titular (un aire que desvía todo por igual, sin ozono) se dice en el propio titular, que es lo único que queda en las pantallas más bajas');
  if (!/S\.m = r\.alt in ALTDE \?/.test(app) || !/S\.f = c\.aire in LUGDE \?/.test(app)) fail('cielo-app.js ya no valida la altura y el lugar del enlace contra sus mapas: revisar esta comprobación'); }
/* El toque en el visor mueve el Sol desde que el dedo se posa. En una pantalla táctil el navegador manda detrás un
   «mousedown» y un «click» al mismo punto, y ahí puede haber ya otra cosa, porque el pie crece cuando la lectura se
   alarga: el visor los anula en el «touchend» y, por si llegan, el click que no cae en él se descarta. Y el visor,
   que ocupa toda la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el toque que cae
   junto a un botón (NOTAS, decisión 18). */
{
  const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin)) fail('cielo-app.js: al levantar el dedo (finArr) el visor debe apuntar la hora en «atendido»');
  if (!/\nstage\.addEventListener\('pointerup', finArr\);/.test(app) || !/stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('cielo-app.js: el visor debe acabar el arrastre en «pointerup» y en «pointercancel»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#cv'\))\.addEventListener\('click'/.test(app)) fail('cielo-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('cielo-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás de un toque ya atendido');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('cielo-app.js: un toque nuevo debe poner «atendido» a cero antes que nada (pointerdown en captura)');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('cielo-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor');
}
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe
   cielo-app.js (estado()) y ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.cielo, j = JSON.stringify;
  const build = read('cielo-build.js'), rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)())) fail('las rutas de la exposición en notas-data.js no son las de cielo-build.js');
    const d = NOTASLIB.expo('cielo'), mmax = C.masaRefractada(0);
    const si = ['rayo', 'cielo', 'rayo&alt=0', 'rayo&alt=30', 'rayo&m=7.3', 'rayo&m=' + (Math.floor(mmax * 1000) / 1000), 'rayo&gris=1', 'rayo&plano=1', 'rayo&alt=5&gris=1&plano=1', 'cielo&sol=-4', 'cielo&sol=-6', 'cielo&sol=90', 'cielo&sol=12.5&aire=avion&ozono=0', 'cielo&aire=0', 'cielo&aire=2', 'cielo&aire=globo', 'cielo&ozono=0'];
    const no = ['', 'nada', 'sol', 'rayo&alt=7', 'rayo&m=0.5', 'rayo&m=' + (mmax + 1), 'rayo&gris=2', 'rayo&plano=si', 'cielo&sol=-7', 'cielo&sol=91', 'cielo&sol=', 'cielo&aire=constructor', 'cielo&aire=toString', 'cielo&aire=2.5', 'cielo&aire=-1', 'cielo&ozono=1', 'cielo&__proto__=1', 'rayo&alt=constructor', 'cielo&luna=1'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    if (!same(ALTURAS.map(String), ALTURAS.map(e => String(e)).filter(e => EX.vale(d, 'rayo&alt=' + e))) || !LUGARES.every(l => EX.vale(d, 'cielo&aire=' + l.id))) fail('notas-data.js no acepta todas las alturas y todos los lugares con marca');
  }
}

/* ---------- 9. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^cielo-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta cielo-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de la física, redondeadas como en la aplicación */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const DEBE = {
  'ui «descripcion»': [Math.round(razon)],
  'ui «ayuda.cielo»': [2 * ACIMUT.max],
  'lugares.globo': [lugar('globo').z],
  'pasos.rayo.d': [COLOR.azul, r2(razon), COLOR.rojo, Math.round(100 * Tz(COLOR.azul)), Math.round(100 * Tz(COLOR.rojo))],
  'pasos.ojo.d': [TABLAS.desde, hastaV, Math.round(100 * eV / eT), r1(100 * yV / yT), Math.round(des1.lam)],
  'pasos.plano.d': [Math.round(desP.lam)],
  'pasos.gris.d': [550],
  'pasos.rojo.d': [Math.round(MMAX), COLOR.azul, r2(100 * Th(COLOR.azul)), Math.round(1e4 * Th(COLOR.azul)), 1e4, COLOR.rojo, Math.round(100 * Th(COLOR.rojo))],
  'pasos.boveda.d': [SOL.inicial, sig(cen60.cd, 3), Math.round(veces), VISTAS.indexOf('rayo') + 1],
  'pasos.puesta.d': [sig(cen0.cd, 3)],
  'pasos.azul.d': [-paso('azul').sol, r1(cenA.cd)],
  'pasos.sinozono.d': [1953],
  'pasos.arriba.d': [lugar('globo').z, r1(100 * fGlobo), Math.round(cenG.cd), Math.round(cen60.cd / cenG.cd / 10) * 10],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* las paradas están donde dice su texto */
if (Math.round(desP.lam) !== Math.round(des1.lam)) fail('parada plano: con un Sol plano, el tono de lo desviado debería ser el mismo, al nm:', desP.lam, des1.lam);
if (['rayo', 'desviado', 'ojo', 'plano', 'gris'].some(id => paso(id).alt !== 90) || paso('rojo').alt !== 0 || !paso('plano').plano || paso('plano').gris || !paso('gris').gris || paso('gris').plano || paso('ojo').foco !== 'ojo' || ['rayo', 'desviado', 'ojo', 'rojo'].some(id => paso(id).gris || paso(id).plano)) fail('las paradas de la sala 1 no enseñan lo que cuenta su texto');
if (paso('boveda').sol !== SOL.inicial || paso('puesta').sol !== 0 || paso('azul').sol !== -4 || paso('sinozono').sol !== paso('azul').sol || paso('sinozono').ozono !== false || ['boveda', 'puesta', 'azul', 'arriba'].some(id => paso(id).ozono === false) || paso('arriba').lugar !== 'globo' || paso('arriba').sol !== SOL.inicial || ['boveda', 'puesta', 'azul', 'sinozono'].some(id => paso(id).lugar != null)) fail('las paradas de la sala 2 no enseñan lo que cuenta su texto');
if (!(cifrasDe('crepusculo').includes(-paso('azul').sol))) fail('la nota del crepúsculo y la parada de la hora azul deben hablar de la misma altura del Sol');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const t = T.tonos.azul;
  return {
    paso: [[3, 11]], cono: [['L']], puro: [[t, F.fmtNm(477)]], parte: [[F.pct(.16)]], pureza: [[F.pct(.38)]],
    mando: [[F.fmtTimes(38.1), F.fmtCount(38.1)], [F.fmtTimes(1), F.fmtCount(1)]], cvAires: [[F.fmtTimes(38.1)]], cvAire: [[F.fmtTimes(35.1)]], cvSigue: [[F.pct(.8), t]], cvParte: [[F.pct(.8), t]],
    como: [[t, F.fmtNm(477), F.pct(.38)]], casiPuro: [[T.tonos.naranja, F.fmtNm(592), F.pct(.95)]],
    lecRayo: [[F.fmtDeg(5), F.fmtTimes(10.3)]], lecRayoBajo: [[F.fmtTimes(38.1)]], lecGris: [[F.pct(.82)]], lecTono: [[t, F.fmtNm(476), F.pct(.16)]],
    lecRecto: [[F.pct(.8), F.fmtNm(450), F.pct(.96), F.fmtNm(700)]], lecRectoCorto: [[F.pct(.8), F.fmtNm(450), F.pct(.96), F.fmtNm(700)]],
    lecSol: [[F.fmtDeg(60)]], lecSolBajo: [[F.fmtDeg(4)]], lecLugar: [[F.fmtLen(35000), F.pct(.006, 1)]], lecMasAire: [[F.fmtTimes(2)]],
    lecCenit: [[F.fmtLum(1157), 'x']], lecCenitSin: [[F.fmtLum(1157), 'x']], lecHorizonte: [[F.fmtLum(8242), 'x']], lecHacia: [[F.fmtTimes(35.1)]], lecDisco: [['x']],
    masRecto: [['x']], masConos: [[F.pct(.45), F.pct(.52), F.pct(1)]], masDisco: [[T.f.cvAire(F.fmtTimes(1.15))]],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'cielo-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('cielo-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('cielo-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  const GRUPOS = [['tonos', tonoIds], ['soles', solIds], ['lugares', lugIds], ['puntos', PUNTOS]];
  for (const [grupo, ids] of GRUPOS) {
    if (!same(Object.keys(T[grupo] || {}), ids)) err(grupo, 'no coincide con los datos'); else for (const id of ids) str(T[grupo][id], grupo + '.' + id);
  }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const [g] of GRUPOS) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('cielo-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => {
      const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      /* una frase no se calla ninguna de las cifras que recibe (la pureza de un color, lo que sigue recto): si no, el dibujo la diría y la lectura no */
      const hay = figures(String(s), lang), faltan = a.flatMap(x => figures(String(x), lang)).filter(x => !hay.includes(x)); if (faltan.length) err('f.' + k, 'recibe', faltan.join(' y '), 'y no lo dice:', s);
    });
  }
  T.todos = Object.fromEntries(todos);
  /* la versión corta de un texto no es más larga que la otra: no cabría donde no cabe ella */
  for (const [c, l] of [...Object.keys(T.ui).filter(k => k.endsWith('.corto') && k.slice(0, -6) in T.ui).map(k => ['ui «' + k + '»', 'ui «' + k.slice(0, -6) + '»']), ['f.lecRectoCorto (caso 1)', 'f.lecRecto (caso 1)'], ['f.cvParte (caso 1)', 'f.cvSigue (caso 1)']]) {
    const [a, b] = [c, l].map(k => T.todos[k]); if (typeof a !== 'string' || typeof b !== 'string') err('falta', c, 'o', l); else if (a.length > b.length) err(c, 'es más largo que', l + ':', a);
  }
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* Los dibujos cambian de sitio con la pantalla: en la sala 1 la gráfica y el ojo van uno junto al otro o uno encima
     del otro, y en la sala 2 las lecturas van al lado del cielo o debajo. Ningún texto puede decir dónde está un
     dibujo respecto a otro. Dentro de la gráfica y del cielo sí hay arriba y abajo, que no cambian. */
  for (const [what, s] of todos) if (typeof s === 'string' && /\b(izquierda|derecha|(to|on) the (left|right)|(left|right)-hand|al lado de|debajo de la gráfica|encima de la gráfica|junto a la gráfica|beside|next to|below the chart|above the chart|under the chart)\b/i.test(s)) err(what, 'dice dónde está un dibujo respecto a otro, y eso cambia con la pantalla');
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const nm1 = x => x.toFixed(1) + ' nm', p1 = x => (x * 100).toFixed(1) + ' %', cd3 = x => sig(x, 4) + ' cd/m²';
console.log(`aire: σ(450)/σ(700) = ${razon.toFixed(4)} (λ⁻⁴: ${cuarta.toFixed(4)}); frente a Bodhaine, ${pc(peorB)}; frente a Bucholtz, ${pc(peorBu)}; N0 = ${C.N0.toExponential(5)} m⁻², ${capa.toFixed(3)} km a la densidad del suelo (altura de escala, ${ATM76.H0.toFixed(3)}); sobre el techo, 1/${Math.round(1 / encima)}`);
console.log(`masa de aire en el horizonte: ${MMAX.toFixed(3)} con refracción, ${rectaH.toFixed(3)} en línea recta, ${C.kastenYoung(0).toFixed(3)} Kasten y Young (peor diferencia con su fórmula, ${pc(peorKY)}); subida() y la tabla frente a la fuerza bruta: ${pc(peorSub)} y ${pc(peorTab)}`);
console.log(`tablas: Sol, ${visible.toFixed(1)} W/m² de 380 a 780 nm y ${Math.round(lux)} lux; su blanco, x = ${BLANCO[0].toFixed(4)}, y = ${BLANCO[1].toFixed(4)}; ozono, máximo de ${TABLAS.o3[iO3]} × 10⁻²⁵ m² a ${lamDe(iO3)} nm`);
console.log(`sala 1: sigue recto en el cenit ${p1(Tz(COLOR.azul))} del azul y ${p1(Tz(COLOR.rojo))} del rojo; en el horizonte, ${(100 * Th(COLOR.azul)).toFixed(4)} % y ${p1(Th(COLOR.rojo))}; lo desviado, ${nm1(des1.lam)}, pureza ${p1(des1.pureza)}, el puro pone ${p1(des1.parte)} del brillo; violeta, ${p1(eV / eT)} de la energía y ${(100 * yV / yT).toFixed(2)} % del brillo (azul, ${p1(eA / eT)}); Sol plano, ${nm1(desP.lam)}; directa en el cenit, ${nm1(rec1.lam)} al ${p1(rec1.pureza)}; en el horizonte, ${nm1(recH.lam)} al ${p1(recH.pureza)}, y lo desviado al ${p1(desH.pureza)}`);
console.log(`sala 2: cenit con el Sol a ${SOL.inicial}°, ${cd3(cen60.cd)}, ${nm1(cen60.lam)}, pureza ${p1(cen60.pureza)}; horizonte, ${cd3(hor60.cd)}, pureza ${p1(hor60.pureza)}, ${veces.toFixed(2)} veces el aire del cenit; Sol a 0°: cenit ${cd3(cen0.cd)}, ${nm1(cen0.lam)} al ${p1(cen0.pureza)}; horizonte ${cd3(hor0.cd)}, ${nm1(hor0.lam)}; disco ${nm1(dis0.lam)} al ${p1(dis0.pureza)}; alrededor, ${cerca0.map(c => Math.round(c.lam)).join(', ')} nm`);
console.log(`crepúsculo (Sol a −4°): cenit ${cd3(cenA.cd)}, ${nm1(cenA.lam)} al ${p1(cenA.pureza)}; sin ozono, ${cd3(cenS.cd)}, ${nm1(cenS.lam)} al ${p1(cenS.pureza)} (${(cenS.cd / cenA.cd).toFixed(2)} veces); a ${SOL.min}°, ${cd3(cenFin.cd)}; globo: queda ${(100 * fGlobo).toFixed(3)} % del aire, cenit ${cd3(cenG.cd)} (${(cen60.cd / cenG.cd).toFixed(1)} veces menos), ${nm1(cenG.lam)}; el doble de aire: ${cd3(cen2.cd)}; disco a ${SOL.inicial}°, ${(dis60.cd / cen60.cd).toExponential(2)} veces el cenit`);
console.log(`modelo: frente a capas planas, ${pc(peorPlano)}; frente a la fuerza bruta, ${pc(peorBruto)}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
