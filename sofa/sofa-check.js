/* Comprobaciones de «Sin moverte del sofá». Uso: node sofa/sofa-check.js
   1. La física (sofa-fis.js) contra cifras tecleadas aquí, que salen de un programa independiente (astropy, con sus
      efemérides y sus propios giros de ejes: /mnt/project-files/velocidades-plan/cuentas.py) y de las fuentes.
   2. Los datos: catálogos coherentes, casillas del mando, lo que afirman las notas.
   3. La plantilla, la lógica y los estilos: qué textos piden y las reglas de la casa.
   4. Los enlaces: lo que abre cada uno y la dirección que queda, con las funciones de la lógica y sin navegador.
   5. Los textos: las mismas claves y las mismas cifras en los dos idiomas, y las que salen de la cuenta.
   6. Las escenas: todas las referencias con todos los días y lugares, y todas las vueltas con todos los lugares, con las
      funciones de la página (los bloques «<cuentas>» de sofa-app.js), en cada idioma. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const PARTES = require('./sofa-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8'), leerBase = f => fs.readFileSync(path.join(here, '..', 'base', f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const pre = (x, n) => Number(x.toPrecision(n)), r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

const X = PARTES.todo('es');
const { SOFA, VECINAS, VISTAS, TIERRA, ORBITA, C, ANO, GALACTICA, GRANDES, CENTRO, DEBATE, GRUPO, GAIA, VUELTAS, REFS, LUGARES_MAS, TIRONES, REGLA, DIBUJO, INICIAL, CERTEZAS, NOTAS, RECORRIDO, DIAS, EJEMPLOS } = X;
const RAD = Math.PI / 180;
const LUG = VECINAS.lugares.map(l => ({ id: l.id, lat: l.lat })).concat(LUGARES_MAS), lat = id => (LUG.find(l => l.id === id) || {}).lat;
const CON_FECHA = ['sol', 'galaxia', 'fondo'];

/* ---------- 1. física ---------- */
/* El giro: la vuelta respecto a las estrellas y la velocidad a cada latitud, con el elipsoide de referencia */
const TREAL = SOFA.vuelta(TIERRA), TSIN = SOFA.vueltaSinPeso(TIERRA);
if (!igual(TREAL, 86164.10, .01)) fail('la vuelta de la Tierra respecto a las estrellas no dura 86 164,10 s:', TREAL);
for (const [la, v] of [[0, 465.10], [40.4168, 354.60], [60, 233.14]]) if (!igual(SOFA.giro(la, TIERRA), v, .006)) fail('el giro a', la, 'grados no es de', v, 'm/s:', SOFA.giro(la, TIERRA));
if (!(Math.abs(SOFA.giro(90, TIERRA)) < 1e-9) || !igual(SOFA.giro(-40.4168, TIERRA), SOFA.giro(40.4168, TIERRA), 1e-9)) fail('el giro es nulo en un polo e igual en los dos hemisferios');
if (!igual(SOFA.giro(0, TIERRA) * 3.6, 1674.4, .1) || !igual(SOFA.giro(lat('madrid'), TIERRA) * 3.6, 1276.5, .1)) fail('el giro en el ecuador y en Madrid no son 1 674 y 1 277 km/h:', SOFA.giro(0, TIERRA) * 3.6, SOFA.giro(lat('madrid'), TIERRA) * 3.6);
if (!igual(TIERRA.a / 1e3, TIERRA.nasa.radio, 1e-9) || !igual(TREAL / 3600, TIERRA.nasa.vuelta, 5e-5)) fail('el radio y la vuelta no son los de la hoja de la NASA');
/* la gravedad: la de la fórmula en el ecuador y en los polos es la de sus constantes, y redondeada, la de la hoja de la NASA */
if (!igual(SOFA.gravedad(0, TIERRA), TIERRA.ge, 1e-12) || !igual(SOFA.gravedad(90, TIERRA), TIERRA.gp, 1e-12) || !igual(SOFA.gravedad(-90, TIERRA), TIERRA.gp, 1e-12)) fail('la gravedad en el ecuador y en los polos no es la de las constantes');
if (r1(TIERRA.ge * 100) / 100 !== TIERRA.nasa.ge || Math.round(TIERRA.gp * 1e3) / 1e3 !== TIERRA.nasa.gp) fail('la gravedad del elipsoide no redondea a la de la hoja de la NASA');
{ const g45 = SOFA.gravedad(45, TIERRA); if (!(g45 > TIERRA.ge && g45 < TIERRA.gp) || !igual(g45, 9.8062, 2e-4)) fail('la gravedad a 45 grados no es de 9,8062 m/s²:', g45); }
/* lo que quita el giro: w²·a en el ecuador, y de ahí la parte del peso */
if (!igual(SOFA.quita(0, TIERRA), 0.033916, 2e-6) || !igual(SOFA.quita(40.4168, TIERRA), 0.01969, 2e-5) || Math.abs(SOFA.quita(90, TIERRA)) > 1e-12) fail('lo que quita el giro no es 0,03392 m/s² en el ecuador y 0,01969 en Madrid:', SOFA.quita(0, TIERRA), SOFA.quita(40.4168, TIERRA));
if (!igual(SOFA.partePeso(0, TIERRA) * 100, 0.3456, 2e-4) || !igual(SOFA.partePeso(lat('madrid'), TIERRA) * 100, 0.2004, 2e-4) || SOFA.partePeso(90, TIERRA) !== 0) fail('la parte del peso que quita el giro no es el 0,346 % en el ecuador y el 0,200 % en Madrid:', SOFA.partePeso(0, TIERRA), SOFA.partePeso(lat('madrid'), TIERRA));
/* la vuelta que deja sin peso en el ecuador es la de un satélite a ras de suelo: 2π·√(a/g), con la g que habría sin giro */
if (!igual(TSIN, 2 * Math.PI * Math.sqrt(TIERRA.a / (TIERRA.ge + 0.033916)), .01) || !igual(TSIN, 5065.2, .3)) fail('la vuelta que deja sin peso no dura 5 065 s:', TSIN);
if (!igual(SOFA.partePeso(0, TIERRA, TSIN), 1, 1e-12)) fail('con la vuelta que deja sin peso, en el ecuador debe quitarse todo:', SOFA.partePeso(0, TIERRA, TSIN));
{ let antes = -1; for (let la = 90; la >= 0; la -= 5) { const f = SOFA.partePeso(la, TIERRA, 7200); if (!(f > antes) || f >= 1) fail('la parte del peso debe crecer hacia el ecuador y no llegar al total con dos horas:', la, f); antes = f; } }

/* La órbita, contra astropy (2027, a mediodía): la velocidad de la Tierra respecto al Sol en ejes galácticos, su módulo,
   y la del visitante respecto al centro de la galaxia y respecto al fondo */
/* Los elementos de la órbita, tecleados otra vez como están en la tabla de Standish (1800-2050, Tierra y Luna): la cuenta de
   abajo no ve un cambio en la séptima cifra, que no llega a una milésima de km/s, y una tabla copiada o va igual o va mal */
{
  const STANDISH = { a: 1.00000261, e: [0.01671123, -0.00004392], L: [100.46457166, 35999.37244981], peri: [102.93768193, 0.32327364], gm: 1.32712440018e20, ecl: 23.4392911, ano: 2027, ano0: 9862 };
  for (const k in STANDISH) if (String(ORBITA[k]) !== String(STANDISH[k])) fail('la órbita: ' + k + ' no es el de la tabla:', ORBITA[k], 'y', STANDISH[k]);
}
const ASTROPY = [
  [1, 7.1092, -14.1043, 25.8450, 30.2892, 235.939, 398.108], [75, 29.7749, 1.8688, 2.5424, 29.9416, 252.393, 369.626], [166, 1.6988, 14.7577, -25.2669, 29.3103, 262.689, 341.126],
  [258, -29.3965, -1.4676, -3.1647, 29.6028, 246.247, 371.650], [358, 2.8205, -14.8242, 26.2593, 30.2864, 234.994, 399.113], [364, 5.9645, -14.3322, 26.0150, 30.2947, 235.652, 398.440],
];
let peorOrb = 0, peorGal = 0;
for (const [d, x, y, z, v, vg, vf] of ASTROPY) {
  const o = SOFA.orbita(d, ORBITA, GALACTICA), e = Math.max(Math.abs(o[0] - x), Math.abs(o[1] - y), Math.abs(o[2] - z));
  peorOrb = Math.max(peorOrb, e, Math.abs(SOFA.modulo(o) - v));
  const g = SOFA.tierra('galaxia', d, GRANDES, ORBITA, GALACTICA), f = SOFA.tierra('fondo', d, GRANDES, ORBITA, GALACTICA); peorGal = Math.max(peorGal, Math.abs(g - vg), Math.abs(f - vf));
  if (!igual(SOFA.tierra('sol', d, GRANDES, ORBITA, GALACTICA), SOFA.modulo(o), 1e-12)) fail('respecto al Sol, la velocidad es la de la órbita');
}
if (peorOrb > .03 || peorGal > .03) fail('la órbita se aparta de la de astropy más de 0,03 km/s:', peorOrb, peorGal);
/* los extremos del año, en su día: el más rápido y el más lento respecto a cada referencia */
const ANOS = {}; for (const r of CON_FECHA) ANOS[r] = SOFA.alAno(r, GRANDES, ORBITA, GALACTICA);
for (const [r, vmin, dmin, vmax, dmax] of [['sol', 29.291, 186, 30.286, 4], ['galaxia', 234.01, 338, 263.01, 153], ['fondo', 341.10, 164, 399.54, 348]]) {
  const a = ANOS[r]; if (!igual(a.min[0], vmin, .02) || a.min[1] !== dmin || !igual(a.max[0], vmax, .02) || a.max[1] !== dmax) fail('los extremos del año respecto a', r, 'no son los de la referencia:', JSON.stringify(a));
  for (let d = 1; d <= 365; d++) { const v = SOFA.tierra(r, d, GRANDES, ORBITA, GALACTICA); if (v < a.min[0] - 1e-12 || v > a.max[0] + 1e-12) fail('un día se sale de los extremos del año:', r, d); }
}
if (!igual(ANOS.sol.sol, 0, 1e-12) || !igual(ANOS.galaxia.sol, 247.36, .01) || !igual(ANOS.fondo.sol, GRANDES.fondo[0], 1e-9)) fail('la velocidad del Sol respecto a cada referencia no es 0, 247,36 y 369,82:', ANOS.sol.sol, ANOS.galaxia.sol, ANOS.fondo.sol);
/* la hoja de la NASA redondea a lo mismo: media, máxima y mínima */
if (r2(SOFA.orbitaMedia(ORBITA)) !== ORBITA.nasa.media || r2(ANOS.sol.max[0]) !== ORBITA.nasa.max || r2(ANOS.sol.min[0]) !== ORBITA.nasa.min) fail('la órbita calculada no redondea a las cifras de la hoja de la NASA:', SOFA.orbitaMedia(ORBITA), ANOS.sol.max[0], ANOS.sol.min[0]);
/* en otro año la Tierra pasa por el mismo sitio hasta 0,76 días antes o después: lo que eso cambia la flecha de la órbita */
const OTRO_ANO = ORBITA.nasa.max * 2 * Math.PI * 0.7578 / 365.2422;
if (!(OTRO_ANO < 0.4)) fail('de un año a otro la flecha de la órbita cambia más de 0,4 km/s:', OTRO_ANO);
/* fechas: del día del año al mes y al día, y vuelta; el 29 de febrero es el 28 */
for (let d = 1; d <= 365; d++) { const [m, dd] = SOFA.fechaDe(d); if (SOFA.diaDe(m, dd) !== d || !(m >= 1 && m <= 12 && dd >= 1 && dd <= 31)) { fail('el día', d, 'no va y vuelve por su fecha'); break; } }
if (SOFA.diaDe(1, 1) !== 1 || SOFA.diaDe(12, 31) !== 365 || SOFA.diaDe(2, 29) !== SOFA.diaDe(2, 28) || SOFA.diaDe(6, 2) !== 153 || SOFA.diaDe(12, 14) !== 348 || SOFA.diaDe(6, 13) !== 164 || SOFA.diaDe(12, 4) !== 338 || SOFA.diaDe(1, 4) !== 4 || SOFA.diaDe(7, 5) !== 186) fail('las fechas señaladas no caen en su día del año');
if (new Date(Date.UTC(ORBITA.ano, 0, 1, 12)).getTime() / 864e5 - Date.UTC(2000, 0, 1, 12) / 864e5 !== ORBITA.ano0) fail('ano0 no son los días del 1 de enero de', ORBITA.ano, 'a mediodía desde J2000');

