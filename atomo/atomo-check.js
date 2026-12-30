/* Comprueba «Vacío para quién» sin navegador: las cuentas de la sala 1 contra los valores de otro programa, tecleados aquí, y
   contra las tablas del NIST; la tabla de las nubes de la sala 2, que se rehace entera, y sus energías contra las de
   referencia; que cada grosor del mando tenga su casilla y su enlace; lo que la página dice de cada escena de los mandos
   (todas), leído como está escrito; los datos, la plantilla, los enlaces, los textos de cada idioma y que cada texto
   traducido diga las mismas cifras que el original.
   Lo que la página dice se calcula en atomo-app.js, entre «<cuentas>» y «</cuentas>»: ese trozo no toca el documento y se
   ejecuta aquí tal cual.
   Uso: node atomo-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const PARTES = require('./atomo-partes.js'), GEN = require('./atomo-nube-gen.js'), SCF = require('./atomo-scf.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8'), leerBase = f => fs.readFileSync(path.join(here, '..', 'base', f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const pre = (x, n) => Number(x.toPrecision(n)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

const X = PARTES.todo('es');
const { ATOMO, NUBE, VECINAS, VISTAS, MATERIALES, MEDIDO, NEUTRINO, COSAS, MURO, GRANOS, LAMINA, CASOS, PISOS, ELECTRON, INICIAL, CERTEZAS, NOTAS, RECORRIDO, GR, NU } = X;
const mat = id => MATERIALES.find(m => m.id === id) || {}, cosa = id => COSAS.find(c => c.id === id) || {};
const KMAX = GR.L.length - 1, K0 = ATOMO.casilla(INICIAL.g, GR.L);
const kDe = o => 'hito' in o ? GR.de[o.hito] : ATOMO.casilla(o.g, GR.L);

/* ---------- 1. física ---------- */
/* constantes: CODATA 2022, tecleadas otra vez. Avogadro, Planck, c y el electronvoltio son exactas; el año luz, 365,25 días de luz */
{ const C = { NA: 6.02214076e23, H: 6.62607015e-34, C: 299792458, EV: 1.602176634e-19, A0: 5.29177210544e-11, RP: 8.4075e-16, RP_U: 6.4e-19, MPME: 1836.152673426, ME: 0.51099895069, GF: 1.1663787e-5, UA: 149597870700 };
  for (const [k, v] of Object.entries(C)) if (ATOMO[k] !== v) fail('la constante', k, 'de atomo-fis.js no es la de referencia');
  if (ATOMO.LY !== 299792458 * 365.25 * 86400) fail('el año luz no es un año juliano de luz');
  if (!rel(ATOMO.PC, 3.0856775814913673e16, 1e-12)) fail('el pársec no sale de la unidad astronómica');
  if (!rel(ATOMO.HBARC, 1.973269804e-7, 1e-9)) fail('ħc no es 197,3269804 eV·nm');
  if (!rel(ATOMO.KE2, 1.973269804e2 / 137.035999177, 1e-8)) fail('e²/(4πε0) no es α·ħc'); }

/* Los materiales, tecleados otra vez de las tablas del NIST (Hubbell y Seltzer, tablas 1 y 2): densidad, en g/cm3, y Z/A */
{ const REF = { agua: [1.000, .55508, 10], plomo: [11.35, .39575, 82], oro: [19.32, .40108, 79] };
  if (!same(MATERIALES.map(m => m.id), Object.keys(REF))) fail('los materiales no son agua, plomo y oro');
  for (const m of MATERIALES) { const r = REF[m.id] || []; if (m.rho !== r[0] || m.za !== r[1] || m.Ze !== r[2]) fail('el material', m.id, 'no lleva la densidad, el Z/A y los electrones de su tabla'); }
  /* y la masa que sale de Z/A es la de siempre: 18,015 (agua), 207,2 (plomo) y 196,97 (oro) g/mol */
  for (const [id, g] of [['agua', 18.015], ['plomo', 207.2], ['oro', 196.97]]) if (!rel(ATOMO.masa(mat(id)), g, 5e-5)) fail('la masa molar de', id, 'no sale de su Z/A:', ATOMO.masa(mat(id))); }

/* Los valores de otro programa: el de las cuentas del plan (30-12-2026), escrito antes que atomo-fis.js y sin nada suyo,
   con las cifras que dio. Usaba 0,998 g/cm3 para el agua, y aquí va el 1,000 de la tabla del NIST: de ahí la holgura de dos
   milésimas en lo del agua. Hueco por átomo o molécula, en ångström; caminos medios, en metros. */
const REF_PLAN = {
  hueco: { agua: 3.106, plomo: 3.118, oro: 2.568 },
  rayosx: { agua: 48.65e-3, plomo: .1755e-3, oro: .1143e-3 },
  neutron: { agua: .2784e-2, plomo: 2.685e-2, oro: .1591e-2 },
  neutrino: { agua: 1.10e19, plomo: 6.06e16, oro: 3.81e16 },
};
for (const m of MATERIALES) {
  const tol = m.id === 'agua' ? 2.5e-3 : 6e-4;
  if (!rel(ATOMO.hueco(m) * 1e10, REF_PLAN.hueco[m.id], tol)) fail('el hueco por átomo de', m.id, 'no es el del otro programa:', ATOMO.hueco(m) * 1e10);
  for (const id of ['rayosx', 'neutron', 'neutrino']) {
    const lam = ATOMO.camino(cosa(id), m, NU), ref = REF_PLAN[id][m.id];
    if (!rel(lam, ref, id === 'neutrino' ? 6e-3 : tol)) fail('el camino medio de', id, 'en', m.id, 'no es el del otro programa:', lam, 'frente a', ref);
  }
}
/* Los rayos X, además, a mano: 1/(μ/ρ · ρ), con los coeficientes de la tabla tecleados otra vez (60 keV; cm2/g) */
{ const MU = { agua: .2059, plomo: 5.021, oro: 4.528 }, c = cosa('rayosx');
  if (c.kev !== 60 || c.tipo !== 'libre' || c.con !== 'mu') fail('los rayos X deben ser de 60 keV y leerse de su coeficiente de atenuación');
  for (const m of MATERIALES) { if (c.mu[m.id] !== MU[m.id]) fail('el coeficiente de atenuación de', m.id, 'no es el de su tabla'); if (!rel(ATOMO.camino(c, m, NU), 1e-2 / (MU[m.id] * m.rho), 1e-12)) fail('el camino medio de los rayos X en', m.id, 'no sale de su coeficiente'); } }
/* Los neutrones: 2 200 m/s son 0,0253 eV (½·m·v², con la masa del neutrón: 939,565 MeV). Las secciones eficaces, tecleadas
   otra vez: Sears (1992), en barns, lo que dispersa y lo que absorbe; y los dos puntos de la medida del agua (EXFOR 14218) */
{ const c = cosa('neutron'), ev = .5 * 939.56542e6 * Math.pow(c.v / ATOMO.C, 2);
  if (c.v !== 2200 || !rel(ev, c.ev, 2e-3)) fail('los neutrones de', c.v, 'm/s no tienen', c.ev, 'eV:', ev);
  const S = c.sigma || {};
  if (!(S.plomo && S.plomo.dis === 11.118 && S.plomo.abs === .171 && S.oro && S.oro.dis === 7.75 && S.oro.abs === 98.65)) fail('las secciones eficaces del plomo y del oro no son las de la tabla de Sears');
  const md = (S.agua || {}).medida || [];
  if (!(md.length === 2 && md[0][0] === .02512 && md[0][1] === 107.902 && md[1][0] === .0263 && md[1][1] === 106.216 && md[0][0] < c.ev && c.ev < md[1][0])) fail('los dos puntos medidos del agua no son los de EXFOR, o no abrazan la energía del neutrón');
  if (!rel(ATOMO.sigmaNeutron(c, mat('agua')), 107.64, 1e-4)) fail('la sección eficaz del agua no da 107,64 barns:', ATOMO.sigmaNeutron(c, mat('agua')));
  if (!rel(ATOMO.sigmaNeutron(c, mat('plomo')), 11.289, 1e-12) || !rel(ATOMO.sigmaNeutron(c, mat('oro')), 106.4, 1e-12)) fail('la sección eficaz del plomo o del oro no es la suma de lo que dispersa y lo que absorbe'); }