/* Las flechas grandes. El giro de ejes: la matriz es una rotación, y lleva el polo y el centro de la galaxia (sus
   coordenadas ecuatoriales, del convenio de 1958 pasado a J2000) a su sitio */
{ const M = GALACTICA, ec = (ra, de) => [Math.cos(de * RAD) * Math.cos(ra * RAD), Math.cos(de * RAD) * Math.sin(ra * RAD), Math.sin(de * RAD)], ap = v => M.map(f => SOFA.punto(f, v));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (!igual(SOFA.punto(M[i], M[j]), i === j ? 1 : 0, 1e-10)) fail('la matriz de ejes galácticos no es una rotación');
  if (!igual(SOFA.punto(SOFA.cruz(M[0], M[1]), M[2]), 1, 1e-10)) fail('la matriz de ejes galácticos invierte un eje');
  const polo = ap(ec(192.85948, 27.12825)), centro = ap(ec(266.40499, -28.93617));
  if (!igual(polo[2], 1, 1e-9) || !igual(centro[0], 1, 1e-9)) fail('la matriz no lleva el polo y el centro de la galaxia a su sitio:', polo, centro); }
const BIG = SOFA.grandes(GRANDES), CONTRA = SOFA.contra(GRANDES), VGAL = SOFA.modulo(BIG.gf);
{ const [v, l, b] = SOFA.rumbo(BIG.gf), [vs] = SOFA.rumbo(BIG.sf);
  if (!igual(vs, GRANDES.fondo[0], 1e-9) || !igual(SOFA.modulo(BIG.sg), 247.36, .01)) fail('las flechas del Sol no miden 369,82 y 247,36 km/s');
  if (!igual(v, 561.70, .01) || !igual(l, 265.73, .01) || !igual(b, 28.58, .01)) fail('la flecha de la galaxia respecto al fondo no es de 561,70 km/s hacia l = 265,73 y b = 28,58:', v, l, b);
  if (!igual(CONTRA.contra, 213.57, .01) || !igual(CONTRA.traves, 124.79, .01) || !igual(CONTRA.angulo, 149.70, .01)) fail('el giro del Sol no va 213,57 km/s en contra de la galaxia y 124,79 de través, a 149,70 grados:', JSON.stringify(CONTRA));
  if (!igual(Math.hypot(CONTRA.contra, CONTRA.traves), SOFA.modulo(BIG.sg), 1e-9)) fail('las dos partes del giro del Sol no componen su flecha');
  /* el margen del giro del Sol, de 4, mueve la flecha de la galaxia menos que eso */
  for (const s of [-1, 1]) { const g = SOFA.modulo(SOFA.grandes({ ...GRANDES, sol: [GRANDES.sol[0], GRANDES.sol[1] + s * GRANDES.margen, GRANDES.sol[2]] }).gf); if (!(Math.abs(g - v) <= GRANDES.margen) || !igual(g, s < 0 ? 558.2 : 565.2, .06)) fail('con el margen del giro del Sol, la flecha de la galaxia no va de 558,2 a 565,2:', g); }
  /* el método, con los datos de la tabla de Planck: da su cifra y su dirección */
  const P = GRANDES.planck, sp = P.sol.reduce((s, q) => SOFA.suma(s, SOFA.hacia(...q)), [0, 0, 0]), [vp, lp, bp] = SOFA.rumbo(SOFA.resta(BIG.sf, sp));
  if (!igual(vp, P.v, 1) || !igual(lp, P.l, .05) || !igual(bp, P.b, .05)) fail('con los datos de Planck, la cuenta no da su flecha de la galaxia (565 km/s hacia 265,76 y 28,38):', vp, lp, bp);
  if (!(Math.abs(GRANDES.fondo[0] / C - GRANDES.beta[0]) <= GRANDES.beta[1])) fail('la velocidad del Sol respecto al fondo no es la de su beta, dentro de su margen:', GRANDES.fondo[0] / C);
}
/* el centro de la galaxia, que parece moverse: 4,74047 · milésimas de segundo de arco al año · kiloparsecs */
if (!igual(CENTRO.kms * CENTRO.mov * CENTRO.r0, CENTRO.da, .005) || r0(CENTRO.da) !== 248) fail('el movimiento del centro de la galaxia no da 247,69 km/s:', CENTRO.kms * CENTRO.mov * CENTRO.r0);
/* la luz de las estrellas, inclinada; el tirón del Sol y su marea; y lo que mide Gaia, pasado a m/s² */
if (!igual(SOFA.aberracion(ORBITA.nasa.media, C), 20.49, .005)) fail('la aberración no es de 20,49 segundos de arco:', SOFA.aberracion(ORBITA.nasa.media, C));
if (!igual(SOFA.tiraSol(ORBITA), 5.930e-3, 1e-6) || !rel(SOFA.mareaSol(ORBITA, TIERRA), 5.0566e-7, 1e-4)) fail('el tirón del Sol y su marea no son 5,930 mm/s² y 5,0566e-7 m/s²:', SOFA.tiraSol(ORBITA), SOFA.mareaSol(ORBITA, TIERRA));
if (!rel(SOFA.porMillon(GAIA.a, ANO), 2.3227e-10, 1e-4) || pre(SOFA.porMillon(GAIA.a, ANO), 3) !== GAIA.ms2) fail('lo que mide Gaia no son 2,32e-10 m/s²:', SOFA.porMillon(GAIA.a, ANO));
if (ANO !== 365.25 * 86400 || C !== 299792.458) fail('el año y la velocidad de la luz no son los de la definición');
/* el plano del dibujo: dos ejes perpendiculares de largo uno; con el fondo y la galaxia contiene las dos flechas grandes */
for (const r of CON_FECHA) {
  const p = SOFA.plano(r, GRANDES, ORBITA, GALACTICA);
  if (!igual(SOFA.modulo(p[0]), 1, 1e-9) || !igual(SOFA.modulo(p[1]), 1, 1e-9) || !igual(SOFA.punto(p[0], p[1]), 0, 1e-9)) fail('el plano del dibujo respecto a', r, 'no tiene dos ejes perpendiculares de largo uno');
  const dentro = v => igual(Math.hypot(...SOFA.proyecta(v, p)), SOFA.modulo(v), 1e-6);
  if (r !== 'sol' && (!dentro(BIG.sg) || (r === 'fondo' && !dentro(BIG.gf)))) fail('el plano del dibujo respecto a', r, 'no contiene las flechas grandes');
  if (r === 'sol') for (const d of [1, 100, 200, 300]) if (!dentro(SOFA.orbita(d, ORBITA, GALACTICA))) fail('el plano del dibujo respecto al Sol no es el de la órbita');
}
/* la cadena de flechas: de la mayor a la menor, y su suma es la velocidad */
for (const r of ['suelo', 'eje', 'sol', 'galaxia', 'fondo']) {
  const c = SOFA.cadena(r, 100, GRANDES, ORBITA, GALACTICA), ids = c.map(q => q.id), debe = { suelo: [], eje: [], sol: ['orbita'], galaxia: ['sol', 'orbita'], fondo: ['galaxia', 'sol', 'orbita'] }[r];
  if (ids.join() !== debe.join()) fail('la cadena de flechas respecto a', r, 'no es la que toca:', ids.join());
  for (let i = 1; i < c.length; i++) if (!(SOFA.modulo(c[i].v) < SOFA.modulo(c[i - 1].v))) fail('la cadena respecto a', r, 'no va de la mayor a la menor');
}

/* ---------- 2. datos ---------- */
const refIds = REFS.map(r => r.id), lugIds = LUG.map(l => l.id), notaIds = NOTAS.map(n => n.id), pasoIds = RECORRIDO.map(p => p.id);
const TV = VUELTAS.map((m, i) => m === null ? (i ? TSIN : TREAL) : m * 60), VMAX = TV.length - 1;
if (refIds.join() !== 'suelo,eje,sol,galaxia,fondo') fail('las referencias no son las cinco, en su orden');
for (const r of REFS) { if (!CERTEZAS.includes(r.z)) fail('la referencia', r.id, 'tiene un nivel desconocido'); if (r.id !== 'suelo' && (!CERTEZAS.includes(r.zf) || !/^#[0-9a-f]{6}$/.test(r.tinte) || !['giro', 'orbita', 'sol', 'galaxia'].includes(r.flecha))) fail('la referencia', r.id, 'no dice bien su flecha, su nivel o su color'); }
/* los niveles, tecleados: quien cambie uno en los datos tiene que cambiarlo aquí */
if (REFS.map(r => r.z + '/' + (r.zf || '')).join() !== 'mat/,calc/calc,calc/calc,calc/med,calc/calc' || TIRONES.map(t => t.id + '/' + t.z).join() !== 'giro/calc,orbita/calc,marea/calc,galaxia/med') fail('los niveles de certeza de las referencias, las flechas o los tirones no son los comprobados');
if (new Set(REFS.filter(r => r.tinte).map(r => r.tinte)).size !== 4 || new Set(TIRONES.map(t => t.tinte)).size !== TIRONES.length) fail('dos flechas o dos tirones llevan el mismo color');
if (new Set(lugIds).size !== lugIds.length || LUG.length !== VECINAS.lugares.length + 2 || VECINAS.lugares.length < 20) fail('los lugares no son los de «La misma Luna» más el ecuador y un polo, sin repetir:', LUG.length);
for (const l of LUG) if (!(typeof l.lat === 'number' && l.lat >= -90 && l.lat <= 90)) fail('el lugar', l.id, 'no tiene latitud');
for (const l of VECINAS.lugares) if (typeof l.n !== 'string' || !l.n.trim()) fail('el lugar', l.id, 'no tiene nombre');
if (!lugIds.includes(INICIAL.lugar) || !refIds.includes(INICIAL.r) || INICIAL.v !== 0 || lat('ecuador') !== 0 || lat('polo') !== 90) fail('la escena de partida o los dos lugares propios no valen');
/* el mando de la vuelta: de la de verdad a la que deja sin peso, cada vez más corta; y cada vuelta que se busca tiene su casilla, y solo una */
for (let k = 1; k <= VMAX; k++) if (!(TV[k] < TV[k - 1])) fail('las vueltas del mando no van de más larga a más corta:', k);
if (VUELTAS[0] !== null || VUELTAS[VMAX] !== null || VUELTAS.slice(1, -1).some(m => !(Number.isInteger(m) && m * 60 < TREAL && m * 60 > TSIN))) fail('el mando de la vuelta empieza en la de verdad, acaba en la que deja sin peso y lo demás son minutos enteros entre las dos');
if (new Set(TV.map(t => Math.round(t / 60))).size !== TV.length) fail('dos casillas de la vuelta irían al mismo enlace');
/* las vueltas, tecleadas: los enlaces que ya circulan llevan sus minutos (#noto&v=105), y una casilla que cambia los deja sin sitio */
if (VUELTAS.slice(1, -1).join() !== '1200,960,720,600,480,360,300,240,180,150,120,105,90') fail('las vueltas del mando no son las trece que eran:', VUELTAS.join());
if (EJEMPLOS.map(e => e.id).join() !== 'real,dos,sinpeso' || VUELTAS.filter(m => m === 120).length !== 1) fail('los tres ejemplos de la vuelta no tienen cada uno su casilla');
if (DIAS.join() !== 'hoy,max,min') fail('las fechas señaladas son hoy, la más rápida y la más lenta');
if (REGLA.desde % REGLA.cada || REGLA.desde !== 12) fail('la regla de la sala 2 va de una parte de cada billón al peso entero, de mil en mil');
if (!(DIBUJO.nada < DIBUJO.chica && DIBUJO.chica < DIBUJO.lupa)) fail('los tamaños del dibujo no van en orden');
/* todo lo que tira de ti cabe en la regla */
for (const la of [0, 40, 90]) { const g = SOFA.gravedad(la, TIERRA); for (const f of [SOFA.tiraSol(ORBITA) / g, SOFA.mareaSol(ORBITA, TIERRA) / g, SOFA.porMillon(GAIA.a - GAIA.margen, ANO) / g]) if (!(f < 1 && f > 10 ** -REGLA.desde)) fail('un tirón se sale de la regla:', f); }
/* notas y paradas */
if (new Set(notaIds).size !== notaIds.length || new Set(pasoIds).size !== pasoIds.length) fail('hay una nota o una parada repetida');
for (const o of NOTAS) if (!CERTEZAS.includes(o.z) || !Array.isArray(o.cifras)) fail('la nota', o.id, 'no dice bien su nivel o sus cifras');
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista) || !lugIds.includes(p.lugar)) fail('la parada', p.id, 'no es de una sala o de un lugar del catálogo');
  if (p.vista === 'flechas' ? !(refIds.includes(p.r) && Number.isInteger(p.dia) && p.dia >= 1 && p.dia <= 365) : !(p.v === 'real' || p.v === 'sinpeso' || VUELTAS.includes(p.v))) fail('la parada', p.id, 'no dice bien su escena');
}
if (RECORRIDO[0].vista !== VISTAS[0] || !VISTAS.every(v => RECORRIDO.some(p => p.vista === v))) fail('el recorrido empieza en la primera sala y pasa por las dos');
/* lo que afirman las notas, contra la cuenta */
const kmhDe = la => r0(SOFA.giro(la, TIERRA) * 3.6), pctDe = (f, d) => Number((f * 100).toFixed(d));
const gMad = SOFA.gravedad(lat('madrid'), TIERRA), VFMAX = r0(ANOS.fondo.max[0]);
const NOTA_DEBE = {
  giro: [r0(TIERRA.a / 1e3), 23, 56, 4, kmhDe(0), kmhDe(lat('madrid')), kmhDe(90)],
  orbita: [ORBITA.nasa.media, ORBITA.nasa.max, ORBITA.nasa.min, ORBITA.ano, 0.4],
  hora: [r2(SOFA.giro(0, TIERRA) / 1e3)],
  aberracion: [r1(SOFA.aberracion(ORBITA.nasa.media, C))],
  sol: [CENTRO.regiones, GRANDES.sol[1], GRANDES.margen, CENTRO.r0, CENTRO.r0Margen],
  centro: [CENTRO.mov, CENTRO.movMargen, CENTRO.anos, r0(CENTRO.da)],
  fondo: [pctDe(GRANDES.beta[0], 2), GRANDES.fondo[0], GRANDES.fondoMargen[0]],
  galaxia: [r0(VGAL), GRANDES.margen, GRANDES.planck.v, GRANDES.planck.margen, r0(CONTRA.angulo), r0(CONTRA.contra), r0(CONTRA.traves)],
  ano: [r0(ANOS.fondo.min[0]), VFMAX, r0(ANOS.galaxia.min[0]), r0(ANOS.galaxia.max[0])],
  debate: [DEBATE.cuasares, DEBATE.ano, DEBATE.sigmas],
  lejos: [GRUPO.v, GRUPO.margen],
  luz: [pctDe(VFMAX / C, 2), 2],
  peso: [pctDe(SOFA.partePeso(0, TIERRA), 2), pctDe(SOFA.partePeso(lat('madrid'), TIERRA), 2), pctDe((TIERRA.gp - TIERRA.ge) / TIERRA.ge, 2)],
  caida: [pctDe(SOFA.tiraSol(ORBITA) / gMad, 2), 1, pre(gMad / SOFA.mareaSol(ORBITA, TIERRA), 2)],
  gaia: [pre(GAIA.cuasares, 2), GAIA.a, GAIA.margen, 1, pre(gMad / SOFA.porMillon(GAIA.a, ANO), 2)],
  corto: [Math.floor(TSIN / 3600), Math.round(TSIN / 60) % 60],
};
for (const [id, l] of Object.entries(NOTA_DEBE)) { const o = NOTAS.find(n => n.id === id); if (!o) { fail('falta la nota', id); continue; } for (const n of l) if (!o.cifras.some(x => rel(x, n, 1e-9) || (x === 0 && n === 0))) fail('la nota', id, 'debería declarar la cifra', n, 'que sale de la cuenta; declara', JSON.stringify(o.cifras)); }
/* «más del doble» y «menos de 2 partes por millón»: lo que dicen con palabras */
if (DEBATE.veces !== 2) fail('la nota del debate dice «más del doble»');
{ const e = SOFA.modulo(BIG.gf) * SOFA.modulo(BIG.sg) / (C * C) * 1e6; if (!(e < 2 && e > 1)) fail('la nota de la relatividad dice «menos de 2 partes por millón»:', e); }
/* una vuelta a favor y otra en contra: el máximo respecto al fondo y el mínimo respecto a la galaxia caen en la misma quincena, y al revés */
if (Math.abs(ANOS.fondo.max[1] - ANOS.galaxia.min[1]) > 15 || Math.abs(ANOS.fondo.min[1] - ANOS.galaxia.max[1]) > 15) fail('la nota del año dice que cuando una sube la otra baja');