/* Los neutrinos. La fórmula del choque con un núcleo entero, G_F²/(4π)·(ħc)², vale 4,215·10⁻⁴⁵ cm² por unidad de Q_W² y por
   MeV² (lo da así la bibliografía: 0,42·10⁻⁴⁴ cm²); el choque con un electrón que sale de Borexino, 7,84·10⁻⁴⁶ cm². El
   espectro se integra aquí otra vez, con la regla de Simpson y otro paso. Y los datos, tecleados otra vez. */
{ const D = { emax: .423, sin2: .23868, porDia: 134, electrones: 3.307e31, flujo: 5.98e10 };
  for (const [k, v] of Object.entries(D)) if (NEUTRINO[k] !== v) fail('el dato', k, 'de los neutrinos no es el leído');
  if (!rel(ATOMO.sigmaNucleo(0, 1, 1, 0) * 1e4, 4.215e-45, 2e-4)) fail('la fórmula del choque con un núcleo no da 4,215e-45 cm² por MeV²:', ATOMO.sigmaNucleo(0, 1, 1, 0) * 1e4);
  if (!igual(ATOMO.cargaDebil(82, 125.2, .25), 125.2, 1e-9) || !rel(ATOMO.cargaDebil(82, 126, .23868), 126 - (1 - 4 * .23868) * 82, 1e-12)) fail('la carga débil de un núcleo no es N − (1 − 4·sen²θ)·Z');
  if (!rel(NU.sigmaE * 1e4, 7.84e-46, 1e-3)) fail('el choque con un electrón no da 7,84e-46 cm²:', NU.sigmaE * 1e4);
  /* 100 toneladas del líquido de Borexino (C9H12): 3,307·10²⁹ electrones por tonelada */
  { const porGramo = ATOMO.NA * (9 * 6 + 12) / (9 * 12.011 + 12 * 1.008); if (!rel(porGramo * 1e8, NEUTRINO.electrones, 1e-3)) fail('los electrones de 100 toneladas de pseudocumeno no son', NEUTRINO.electrones, ':', porGramo * 1e8); }
  const N = 4000, h = D.emax / N, w = E => { const W = D.emax + ATOMO.ME - E, p = Math.sqrt(Math.max(0, W * W - ATOMO.ME * ATOMO.ME)); return E * E * W * p; };
  let s0 = 0, s1 = 0, s2 = 0; for (let i = 0; i <= N; i++) { const E = i * h, k = (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * w(E); s0 += k; s1 += k * E; s2 += k * E * E; }
  if (!rel(NU.media, s1 / s0, 1e-5) || !rel(NU.e2, s2 / s0, 1e-5)) fail('el espectro de los neutrinos no da lo mismo integrado de otra manera:', NU.media, s1 / s0, NU.e2, s2 / s0);
  if (!rel(NU.media, .2677, 2e-4) || !rel(NU.e2, .07934, 2e-4)) fail('la energía media de los neutrinos no es la del otro programa:', NU.media, NU.e2);
  /* lo que se dice de ellos: solo con electrones, unos 498 años luz de plomo; una Tierra de plomo, 1 de cada 4 760 millones;
     hasta Próxima pasa el 51,5 % */
  const pb = mat('plomo'), q = ATOMO.caminoNu(pb, NU);
  if (!rel(q.soloE / ATOMO.LY, 498, 2e-3)) fail('contando solo los electrones, el camino medio en plomo no son 498 años luz:', q.soloE / ATOMO.LY);
  if (!rel(q.lam / ATOMO.LY, 6.41, 2e-3)) fail('el camino medio de un neutrino en plomo no son 6,41 años luz:', q.lam / ATOMO.LY);
  if (!rel(1 / ATOMO.toca(12742e3, q.lam), 4.76e9, 2e-3)) fail('una Tierra de plomo no toca a 1 neutrino de cada 4 760 millones:', 1 / ATOMO.toca(12742e3, q.lam));
  if (!rel(ATOMO.pasa(4.2465 * ATOMO.LY, q.lam), .515, 2e-3)) fail('el plomo hasta Próxima no deja pasar el 51,5 %:', ATOMO.pasa(4.2465 * ATOMO.LY, q.lam));
  if (!(q.nucleo > 50 * q.electron)) fail('en plomo, el choque con el núcleo entero debería pesar mucho más que el de los electrones');
  for (const c of [cosa('neutrino')]) if (c.tipo !== 'libre' || c.con !== 'nu' || MATERIALES.some(m => c.z[m.id] !== 'calc')) fail('lo de los neutrinos es un cálculo en los tres materiales'); }
/* Lo que tiene carga. Las tablas ESTAR (electrones de 1 MeV: alcance CSDA, g/cm2) y ASTAR (alfas de 5,5 MeV: alcance CSDA,
   alcance proyectado, g/cm2, y el factor entre los dos, que la tabla da aparte), leídas en physics.nist.gov el 30-12-2026 y
   tecleadas aquí otra vez, con la densidad que usa cada tabla, que tiene que ser la de aquí */
const ESTAR = { agua: [4.367e-1, 1.0000], plomo: [7.843e-1, 11.350], oro: [7.762e-1, 19.320] };
const ASTAR = { agua: [4.344e-3, 4.318e-3, .9939], plomo: [1.921e-2, 1.791e-2, .9320], oro: [1.971e-2, 1.812e-2, .9193] };
{ const e = cosa('electron'), a = cosa('alfa');
  if (e.e !== 1 || e.tipo !== 'frena' || e.de !== 'camino' || a.e !== 5.5 || a.Z !== 2 || a.tipo !== 'frena' || a.de !== 'hondura') fail('los electrones son de 1 MeV y su alcance es camino; las alfas, de 5,5 MeV y el suyo es hondura');
  for (const m of MATERIALES) {
    if (e.alcance[m.id] !== ESTAR[m.id][0] || ESTAR[m.id][1] !== m.rho) fail('el alcance de un electrón en', m.id, 'no es el de ESTAR, o la tabla usa otra densidad');
    if (a.csda[m.id] !== ASTAR[m.id][0] || a.alcance[m.id] !== ASTAR[m.id][1]) fail('el alcance de una partícula alfa en', m.id, 'no es el de ASTAR');
    /* el factor de la tabla es el cociente de sus dos alcances, con las cifras que da (cuatro) */
    if (!rel(a.alcance[m.id] / a.csda[m.id], ASTAR[m.id][2], 6e-4)) fail('en', m.id, 'el alcance proyectado entre el CSDA no da el factor de la tabla:', a.alcance[m.id] / a.csda[m.id]);
    if (!rel(ATOMO.alcance(e, m), ESTAR[m.id][0] / m.rho / 100, 1e-12) || !rel(ATOMO.alcance(a, m), ASTAR[m.id][1] / m.rho / 100, 1e-12)) fail('el alcance en metros no sale de g/cm2 entre la densidad, en', m.id);
    if (e.z[m.id] !== 'mod' || a.z[m.id] !== 'ref') fail('cuántos electrones cruzan es un modelo, y lo de las alfas, de referencia');
  }
  if (!same(e.reparto, [0, 1]) || !same(a.reparto, [.97, 1.03]) || e.cero !== 2 || a.cero !== 2) fail('el reparto y el «cero» de lo que tiene carga no son los declarados');
  /* cruza: nada antes de a·R, todo... y la mitad justo en el alcance, en un reparto centrado */
  const R = 2; if (ATOMO.cruza(0, R, [0, 1]) !== 1 || ATOMO.cruza(R, R, [0, 1]) !== 0 || !igual(ATOMO.cruza(.5, R, [0, 1]), .75) || ATOMO.cruza(.96 * R, R, [.97, 1.03]) !== 1 || !igual(ATOMO.cruza(R, R, [.97, 1.03]), .5) || ATOMO.cruza(1.04 * R, R, [.97, 1.03]) !== 0) fail('ATOMO.cruza no reparte como dice'); }
/* Rutherford: con el otro programa, una alfa de 5,486 MeV se acerca a 41,47 fm de un núcleo de oro y la lámina de 0,4 µm
   devuelve 1 de cada 31 300 */
{ if (!rel(ATOMO.acercamiento(2, 79, 5.486) * 1e15, 41.47, 2e-4)) fail('el acercamiento mínimo no es el del otro programa:', ATOMO.acercamiento(2, 79, 5.486) * 1e15);
  if (!rel(1 / ATOMO.rebota(mat('oro'), 4e-7, 2, 79, 5.486), 3.13e4, 2e-3)) fail('la lámina de oro no devuelve 1 de cada 31 300:', 1 / ATOMO.rebota(mat('oro'), 4e-7, 2, 79, 5.486));
  if (LAMINA.m !== 'oro' || LAMINA.g !== 4e-7 || LAMINA.c !== 'alfa' || LAMINA.de !== 20000 || LAMINA.Z !== mat('oro').Ze || LAMINA.ano !== 1909 || LAMINA.grados !== 90) fail('la lámina no es la que cuenta Rutherford: 0,00004 cm de oro y 1 de cada 20 000'); }
const UNO_DE = 1 / ATOMO.rebota(mat('oro'), LAMINA.g, cosa('alfa').Z, LAMINA.Z, cosa('alfa').e);
/* pasar y tocar: suman 1, y lo pequeño no se pierde por restar */
{ for (const x of [1e-3, .5, 1, 7, 40]) if (!igual(ATOMO.pasa(x, 1) + ATOMO.toca(x, 1), 1, 1e-15)) fail('lo que pasa y lo que toca no suman 1 con', x);
  if (!rel(ATOMO.toca(1e-20, 1), 1e-20, 1e-12) || !rel(ATOMO.pasa(100, 1), Math.exp(-100), 1e-12)) fail('lo que toca algo, cuando es poquísimo, se pierde al restar');
  if (!igual(ATOMO.entre([1, 10], [3, 30], 2), 20)) fail('ATOMO.entre no lee la recta'); }
/* «de cada 100», en el paso de antes y en el de después de cada umbral: el grano de la centésima j pasa si j + ½ < 100·p, así
   que con el 99,5 % justo aún se queda uno. Nunca «100» sin serlo ni «0» quedando algo */
{ const d = p => ATOMO.de100(p).join();
  for (const [p, da] of [[1, 'mas,99'], [.999, 'mas,99'], [.99501, 'mas,99'], [.995, 'n,99'], [.98501, 'n,99'], [.985, 'n,98'], [.50501, 'n,51'], [.505, 'n,50'], [.01501, 'n,2'], [.015, 'n,1'], [.00501, 'n,1'], [.005, 'menos,1'], [1e-29, 'menos,1'], [1e-30, 'menos,1'], [9.99e-31, 'cero,0'], [0, 'cero,0']]) if (d(p) !== da) fail('de100(' + p + ') da', d(p), 'y debería dar', da);
  const e = cosa('electron'), m = mat('plomo'), R = ATOMO.alcance(e, m), dice = L => ATOMO.dice(e, m, L, NU).join();
  for (const [L, da] of [[R * .004, 'mas,99'], [R * .006, 'n,99'], [R * .5, 'n,50'], [R * .994, 'n,1'], [R * .996, 'menos,1'], [R, 'menos,1'], [R * 1.999, 'menos,1'], [R * 2.001, 'cero,0']]) if (dice(L) !== da) fail('un electrón con', L / R, 'veces su alcance de plomo da', dice(L), 'y debería dar', da);
  if (ATOMO.dice(cosa('mano'), m, 1e-7, NU).join() !== 'cero,0') fail('la mano no pasa nunca');
  if (ATOMO.NADA !== 1e-30) fail('«nada» es menos de 1 entre 10^30'); }
/* el hidrógeno, exacto: dentro de un radio de Bohr está 1 − 5/e²; los radios que encierran el 50, el 90 y el 99 % son los
   del otro programa; el borde, donde la densidad e^(−2r)/π baja al corte; y la cifra famosa, sin restar */
{ if (!igual(ATOMO.dentro1s(1), 1 - 5 / Math.exp(2), 1e-14)) fail('la nube 1s dentro de un radio de Bohr no es 1 − 5/e²');
  for (const [p, r] of [[.5, 1.3370], [.9, 2.6612], [.99, 4.2030]]) if (!igual(ATOMO.radio1s(p), r, 6e-5)) fail('el radio que encierra el', p, 'no es el del otro programa:', ATOMO.radio1s(p));
  const b = ATOMO.borde1s(1, 1, NUBE.corte);
  if (!igual(Math.exp(-2 * b) / Math.PI, NUBE.corte, 1e-15) || !igual(b, 2.88151, 1e-5)) fail('el borde del hidrógeno no está donde la densidad baja al corte:', b);
  if (!rel(ATOMO.lleno(ATOMO.A0), 4.0105e-15, 1e-4) || !rel(ATOMO.A0 / ATOMO.RP, 62941.1, 1e-6)) fail('la cifra famosa no es la del otro programa:', ATOMO.lleno(ATOMO.A0));
  if (ATOMO.casiTodo(ATOMO.lleno(ATOMO.A0)).join() !== '9999999999996,13') fail('la cifra famosa no es 99,9999999999996:', ATOMO.casiTodo(ATOMO.lleno(ATOMO.A0)).join());
  for (const [x, da] of [[1e-3, '9,1'], [4e-3, '6,1'], [2.5e-7, '99997,5'], [1e-15, '9999999999999,13']]) if (ATOMO.casiTodo(x).join() !== da) fail('casiTodo(' + x + ') da', ATOMO.casiTodo(x).join(), 'y debería dar', da);
  /* el margen del radio del protón no cambia ninguna de las cifras que se dicen */
  for (const s of [-1, 1]) { const ll = Math.pow((ATOMO.RP + s * ATOMO.RP_U) / ATOMO.A0, 3); if (ATOMO.casiTodo(ll).join() !== '9999999999996,13' || pre(1 / ll, 1) !== pre(1 / ATOMO.lleno(ATOMO.A0), 1)) fail('con el margen del radio del protón cambia la cifra famosa'); } }

/* ---------- 2. la tabla de las nubes ---------- */
/* Se rehace entera con atomo-scf.js y tiene que salir, letra a letra, el archivo. Y la cuenta con exclusión da, en los cinco
   átomos cotejados, la energía total de referencia del NIST para esta aproximación («Atomic Reference Data for Electronic
   Structure Calculations», LDA), en hartrees, tecleada aquí */
const t0 = Date.now();
if (GEN.texto(GEN.tabla()) !== read('atomo-nube.js')) fail('atomo-nube.js no es lo que sale de la cuenta: hay que rehacerlo con node atomo-nube-gen.js');
const NIST_LDA = { 2: -2.834836, 6: -37.425749, 10: -128.233481, 11: -161.440060, 26: -1261.093056 };
let peorE = 0;
for (const [Z, e] of Object.entries(NIST_LDA)) {
  const E = SCF.lda(+Z).E; peorE = Math.max(peorE, Math.abs(E - e));
  if (!igual(E, e, 2e-6)) fail('la energía del átomo', Z, 'no es la de referencia del NIST:', E, 'frente a', e);
  if (+Z > 2 && NUBE.atomos[Z].con.e !== e) fail('la tabla no lleva la energía de referencia del átomo', Z);
}
const tNube = (Date.now() - t0) / 1000;
/* el helio, de las dos maneras: el de Hartree es el de Hartree-Fock, −2,86168 hartrees; y un átomo de un electrón y carga Z, −Z²/2 */
if (!igual(NUBE.atomos[2].con.e, -2.86168, 1e-6) || NUBE.atomos[1].con.e !== -.5) fail('la energía del hidrógeno o la del helio no son las de libro');
if (!igual(SCF.sinExclusion(3, 1).E, -4.5, 2e-6)) fail('un solo electrón con un núcleo de carga 3 no da −4,5 hartrees:', SCF.sinExclusion(3, 1).E);
if (NUBE.corte !== 1e-3 || NUBE.K !== 32 || NUBE.hasta !== 26 || NUBE.atomos.length !== 27) fail('la tabla de las nubes no es del hidrógeno al hierro, con el corte de 0,001');
/* lo que la tabla tiene que cumplir, átomo a átomo: los electrones de sus pisos suman Z y ninguno pasa de 2n²; los radios de
   cada piso crecen; cada piso está más lejos que el anterior; sin exclusión la nube es más estrecha (igual con uno y con dos
   electrones) y se estrecha de un átomo al siguiente */
const PM = b => Math.round(b * ATOMO.A0 * 1e12);
for (let z = 1; z <= NUBE.hasta; z++) {
  const a = NUBE.atomos[z], p = a.con.p;
  if (p.reduce((s, q) => s + q[1], 0) !== z || p.some((q, i) => q[0] !== i + 1 || q[1] > 2 * q[0] * q[0] || q[1] < 1)) fail('los pisos del átomo', z, 'no suman sus electrones o no caben');
  for (const q of [...p.map(x => x[2]), a.sin.q]) if (q.length !== NUBE.K || q.some((r, i) => !(r > 0) || (i && r <= q[i - 1]))) fail('los radios de un piso del átomo', z, 'no crecen');
  for (let i = 1; i < p.length; i++) if (!(p[i][2][NUBE.K / 2] > p[i - 1][2][NUBE.K / 2])) fail('en el átomo', z, 'el piso', i + 1, 'no está más lejos que el anterior');
  if (z <= 2 ? a.con.b !== a.sin.b || JSON.stringify(p[0][2]) !== JSON.stringify(a.sin.q) : !(a.sin.b < a.con.b)) fail('el átomo', z, z <= 2 ? 'debería ser el mismo sin exclusión' : 'debería ser más estrecho sin exclusión');
  if (z > 1 && !(PM(a.sin.b) < PM(NUBE.atomos[z - 1].sin.b))) fail('sin exclusión, el átomo', z, 'no se enseña más estrecho que el anterior');
  /* el borde queda fuera de casi toda la nube: dentro, más de nueve décimas */
  if (!(ATOMO.dentroDe(a.sin.q, a.sin.b) > .9)) fail('el borde del átomo', z, 'sin exclusión deja fuera demasiada nube');
}
if (PM(NUBE.atomos[1].con.b) !== 152 || !igual(NUBE.atomos[1].con.b, ATOMO.borde1s(1, 1, NUBE.corte), 5e-5)) fail('el borde del hidrógeno no son 152 pm');
/* leer la tabla: el radio de cada parte y la parte de cada radio se deshacen, y los radios de la tabla son los de sus partes */
{ const q = NUBE.atomos[1].sin.q; let peor = 0;
  for (let j = 0; j < NUBE.K; j++) { if (!igual(ATOMO.radioDe(q, (j + .5) / NUBE.K), q[j], 1e-12)) fail('ATOMO.radioDe no devuelve el radio', j, 'de la tabla'); peor = Math.max(peor, Math.abs(ATOMO.dentro1s(q[j]) - (j + .5) / NUBE.K)); }
  if (peor > 3e-4) fail('los radios del hidrógeno no parten su nube en partes iguales:', peor);
  for (const u of [.02, .3, .77, .98]) if (!igual(ATOMO.dentroDe(q, ATOMO.radioDe(q, u)), u, 1e-9)) fail('ATOMO.dentroDe no deshace ATOMO.radioDe en', u);
  /* y entre dos radios de la tabla, la recta se aparta poco de la nube exacta */
  let peorU = 0; for (let i = 1; i < 400; i++) { const u = i / 400; peorU = Math.max(peorU, Math.abs(ATOMO.dentro1s(ATOMO.radioDe(q, u)) - u)); }
  if (peorU > .012) fail('leer la tabla entre dos radios se aparta de la nube exacta del hidrógeno:', peorU); }
const FUERA_H = 1 - ATOMO.dentro1s(NUBE.atomos[1].con.b);

/* ---------- 3. el mando del grosor ---------- */
/* Las casillas: diez por cada potencia de diez, de 0,1 µm a 8·10^15 m, y 21 en años luz hasta 100; crecen siempre; cada hito
   tiene la suya y solo una, con su grosor justo, y las de al lado siguen siendo las de la serie; y cada casilla tiene su
   enlace, que vuelve a ella y solo a ella */
{ const L = GR.L, n = (MURO.hasta - MURO.desde + 1) * MURO.serie.length + 2 * MURO.serie.length + 1;
  if (L.length !== n || n !== 251) fail('el mando del grosor debería tener 251 casillas y tiene', L.length);
  if (L.some((x, i) => i && !(x > L[i - 1] * 1.02))) fail('los grosores del mando no crecen de una casilla a la siguiente');
  if (L[0] !== 1e-7 || !rel(L[KMAX], 100 * ATOMO.LY, 1e-12)) fail('el mando del grosor no va de 0,1 µm a 100 años luz');
  if (!same(Object.keys(GR.de), MURO.hitos) || !same(MURO.hitos, ['tierra', 'proxima'])) fail('los hitos del mando no son la Tierra y Próxima');
  const sinHitos = ATOMO.casillas(MURO, []).L, T_M = VECINAS.tierra, P_M = 1000 / VECINAS.proxima.plx * ATOMO.PC;
  if (L[GR.de.tierra] !== T_M || L[GR.de.proxima] !== P_M) fail('la casilla de un hito no da su grosor justo');
  for (let k = 0; k <= KMAX; k++) if (k !== GR.de.tierra && k !== GR.de.proxima && L[k] !== sinHitos[k]) fail('un hito ha movido una casilla que no es la suya:', k);
  if (L.filter(x => x === T_M).length !== 1 || L.filter(x => x === P_M).length !== 1) fail('un hito tiene más de una casilla');
  /* los hitos son los de sus exposiciones: 12 742 km (el diámetro medio de la Tierra) y 4,2465 años luz */
  if (T_M !== 12742e3 || (P_M / ATOMO.LY).toFixed(4) !== '4.2465') fail('los hitos ya no son 12 742 km y 4,2465 años luz:', T_M, P_M / ATOMO.LY);
  const claves = L.map(ATOMO.clave);
  if (new Set(claves).size !== claves.length || claves.some(c => !/^\d(\.\d{1,4})?e-?\d{1,2}$/.test(c))) fail('dos casillas del mando comparten enlace, o uno no es un número corto');
  claves.forEach((c, k) => { if (ATOMO.casilla(Number(c), L) !== k) fail('el enlace de la casilla', k, 'no vuelve a ella:', c); });
  /* las escenas que nombran un grosor lo tienen en una casilla, justo */
  for (const o of [INICIAL, LAMINA, ...CASOS, ...RECORRIDO]) if ('g' in o && !rel(L[ATOMO.casilla(o.g, L)], o.g, 1e-12)) fail('el grosor', o.g, 'de', o.id || 'la escena de partida', 'no es una casilla del mando');
  if (ATOMO.clave(.1) !== '1e-1' || ATOMO.clave(12742e3) !== '1.2742e7' || ATOMO.clave(4e-7) !== '4e-7') fail('ATOMO.clave no escribe un grosor como se espera'); }

/* ---------- 4. datos ---------- */
const idOk = s => typeof s === 'string' && /^[a-z][a-z0-9]*$/.test(s);
if (!same(VISTAS, ['muro', 'pisos'])) fail('las vistas deben ser muro y pisos');
if (GRANOS !== 100) fail('cada calle lleva 100 granos: lo que se dice «de cada 100» son ellos');
if (!same(COSAS.map(c => c.id), ['neutrino', 'neutron', 'rayosx', 'electron', 'alfa', 'mano'])) fail('las calles no son las seis declaradas');
for (const c of COSAS) {
  if (!['libre', 'frena', 'mano'].includes(c.tipo) || !/^#[0-9a-f]{6}$/.test(c.tinte)) fail('la calle', c.id, 'no tiene tipo o color válidos');
  if (!c.z || MATERIALES.some(m => !CERTEZAS.includes(c.z[m.id]))) fail('la calle', c.id, 'no dice su nivel de certeza en cada material');
  if (c.tipo === 'frena' && MATERIALES.some(m => !(c.alcance[m.id] > 0))) fail('la calle', c.id, 'no tiene alcance en cada material');
}
for (const m of MATERIALES) if (!idOk(m.id) || !/^\d+,\d+,\d+$/.test(m.tinte)) fail('el material', m.id, 'no tiene id o color válidos');
if (!same(CERTEZAS, ['mat', 'med', 'ref', 'calc', 'mod', 'conv', 'eje'])) fail('los niveles de certeza no son los siete declarados');
if (!same(Object.keys(INICIAL), ['m', 'g', 'c', 'z', 'sin']) || !mat(INICIAL.m).id || !cosa(INICIAL.c).id || !(INICIAL.z >= 1 && INICIAL.z <= NUBE.hasta) || typeof INICIAL.sin !== 'boolean') fail('la escena de partida no está en los mandos');
const casoIds = new Set(), notaIds = new Set(), pasoIds = new Set();
for (const k of CASOS) {
  if (!idOk(k.id) || casoIds.has(k.id)) fail('ejemplo repetido o con id no válido:', k.id); casoIds.add(k.id);
  if (!mat(k.m).id || !cosa(k.c).id || ('hito' in k ? !(k.hito in GR.de) || 'g' in k : !(k.g > 0))) fail('el ejemplo', k.id, 'no está en los mandos');
  if (CASOS.some(q => q !== k && q.m === k.m && kDe(q) === kDe(k) && q.c === k.c)) fail('dos ejemplos con los mismos mandos:', k.id);
}
if (!CASOS.some(k => k.m === INICIAL.m && kDe(k) === K0 && k.c === INICIAL.c)) fail('la escena de partida de la sala 1 debería ser uno de los ejemplos');
if (!CASOS.some(k => k.m === LAMINA.m && k.g === LAMINA.g && k.c === LAMINA.c)) fail('la lámina de oro debería ser uno de los ejemplos');
/* los seis ejemplos, tecleados otra vez, y lo que cada uno está para enseñar */
{ const DEBEN = { muro: ['plomo', .1, 'neutron'], delantal: ['plomo', 5e-4, 'rayosx'], tu: ['agua', .2, 'rayosx'], lamina: ['oro', 4e-7, 'alfa'], tierra: ['plomo', 'tierra', 'neutrino'], proxima: ['plomo', 'proxima', 'neutrino'] };
  if (!same(CASOS.map(k => k.id), Object.keys(DEBEN))) fail('los ejemplos de la sala 1 no son los seis que se teclearon');
  for (const k of CASOS) { const d = DEBEN[k.id] || []; if (k.m !== d[0] || ('hito' in k ? k.hito : k.g) !== d[1] || k.c !== d[2]) fail('el ejemplo', k.id, 'no es el que se tecleó'); } }
if (!same(PISOS.marcasZ, [1, 10, 18, 26]) || PISOS.tintes.length < Math.max(...NUBE.atomos.slice(1).map(a => a.con.p.length)) || PISOS.puntos.some(n => !(n >= 500 && n <= 4000)) || !(PISOS.regla > 0) || !(PISOS.marcaR > 0)) fail('los datos del dibujo de la sala 2 no valen');
if (ELECTRON.cota !== 2.8e-19) fail('la cota del tamaño del electrón no es la leída (2,8e-19 m)');
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('nota repetida o con id no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
/* cada nivel lo usa alguien: una nota, una calle o, en la sala 2, el borde de una nube (exacto, cálculo o modelo) */
/* el nivel de cada calle en cada material, tecleado: los neutrones lentos están medidos en agua (la medida de 1968) y salen de una tabla de referencia en plomo y en oro; los rayos X, de su tabla */
{ const NIVELES = { neutron: { agua: 'med', plomo: 'ref', oro: 'ref' }, rayosx: { agua: 'ref', plomo: 'ref', oro: 'ref' }, mano: { agua: 'mod', plomo: 'mod', oro: 'mod' } };
  for (const id of Object.keys(NIVELES)) { const c = COSAS.find(x => x.id === id); if (!c || JSON.stringify(c.z) !== JSON.stringify(NIVELES[id])) fail('la calle', id, 'no lleva el nivel de certeza de su fuente en cada material:', JSON.stringify(c && c.z)); } }
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z) && !COSAS.some(c => c.z && Object.values(c.z).includes(z)) && !['mat', 'calc', 'mod'].includes(z)) fail('nada usa el nivel de certeza', z);
const SUYO = { muro: ['m', 'c'], pisos: ['z', 'sin'] };
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) { fail('vista desconocida en la parada', p.id); continue; }
  /* cada parada dice toda la escena de su sala, y nada de la otra: así da lo mismo llegar hacia delante que hacia atrás */
  const claves = p.vista === 'muro' ? ['id', 'vista', 'm', 'hito' in p ? 'hito' : 'g', 'c'] : ['id', 'vista', 'z', 'sin'];
  if (!same(Object.keys(p), claves)) fail('la parada', p.id, 'debe fijar todo lo de su sala y nada más');
  if (p.vista === 'muro' ? !(mat(p.m).id && cosa(p.c).id && ('hito' in p ? p.hito in GR.de : p.g > 0)) : !(Number.isInteger(p.z) && p.z >= 1 && p.z <= NUBE.hasta && typeof p.sin === 'boolean')) fail('la parada', p.id, 'no está en los mandos');
}
if (RECORRIDO[0].vista !== VISTAS[0] || !VISTAS.every(v => RECORRIDO.some(p => p.vista === v))) fail('el recorrido debe empezar en la sala 1 y pasar por las dos');
/* las cifras de las notas que salen de la cuenta, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
const lam = (c, m) => ATOMO.camino(cosa(c), mat(m), NU);
exige('pasar', [GRANOS, 99, 0, 1, -Math.log10(ATOMO.NADA)]);
exige('materiales', [...MATERIALES.map(m => m.rho), ...MATERIALES.map(m => r2(ATOMO.hueco(m) * 1e9))]);
exige('neutrinos', [r2(NEUTRINO.emax), pre(lam('neutrino', 'plomo') / ATOMO.LY, 2)]);
exige('medido', [pre(ATOMO.caminoNu(mat('plomo'), NU).soloE / ATOMO.LY, 1), MEDIDO.coherent.ano, MEDIDO.coherent.de, MEDIDO.coherent.a, MEDIDO.conus.ano, ...MEDIDO.conus.contados, ...MEDIDO.conus.esperados, MEDIDO.sol.ano]);
/* lo que falta por medir: el golpe a un núcleo de plomo, «menos de» los eV que se dicen y más de la mitad; y lo que cambia el
   camino si el choque con el núcleo cambia un tanto por ciento: casi lo mismo, porque el choque con electrones es una parte pequeña */
{ const pb = mat('plomo'), golpe = ATOMO.retroceso(NEUTRINO.emax, ATOMO.masa(pb)), q = ATOMO.caminoNu(pb, NU), parteE = q.electron / (q.nucleo + q.electron);
  exige('falta', [Math.ceil(golpe), MEDIDO.si]);
  if (!(golpe > 1 && golpe < 2) || !igual(golpe, 1.854, 2e-3)) fail('el retroceso de un núcleo de plomo con un neutrino de', NEUTRINO.emax, 'MeV debería ser de 1,854 eV (2E²/M, hecho a mano) y sale', golpe);
  if (!igual(ATOMO.UMA, 931.494, 1e-3)) fail('la unidad de masa atómica debería valer 931,494 MeV y sale', ATOMO.UMA);
  if (!(parteE > .005 && parteE < .03)) fail('la nota dice que el choque con los núcleos es casi toda la cuenta, y el de los electrones es', parteE);
  for (const s of [1 + MEDIDO.si / 100, 1 - MEDIDO.si / 100]) { const cambia = Math.abs(1 / (q.nucleo * s + q.electron) / (1 / (q.nucleo + q.electron)) - 1) * 100; if (!(cambia > MEDIDO.si * .85 && cambia < MEDIDO.si * 1.15)) fail('con el choque con el núcleo un', MEDIDO.si, '% distinto, el camino debería cambiar casi lo mismo, y cambia un', cambia, '%'); }
  const c = MEDIDO.conus; if (Math.abs(c.contados[0] - c.esperados[0]) > Math.hypot(c.contados[1], c.esperados[1])) fail('la nota dice que lo contado por CONUS+ y lo esperado coinciden, y se apartan más que sus márgenes'); }