/* ---------- 3. plantilla y lógica: qué textos piden ---------- */
const tpl = read('sofa-template.html'), app = read('sofa-app.js'), css = read('sofa-styles.css');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'PARTES', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const orden = ['BASE', 'TEXTOS', 'FIS', 'PARTES', 'DATA', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((x, i) => i && x < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, FIS, PARTES, DATA y APP en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
const VECINAS_EXPO = ['luna', 'mareas', 'gemelos', 'mirada'];
for (const e of VECINAS_EXPO) if (tpl.split('{{EXPO:' + e + '}}').length !== 2) fail('la ayuda debe enlazar una vez con la exposición vecina:', e);
if (!new RegExp("vecinas: \\[" + VECINAS_EXPO.map(e => "'" + e + "'").join(', ') + "\\]").test(read('sofa-build.js'))) fail('sofa-build.js debe declarar las exposiciones que enlaza la plantilla');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app) || /T\.ui\[['"][^'"\]]*['"]\s*\+/.test(app)) fail('sofa-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['sofa-app.js', app], ['sofa-fis.js', read('sofa-fis.js')], ['sofa-data.js', read('sofa-data.js')], ['sofa-partes.js', read('sofa-partes.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en sofa-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
for (const m of tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '').replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
for (const m of tpl.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!/\{\{t:[^{}]+\}\}/.test(m[2]) && !/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un botón sin letras y sin nombre (aria-label):', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<(?:input|select)\b([^>]*)>/g)) { const id = (/\sid="([^"]+)"/.exec(m[1]) || [])[1]; if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1]) && !(id && tpl.includes('<label for="' + id + '">'))) fail('la plantilla tiene un mando sin nombre:', m[0].slice(0, 80)); }
for (const m of tpl.matchAll(/<dialog\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene una ventana sin nombre (aria-label):', m[0].slice(0, 80));
/* un grupo en el que se elige uno (la referencia, una fecha señalada, una vuelta de ejemplo) lleva su nombre; y lo que
   cuenta por qué está apagado un mando existe y no se ve */
for (const id of ['refs', 'dias', 'vueltas']) if (!new RegExp('<div class="[^"]*" id="' + id + '" role="group" aria-label="\\{\\{t:[^{}]+\\}\\}">').test(tpl)) fail('la plantilla debe dar nombre al grupo', id);
if (!/<p class="sr" id="n-dia" hidden>\{\{t:m\.dia\.no\}\}<\/p>/.test(tpl) || !/setAttribute\('aria-describedby', 'n-dia'\)/.test(app)) fail('lo apagado debe decir por qué lo está: falta el texto de la fecha que no cambia nada');
{ const cadenas = [...app.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (cadenas.length < 200) fail('la comprobación ya no encuentra las cadenas de sofa-app.js:', cadenas.length);
  for (const c of cadenas) {
    const limpia = c.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ''), tecnica = c === 'use strict' || /sans-serif/.test(c) || /^[#.][\w-]/.test(c) || /^\(prefers-/.test(c) || /^position:/.test(c);
    if (!tecnica && /\p{L}{2,} \p{L}{2,}/u.test(limpia)) fail('sofa-app.js lleva un texto a la vista, que va en sofa-textos.<idioma>.js:', c);
    if (/%|°|\d,\d/.test(c.replace(/rgba?\([^)]*\)/g, ''))) fail('sofa-app.js escribe una unidad o un decimal a mano, que es cosa de base-fmt.js:', c);
  } }
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca sofa-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('sofa-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 2 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.length !== 2) fail('la plantilla debe tener los dos mandos deslizantes:', mandos.length);
  if ((tpl.match(/<select\b/g) || []).length !== 1) fail('la plantilla debe tener una sola lista de lugares');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* la lista de lugares no encoge por debajo de su nombre más largo: su rótulo se mide en la página con todos los nombres */
if (!/mide\(nLugar, LUGARES\.map\(l => l\.n\)\)/.test(app) || !/\.lugar \.n\{[^}]*white-space:nowrap/.test(css)) fail('la lista de lugares debe medir su rótulo con todos los nombres y no partirlo');
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('sofa-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('sofa-app.js debe volver a pintar cuando llega una tipografía'); }
/* Los signos que no trae una de las dos tipografías no se escriben en el lienzo ni en ningún texto: ni el «±», ni un
   exponente, ni «µ», ni el signo de los segundos de arco. Aquí no hay azar. Y el lienzo se borra una vez por fotograma */
const SIN_LETRA = /[³²→←≈±½µμ″′⁰¹⁴-⁹⁻⁺₀-₉]/;
if (SIN_LETRA.test(app.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('sofa-app.js escribe un signo que no trae una de las dos tipografías');
if (/Math\.random/.test(app)) fail('sofa-app.js no tira dados');
if ((app.match(/ctx\.clearRect\(/g) || []).length !== 1) fail('sofa-app.js debe borrar el lienzo una sola vez por fotograma');
for (const regla of ['.lectura', '.ap1 .lectura', '.ap2 .lectura', '.ap3 .lectura', '.low .lectura']) {
  const cuerpo = css.split('\n').map(l => l.trim()).filter(l => l.startsWith(regla + '{')).map(l => l.slice(regla.length));
  if (!cuerpo.length || cuerpo.some(c => !/[{;]height:\d+(\.\d+)?(px|em)/.test(c))) fail('sofa-styles.css: la regla', regla, 'debe dar a la lectura un alto fijo');
}
{ const cl = [...((/const APRIETO = (\[\[.*\]\]);/.exec(app) || [])[1] || '').matchAll(/'(ap\d)'/g)].map(m => m[1]); if (cl.length < 3 || cl.some(c => !css.includes('.' + c + ' '))) fail('las clases del apriete de sofa-app.js no están en sofa-styles.css:', cl.join()); }
/* el día de hoy sale del reloj del visitante, fuera de las cuentas: así la comprobación pone el suyo */
if (!/\nconst HOY = \(\(\) => \{ const d = new Date\(\); return SOFA\.diaDe\(d\.getMonth\(\) \+ 1, d\.getDate\(\)\); \}\)\(\);/.test(app)) fail('sofa-app.js debe sacar el día de hoy del reloj del visitante, en una sola línea');

/* ---------- 4. enlaces ---------- */
const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0];
const cuentas = [...app.matchAll(/\/\* <cuentas> \*\/([\s\S]*?)\/\* <\/cuentas> \*\//g)].map(m => m[1]).join('\n');
if (cuentas.length < 4000) fail('sofa-app.js: no se encuentran los bloques de las cuentas');
if (/document|window|\$\(|ctx\.|localStorage|performance/.test(cuentas.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('los bloques de las cuentas de sofa-app.js tocan el documento');
const fuentes = lang => [read('sofa-fis.js'), PARTES.partes(lang), read('sofa-data.js')].join('\n;');
const HOY_AQUI = 358;                          /* un 24 de diciembre, como en las pruebas del navegador */
const ejecuta = (lang, T, final) => { const c = vm.createContext({ T }); vm.runInContext([leerBase('base-fmt.js'), fuentes(lang), linea('clamp').trim(), 'const HOY = ' + HOY_AQUI + ';',
  'const S = { vista: VISTAS[0], r: INICIAL.r, dia: HOY, lugar: INICIAL.lugar, v: INICIAL.v };', cuentas, final].join('\n;'), c, { filename: 'sofa-app.js <cuentas>' }); return c; };
const claveV = k => String(Math.round(TV[k] / 60));
{ const enlace = (/\/\* <enlace> \*\/([\s\S]*?)\/\* <\/enlace> \*\//.exec(app) || ['', ''])[1];
  if (!/const o = Object\.create\(null\)/.test(enlace) || /=\s*\{\s*\}/.test(enlace)) fail('el bloque del enlace debe leer la dirección en un mapa sin prototipo, Object.create(null)');
  if (/document|window|localStorage|history/.test(enlace)) fail('el bloque del enlace toca el documento');
  let Y = null;
  try { Y = ejecuta('es', loadTexts(path.join(here, 'sofa-textos.es.js')), enlace + '\nthis.Y = { S, abre: (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); } };').Y; }
  catch (e) { fail('sofa-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); }
  if (Y && !enlace.trim()) fail('sofa-app.js: no se encuentra el bloque que lee y escribe el enlace');
  if (Y && enlace.trim()) {
    const { S, abre } = Y, fin = claveV(VMAX);
    const IGUALES = ['flechas', 'flechas&r=galaxia', 'flechas&r=galaxia&dia=153&lugar=quito', 'flechas&r=suelo', 'flechas&r=eje&lugar=ecuador', 'flechas&dia=1', 'flechas&dia=365', 'flechas&r=sol&dia=4', 'flechas&lugar=polo', 'noto', 'noto&v=120', 'noto&v=' + fin + '&lugar=ecuador', 'noto&lugar=polo', 'noto&v=1200'];
    const CAMBIAN = { 'flechas&r=fondo': 'flechas', 'flechas&lugar=madrid': 'flechas', ['flechas&dia=' + HOY_AQUI]: 'flechas', 'flechas&r=luna': 'flechas', 'flechas&r=constructor': 'flechas', 'flechas&r=__proto__': 'flechas', 'flechas&dia=0': 'flechas&dia=1', 'flechas&dia=999': 'flechas&dia=365',
      'flechas&dia=153.4': 'flechas&dia=153', 'flechas&dia=-3': 'flechas', 'flechas&dia=junio': 'flechas', 'flechas&dia=': 'flechas', 'flechas&dia': 'flechas', 'flechas&dia=1e2': 'flechas', 'flechas&lugar=atlantida': 'flechas', 'flechas&lugar=constructor': 'flechas', 'flechas&lugar=__proto__': 'flechas',
      'flechas&v=120': 'flechas', 'flechas&dia=153&r=galaxia': 'flechas&r=galaxia&dia=153', 'flechas&r=sol&r=eje': 'flechas&r=eje', 'flechas&__proto__=1&constructor=2': 'flechas', 'flechas&lugar=quito&r=eje': 'flechas&r=eje&lugar=quito',
      'noto&v=0': 'noto&v=' + fin, 'noto&v=1': 'noto&v=' + fin, 'noto&v=85': 'noto&v=' + fin, 'noto&v=119': 'noto&v=120', 'noto&v=125': 'noto&v=120', 'noto&v=1436': 'noto', 'noto&v=99999': 'noto', 'noto&v=1300': 'noto&v=1200', 'noto&v=dos': 'noto', 'noto&v=': 'noto', 'noto&v': 'noto', 'noto&v=-120': 'noto', 'noto&v=constructor': 'noto',
      'noto&r=galaxia&dia=153': 'noto', 'noto&lugar=ecuador&v=120': 'noto&v=120&lugar=ecuador', 'noto&v=120&v=90': 'noto&v=90' };
    if (!lugIds.includes('quito')) fail('la comprobación de los enlaces usa un lugar que ya no está en el catálogo: quito');
    for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
    for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', 'toString', '&r=sol', 'Flechas', 'sofa']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
    /* en la memoria caben las dos salas; en la dirección, solo la que se ve */
    for (const h of ['flechas&r=galaxia&dia=153&v=120&lugar=quito', 'noto&r=sol&dia=4&v=90', 'noto&r=eje&lugar=polo']) if (abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', abre(h, true));
    for (const [h, da] of [['noto&r=galaxia&dia=153', 'noto'], ['flechas&v=120', 'flechas']]) if (abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la otra sala sin que se vea:', abre(h, false, true));
    for (const [h, da] of [['flechas&r=galaxia&dia=153&v=120', 'flechas&r=galaxia&dia=153'], ['noto&r=galaxia&v=120', 'noto&v=120']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo de la otra sala:', abre(h, true, false));
    /* sin el día, la fecha es la de hoy: el enlace no la fija, y el de otro día sí */
    abre('flechas&r=sol'); if (S.dia !== HOY_AQUI) fail('un enlace sin fecha debe abrir la de hoy:', S.dia);
    /* cada casilla de cada mando tiene su enlace, que vuelve a ella */
    for (let d = 1; d <= 365; d++) { const h = 'flechas' + (d === HOY_AQUI ? '' : '&dia=' + d); if (abre(h) !== h || S.dia !== d) { fail('el día', d, 'no tiene un enlace que vuelva a él:', h, abre(h)); break; } }
    for (let k = 0; k <= VMAX; k++) { const h = 'noto' + (k ? '&v=' + claveV(k) : ''); if (abre(h) !== h || S.v !== k) fail('la vuelta de la casilla', k, 'no tiene un enlace que vuelva a ella:', h, abre(h)); }
    for (const r of refIds) for (const l of lugIds) { const h = 'flechas' + (r === INICIAL.r ? '' : '&r=' + r) + (l === INICIAL.lugar ? '' : '&lugar=' + l); if (abre(h) !== h || S.r !== r || S.lugar !== l) fail('la referencia', r, 'en', l, 'no tiene un enlace que vuelva a ella'); }
    /* y las paradas del recorrido son escenas que el enlace sabe decir */
    for (const p of RECORRIDO) {
      const k = p.v === 'real' ? 0 : p.v === 'sinpeso' ? VMAX : VUELTAS.indexOf(p.v), lu = p.lugar === INICIAL.lugar ? '' : '&lugar=' + p.lugar;
      const h = p.vista === 'flechas' ? 'flechas' + (p.r === INICIAL.r ? '' : '&r=' + p.r) + (p.dia === HOY_AQUI ? '' : '&dia=' + p.dia) + lu : 'noto' + (k ? '&v=' + claveV(k) : '') + lu;
      if (abre(h) !== h) fail('la parada', p.id, 'no tiene un enlace que vuelva a ella:', h, abre(h));
    }
  }
}
/* y las notas del sitio aceptan los enlaces que escribe sofa-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.sofa;
  if (!EX) fail('falta la entrada de la exposición en notas/notas-data.js (EXPOS.sofa)');
  else {
    const d = NOTASLIB.expo('sofa');
    for (const h of ['flechas', 'noto', 'flechas&r=galaxia&dia=153', 'flechas&r=eje&lugar=ecuador', 'flechas&dia=348', 'flechas&dia=164', 'flechas&r=sol&dia=4&lugar=quito', 'noto&v=120', 'noto&v=' + claveV(VMAX) + '&lugar=ecuador', 'noto&lugar=polo']) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of ['', 'sofa', 'flechas&r=luna', 'flechas&r=fondo', 'flechas&dia=0', 'flechas&dia=366', 'flechas&dia=1.5', 'flechas&dia=', 'flechas&dia', 'flechas&dia=007', 'flechas&v=120', 'flechas&lugar=atlantida', 'flechas&lugar=madrid', 'flechas&dia=153&r=galaxia', 'flechas&r=sol&r=eje', 'flechas&r=constructor', 'flechas&__proto__=1',
      'noto&r=sol', 'noto&dia=4', 'noto&v=119', 'noto&v=0', 'noto&v=1436', 'noto&v=dos', 'noto&v=', 'noto&lugar=ecuador&v=120', 'noto&v=constructor']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
}

/* ---------- 5. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(leerBase('base-fmt.js') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^sofa-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta sofa-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de la cuenta, como las dice la página */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const velPaso = id => { const p = paso(id); return SOFA.tierra(p.r, p.dia, GRANDES, ORBITA, GALACTICA); };
const SUMA = r0(VGAL) + GRANDES.sol[1], BAJA = r0(velPaso('fondo')) - r0(velPaso('junio'));
const DEBE = {
  'pasos.quieto.d': [0],
  'pasos.giro.d': [23, 56, kmhDe(lat(paso('giro').lugar))],
  'pasos.ecuador.d': [kmhDe(lat(paso('ecuador').lugar))],
  'pasos.orbita.d': [r1(velPaso('orbita'))],
  'pasos.galaxia.d': [GRANDES.sol[1], GRANDES.margen, r0(velPaso('galaxia'))],
  'pasos.fondo.d': [r0(VGAL), GRANDES.sol[1], SUMA, r0(GRANDES.fondo[0]), r0(velPaso('fondo'))],
  'pasos.junio.d': [r0(velPaso('junio')), BAJA],
  'pasos.noto.d': [pctDe(SOFA.partePeso(lat(paso('noto').lugar), TIERRA), 2)],
  'pasos.deprisa.d': [paso('deprisa').v / 60, pctDe(SOFA.partePeso(lat(paso('deprisa').lugar), TIERRA, paso('deprisa').v * 60), 0)],
  'pasos.sinpeso.d': [Math.floor(TSIN / 3600), Math.round(TSIN / 60) % 60],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* y lo que las paradas afirman con palabras */
{ const mes = id => SOFA.fechaDe(paso(id).dia), tercio = id => Math.min(2, Math.floor((mes(id)[1] - 1) / 10));
  if (paso('quieto').r !== 'suelo' || paso('giro').r !== 'eje' || paso('giro').lugar !== 'madrid' || paso('ecuador').r !== 'eje' || lat(paso('ecuador').lugar) !== 0) fail('paradas «quieto», «giro» y «ecuador»: el suelo, y el eje en Madrid y en el ecuador');
  if (paso('orbita').r !== 'sol' || paso('orbita').dia !== ANOS.sol.max[1] || mes('orbita')[0] !== 1 || tercio('orbita') !== 0) fail('parada «orbita»: el día más rápido respecto al Sol, a primeros de enero');
  if (paso('galaxia').r !== 'galaxia' || paso('galaxia').dia !== ANOS.galaxia.max[1] || mes('galaxia')[0] !== 6 || tercio('galaxia') !== 0) fail('parada «galaxia»: el día más rápido respecto a la galaxia, a primeros de junio');
  if (paso('fondo').r !== 'fondo' || paso('fondo').dia !== ANOS.fondo.max[1] || mes('fondo')[0] !== 12 || tercio('fondo') !== 1) fail('parada «fondo»: el día más rápido respecto al fondo, a mediados de diciembre');
  if (paso('junio').r !== 'fondo' || paso('junio').dia !== ANOS.fondo.min[1] || mes('junio')[0] !== 6 || tercio('junio') !== 1) fail('parada «junio»: el día más lento respecto al fondo, a mediados de junio');
  if (paso('noto').v !== 'real' || paso('noto').lugar !== 'madrid' || paso('deprisa').v !== 120 || paso('deprisa').lugar !== 'madrid' || paso('sinpeso').v !== 'sinpeso' || lat(paso('sinpeso').lugar) !== 0) fail('paradas de la sala 2: la vuelta de verdad y la de dos horas en Madrid, y la que deja sin peso en el ecuador');
  /* «más deprisa que un avión de pasajeros»: uno de línea vuela a unos 900 km/h */
  if (!(kmhDe(lat('madrid')) > 1000)) fail('parada «giro»: ya no va más deprisa que un avión de pasajeros');
  /* «562 y 247 no dan 809, dan 370»: la suma de los módulos, tal como se leen, y el módulo de la suma */
  if (SUMA !== 809 || r0(GRANDES.fondo[0]) !== 370 || BAJA !== 59) fail('parada «fondo» y «junio»: las cifras ya no son 809, 370 y 59:', SUMA, r0(GRANDES.fondo[0]), BAJA); }
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const N = T.nivel, kms = (v, d) => F.withUnit(F.fixed(v, d), 'km/s'), kmh = v => F.withUnit(F.fixed(v, 0), 'km/h'), n = (x, d = 0) => F.fixed(x, d), hm = F.fmtHM(7200), p = F.pct(.29, 0), en = T.f.en('Madrid');
  const veces = x => F.withWord(x, T.ui['u.veces']), km = F.withUnit(F.auto(23900), 'km'), dos = F.auto(39e9 / F.scaleOf(45e9, 'km')[0]);      /* el menor de dos extremos, en la palabra del mayor */
  return {
    paso: [[3, 10]], fecha: [[n(30), T.meses[11]]], en: [['Madrid']], elPct: [[p]], masDelPct: [[F.pct(.99, 0)]],
    cvUnos: [[kms(398, 0)]], cvNivel: [[N.calc, n(4)], [N.calc, '']], cvFlecha: [[kms(247, 0), n(4), N.med], [kms(30.3, 1), '', N.calc]], cvLupa: [[F.auto(48)]], cvVeces: [[veces(1e6)]], cvTiron: [[T.tirones.giro.n, T.f.cvPct(p, N.mod)]], cvChica: [[T.flechas.giro.n, T.f.cvFlecha(kms(.35, 2), '', N.calc)]],
    cvPct: [[p, N.mod]], cvMenos: [[veces(19e6), N.calc]], cvEntre: [[dos, veces(45e9), N.med]],
    titSuelo: [[kmh(0), N.mat]], titSueloB: [[kmh(0), N.mat]], titEje: [[kmh(1277), en, N.calc]], titEjeB: [[kmh(1277), N.calc]], titSol: [[kms(30.3, 1), N.calc]], titSolB: [[kms(30.3, 1), N.calc]],
    titGalaxia: [[kms(263, 0), n(4), N.calc]], titGalaxiaB: [[kms(263, 0), n(4), N.calc]], titFondo: [[kms(398, 0), N.calc]], titFondoB: [[kms(398, 0), N.calc]],
    ejeVuelta: [[kms(.35, 2), F.fmtHM(86164)]], ejeExtremos: [[kmh(1674), kmh(0)]], solAno: [[n(29.3, 1), kms(30.3, 1), T.meses[6], T.meses[0], n(29.78, 2), N.ref]], solHora: [[kms(.35, 2)]], solSabe: [[n(20.5, 1)]],
    galSol: [[kms(247, 0), n(4), N.med, n(234), kms(263, 0), T.meses[11], T.meses[5]]], galSabe: [[n(147), n(6.411, 3)]],
    fonSol: [[kms(369.82, 2), n(.11, 2), N.med, n(341), kms(400, 0), T.meses[5], T.meses[11]]], fonSuma: [[kms(562, 0), n(4), N.calc, n(247), n(214), n(125)]], fonSabe: [[F.pct(.0012, 2)]],
    titPeso: [[T.f.elPct(F.pct(.002, 2)), en, N.calc]], titPesoB: [[T.f.elPct(F.pct(.002, 2)), N.calc]], titPolo: [[T.lugares.polo.en, N.calc]], titPoloB: [[N.calc]],
    titMod: [[hm, T.f.elPct(p), en, N.mod]], titModB: [[hm, T.f.elPct(p), N.mod]], titModPolo: [[hm, T.lugares.polo.en, N.mod]], titModPoloB: [[hm, N.mod]], titSinPeso: [[F.fmtHM(5065), N.mod]], titSinPesoB: [[F.fmtHM(5065), N.mod]],
    notoOrbita: [[T.f.elPct(F.pct(.0006, 2)), veces(19e6)]], notoGalaxia: [[kms(7.33, 2), n(.51, 2), N.med, dos, veces(45e9)]],
    masFlecha: [[T.flechas.sol.de, kms(247, 0), n(4), N.med], [T.flechas.orbita.de, kms(30.3, 1), '', N.calc]], masFlechas: [[['a', 'b']]], masMinuto: [[km, T.refs.fondo.al]], masTiron: [[T.tirones.giro.n, T.f.cvPct(p, N.mod)]], masTirones: [[['a', 'b']]],
  };
};
/* Cada cifra principal lleva su nivel al lado: en el titular de cada escena y en su versión breve */
const TITULARES = ['titSuelo', 'titEje', 'titSol', 'titGalaxia', 'titFondo', 'titPeso', 'titPolo', 'titMod', 'titModPolo', 'titSinPeso'];
const DIRECCION = /\b(izquierda|derecha|encima de|debajo de|a un lado|arriba del?|abajo del?|(to|on) the (left|right)|(left|right)-hand|above the|below the|beside|next to|alongside|underneath)\b/i;
const AMERICANO = /\b(colors?|colored|centers?|centered|(kilo|centi|milli|nano|pico)?meters?|gray|favor(s|ite|ed)?|neighbors?|neighboring|travel(ed|ing|er)s?|model(ed|ing)|label(ed|ing)|analyze[ds]?|fibers?|defense|sulfur|aluminum|skeptic(al|s)?|catalog(s|ed)?)\b/i;
const VAGO = { es: /\b(unos|unas|cerca de)\b/i, en: /\babout\b/i };
const POTENCIA = /[⁰¹⁴-⁹⁻]/;
const texts = {}, summary = [], figSummary = [], escenas = {};
for (const lang of langs) {
  const file = 'sofa-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('sofa-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('sofa-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('ui «' + k + '»', 'es un texto que no piden ni la plantilla ni sofa-app.js');
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('f.' + k, 'es una frase que sofa-app.js no pide');
  /* los catálogos: cada uno con las claves de sus datos y los campos que usa la página */
  const grupo = (nombre, ids, campos) => {
    if (!same(Object.keys(T[nombre] || {}), ids)) return err(nombre, 'no coincide con los datos:', ids.filter(i => !(i in (T[nombre] || {}))).concat(Object.keys(T[nombre] || {}).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[nombre][id]; if (!campos) { str(t, nombre + '.' + id); continue; } if (!same(Object.keys(t), campos)) err(nombre + '.' + id, 'debe llevar', campos.join(', ')); for (const c of campos) str(t[c], `${nombre}.${id}.${c}`); }
  };
  if (!Array.isArray(T.meses) || T.meses.length !== 12 || new Set(T.meses).size !== 12) err('meses', 'deben ser los doce'); else T.meses.forEach((m, i) => { str(m, 'meses.' + i); if (lang === 'es' && m !== m.toLowerCase()) err('meses.' + i, 'va en minúscula'); if (lang === 'en' && !/^[A-Z]/.test(m)) err('meses.' + i, 'goes with a capital'); });
  grupo('dias', DIAS); grupo('vueltas', EJEMPLOS.map(e => e.id)); grupo('refs', refIds, ['n', 'c', 'cab', 'cabC', 'al']); grupo('flechas', ['giro', 'orbita', 'sol', 'galaxia'], ['n', 'c', 'de']);
  grupo('tirones', TIRONES.map(t => t.id), ['n', 'c']); grupo('lugares', LUGARES_MAS.map(l => l.id), ['n', 'en']);
  for (const [g, largo, corto] of [['refs', 'cab', 'cabC'], ['flechas', 'n', 'c'], ['tirones', 'n', 'c']]) for (const [id, t] of Object.entries(T[g] || {})) if (!(t[corto].length <= t[largo].length)) err(`${g}.${id}.${corto}`, 'debe ser más corto que el largo');
  if (new Set(Object.values(T.nivel || {})).size !== CERTEZAS.length) err('nivel', 'dos niveles de certeza llevan el mismo nombre');
  if (!same(Object.keys(T.nivel || {}), CERTEZAS)) err('nivel no coincide con los niveles de certeza'); else for (const z of CERTEZAS) { str(T.nivel[z], 'nivel.' + z); if (T.nivel[z] !== T.nivel[z].toLowerCase()) err('nivel.' + z, 'va en minúscula: va junto a una cifra'); }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [g, ids] of [['notas', notaIds], ['pasos', pasoIds]]) {
    if (!same(Object.keys(T[g]), ids)) err(g, 'no coincide con los datos:', ids.filter(i => !(i in T[g])).concat(Object.keys(T[g]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[g][id]; if (!t) continue; str(t.n, `${g}.${id}.n`); str(t.d, `${g}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${g}.${id}`, 'tiene un campo desconocido:', k); }
  }
  for (const k of Object.keys(T)) if (!['lang', 'ui', 'f', 'meses', 'dias', 'vueltas', 'refs', 'flechas', 'tirones', 'lugares', 'nivel', 'cert', 'notas', 'pasos'].includes(k)) err('tiene un grupo que la página no usa:', k);
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  (T.meses || []).forEach((m, i) => todos.push(['meses.' + i, m]));
  for (const g of ['dias', 'vueltas', 'nivel']) for (const k of Object.keys(T[g] || {})) todos.push([`${g}.${k}`, T[g][k]]);
  for (const g of ['refs', 'flechas', 'tirones', 'lugares']) for (const k of Object.keys(T[g] || {})) for (const q of Object.keys(T[g][k])) todos.push([`${g}.${k}.${q}`, T[g][k][q]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T), frases = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('sofa-check.js no tiene argumentos de prueba para la frase', k); continue; }
    frases[k] = args[k].map((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); else if (T.f[k].length !== a.length) err('f.' + k, 'recibe', T.f[k].length, 'datos y la comprobación le da', a.length); todos.push([`f.${k} (caso ${i + 1})`, s]); return String(s); });
  }
  T.todos = Object.fromEntries(todos);
  /* el nivel de la cifra, en el titular y en su versión breve; y la breve no dice ninguna cifra que no diga el titular */
  for (const k of TITULARES) for (const q of [k, k + 'B']) for (const s of frases[q] || [err('falta la frase', q)].slice(1)) if (!/\((\p{L}| )+\)\.$/u.test(s)) err('f.' + q, 'no acaba con el nivel de certeza de su cifra:', s);
  for (const k of TITULARES) (frases[k + 'B'] || []).forEach((b, i) => {
    const larga = (frases[k] || [])[i] || (frases[k] || [])[0] || '', fl = figures(larga, lang), fb = figures(b, lang);
    if (fb.some(x => !fl.includes(x))) err('f.' + k + 'B', 'dice cifras que no dice su titular:', b);
    if (!(b.length < larga.length)) err('f.' + k + 'B', 'no es más breve que su titular');
  });
  /* la cifra del fondo no tiene hora ni margen propio: dice «unos», en el titular, en su breve y en el dibujo; las partes del giro del Sol, también */
  for (const k of ['titFondo', 'titFondoB', 'cvUnos', 'solSabe']) for (const s of frases[k] || []) if (!VAGO[lang] || !VAGO[lang].test(s)) err('f.' + k, 'da una cifra sin margen y sin decir «unos»:', s);
  if (VAGO[lang] && (frases.fonSuma[0].match(new RegExp(VAGO[lang].source, 'gi')) || []).length !== 2) err('f.fonSuma', 'las dos partes del giro del Sol van con «unos»');
  /* lo que hereda un margen lo lleva: la galaxia, en el titular, en su breve y en el dibujo */
  for (const k of ['titGalaxia', 'titGalaxiaB', 'galSol', 'fonSol', 'fonSuma', 'notoGalaxia']) for (const s of frases[k] || []) if (!/\b(margen|give or take)\b/.test(s)) err('f.' + k, 'da una cifra con margen sin decirlo:', s);
  if (!/\b(margen|give or take)\b/.test(frases.cvNivel[0]) || /\b(margen|give or take)\b/.test(frases.cvNivel[1]) || !/\b(margen|give or take)\b/.test(frases.cvFlecha[0]) || !/\b(margen|give or take)\b/.test(frases.masFlecha[0]) || /\b(margen|give or take)\b/.test(frases.masFlecha[1])) err('el margen de una flecha va en el dibujo y en su texto si lo tiene, y solo entonces');
  /* una frase termina en punto: la lectura las pone una detrás de otra */
  for (const [k, l] of Object.entries(frases)) if (/^(tit|eje|sol|gal|fon|noto|masFlechas|masMinuto|masTirones)/.test(k)) for (const s of l) if (!/[.]$/.test(s)) err('f.' + k, 'debe acabar en punto:', s);
  for (const k of Object.keys(T.ui)) if (/^(lec|mas)\./.test(k) && !/[.]$/.test(T.ui[k])) err('ui «' + k + '»', 'debe acabar en punto');
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* una nota dice sus cifras y solo esas; su título, ninguna */
  for (const o of NOTAS) {
    const t = T.notas[o.id]; if (!t) continue;
    const figs = figures(t.d, lang).filter(x => typeof x === 'number').sort((a, b) => a - b), decl = [...o.cifras].sort((a, b) => a - b);
    if (figs.length !== decl.length || figs.some((x, i) => !rel(x, decl[i], 1e-9) && !(x === 0 && decl[i] === 0))) err('notas.' + o.id + '.d', 'dice', JSON.stringify(figs), 'y los datos declaran', JSON.stringify(decl));
    if (figures(t.n, lang).length) err('notas.' + o.id + '.n', 'lleva una cifra en el título');
  }
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (SIN_LETRA.test(s)) err(what, 'lleva un signo que no trae una de las dos tipografías:', s.match(SIN_LETRA)[0]);
    if (DIRECCION.test(s)) err(what, 'dice dónde está una cosa del dibujo respecto a otra, y eso cambia con la pantalla:', s.match(DIRECCION)[0]);
    if (lang === 'en' && AMERICANO.test(s)) err(what, 'no lleva la ortografía británica:', s.match(AMERICANO)[0]);
    if (lang === 'es' ? /\d\.\d/.test(s) || /\d%/.test(s) : /\d,\d/.test(s) || /\d %/.test(s)) err(what, 'escribe un decimal o un porcentaje como en otro idioma');
    if (/m\/s2|km\/s2/.test(s)) err(what, 'escribe una aceleración con un exponente que no se puede poner');
  }

  /* ---- 6. lo que la página dice de cada escena de los mandos, con sus propias funciones ---- */
  let P = null;
  try { P = ejecuta(lang, T, 'this.P = { S, D, LUGARES, TV, ANOS, derivar, lectura, soloDibujo, cifra, porMinuto, fechaTxt, hm, tanto, casillaV, vDe, diaDe, claveV, camino, corrido, breve: () => breve };').P; }
  catch (e) { err('no se pueden ejecutar aquí las cuentas de sofa-app.js:', e.message); }
  if (P) {
    const { S, D } = P, vistos = new Set(), cuenta = { flechas: 0, noto: 0 }, N = T.nivel;
    const mira = (donde, s) => {
      if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|Infinity/.test(s)) return err(donde, 'no da un texto válido:', s);
      if (!/[.]$/.test(s)) err(donde, 'no acaba en punto:', s);
      if (POTENCIA.test(s) || /\de[+-]?\d/.test(s)) err(donde, 'escribe una cifra con una potencia de diez, sin palabras:', s);
      if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(donde, 'tiene una cifra larga sin separar los miles:', s);
      if (SIN_LETRA.test(s)) err(donde, 'lleva un signo que no trae una de las dos tipografías:', s);
      if (/ {2}/.test(s)) err(donde, 'lleva dos espacios seguidos:', s);
    };
    const figs = s => figures(s, lang).filter(x => typeof x === 'number'), tiene = (s, n) => figs(s).some(x => rel(x, n, 1e-9) || (x === 0 && n === 0));
    /* el mando de la fecha y el de la vuelta, como se leen: todos distintos */
    { const dias = []; for (let d = 1; d <= 365; d++) dias.push(P.fechaTxt(d)); if (new Set(dias).size !== 365 || dias.some(s => !/\d/.test(s) || /undefined/.test(s))) err('dos días del mando se leen igual, o alguno no se lee');
      const vs = P.TV.map(P.hm); if (new Set(vs).size !== vs.length) err('dos casillas de la vuelta se leen igual:', vs.join(' | '));
      if (figs(vs[0]).join() !== '23,56' || figs(vs[VMAX]).join() !== '1,24' || figs(P.hm(7200)).join() !== '2') err('las vueltas señaladas no se leen 23 h 56 min, 2 h y 1 h 24 min:', vs[0], P.hm(7200), vs[VMAX]); }
    if (P.LUGARES.length !== LUG.length || P.LUGARES.some((l, i) => l.id !== LUG[i].id || l.lat !== LUG[i].lat || !l.n || !l.en)) err('los lugares de la página no son los del catálogo');
    /* las fechas señaladas, con cada referencia */
    for (const r of refIds) for (const q of DIAS) { const d = P.diaDe(q, r), debe = q === 'hoy' ? HOY_AQUI : CON_FECHA.includes(r) ? ANOS[r][q][1] : null; if (d !== debe) err('la fecha señalada', q, 'respecto a', r, 'no es la que toca:', d, debe); }
    /* Sala 1: las cinco referencias, en todos los lugares y, donde la fecha cuenta, en todos los días */
    S.vista = 'flechas';
    for (const ref of REFS) for (const lu of LUG) for (let dia = 1; dia <= 365; dia += CON_FECHA.includes(ref.id) ? 1 : 91) {
      const r = ref.id; S.r = r; S.dia = dia; S.lugar = lu.id; P.derivar(); cuenta.flechas++;
      const l = P.lectura(), b = P.breve(), sd = P.soloDibujo(), [c, m] = P.cifra(), donde = `${lang}, ${r}, día ${dia}, ${lu.id}`, z = '(' + N[ref.z] + ')';
      l.forEach(s => mira(donde, s)); b.forEach(s => mira(donde + ' (breve)', s)); sd.forEach(s => mira(donde + ' (dibujo)', s));
      if (D.lugar.id !== lu.id || D.ref.id !== r || D.fecha !== CON_FECHA.includes(r)) { err(donde, 'la escena no es la de sus mandos'); break; }
      /* la cifra, contra la cuenta hecha aquí; con su nivel y su margen, en el titular y en la breve */
      const g = SOFA.giro(lu.lat, TIERRA), v = r === 'suelo' ? 0 : r === 'eje' ? r0(g * 3.6) : r === 'sol' ? r1(SOFA.tierra(r, dia, GRANDES, ORBITA, GALACTICA)) : r0(SOFA.tierra(r, dia, GRANDES, ORBITA, GALACTICA));
      if (figs(c).join() !== String(v)) err(donde, 'la cifra es', c, 'y la cuenta da', v);
      if ((m !== '') !== (r === 'galaxia') || (m && figs(m).join() !== String(GRANDES.margen))) err(donde, 'el margen de la cifra no es el que toca:', m);
      if (b.length !== 1 || !(b[0].length < l[0].length)) err(donde, 'la breve no es más breve que el titular');
      for (const s of [l[0], b[0]]) {
        if (!s.endsWith(z + '.')) err(donde, 'el titular o su breve no llevan el nivel de certeza', z, ':', s);
        if (!s.includes(F.prose(c))) err(donde, 'el titular o su breve no dicen la cifra', c, ':', s);
        if (r === 'galaxia' && (!tiene(s, GRANDES.margen) || !/\b(margen|give or take)\b/.test(s))) err(donde, 'la cifra hereda el margen del giro del Sol y no lo dice:', s);
        if ((r === 'fondo') !== VAGO[lang].test(s)) err(donde, r === 'fondo' ? 'la cifra del fondo va con «unos»' : 'la cifra lleva «unos» sin motivo', ':', s);
      }
      if (figs(b[0]).some(x => !figs(l[0]).includes(x))) err(donde, 'la breve dice una cifra que no dice el titular:', b[0]);
      /* lo que va de un extremo a otro del año es lo que se lee: la cifra de hoy no se sale de «va de tanto a tanto» */
      if (CON_FECHA.includes(r)) {
        const a = ANOS[r], d = r === 'sol' ? 1 : 0, lo = Number(a.min[0].toFixed(d)), hi = Number(a.max[0].toFixed(d)), fr = l[1];
        if (!(v >= lo && v <= hi)) err(donde, 'la cifra se sale de los extremos que se leen:', v, lo, hi);
        if (!tiene(fr, lo) || !tiene(fr, hi) || !fr.includes(T.meses[SOFA.fechaDe(a.min[1])[0] - 1]) || !fr.includes(T.meses[SOFA.fechaDe(a.max[1])[0] - 1])) err(donde, 'la frase del año no dice sus extremos y sus meses:', fr);
        if (r !== 'sol' && (!tiene(fr, r === 'galaxia' ? GRANDES.sol[1] : GRANDES.fondo[0]) || !fr.includes('(' + N.med + ')') || !/\b(margen|give or take)\b/.test(fr))) err(donde, 'la frase del Sol no dice su cifra, su margen y su nivel:', fr);
        if (r === 'sol' && (!tiene(fr, ORBITA.nasa.media) || !fr.includes('(' + N.ref + ')'))) err(donde, 'la frase del año no dice la media de referencia:', fr);
      }
      if (r === 'fondo') { const fr = l[2]; for (const n of [r0(VGAL), GRANDES.margen, GRANDES.sol[1], r0(CONTRA.contra), r0(CONTRA.traves)]) if (!tiene(fr, n)) err(donde, 'la frase de la suma no dice', n, ':', fr); }
      if (r === 'eje' && g > 0 && (!tiene(l[1], r2(g / 1e3)) || !tiene(l[2], kmhDe(0)))) err(donde, 'la lectura del eje no dice los km/s ni el ecuador:', l[1], l[2]);
      /* el dibujo: las flechas, de la mayor a la menor, cada una con su cifra y su nivel, también en su texto */
      const A = D.flechas, ids = A.map(q => q.id).join(), debe = (r === 'suelo' ? [] : r === 'eje' ? [] : r === 'sol' ? ['orbita'] : r === 'galaxia' ? ['sol', 'orbita'] : ['galaxia', 'sol', 'orbita']).concat(r !== 'suelo' && g > 0 ? ['giro'] : []).join();
      if (ids !== debe) err(donde, 'las flechas del dibujo no son las que tocan:', ids, debe);
      for (let i = 1; i < A.length; i++) if (!(A[i].len < A[i - 1].len)) err(donde, 'las flechas no van de la mayor a la menor');
      for (const q of A) {
        const nz = '(' + N[q.z] + ')', debeC = q.id === 'giro' ? (r === 'eje' ? r0(g * 3.6) : r2(g / 1e3)) : q.id === 'orbita' ? r1(q.len) : q.id === 'sol' ? GRANDES.sol[1] : r0(VGAL);
        if (figs(q.cifra).join() !== String(debeC)) err(donde, 'la flecha', q.id, 'dice', q.cifra, 'y la cuenta da', debeC);
        if ((q.margen !== '') !== (q.id === 'sol' || q.id === 'galaxia')) err(donde, 'la flecha', q.id, 'lleva o no lleva margen sin tocarle');
        if (!A.length || !sd[0].includes(F.prose(q.cifra)) || !sd[0].includes(nz)) err(donde, 'el texto del dibujo no dice la cifra o el nivel de la flecha', q.id, ':', sd[0]);
        if (q.p && !(Math.hypot(q.p[0], q.p[1]) <= q.len + 1e-9)) err(donde, 'la flecha', q.id, 'se dibuja más larga de lo que es');
        if (q.p && q.id !== 'orbita' && !igual(Math.hypot(q.p[0], q.p[1]), q.len, 1e-6)) err(donde, 'la flecha', q.id, 'no está a escala en el plano del dibujo');
      }
      /* lo que se recorre en un minuto, como se lee: la velocidad por 60 */
      { const km = P.porMinuto(), s = sd[sd.length - 1], debeKm = (r === 'suelo' ? 0 : r === 'eje' ? g / 1e3 : SOFA.tierra(r, dia, GRANDES, ORBITA, GALACTICA)) * 60;
        if (!igual(km, debeKm, 1e-9) || !s.includes(F.prose(P.camino(km))) || !s.includes(T.refs[r].al)) err(donde, 'lo que se recorre en un minuto no es lo que toca:', s); }
      l.concat(b).forEach(s => vistos.add(s));
    }
    /* Sala 2: las quince vueltas, en todos los lugares */
    S.vista = 'noto'; S.r = INICIAL.r; S.dia = HOY_AQUI;
    for (const lu of LUG) {
      let antes = -1;
      for (let k = 0; k <= VMAX; k++) {
        S.v = k; S.lugar = lu.id; P.derivar(); cuenta.noto++;
        const l = P.lectura(), b = P.breve(), sd = P.soloDibujo(), donde = `${lang}, vuelta ${k}, ${lu.id}`, f = SOFA.partePeso(lu.lat, TIERRA, TV[k]), z = '(' + N[k ? 'mod' : 'calc'] + ')';
        [...l, ...b, ...sd].forEach(s => mira(donde, s));
        if (!igual(D.f, f, 1e-12) || D.T !== TV[k] || D.real !== (k === 0)) { err(donde, 'la escena no es la de sus mandos'); break; }
        if (!(f >= antes)) err(donde, 'con el día más corto, el giro quita menos'); antes = f;
        if (b.length !== 1 || !(b[0].length < l[0].length) || figs(b[0]).some(x => !figs(l[0]).includes(x))) err(donde, 'la breve no es la del titular:', b[0]);
        for (const s of [l[0], b[0]]) if (!s.endsWith(z + '.')) err(donde, 'el titular o su breve no llevan el nivel de certeza', z, ':', s);
        /* el tanto por ciento, como se lee: ni «100 %» sin serlo ni «0 %» quedando algo, y con los decimales de su tamaño */
        const [c, mas] = P.tanto(f), p = figs(c)[0], sin = f >= 1 - 1e-9;
        if (f > 0 && !sin) {
          if (!(p > 0 && p < 100)) err(donde, 'el tanto por ciento se lee', c, 'y es', f * 100);
          if (mas ? !(p === 99 && f * 100 >= 99.5) : Math.abs(p - f * 100) > (f * 100 >= 9.95 ? .5 : f * 100 >= .995 ? .05 : .005) + 1e-9) err(donde, 'el tanto por ciento no es el redondeo del suyo:', c, f * 100);
          for (const s of [l[0], b[0]]) if (!s.includes(F.prose(c))) err(donde, 'el titular o su breve no dicen el tanto por ciento', c, ':', s);
          if (mas && !/\b(más del|more than)\b/.test(l[0])) err(donde, 'lo que casi es todo se dice «más del 99 %»:', l[0]);
        } else for (const s of [l[0], b[0]]) if (/%/.test(s)) err(donde, 'sin nada que quitar, o quitándolo todo, no se da un tanto por ciento:', s);
        if (sin !== (k === VMAX && lu.lat === 0)) err(donde, 'solo en el ecuador y con la última vuelta se queda uno sin peso');
        if (k && !tiene(l[0], figs(P.hm(TV[k]))[0])) err(donde, 'el titular no dice la vuelta:', l[0]);
        /* la regla: cada fila con su parte del peso, de mayor a menor salvo el giro, y su texto */
        const t = D.tirones, gl = SOFA.gravedad(lu.lat, TIERRA);
        if (t.map(q => q.id).join() !== TIRONES.map(q => q.id).join() || !igual(t[0].f, f, 1e-12) || !rel(t[1].f, SOFA.tiraSol(ORBITA) / gl, 1e-12) || !rel(t[2].f, SOFA.mareaSol(ORBITA, TIERRA) / gl, 1e-12) || !rel(t[3].f, SOFA.porMillon(GAIA.a, ANO) / gl, 1e-12)) err(donde, 'los tirones de la regla no son los de la cuenta');
        if (!(t[1].f > t[2].f && t[2].f > t[3].f)) err(donde, 'los tirones no van de mayor a menor');
        if (!tiene(t[1].dicho, pctDe(t[1].f, 2)) || !tiene(t[2].dicho, pre(1 / t[2].f, 2))) err(donde, 'el tirón del Sol o su marea no se leen como son:', t[1].dicho, t[2].dicho);
        { const [a, bb] = [pre(gl / SOFA.porMillon(GAIA.a + GAIA.margen, ANO), 2), pre(gl / SOFA.porMillon(GAIA.a - GAIA.margen, ANO), 2)], fg = figs(t[3].dicho);
          /* los dos extremos comparten la palabra de su tamaño: el menor se lee en las unidades del mayor */
          if (fg.length !== 2 || !rel(fg[1], bb, 1e-9) || !rel(fg[0], a, 1e-9)) err(donde, 'el tirón de la galaxia no se lee con sus dos extremos:', t[3].dicho, a, bb);
          if (!t[3].dicho.includes('(' + N.med + ')')) err(donde, 'el tirón de la galaxia no lleva su nivel:', t[3].dicho); }
        for (const q of t) if (!sd[0].includes(F.prose(q.dicho))) err(donde, 'el texto del dibujo no dice lo de la fila', q.id, ':', sd[0]);
        if (!t[0].dicho.includes(z)) err(donde, 'la fila del giro no lleva su nivel', z);
        l.concat(b).forEach(s => vistos.add(s));
      }
    }
    /* un umbral se mira en el paso de antes y en el de después: sin peso solo en la última casilla, y en la anterior queda algo */
    { S.lugar = 'ecuador'; S.v = VMAX - 1; P.derivar(); const a = P.lectura()[0]; S.v = VMAX; P.derivar(); const b2 = P.lectura()[0];
      if (!/%/.test(a) || /%/.test(b2)) err('en el ecuador, la penúltima vuelta aún deja peso y la última no:', a, '|', b2); }
    /* el contador, como se lee: de kilómetros sueltos a millones, sin potencias */
    for (const km of [0, .4, 7.3, 99.96, 368, 23900, 999400, 999600, 1.26e6, 3.4e9]) for (const s of [P.camino(km), P.corrido(km)]) if (typeof s !== 'string' || !/km$/.test(s) || POTENCIA.test(s) || /\de[+-]?\d/.test(s) || /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err('el camino de', km, 'km no se lee bien:', s);
    escenas[lang] = { ...cuenta, frases: vistos.size };
  }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    let figsN = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figsN++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figsN} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

console.log(`giro: ${SOFA.giro(0, TIERRA).toFixed(2)} m/s en el ecuador y ${SOFA.giro(lat('madrid'), TIERRA).toFixed(2)} en Madrid; una vuelta cada ${TREAL.toFixed(2)} s; sin peso con ${TSIN.toFixed(1)} s`);
console.log(`órbita: de ${ANOS.sol.min[0].toFixed(3)} a ${ANOS.sol.max[0].toFixed(3)} km/s; frente a astropy, ${peorOrb.toFixed(4)} km/s como mucho en la flecha y ${peorGal.toFixed(4)} en la suma`);
console.log(`galaxia: de ${ANOS.galaxia.min[0].toFixed(2)} (día ${ANOS.galaxia.min[1]}) a ${ANOS.galaxia.max[0].toFixed(2)} (día ${ANOS.galaxia.max[1]}); fondo: de ${ANOS.fondo.min[0].toFixed(2)} (día ${ANOS.fondo.min[1]}) a ${ANOS.fondo.max[0].toFixed(2)} (día ${ANOS.fondo.max[1]}); la flecha de la galaxia, ${VGAL.toFixed(2)} km/s`);
console.log('escenas:', Object.entries(escenas).map(([l, e]) => `${l}: ${e.flechas} de la sala 1 y ${e.noto} de la sala 2, ${e.frases} titulares distintos`).join('; '));
console.log('textos:', summary.join(', '));
console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