exige('neutrones', [cosa('neutron').v, r1(ATOMO.sigmaNeutron(cosa('neutron'), mat('agua'))), pre(lam('neutron', 'plomo') * 100, 2), pre(lam('neutron', 'oro') * 1e3, 2), pre(lam('neutron', 'agua') * 1e3, 2)]);
exige('rayosx', [cosa('rayosx').kev, pre(lam('rayosx', 'agua') * 100, 2), pre(lam('rayosx', 'plomo') * 1e3, 2), pre(lam('rayosx', 'oro') * 1e3, 2)]);
exige('cargadas', [cosa('electron').e, ...MATERIALES.map(m => pre(lam('electron', m.id) * 1e3, 2)), cosa('alfa').e, ...MATERIALES.map(m => pre(lam('alfa', m.id) * 1e6, 2)), Math.round((cosa('alfa').reparto[1] - 1) * 100), 0, 1]);
exige('lamina', [LAMINA.ano, LAMINA.g * 1e6, LAMINA.de, LAMINA.grados, pre(UNO_DE, 2)]);
exige('ejemplos', [CASOS.length, CASOS.filter(k => 'hito' in k).length]);
exige('famosa', [pre(ATOMO.lleno(ATOMO.A0) * 1e15, 1), 1e15, PM(NUBE.atomos[1].con.b), pre(1 / ATOMO.lleno(NUBE.atomos[1].con.b * ATOMO.A0), 1)]);
exige('borde', [NUBE.corte, Math.round(FUERA_H * 100)]);
exige('cuenta', [Object.keys(NIST_LDA).length, NUBE.hasta]);
exige('sin', [PM(NUBE.atomos[26].con.b), PM(NUBE.atomos[26].sin.b)]);
exige('electron', [ELECTRON.cota * 1e15, pre(ATOMO.RP / ELECTRON.cota, 1), r2(ATOMO.RP * 1e15), Math.round(ATOMO.MPME)]);
/* el doble del alcance es lo que dice la nota («desde el doble»), y lo que se cruza en el agua y el plomo se parece («0,31 nm de lado en el agua y en el plomo») */
if (r2(ATOMO.hueco(mat('agua')) * 1e9) !== r2(ATOMO.hueco(mat('plomo')) * 1e9)) fail('la nota de los materiales da un mismo lado para el agua y el plomo, y ya no coinciden');
if (!(pre(UNO_DE, 2) > LAMINA.de && pre(UNO_DE, 2) < 2 * LAMINA.de)) fail('la nota de la lámina dice que la fórmula da el mismo orden que la medida, y ya no');

/* ---------- 5. plantilla y lógica: qué textos piden ---------- */
const tpl = read('atomo-template.html'), app = read('atomo-app.js'), css = read('atomo-styles.css');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'NUBE', 'PARTES', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const orden = ['BASE', 'TEXTOS', 'FIS', 'NUBE', 'PARTES', 'DATA', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((x, i) => i && x < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, FIS, NUBE, PARTES, DATA y APP en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const e of ['escalas', 'elementos', 'mirada']) if (tpl.split('{{EXPO:' + e + '}}').length !== 2) fail('la ayuda debe enlazar una vez con la exposición de la que lee datos:', e);
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('atomo-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['atomo-app.js', app], ['atomo-fis.js', read('atomo-fis.js')], ['atomo-data.js', read('atomo-data.js')], ['atomo-nube.js', read('atomo-nube.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en atomo-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* Ningún texto a la vista en la plantilla: quitados los comentarios, las etiquetas y los marcadores, no quedan más letras que
   los nombres de las teclas (<kbd>), que son los mismos en todos los idiomas */
for (const m of tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '').replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
/* Lo que se pulsa y no lleva letras dice su nombre en aria-label; lo mismo un mando sin etiqueta y una ventana */
for (const m of tpl.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!/\{\{t:[^{}]+\}\}/.test(m[2]) && !/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un botón sin letras y sin nombre (aria-label):', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<input\b([^>]*)>/g)) { const id = (/\sid="([^"]+)"/.exec(m[1]) || [])[1]; if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1]) && !(id && tpl.includes('<label for="' + id + '">'))) fail('la plantilla tiene un mando sin nombre:', m[0].slice(0, 80)); }
for (const m of tpl.matchAll(/<dialog\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene una ventana sin nombre (aria-label):', m[0].slice(0, 80));
/* un grupo en el que se elige uno (el material) no es un interruptor: el interruptor lleva su clase y su estado */
if (!/<div class="seg" id="mats" role="group" aria-label="\{\{t:[^{}]+\}\}">/.test(tpl) || !/<button class="[^"]*conmuta[^"]*" id="b-sin"[^>]*aria-pressed="false"/.test(tpl)) fail('la plantilla debe distinguir el grupo de materiales del interruptor de la exclusión');
/* Ni en la lógica: ninguna cadena suya lleva dos palabras seguidas (lo que no es texto, sino una lista de tipografías, un
   selector o HTML con sus marcas, se reconoce por lo que es), ni un «%», un «°» o una coma decimal */
{ const cadenas = [...app.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (cadenas.length < 200) fail('la comprobación ya no encuentra las cadenas de atomo-app.js:', cadenas.length);
  for (const c of cadenas) {
    const limpia = c.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ''), tecnica = c === 'use strict' || /sans-serif/.test(c) || /^[#.][\w-]/.test(c) || /^\(prefers-/.test(c);
    if (!tecnica && /\p{L}{2,} \p{L}{2,}/u.test(limpia)) fail('atomo-app.js lleva un texto a la vista, que va en atomo-textos.<idioma>.js:', c);
    if (/%|°|\d,\d/.test(c.replace(/rgba?\([^)]*\)/g, ''))) fail('atomo-app.js escribe una unidad o un decimal a mano, que es cosa de base-fmt.js:', c);
  } }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla; la cifra que hay junto a un mando es un
   <output>, que va oculto a la voz; y lo que se esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca atomo-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('atomo-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 2 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.length !== 2) fail('la plantilla debe tener los dos mandos deslizantes:', mandos.length);
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* la memoria, siempre dentro de try/catch. Y un peso de letra que solo usa el dibujo llega cuando ya está pintado */
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('atomo-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('atomo-app.js debe volver a pintar cuando llega una tipografía'); }
/* Los signos que no trae una de las dos tipografías no se escriben en el lienzo ni en ningún texto. El azar lleva semilla.
   Y el lienzo se borra una vez por fotograma */
const SIN_LETRA = /[³²→←≈±½]/;
if (SIN_LETRA.test(app.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('atomo-app.js escribe un signo que no trae una de las dos tipografías');
if (/Math\.random/.test(app) || !/BASEAZAR\.azar\(/.test(app)) fail('atomo-app.js no debe tirar dados sin semilla: el sitio de cada grano y de cada punto sale de base-azar.js');
if ((app.match(/ctx\.clearRect\(/g) || []).length !== 1) fail('atomo-app.js debe borrar el lienzo una sola vez por fotograma');
/* la lectura tiene el alto fijo en todas las disposiciones: si no, mover un mando cambiaría el tamaño del dibujo */
for (const regla of ['.lectura', '.ap1 .lectura', '.ap2 .lectura', '.ap3 .lectura', '.low .lectura']) {
  const cuerpo = css.split('\n').map(l => l.trim()).filter(l => l.startsWith(regla + '{')).map(l => l.slice(regla.length));
  if (!cuerpo.length || cuerpo.some(c => !/[{;]height:\d+(\.\d+)?(px|em)/.test(c))) fail('atomo-styles.css: la regla', regla, 'debe dar a la lectura un alto fijo');
}
/* las clases del apriete de la lógica son las de los estilos */
{ const cl = [...((/const APRIETO = (\[\[.*\]\]);/.exec(app) || [])[1] || '').matchAll(/'(ap\d)'/g)].map(m => m[1]); if (cl.length < 3 || cl.some(c => !css.includes('.' + c + ' '))) fail('las clases del apriete de atomo-app.js no están en atomo-styles.css:', cl.join()); }

/* ---------- 6. enlaces ---------- */
/* Lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador */
const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0];
const cuentas = [...app.matchAll(/\/\* <cuentas> \*\/([\s\S]*?)\/\* <\/cuentas> \*\//g)].map(m => m[1]).join('\n');
if (cuentas.length < 4000) fail('atomo-app.js: no se encuentran los bloques de las cuentas');
const fuentes = lang => [read('atomo-fis.js'), read('atomo-nube.js'), PARTES.partes(lang), read('atomo-data.js')].join('\n;');
{ const enlace = (/\/\* <enlace> \*\/([\s\S]*?)\/\* <\/enlace> \*\//.exec(app) || ['', ''])[1], c = vm.createContext({});
  if (!/const o = Object\.create\(null\)/.test(enlace) || /=\s*\{\s*\}/.test(enlace)) fail('el bloque del enlace debe leer la dirección en un mapa sin prototipo, Object.create(null)');
  let Y = null;
  try {
    vm.runInContext(fuentes('es') + linea('clamp') + linea('GR') + '\nconst S = { vista: VISTAS[0], m: INICIAL.m, k: 0, c: INICIAL.c, z: INICIAL.z, sin: INICIAL.sin };' + enlace
      + '\nS.k = K0; this.Y = { S, abre: (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); } };', c);
    Y = c.Y;
  } catch (e) { fail('atomo-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); }
  if (Y && !enlace.trim()) fail('atomo-app.js: no se encuentra el bloque que lee y escribe el enlace');
  if (Y && enlace.trim()) {
    const { S, abre } = Y, hT = ATOMO.clave(GR.L[GR.de.tierra]), hP = ATOMO.clave(GR.L[GR.de.proxima]), hFin = ATOMO.clave(GR.L[KMAX]);
    const IGUALES = ['muro', 'muro&m=oro', 'muro&m=agua&g=2e-1&c=rayosx', 'muro&m=oro&g=4e-7&c=alfa', 'muro&g=' + hT + '&c=neutrino', 'muro&g=' + hP + '&c=neutrino', 'muro&c=mano', 'muro&g=1e-7', 'muro&g=' + hFin, 'muro&g=1.25e-3', 'pisos', 'pisos&z=26&sin=1', 'pisos&z=1', 'pisos&sin=1'];
    const CAMBIAN = { 'muro&m=plomo': 'muro', 'muro&g=1e-1': 'muro', 'muro&g=0.1': 'muro', 'muro&c=neutron': 'muro', 'muro&m=hierro': 'muro', 'muro&c=foton': 'muro', 'muro&g=0': 'muro&g=1e-7', 'muro&g=1e30': 'muro&g=' + hFin, 'muro&g=-1': 'muro', 'muro&g=grueso': 'muro', 'muro&g=': 'muro', 'muro&g': 'muro',
      'muro&g=1e-999': 'muro', 'muro&g=0.21': 'muro&g=2e-1', 'muro&g=1.3e7': 'muro&g=' + hT, 'muro&g=12742000': 'muro&g=' + hT, 'muro&g=4e16': 'muro&g=' + hP, 'muro&z=26&sin=1': 'muro', 'muro&m=oro&m=agua': 'muro&m=agua', 'muro&c=alfa&m=oro': 'muro&m=oro&c=alfa',
      'muro&__proto__=1&constructor=2': 'muro', 'muro&m=constructor': 'muro', 'muro&c=__proto__': 'muro', 'muro&g=constructor': 'muro', 'pisos&m=oro&c=alfa&g=4e-7': 'pisos', 'pisos&z=11': 'pisos', 'pisos&z=0': 'pisos&z=1', 'pisos&z=99': 'pisos&z=26', 'pisos&z=5.4': 'pisos&z=5',
      'pisos&z=hierro': 'pisos', 'pisos&z=': 'pisos', 'pisos&z=-3': 'pisos', 'pisos&sin=0': 'pisos', 'pisos&sin=true': 'pisos', 'pisos&sin=1&z=26': 'pisos&z=26&sin=1', 'pisos&z=constructor': 'pisos', 'pisos&z=26&z=2': 'pisos&z=2' };
    for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
    for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', 'toString', '&m=oro', 'Muro']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
    for (const h of ['muro&m=oro&g=4e-7&c=alfa&z=26&sin=1', 'pisos&m=agua&c=mano&z=2', 'pisos&c=alfa&sin=1']) if (abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', abre(h, true));
    /* cada una de las dos por su lado: lo que llega de la otra sala no se queda esperando en ella, y lo que hay en ella no sale en la dirección */
    for (const [h, da] of [['pisos&m=oro&c=alfa', 'pisos'], ['muro&z=26&sin=1', 'muro']]) if (abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la otra sala sin que se vea:', abre(h, false, true));
    for (const [h, da] of [['muro&m=oro&c=alfa&z=26&sin=1', 'muro&m=oro&c=alfa'], ['pisos&m=oro&z=26', 'pisos&z=26']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo de la otra sala:', abre(h, true, false));
    /* cada casilla de cada mando tiene su enlace, que vuelve a ella */
    for (let k = 0; k <= KMAX; k++) { const h = 'muro' + (k === K0 ? '' : '&g=' + ATOMO.clave(GR.L[k])); if (abre(h) !== h || S.k !== k) { fail('el grosor de la casilla', k, 'no tiene un enlace que vuelva a ella:', h, abre(h)); break; } }
    for (let z = 1; z <= NUBE.hasta; z++) for (const sin of [false, true]) { const h = 'pisos' + (z === INICIAL.z ? '' : '&z=' + z) + (sin ? '&sin=1' : ''); if (abre(h) !== h || S.z !== z || S.sin !== sin) fail('el átomo', z, 'no tiene un enlace que vuelva a él:', h); }
    for (const m of MATERIALES) for (const q of COSAS) { const h = 'muro' + (m.id === INICIAL.m ? '' : '&m=' + m.id) + (q.id === INICIAL.c ? '' : '&c=' + q.id); if (abre(h) !== h) fail('el muro de', m.id, 'con', q.id, 'no tiene un enlace que vuelva a él'); }
    /* y las paradas del recorrido y los ejemplos son escenas que el enlace sabe decir */
    for (const p of [...RECORRIDO, ...CASOS.map(k => ({ ...k, vista: 'muro' }))]) {
      const h = p.vista === 'muro' ? 'muro' + (p.m === INICIAL.m ? '' : '&m=' + p.m) + (kDe(p) === K0 ? '' : '&g=' + ATOMO.clave(GR.L[kDe(p)])) + (p.c === INICIAL.c ? '' : '&c=' + p.c) : 'pisos' + (p.z === INICIAL.z ? '' : '&z=' + p.z) + (p.sin ? '&sin=1' : '');
      if (abre(h) !== h) fail('la parada o el ejemplo', p.id, 'no tiene un enlace que vuelva a él:', h, abre(h));
    }
  }
}
/* y las notas del sitio aceptan los enlaces que escribe atomo-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.atomo;
  if (!EX) fail('falta la entrada de la exposición en notas/notas-data.js (EXPOS.atomo)');
  else {
    const d = NOTASLIB.expo('atomo');
    for (const h of ['muro', 'pisos', 'muro&m=oro&g=4e-7&c=alfa', 'muro&g=1.2742e7&c=neutrino', 'muro&g=' + ATOMO.clave(GR.L[GR.de.proxima]) + '&c=neutrino', 'muro&c=mano', 'muro&m=agua&g=2e-1&c=rayosx', 'pisos&z=26&sin=1', 'pisos&z=1', 'pisos&sin=1']) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of ['', 'atomo', 'muro&m=hierro', 'muro&g=0.1', 'muro&g=1.3e7', 'muro&g=', 'muro&g', 'muro&g=1e30', 'muro&c=foton', 'muro&z=26', 'muro&sin=1', 'pisos&m=oro', 'pisos&g=1e-1', 'pisos&z=0', 'pisos&z=27', 'pisos&z=5.4', 'pisos&z=05', 'pisos&sin=0', 'pisos&sin=true', 'pisos&z=constructor', 'muro&__proto__=1', 'muro&m=oro&m=agua', 'muro&m=constructor']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
}

/* ---------- 7. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(leerBase('base-fmt.js') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^atomo-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta atomo-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de la cuenta, como las dice la página */
const paso = id => RECORRIDO.find(p => p.id === id) || {}, Lde = p => GR.L[kDe(p)];
const dicePaso = (id, c) => { const p = paso(id); return ATOMO.dice(cosa(c || p.c), mat(p.m), Lde(p), NU); };
const tocaUno = id => { const p = paso(id); return pre(1 / ATOMO.toca(Lde(p), lam(p.c, p.m)), 2); };
const at = z => NUBE.atomos[z];
const DEBE = {
  'ui «descripcion»': [INICIAL.g * 100, ATOMO.dice(cosa(INICIAL.c), mat(INICIAL.m), INICIAL.g, NU)[1], GRANOS],
  'ui «escena.muro»': [COSAS.length, GRANOS],
  'ui «ayuda.muro»': [COSAS.length, GRANOS],
  'ui «ayuda.pasar»': [99, 0, 1, -Math.log10(ATOMO.NADA)],
  'ui «cv.pasan2»': [GRANOS], 'ui «cv.pasan2.c»': [GRANOS],
  'cosas.neutrino.s': [r2(NEUTRINO.emax)], 'cosas.neutron.s': [cosa('neutron').v], 'cosas.rayosx.s': [cosa('rayosx').kev], 'cosas.electron.s': [cosa('electron').e], 'cosas.alfa.s': [cosa('alfa').e],
  'pasos.muro.n': [paso('muro').g * 100],
  'pasos.muro.d': [COSAS.length, GRANOS, dicePaso('muro')[1]],
  'pasos.delantal.d': [mat('plomo').Ze, dicePaso('delantal')[1], GRANOS, dicePaso('delantal', 'neutron')[1]],
  'pasos.tu.d': [paso('tu').g * 100, dicePaso('tu')[1], GRANOS],
  'pasos.lamina.d': [LAMINA.g * 1e9, pre(LAMINA.g / ATOMO.hueco(mat('oro')), 2), LAMINA.de, LAMINA.grados, LAMINA.ano, 1911],
  'pasos.neutrino.d': [paso('neutrino').g * 100, tocaUno('neutrino')],
  'pasos.tierra.d': [VECINAS.tierra / 1e3, tocaUno('tierra')],
  'pasos.proxima.d': [Number((Lde(paso('proxima')) / ATOMO.LY).toFixed(4)), dicePaso('proxima')[1], GRANOS],
  'pasos.hidrogeno.d': [PM(at(1).con.b)],
  'pasos.pisos.d': [paso('pisos').z, ...at(paso('pisos').z).con.p.slice(0, 2).map(p => p[1])],
  'pasos.sin.d': [paso('sin').z, PM(at(paso('sin').z).sin.b), pre(PM(at(paso('sin').z).con.b) / PM(at(paso('sin').z).sin.b), 2)],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* y lo que las paradas afirman con palabras */
{ const tipo = (id, c) => dicePaso(id, c)[0];
  if (tipo('muro') !== 'n' || tipo('delantal') !== 'n' || tipo('delantal', 'neutron') !== 'n' || !(dicePaso('delantal', 'neutron')[1] >= 95)) fail('paradas «muro» y «delantal»: debe pasar una parte, y casi todos los neutrones con medio milímetro');
  if (tipo('tu') !== 'n' || tipo('tu', 'neutrino') !== 'mas') fail('parada «tu»: debe pasar una parte de los rayos X y casi todos los neutrinos');
  if (tipo('lamina') !== 'mas' || tipo('neutrino') !== 'mas' || tipo('tierra') !== 'mas') fail('paradas «lamina», «neutrino» y «tierra»: debe pasar más de 99 de cada 100');
  { const p = ATOMO.pasa(Lde(paso('proxima')), lam('neutrino', 'plomo')); if (!(p > .45 && p < .55)) fail('parada «proxima»: el muro hasta Próxima debería parar a la mitad, más o menos:', p); }
  if (tipo('mano') !== 'cero' || paso('mano').c !== 'mano' || paso('mano').m !== paso('muro').m || paso('mano').g !== paso('muro').g) fail('parada «mano»: es el muro de la primera parada, y la mano no pasa');
  if (paso('hidrogeno').z !== 1 || paso('hidrogeno').sin) fail('parada «hidrogeno»: es el átomo de un electrón, con exclusión');
  if (JSON.stringify(at(paso('pisos').z).con.p.map(p => p[1])) !== '[2,8,1]' || paso('pisos').sin) fail('parada «pisos»: el sodio tiene 2, 8 y 1 electrones en sus tres pisos');
  if (!(paso('sin').sin && paso('sin').z === NUBE.hasta && paso('mesa').z === paso('sin').z && !paso('mesa').sin)) fail('paradas «sin» y «mesa»: el hierro, sin exclusión y con ella');
  if (!(paso('helio').sin && paso('helio').z === 2 && at(2).con.b === at(2).sin.b)) fail('parada «helio»: el helio no cambia al quitar la exclusión'); }
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const pm = x => F.withUnit(F.fixed(x, 0), 'pm'), z = T.nivel.calc, n = x => F.fixed(x, 0), g = F.withUnit(F.auto(10), 'cm'), u = F.withWord(3.2e8, T.ui['u.atomos']), um = F.withWord(6.4e8, T.ui['u.moleculas']), k = F.fmtCount(6.1e17), lamTxt = F.withUnit(F.auto(2.7), 'cm');
  const N = T.cosas.neutron.n, E = T.cosas.electron.n, Na = 'Na', Pb = T.mats.plomo.en, Ag = T.mats.agua.en;
  return {
    paso: [[3, 13]], lista: [[[n(2), n(8), n(1)]], [[n(2)]]], oZ: [[Na, n(11)]],
    cvMas: [[n(99)]], cvMenos: [[n(1)]], cvMuro: [[T.mats.plomo.n, g, u, false], [T.mats.agua.n, g, um, true]], cvMuroM: [[T.mats.plomo.n, g, u, false], [T.mats.agua.n, g, um, true]], cvMuroC: [[T.mats.plomo.n, g]],
    cvPiso: [[n(3), n(1)]], cvBorde: [[pm(152), true], [pm(223), false]], cvCon: [[pm(236)]],
    libreMas: [[N, k, z]], libreMasB: [[N, k, z]], libreN: [[N, n(2), z], [N, n(1), z]], libreNB: [[N, n(2), z], [N, n(1), z]], libreMenos: [[N, k, z]], libreMenosB: [[N, k, z]], libreCero: [[N, z]], libreCeroB: [[N, z]],
    libreCamino: [[Pb, lamTxt, u, false], [Ag, lamTxt, um, true]],
    frenaMas: [[E, n(99), z]], frenaMasB: [[E, n(99), z]], frenaN: [[E, n(28), z], [E, n(1), z]], frenaNB: [[E, n(28), z], [E, n(1), z]], frenaMenos: [[E, n(1), z]], frenaMenosB: [[E, n(1), z]], frenaCero: [[E, z]], frenaCeroB: [[E, z]],
    frenaCamino: [[Pb, lamTxt, T.nivel.ref]], frenaHondura: [[Pb, lamTxt, u, false], [Ag, lamTxt, um, true]], lamina: [[n(20000), n(90), '1909']],
    uno: [[Na, pm(152), z]], unoB: [[Na, pm(152), z]], dos: [[Na, pm(132), z]], dosB: [[Na, pm(132), z]], varios: [[Na, n(11), n(3), T.f.lista([n(2), n(8), n(1)]), pm(223), z]], variosB: [[Na, pm(223), z]],
    igual: [[Na, pm(152), z, true], [Na, pm(132), z, false]], igualB: [[Na, pm(152), z, true], [Na, pm(132), z, false]], sin: [[Na, n(11), pm(63), z]], sinB: [[Na, pm(63), z]], sinVeces: [[pm(223), z, F.auto(3.5), F.auto(43)]], mano: [[z]], manoB: [[z]], manoAgua: [[z]], manoAguaB: [[z]],
    masMuro: [[Pb, g, u, false], [Ag, g, um, true]], masMas: [[n(99)]], masMenos: [[n(1)]], masCalle: [[N, n(2), z]], masCalles: [[[N + ', ' + n(2), E + ', ' + n(0)]]], masPiso: [[n(3), n(1)]], masPisos: [[['a', 'b']]],
    masGrafica: [['He', pm(132), 'Ca', pm(268), 'Fe', pm(37)]],
  };
};
/* Cada cifra principal lleva su nivel al lado: en el titular de cada escena y en su versión breve */
const TITULARES = ['libreMas', 'libreN', 'libreMenos', 'libreCero', 'frenaMas', 'frenaN', 'frenaMenos', 'frenaCero', 'uno', 'dos', 'varios', 'igual', 'sin'];
const DIRECCION = /\b(izquierda|derecha|encima de|debajo de|al lado|a un lado|arriba del?|abajo del?|(to|on) the (left|right)|(left|right)-hand|above the|below the|beside|next to|alongside|underneath)\b/i;
/* el inglés de la casa es el británico */
const AMERICANO = /\b(colors?|colored|centers?|centered|(kilo|centi|milli|nano|pico)?meters?|gray|favor(s|ite|ed)?|neighbors?|neighboring|travel(ed|ing|er)s?|model(ed|ing)|label(ed|ing)|analyze[ds]?|fibers?|defense|sulfur|aluminum|skeptic(al|s)?|catalog(s|ed)?)\b/i;
const VAGO = { es: /\b(unos|unas|cerca de)\b/i, en: /\babout\b/i };
/* una cifra escrita con una potencia de diez con superíndices, que es lo que hace base-fmt.js cuando se le acaban las palabras */
const POTENCIA = /[⁰¹⁴-⁹⁻]/;
const texts = {}, summary = [], figSummary = [], escenas = {};
let peorF = 0, peorV = 0;
for (const lang of langs) {
  const file = 'atomo-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('atomo-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('atomo-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('ui «' + k + '»', 'es un texto que no piden ni la plantilla ni atomo-app.js');
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('f.' + k, 'es una frase que atomo-app.js no pide');
  if (!same(Object.keys(T.casos || {}), [...casoIds])) err('casos no coincide con los datos'); else for (const id of casoIds) str(T.casos[id], 'casos.' + id);
  if (!same(Object.keys(T.mats || {}), MATERIALES.map(m => m.id))) err('mats no coincide con los datos'); else for (const m of MATERIALES) { str(T.mats[m.id].n, 'mats.' + m.id + '.n'); str(T.mats[m.id].en, 'mats.' + m.id + '.en'); if (!same(Object.keys(T.mats[m.id]), ['n', 'en'])) err('mats.' + m.id, 'debe llevar n y en'); }
  if (!same(Object.keys(T.cosas || {}), COSAS.map(c => c.id))) err('cosas no coincide con los datos');
  else for (const c of COSAS) { const t = T.cosas[c.id]; if (!same(Object.keys(t), ['n', 'c', 's', 've'])) err('cosas.' + c.id, 'debe llevar n, c, s y ve'); str(t.n, 'cosas.' + c.id + '.n'); str(t.c, 'cosas.' + c.id + '.c'); if (c.tipo !== 'mano') str(t.s, 'cosas.' + c.id + '.s'); if (c.tipo === 'libre') str(t.ve, 'cosas.' + c.id + '.ve', 20); if (!(t.c.length <= t.n.length)) err('cosas.' + c.id + '.c', 'debe ser más corto que el nombre'); }
  if (new Set(Object.values(T.nivel || {})).size !== CERTEZAS.length) err('nivel', 'dos niveles de certeza llevan el mismo nombre: quien lee «cálculo» no sabría si es un cálculo o un modelo');
  if (!same(Object.keys(T.nivel || {}), CERTEZAS)) err('nivel no coincide con los niveles de certeza'); else for (const z of CERTEZAS) { str(T.nivel[z], 'nivel.' + z); if (/\s/.test(T.nivel[z]) || T.nivel[z] !== T.nivel[z].toLowerCase()) err('nivel.' + z, 'debe ser una palabra en minúscula: va junto a una cifra'); }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const k of Object.keys(T.casos || {})) todos.push(['casos.' + k, T.casos[k]]);
  for (const k of Object.keys(T.mats || {})) for (const q of ['n', 'en']) todos.push([`mats.${k}.${q}`, T.mats[k][q]]);
  for (const k of Object.keys(T.cosas || {})) for (const q of ['n', 'c', 's', 've']) if (T.cosas[k][q]) todos.push([`cosas.${k}.${q}`, T.cosas[k][q]]);
  for (const k of Object.keys(T.nivel || {})) todos.push(['nivel.' + k, T.nivel[k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T), frases = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('atomo-check.js no tiene argumentos de prueba para la frase', k); continue; }
    frases[k] = args[k].map((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); else if (T.f[k].length !== a.length) err('f.' + k, 'recibe', T.f[k].length, 'datos y la comprobación le da', a.length); todos.push([`f.${k} (caso ${i + 1})`, s]); return String(s); });
  }
  T.todos = Object.fromEntries(todos);
  /* el nivel de la cifra, en el titular y en su versión breve; y la breve no dice ninguna cifra que no diga el titular */
  for (const k of TITULARES) for (const q of [k, k + 'B']) for (const s of frases[q] || [err('falta la frase', q)].slice(1)) if (!s.includes('(' + T.nivel.calc + ')')) err('f.' + q, 'da una cifra sin su nivel de certeza al lado:', s);
  for (const k of TITULARES) (frases[k + 'B'] || []).forEach((b, i) => {
    const larga = (frases[k] || [])[i] || (frases[k] || [])[0] || '', fl = figures(larga, lang), fb = figures(b, lang);
    if (fb.some(x => !fl.includes(x))) err('f.' + k + 'B', 'dice cifras que no dice su titular:', b);
    if (!(b.length < larga.length)) err('f.' + k + 'B', 'no es más breve que su titular');
  });
  /* donde la fuente no da margen, la cifra dice «unos»: los bordes calculados, las veces y los átomos de grosor */
  for (const k of ['dos', 'dosB', 'varios', 'variosB', 'sin', 'sinB', 'sinVeces', 'cvCon', 'masGrafica', 'cvMuro', 'cvMuroM', 'masMuro', 'libreCamino', 'frenaHondura']) for (const s of frases[k] || []) if (!VAGO[lang] || !VAGO[lang].test(s)) err('f.' + k, 'da una cifra calculada sin decir «unos»:', s);
  if (VAGO[lang] && (VAGO[lang].test(frases.cvBorde[0]) || !VAGO[lang].test(frases.cvBorde[1]) || VAGO[lang].test(frases.uno[0]) || VAGO[lang].test(frases.igual[0]) || !VAGO[lang].test(frases.igual[1]) || VAGO[lang].test(frases.igualB[0]) || !VAGO[lang].test(frases.igualB[1]))) err('el borde del hidrógeno es exacto y no lleva «unos»; los demás, sí');
  /* una frase termina en punto: la lectura las pone una detrás de otra */
  for (const [k, l] of Object.entries(frases)) if (/^(libre|frena|lamina|uno|dos|varios|igual|sin|masMuro|masCalles|masPisos|masGrafica)/.test(k)) for (const s of l) if (!/[.]$/.test(s)) err('f.' + k, 'debe acabar en punto:', s);
  for (const k of Object.keys(T.ui)) if (/^(lec|mas)\./.test(k) && !/[.]$/.test(T.ui[k])) err('ui «' + k + '»', 'debe acabar en punto');
  for (const c of COSAS) if (T.cosas[c.id] && T.cosas[c.id].ve && !/[.]$/.test(T.cosas[c.id].ve)) err('cosas.' + c.id + '.ve', 'debe acabar en punto');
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
    if (figs.length !== decl.length || figs.some((x, i) => !rel(x, decl[i], 1e-9))) err('notas.' + o.id + '.d', 'dice', JSON.stringify(figs), 'y los datos declaran', JSON.stringify(decl));
    if (figures(t.n, lang).length) err('notas.' + o.id + '.n', 'lleva una cifra en el título');
  }
  /* la cifra famosa, con todos sus nueves, escrita como sale de la cuenta */
  { const [d] = ATOMO.casiTodo(ATOMO.lleno(ATOMO.A0)), s = '99' + F.num(1.5).charAt(1) + d; if (!(T.notas.famosa || { d: '' }).d.includes(s)) err('notas.famosa.d', 'debe decir', s); }
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (SIN_LETRA.test(s)) err(what, 'lleva un signo que no trae una de las dos tipografías:', s.match(SIN_LETRA)[0]);
    if (DIRECCION.test(s)) err(what, 'dice dónde está una cosa del dibujo respecto a otra, y eso cambia con la pantalla:', s.match(DIRECCION)[0]);
    if (lang === 'en' && AMERICANO.test(s)) err(what, 'no lleva la ortografía británica:', s.match(AMERICANO)[0]);
    if (lang === 'es' ? /\d\.\d/.test(s) || /\d%/.test(s) : /\d,\d/.test(s) || /\d %/.test(s)) err(what, 'escribe un decimal o un porcentaje como en otro idioma');
  }
  /* el nombre del interruptor es el de la ayuda de su tecla, y los nombres cortos del dibujo no pierden la unidad */
  for (const k of ['cv.pasan2', 'cv.pasan2.c']) if (!figures(T.ui[k] || '', lang).includes(GRANOS)) err('ui «' + k + '»', 'debe decir de cada cuántos');

  /* ---- lo que la página dice de cada escena de los mandos, con sus propias funciones ---- */
  let P = null;
  try {
    const c = vm.createContext({ T });
    vm.runInContext([leerBase('base-fmt.js'), leerBase('base-azar.js'), fuentes(lang), linea('clamp').trim(),
      'const S = { vista: VISTAS[0], W: 1280, low: false, m: INICIAL.m, k: 0, c: INICIAL.c, z: INICIAL.z, sin: INICIAL.sin };', cuentas,
      'this.P = { S, D, GR, derivar, lectura, soloDibujo, grosorTxt, veces, larga, cuenta, unidades, pmDe, pmTxt, nivelPisos, PERM, K_LAMINA, breve: () => breve };'].join('\n;'), c, { filename: 'atomo-app.js <cuentas>' });
    P = c.P;
  } catch (e) { err('no se pueden ejecutar aquí las cuentas de atomo-app.js:', e.message); }
  if (P) {
    const { S, D } = P, cuenta = { mas: 0, n: 0, menos: 0, cero: 0 }, vistos = new Set();
    const mira = (donde, s) => {
      if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|Infinity/.test(s)) return err(donde, 'no da un texto válido:', s);
      if (!/[.]$/.test(s)) err(donde, 'no acaba en punto:', s);
      if (POTENCIA.test(s) || /\de[+-]?\d/.test(s)) err(donde, 'escribe una cifra con una potencia de diez, sin palabras:', s);
      if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(donde, 'tiene una cifra larga sin separar los miles:', s);
      if (SIN_LETRA.test(s)) err(donde, 'lleva un signo que no trae una de las dos tipografías:', s);
      if (/\b100 (de cada|in every|in) 100\b|\b0 (de cada|in every|in) 100\b/.test(s)) err(donde, 'dice «100 de cada 100» o «0 de cada 100»:', s);
    };
    /* los grosores, como se leen: todos distintos, y los hitos, con las cifras de su exposición */
    const gros = GR.L.map((x, k) => P.grosorTxt(k));
    if (new Set(gros).size !== gros.length) err('dos casillas del grosor se leen igual:', gros.filter((g, i) => gros.indexOf(g) !== i).slice(0, 3).join(', '));
    for (const g of gros) if (POTENCIA.test(g) || /\d{5,}/.test(g.replace(/\d[.,]\d+/g, '')) || !/^\d/.test(g)) err('un grosor del mando no se lee bien:', g);
    if (figures(gros[GR.de.tierra], lang)[0] !== VECINAS.tierra / 1e3 || figures(gros[GR.de.proxima], lang)[0] !== Number((GR.L[GR.de.proxima] / ATOMO.LY).toFixed(4))) err('los hitos del mando no se leen con las cifras de su exposición:', gros[GR.de.tierra], gros[GR.de.proxima]);
    /* Sala 1: las 251 casillas, en los tres materiales y las seis calles */
    S.vista = 'muro';
    for (const m of MATERIALES) for (const c of COSAS) {
      let antes = null, gAntes = GRANOS + 1;
      for (let k = 0; k <= KMAX; k++) {
        S.m = m.id; S.c = c.id; S.k = k; P.derivar();
        const q = D.sel, Lm = GR.L[k], l = P.lectura(), b = P.breve(), donde = `${lang}, ${m.id}, ${c.id}, casilla ${k}`;
        if (D.L !== Lm || q.c.id !== c.id) { err(donde, 'la escena no es la de sus mandos'); break; }
        l.forEach(s => mira(donde, s)); b.forEach(s => mira(donde + ' (breve)', s));
        if (b.length !== 1 || !(b[0].length < l[0].length)) err(donde, 'la breve no es más breve que el titular');
        if (figures(b[0], lang).some(x => !figures(l[0], lang).includes(x))) err(donde, 'la breve dice una cifra que no dice el titular:', b[0]);
        /* lo que se dice, contra la cuenta hecha aquí: la fracción que pasa y cuántos de los 100 granos son */
        const d = q.d, R = c.tipo === 'frena' ? ESTAR[m.id] && c.id === 'electron' ? ESTAR[m.id][0] / m.rho / 100 : ASTAR[m.id][1] / m.rho / 100 : 0;
        const p = c.tipo === 'libre' ? Math.exp(-Lm / lam(c.id, m.id)) : c.tipo === 'frena' ? Math.max(0, Math.min(1, (c.reparto[1] * R - Lm) / ((c.reparto[1] - c.reparto[0]) * R))) : 0;
        let g = 0; for (let j = 0; j < GRANOS; j++) if (j + .5 < GRANOS * p) g++;
        const debe = c.tipo === 'mano' ? 'cero,0' : g >= GRANOS ? 'mas,99' : g > 0 ? 'n,' + g : (c.tipo === 'libre' ? p >= ATOMO.NADA : Lm < 2 * R) ? 'menos,1' : 'cero,0';
        if (d.join() !== debe) err(donde, 'dice', d.join(), 'y la cuenta da', debe);
        /* el nivel de certeza, en el titular y en la breve: también en la mano, que no lleva otra cifra que su 0 */
        const z = '(' + T.nivel[c.z[m.id]] + ')';
        if (!l[0].includes(z) || !b[0].includes(z)) err(donde, 'el titular o su breve no llevan el nivel de certeza', z, ':', l[0]);
        if (c.tipo !== 'mano') {
          cuenta[d[0]]++;
          if (q.g !== g || q.fin.filter(x => x === -1).length !== g || q.fin.some(x => x !== -1 && !(x >= 0 && x <= 1))) err(donde, 'los granos que pasan en el dibujo no son los de la cifra:', q.g, g);
          if (g > gAntes) err(donde, 'con más grosor pasan más granos'); gAntes = g;
          /* la cifra que se enseña, en el titular */
          if (d[0] === 'n' && !figures(l[0], lang).includes(d[1])) err(donde, 'el titular no dice la cifra de la calle:', l[0]);
          if (d[0] === 'n' && !figures(l[0], lang).includes(GRANOS)) err(donde, 'el titular no dice de cada cuántos:', l[0]);
          /* «1 de cada tantos»: lo que toca algo, o lo que pasa, con dos cifras */
          if (c.tipo === 'libre' && (d[0] === 'mas' || d[0] === 'menos')) { const uno = pre(d[0] === 'mas' ? 1 / -Math.expm1(-Lm / lam(c.id, m.id)) : 1 / p, 2), figs = figures(l[0], lang); if (!figs.some(x => typeof x === 'number' && rel(x, Math.min(9.9e29, uno), 1e-9))) err(donde, 'el titular no dice 1 de cada', uno, ':', l[0]); }
          /* un umbral se mira en el paso de antes y en el de después: de una casilla a la siguiente, lo que se dice solo puede bajar un escalón */
          const orden = ['mas', 'n', 'menos', 'cero']; if (antes && orden.indexOf(d[0]) < orden.indexOf(antes)) err(donde, 'con más grosor se dice más que con menos:', antes, d[0]); antes = d[0];
          /* la lámina de oro, y solo ella, dice la medida de 1909 */
          const esLamina = c.id === LAMINA.c && m.id === LAMINA.m && k === P.K_LAMINA; if (l.some(s => { const f = figures(s, lang); return f.includes(LAMINA.de) && f.includes(LAMINA.ano); }) !== esLamina) err(donde, esLamina ? 'la lámina de oro no dice su medida' : 'dice la medida de la lámina sin serlo');
        } else if (!l.every(s => !/\d/.test(s.replace(/\b2\b/, '')))) err(donde, 'la mano no lleva cifras:', l.join(' '));
        l.concat(b).forEach(s => vistos.add(s));
        if (c === COSAS[0]) { const sd = P.soloDibujo(); sd.forEach(s => mira(donde + ' (dibujo)', s)); if (sd.length !== 2 || !sd[0].includes(gros[k]) || !VAGO[lang].test(sd[0])) err(donde, 'el texto del dibujo no dice el grosor, o da los átomos sin «unos»:', sd[0]);
          const figs = figures(sd[1], lang); for (const o of D.calles) if (o.c.tipo !== 'mano' && !figs.includes(o.d[1])) err(donde, 'el texto del dibujo no dice la cifra de', o.c.id, ':', sd[1]);
          /* cada calle con el suyo: tantos niveles escritos como calles, uno por uno (dos calles pueden llevar el mismo) */
          for (const zn of new Set(D.calles.map(o => T.nivel[o.c.z[m.id]]))) { const hay = sd[1].split('(' + zn + ')').length - 1, toca = D.calles.filter(o => T.nivel[o.c.z[m.id]] === zn).length; if (hay !== toca) err(donde, 'el texto del dibujo dice el nivel', zn, hay, 'veces y lo llevan', toca, 'calles:', sd[1]); } }
      }
    }
    /* Sala 2: los 26 átomos, con exclusión y sin ella */
    S.vista = 'pisos';
    for (let z = 1; z <= NUBE.hasta; z++) for (const sin of [false, true]) {
      S.z = z; S.sin = sin; P.derivar();
      const a = D.at, l = P.lectura(), b = P.breve(), sd = P.soloDibujo(), donde = `${lang}, átomo ${z}${sin ? ' sin exclusión' : ''}`;
      [...l, ...b, ...sd].forEach(s => mira(donde, s));
      const nivel = z === 1 ? 'mat' : sin && z > 2 ? 'mod' : 'calc', zt = '(' + T.nivel[nivel] + ')', pmV = PM(sin ? a.sin.b : a.con.b);
      if (P.nivelPisos() !== nivel || !l[0].includes(zt) || !b[0].includes(zt)) err(donde, 'el titular o su breve no llevan el nivel de certeza', zt, ':', l[0]);
      if (!figures(l[0], lang).includes(pmV) || !figures(b[0], lang).includes(pmV)) err(donde, 'el titular o su breve no dicen el borde,', pmV, 'pm:', l[0], '|', b[0]);
      for (const s of [l[0], b[0]]) if ((z === 1) === VAGO[lang].test(s)) err(donde, z === 1 ? 'el hidrógeno es exacto y dice «unos»' : 'un borde calculado va sin «unos»', ':', s);
      if (figures(b[0], lang).some(x => !figures(l[0], lang).includes(x)) || !(b[0].length < l[0].length)) err(donde, 'la breve no es la del titular:', b[0]);
      if (sin && z > 2) {
        /* las veces salen de los dos bordes como se enseñan, y el sitio, de las veces como se enseñan */
        const [f, v] = P.veces(a).map(s => figures(s, lang)[0]), fig = figures(l[1], lang), con = PM(a.con.b), ex = a.con.b / a.sin.b;
        if (f !== pre(con / pmV, 2) || v !== pre(f * f * f, 2) || !same(fig, [con, f, v])) err(donde, 'las veces no salen de los bordes que se enseñan:', l[1]);
        /* el borde con exclusión, que aquí va de comparación, lleva también su nivel: es un cálculo */
        if (!l[1].includes(P.pmTxt(a.con.b) + ' (' + T.nivel.calc + ')')) err(donde, 'el borde con exclusión va sin su nivel pegado:', l[1]);
        peorF = Math.max(peorF, Math.abs(f / ex - 1)); peorV = Math.max(peorV, Math.abs(v / (ex * ex * ex) - 1));
        if (!sd[0].includes(F.fixed(z, 0))) err(donde, 'el texto del dibujo no dice que todos están en el primer piso:', sd[0]);
      } else for (const p of a.con.p) if (!figures(sd[0], lang).includes(p[1])) err(donde, 'el texto del dibujo no dice los electrones del piso', p[0]);
      if (!sin && z > 2) { const fig = figures(l[0], lang); if (!fig.includes(z) || !fig.includes(a.con.p.length) || a.con.p.some(p => !fig.includes(p[1]))) err(donde, 'el titular no dice los electrones, los pisos y su reparto:', l[0]); }
      l.concat(b).forEach(s => vistos.add(s));
    }
    escenas[lang] = { ...cuenta, frases: vistos.size };
    /* lo que la gráfica dice con palabras: el más estrecho y el más ancho con exclusión, de verdad */
    { const bs = NUBE.atomos.slice(1).map(a => PM(a.con.b)); if (bs.indexOf(Math.min(...bs)) !== bs.lastIndexOf(Math.min(...bs)) || bs.indexOf(Math.max(...bs)) !== bs.lastIndexOf(Math.max(...bs))) err('hay dos átomos con el mismo borde mínimo o máximo: la frase de la gráfica nombra solo uno'); }
  }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato */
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
/* las veces se apartan poco de la cuenta exacta: si no, esa cifra no se daría (atomo-NOTAS.md dice cuánto) */
if (peorF > .03 || peorV > .09) fail('las veces que se enseñan se apartan demasiado de las exactas:', peorF, peorV);

const pct = (x, d = 1) => (x * 100).toFixed(d).replace('.', ',') + ' %';
console.log('sala 1, caminos medios y alcances (m): ' + MATERIALES.map(m => m.id + ' ' + COSAS.filter(c => c.tipo !== 'mano').map(c => lam(c.id, m.id).toPrecision(4)).join(' ')).join('; '));
console.log(`neutrinos: energía media ${NU.media.toFixed(4)} MeV; en plomo, ${(lam('neutrino', 'plomo') / ATOMO.LY).toFixed(3)} años luz (solo con electrones, ${(ATOMO.caminoNu(mat('plomo'), NU).soloE / ATOMO.LY).toFixed(0)}); hasta Próxima pasa el ${pct(ATOMO.pasa(GR.L[GR.de.proxima], lam('neutrino', 'plomo')))}; lámina, 1 de cada ${Math.round(UNO_DE)} con la fórmula`);
console.log(`sala 2: la tabla, rehecha entera y con las cinco energías del NIST a ${peorE.toExponential(1)} hartrees como mucho (${tNube.toFixed(1)} s); el hidrógeno deja fuera de su borde el ${pct(FUERA_H, 2)}; las veces que se enseñan se apartan de las exactas un ${pct(peorF)} como mucho en el ancho y un ${pct(peorV)} en el sitio`);
for (const [l, e] of Object.entries(escenas)) console.log(`escenas (${l}): ${MATERIALES.length * (COSAS.length - 1) * (KMAX + 1)} de la sala 1 (${e.mas} con «más de 99», ${e.n} con su cifra, ${e.menos} con «menos de 1» o 1 de cada tantos, ${e.cero} con «0») y ${2 * NUBE.hasta} de la sala 2; ${e.frases} frases distintas leídas`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
