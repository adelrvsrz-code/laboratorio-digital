/* Comprueba la integridad de «Órdenes de magnitud» sin navegador: catálogo, iconos, imágenes, textos de cada idioma y
   plantilla, y que cada texto traducido dice las mismas cifras que el original.
   Uso: node escalas-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));

/* 1. catálogo, reinos e iconos */
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('escalas-data.js') + '\n' + read('escalas-imagenes.js') + '\n' + read('../base/base-azar.js') + '\n' + read('escalas-icons.js') + '\nthis.OBJECTS=OBJECTS;this.CATS=CATS;this.REALMS=REALMS;this.ICON=ICON;this.IMAGENES=IMAGENES;this.MIRADA=MIRADA;', ctx);
const { OBJECTS, CATS, REALMS, ICON, IMAGENES, MIRADA } = ctx;
const sorted = OBJECTS.slice().sort((a, b) => a.s - b.s);
const ids = new Set();
for (const o of OBJECTS) {
  if (ids.has(o.id)) fail('id repetido:', o.id); ids.add(o.id);
  if (!/^[a-z0-9-]+$/.test(o.id)) fail('id con caracteres no válidos (usa minúsculas, dígitos y guiones):', o.id);
  if (!CATS[o.c]) fail('categoría desconocida en', o.id);
  if (!(o.s > 0) || !isFinite(o.s)) fail('tamaño no válido en', o.id);
  if (!ICON.names.includes(o.i[0])) fail('icono inexistente', o.i[0], 'en', o.id);
  /* los iconos que se dibujan a escala llevan la medida del catálogo: tiene que ser la misma cifra que s */
  for (const [icono, k] of [['mariana', 'm'], ['field', 'largo']]) if (o.i[0] === icono && !(o.i[1] && o.i[1][k] === o.s)) fail('el icono de', o.id, 'no lleva en', k, 'el tamaño del catálogo');
  for (const k of ['n', 'sub', 'd']) if (k in o) fail('texto dentro del catálogo:', o.id + '.' + k, '(va en escalas-textos.<idioma>.js)');
}
/* El mapa de la Gran Barrera: los dos caminos existen y no se salen del cuadro */
for (const o of OBJECTS) if (o.i[0] === 'reef') for (const k of ['tierra', 'arrecifes']) {
  const c = (o.i[1] || {})[k] || '', nums = (c.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  if (nums.length < 200 || /[^MLZ\d. -]/.test(c)) fail('el mapa de', o.id, 'no trae el camino', k);
  if (nums.some(v => v < 0 || v > 100)) fail('el mapa de', o.id, 'se sale del cuadro en', k);
}
/* El mapa del Grupo Local: la Vía Láctea y Andrómeda están a la distancia que da el catálogo, cada una con el radio de su fila, y las enanas caben en el diámetro */
for (const o of OBJECTS) if (o.i[0] === 'group') {
  const g = o.i[1], fila = id => OBJECTS.find(p => p.id === id).s, pts = g.enanas.split(' ').map(e => e.split(',').map(Number));
  if (g.mw[1] !== 50 || g.m31[1] !== 50 || Math.abs(g.mw[0] + g.m31[0] - 100) > .11) fail('el mapa de', o.id, 'no está centrado entre la Vía Láctea y Andrómeda');
  if (Math.abs((g.m31[0] - g.mw[0]) * o.s / 100 / fila('dist-andromeda') - 1) > .03) fail('en el mapa de', o.id, 'la Vía Láctea y Andrómeda no están a la distancia del catálogo');
  if (Math.abs(g.r.mw * o.s / 50 / fila('via-lactea') - 1) > 1e-9 || Math.abs(g.r.m31 * o.s / 50 / fila('andromeda') - 1) > 1e-9) fail('en el mapa de', o.id, 'las dos grandes no llevan el tamaño de su fila');
  if (pts.length <= 100 || pts.some(p => p.length !== 2 || !p.every(isFinite))) fail('el mapa de', o.id, 'no trae más de cien enanas, que es lo que dice su ficha');
  if (pts.some(p => Math.hypot(p[0] - 50, p[1] - 50) > 50)) fail('el mapa de', o.id, 'tiene galaxias fuera del diámetro');
}
/* Los siete mapas dibujados con datos (sistema solar, heliosfera, Burbuja Local, brazo de Orión, Bootes, Laniakea y la
   Gran Muralla): que los datos sean los que escribieron las herramientas y que digan lo que dicen las fichas. */
{
  const { PLANETAS, HELIO, BURBUJA, BRAZO, BOOTES, LANIAKEA, ESTALLIDOS, UA, PC, DCOM } = vm.runInContext('({ PLANETAS, HELIO, BURBUJA, BRAZO, BOOTES, LANIAKEA, ESTALLIDOS, UA, PC, DCOM })', ctx);
  const fila = id => OBJECTS.find(p => p.id === id), D = Math.PI / 180;
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
  /* Sistema solar: el cuadro es la órbita de Neptuno, y la Tierra está donde la pone una fórmula independiente del Sol
     (longitud aparente de baja precisión del Astronomical Almanac), a menos de una décima de grado */
  {
    const o = fila('sistema-solar'), n = Date.parse(PLANETAS.fecha + 'T00:00:00Z') / 864e5 + 2440587.5 - 2451545, T = n / 36525, [a, e, L, w, dL] = PLANETAS.el[2];
    if (PLANETAS.el.length !== 8 || Math.abs(2 * PLANETAS.el[7][0] / (o.s / UA) - 1) > .002) fail('el cuadro del sistema solar no es el diámetro de la órbita de Neptuno');
    const M = (L + dL * T - w) % 360 * D; let E = M; for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const tierra = ((Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e) / D + w) % 360 + 360) % 360;
    const g = (357.528 + .9856003 * n) * D, sol = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g) - 1.39697 * T) % 360;   // menos la precesión: la fórmula da la longitud para el equinoccio de la fecha y los elementos son de J2000
    if (Math.abs(((tierra - sol - 180) % 360 + 540) % 360 - 180) > .05) fail('la Tierra del sistema solar no está donde toca el', PLANETAS.fecha, '(', tierra.toFixed(2), 'frente a', ((sol + 180) % 360).toFixed(2), ')');
  }
  /* Heliosfera: las distancias de los cuatro cruces son las publicadas (94 y 121,6 UA la Voyager 1; 83,7 y 119 la 2) y la
     ficha dice «unas 120»; el cuadro es dos veces eso */
  {
    const o = fila('heliosfera'), r = p => Math.hypot(...p), [v1, v2] = HELIO.sondas;
    for (const [p, d] of [[v1.choque, 94.0], [v1.pausa, 121.6], [v2.choque, 83.7], [v2.pausa, 119.0]]) if (Math.abs(r(p) - d) > .15) fail('un cruce de la heliosfera no está a la distancia publicada:', r(p).toFixed(2), 'frente a', d);
    if (Math.abs(o.s / UA / (r(v1.pausa) + r(v2.pausa)) - 1) > .02) fail('el cuadro de la heliosfera no es dos veces la distancia a la heliopausa');
    if (!(r(v1.hoy) > r(v1.pausa) && r(v2.hoy) > r(v2.pausa))) fail('las Voyager de la heliosfera no están hoy más allá de la heliopausa');
  }
  /* Burbuja Local: 180 direcciones, la cáscara ordenada (dentro < pico < fuera) y el diámetro medio en el plano, el del catálogo */
  {
    const o = fila('burbuja'), n = BURBUJA.pico.length;
    if (n !== 180 || BURBUJA.dentro.length !== n || BURBUJA.fuera.length !== n) fail('la Burbuja Local no trae 180 direcciones');
    if (BURBUJA.pico.some((p, i) => !(BURBUJA.dentro[i] <= p && p <= BURBUJA.fuera[i]))) fail('la cáscara de la Burbuja Local no está ordenada');
    const diam = BURBUJA.pico.reduce((s, p) => s + p, 0) / n * 2;
    if (Math.abs(diam / (o.s / PC) - 1) > .12) fail('el diámetro medio de la Burbuja Local en el plano (', diam.toFixed(0), 'pc ) no es el del catálogo');
    if (fnv(JSON.stringify([BURBUJA.pico, BURBUJA.dentro, BURBUJA.fuera])) !== 'ae18ccb8') fail('los datos de la Burbuja Local no son los que escribió escalas-burbuja-gen.js');
  }
  /* Brazo de Orión: el Sol queda por dentro del eje, a más de una anchura (lo que dice la ficha), y la ficha da la anchura del catálogo */
  {
    const { R0, Rk, bk, psi, ancho } = BRAZO.ajuste, eje = Rk * Math.exp(bk * D * Math.tan(psi * D));
    if (BRAZO.fuentes.length !== 21 || BRAZO.fuentes.some(f => f.length !== 3 || !(f[2] > .45))) fail('el brazo de Orión no trae sus 21 fuentes a menos de 2,2 kpc');
    if (!(eje - R0 > ancho && eje - R0 < fila('brazo').s / PC / 2e3)) fail('el Sol no queda entre el eje y el borde interior del brazo de Orión');
  }
  /* Bootes: la cadena es la de la herramienta, y cerca del centro hay tres veces menos galaxias que alrededor, como dice la ficha */
  {
    const P = []; for (let i = 0; i < BOOTES.gal.length; i += 4) P.push(Math.hypot(parseInt(BOOTES.gal.substr(i, 2), 36) / 2 - 66, 66 - parseInt(BOOTES.gal.substr(i + 2, 2), 36) / 2));
    if (fnv(BOOTES.gal) !== '0ecec7f1' || P.length !== 688) fail('las galaxias de Bootes no son las que escribió escalas-bootes-gen.js');
    if (P.some(d => d > BOOTES.campo + .8)) fail('hay galaxias de Bootes fuera del campo');
    const dens = (a, b) => P.filter(d => d >= a && d < b).length / (b * b - a * a), razon = dens(50, BOOTES.campo) / dens(0, 30);
    if (!(razon > 2.6 && razon < 3.4)) fail('en Bootes la densidad de alrededor no es 3 veces la del centro, que es lo que dice la ficha:', razon.toFixed(2));
    if (Math.abs(fila('bootes').s / 3.0857e22 - 100.46) > .05) fail('el tamaño de Bootes ha cambiado: hay que rehacer el mapa con escalas-bootes-gen.js');
  }
  /* Laniakea: la cadena es la de la herramienta y todas las líneas acaban junto al atractor */
  {
    const L = LANIAKEA.lineas.split(' '), fin = l => [parseInt(l.substr(l.length - 4, 2), 36) / 2 - 60, parseInt(l.substr(l.length - 2, 2), 36) / 2 - 60];
    if (fnv(LANIAKEA.lineas) !== 'e0d0413e' || L.length !== 89) fail('las líneas de Laniakea no son las que escribió escalas-laniakea-gen.js');
    const lejos = L.filter(l => Math.hypot(fin(l)[0] - LANIAKEA.atractor[0], fin(l)[1] - LANIAKEA.atractor[1]) > 5).length;
    if (lejos) fail(lejos, 'líneas de Laniakea no acaban en el atractor');
    if (Math.abs(fila('laniakea').s / 3.0857e22 - 158.8) > .1) fail('el tamaño de Laniakea ha cambiado: hay que rehacer las líneas con escalas-laniakea-gen.js');
  }
  /* Gran Muralla: 50 estallidos entre z = 1,6 y 2,1, y el centro del mapa es el del círculo de 45° que más reúne */
  {
    const o = fila('muralla'), v = ESTALLIDOS.map(([a, d]) => [Math.cos(d * D) * Math.cos(a * D), Math.cos(d * D) * Math.sin(a * D), Math.sin(d * D)]);
    if (ESTALLIDOS.length !== 50 || ESTALLIDOS.some(e => !(e[2] >= 1.6 && e[2] <= 2.1))) fail('los estallidos de la Gran Muralla no son 50 entre 1,6 y 2,1');
    const cuenta = (a, d) => { const u = [Math.cos(d * D) * Math.cos(a * D), Math.cos(d * D) * Math.sin(a * D), Math.sin(d * D)]; return v.filter(w => u[0] * w[0] + u[1] * w[1] + u[2] * w[2] > Math.cos(45 * D)).length; };
    let mejor = [0]; for (let d = -90; d <= 90; d++) for (let a = 0; a < 360; a++) { const n = cuenta(a, d); if (n > mejor[0]) mejor = [n, a, d]; }
    if (mejor[1] !== o.i[1].centro[0] || mejor[2] !== o.i[1].centro[1] || mejor[0] !== 16) fail('el centro del mapa de la Gran Muralla no es el del círculo con más estallidos:', mejor.join(' '));
    if (!(o.i[1].pts.length >= 8 && o.i[1].pts.length <= 20)) fail('el mapa de la Gran Muralla no trae sus estallidos');
    if (Math.abs(DCOM(1) / 3395 - 1) > .01) fail('la distancia comóvil no sale: a z = 1 son unos 3 395 Mpc con H₀ = 67,7 y Ωm = 0,31');
  }
}
/* Las moléculas dibujadas con su geometría: el cuadro es el tamaño del catálogo y los átomos están donde dicen las notas */
{
  const mol = id => OBJECTS.find(o => o.id === id).i[1], d = (m, i, j) => Math.hypot(...[1, 2, 3].map(k => m.atomos[i][k] - m.atomos[j][k]));
  const cuenta = (m, el) => m.atomos.filter(a => a[0] === el).length, enl = (m, i) => m.enlaces.filter(e => e.includes(i)).length;
  for (const o of OBJECTS) if (o.i[0] === 'balls') {
    if (Math.abs(o.i[1].lado * 1e-10 / o.s - 1) > 1e-9) fail('la molécula', o.id, 'no lleva en lado el tamaño del catálogo');
    for (const [i, j] of o.i[1].enlaces) if (!o.i[1].atomos[i] || !o.i[1].atomos[j] || i === j) fail('enlace imposible en', o.id);
  }
  const ag = mol('agua'), v = k => [ag.atomos[k][1] - ag.atomos[0][1], ag.atomos[k][2] - ag.atomos[0][2]];
  const ang = Math.acos((v(1)[0] * v(2)[0] + v(1)[1] * v(2)[1]) / (d(ag, 0, 1) * d(ag, 0, 2))) * 180 / Math.PI;
  if (ag.atomos.map(a => a[0]).join('') !== 'OHH' || Math.abs(d(ag, 0, 1) - .9572) > 1e-3 || Math.abs(d(ag, 0, 2) - .9572) > 1e-3 || Math.abs(ang - 104.5) > .05) fail('agua: no son dos enlaces de 0,9572 Å a 104,5°');
  const fu = mol('fulereno'), largos = fu.enlaces.map(([i, j]) => d(fu, i, j)); let diam = 0;
  for (let i = 0; i < fu.atomos.length; i++) for (let j = 0; j < i; j++) diam = Math.max(diam, d(fu, i, j));
  if (cuenta(fu, 'C') !== 60 || fu.atomos.length !== 60 || fu.enlaces.length !== 90 || fu.atomos.some((_, i) => enl(fu, i) !== 3)) fail('fulereno: no son 60 carbonos con tres enlaces cada uno');
  if (largos.filter(l => Math.abs(l - 1.455) < 2e-3).length !== 60 || largos.filter(l => Math.abs(l - 1.398) < 2e-3).length !== 30) fail('fulereno: no son 60 enlaces de 1,455 Å y 30 de 1,398 Å');
  if (Math.abs(diam / fu.lado - 1) > .01) fail('fulereno: la jaula mide', diam.toFixed(3), 'Å y el catálogo dice', fu.lado);
  const gl = mol('glucosa'), RANGO = { CC: [1.50, 1.56], CO: [1.39, 1.46], CH: [1.07, 1.12], HO: [.94, 1.00] }, VAL = { C: 4, O: 2, H: 1 };
  if (cuenta(gl, 'C') !== 6 || cuenta(gl, 'H') !== 12 || cuenta(gl, 'O') !== 6 || gl.atomos.length !== 24) fail('glucosa: no es C6H12O6');
  gl.atomos.forEach((a, i) => { if (enl(gl, i) !== VAL[a[0]]) fail('glucosa: el átomo', i, '(' + a[0] + ') tiene', enl(gl, i), 'enlaces'); });
  for (const [i, j] of gl.enlaces) { const k = [gl.atomos[i][0], gl.atomos[j][0]].sort().join(''), r = RANGO[k], l = d(gl, i, j); if (!r || l < r[0] || l > r[1]) fail('glucosa: enlace', k, 'de', l.toFixed(3), 'Å, fuera de lo normal'); }
  /* seis miembros en el anillo: cinco carbonos y un oxígeno, cada uno enlazado a dos del anillo */
  const anillo = gl.atomos.map((a, i) => i).filter(i => gl.atomos[i][0] !== 'H' && gl.enlaces.filter(e => e.includes(i)).map(e => e[0] === i ? e[1] : e[0]).filter(j => gl.atomos[j][0] !== 'H').length >= 2);
  if (cuenta(gl, 'O') - gl.atomos.filter((a, i) => a[0] === 'O' && gl.enlaces.some(e => e.includes(i) && e.some(j => gl.atomos[j][0] === 'H'))).length !== 1) fail('glucosa: tiene que haber un solo oxígeno sin hidrógeno, el del anillo');
}
/* Lo que una ficha dice comparando su tamaño con otro se vuelve a contar aquí (NOTAS, «Cotejo de cifras»). Las frases se miran
   en los textos, más abajo (DICE) */
const DICE = {};
{
  const m = id => OBJECTS.find(o => o.id === id).s, AL = 9.4607e15, cerca = (a, b, t) => Math.abs(a / b - 1) <= t;
  /* Los demás planetas en fila entre la Tierra y la Luna: radios medios del JPL, en km (ssd.jpl.nasa.gov, «Planetary Physical
     Parameters» y «Planetary Satellite Physical Parameters»). Venus y Urano no están en el catálogo */
  const JPL = { mercurio: 2439.4, venus: 6051.8, marte: 3389.5, jupiter: 69911, saturno: 58232, urano: 25362, neptuno: 24622 }, tierra = 6371.0084, luna = 1737.4;
  const enFila = 2 * Object.values(JPL).reduce((a, b) => a + b, 0), hueco = d => d - tierra - luna, falta = enFila - hueco(m('tierra-luna') / 1e3);
  if (!cerca(falta, 3700, .01)) fail('entre la Tierra y la Luna, a los demás planetas en fila les faltan', falta.toFixed(0), 'km, y la ficha dice unos 3 700');
  if (!(hueco(405500) > enFila && hueco(363300) < enFila)) fail('los planetas en fila tienen que caber con la Luna en el apogeo (405 500 km de media) y no en el perigeo (363 300)');
  for (const id of ['mercurio', 'marte', 'jupiter', 'neptuno']) if (!cerca(m(id), 2e3 * JPL[id], .001)) fail(id, 'no lleva el diámetro medio del JPL');
  if (!cerca(m('tierra'), 2e3 * tierra, .001) || !cerca(m('luna'), 2e3 * luna, .001)) fail('la Tierra o la Luna no llevan el diámetro medio del JPL');
  DICE['tierra-luna'] = ['3 700'];
  /* La Estación Espacial frente al campo del catálogo: «algo más larga» */
  if (!(m('iss') > m('campo') && m('iss') < 1.1 * m('campo'))) fail('la Estación Espacial no es «algo más larga» que el campo de fútbol del catálogo');
  /* El átomo de uranio, según qué radio se tome (156 pm el metálico, 196 el covalente), frente a su núcleo: «unas veinte mil veces» */
  if (!(2 * 156e-12 / m('uranio-n') > 2e4 && 2 * 196e-12 / m('uranio-n') < 2.7e4)) fail('el átomo de uranio no mide unas veinte mil veces lo que su núcleo');
  /* Virgo: el diámetro es dos veces los 2,2 Mpc de radio de Fouqué y otros (2001), que son 8° de cielo; M87 mide 7,2′ */
  if (!cerca(m('virgo'), 2 * 2.2 * 3.0857e22, .01)) fail('el diámetro del cúmulo de Virgo no es el doble de 2,2 Mpc');
  if (!(7.2 / (16 * 60) < .01 && 7.2 / (16 * 60) > .005)) fail('M87 no mide «menos de un 1 %» del cúmulo');
  /* Andrómeda: la cifra redonda de la ficha es la del catálogo. Y si se fundirá con la nuestra, en debate: 94,3 % en 10 000 millones de
     años (Wu, Huang y Zhang, 2026); con la velocidad que da la colaboración Gaia, casi seguro que no (Sawala y otros, 2026) */
  if (!cerca(m('andromeda') / AL, 220000, .02)) fail('la ficha de Andrómeda dice unos 220 000 años luz y el catálogo da', (m('andromeda') / AL).toFixed(0));
  DICE.andromeda = ['220 000', '150 000', '100 000', '2026', /\b94[.,]3 ?%/, /en debate|under debate/, /son prepublicaciones|are preprints/];
  /* El electrón: el doble del radio de 2,8 × 10⁻¹⁹ m que deja el LEP; y es menor que la cota del quark */
  if (!cerca(m('electron'), 2 * 2.8e-19, .001) || !(m('electron') < m('quark'))) fail('la cota del electrón no es el doble de 2,8 × 10⁻¹⁹ m');
  DICE.elefante = ['90 000'];
  /* Próxima: el texto dice los años luz que la ficha enseña en su cifra. La paralaje de Gaia EDR3, 768,0665 ± 0,0499 milisegundos de arco
     (la que lleva «Qué verían hoy de nosotros»), son 1,30197 pársecs y 4,2465 años luz: 4,25, y con tres cifras, los 4,02 × 10¹⁶ m del
     catálogo. El texto decía 4,24, que salía de otra paralaje (768,50) y no coincidía con la cifra de su propia ficha */
  if ((1e3 / 768.0665 * 3.0857e16 / AL).toFixed(4) !== '4.2465' || (m('proxima') / AL).toFixed(2) !== '4.25' || !cerca(m('proxima'), 1e3 / 768.0665 * 3.0857e16, .002)) fail('la distancia a Próxima del catálogo no son los 4,25 años luz de la paralaje de Gaia EDR3:', (m('proxima') / AL).toFixed(4));
  DICE.proxima = [/\b4[.,]25\b/];
}
for (let i = 1; i < sorted.length; i++) if (sorted[i].s === sorted[i - 1].s) fail(sorted[i - 1].id, 'y', sorted[i].id, 'miden lo mismo: la página coloca y centra por tamaño, y el enlace de uno abriría el otro');
for (let i = 1; i < sorted.length; i++) if (sorted[i].s / sorted[i - 1].s < 1.03) console.log('aviso: tamaños casi iguales,', sorted[i - 1].id, 'y', sorted[i].id);
const realmIds = REALMS.map(r => r[1]);
REALMS.forEach((r, i) => {
  if (i && !(r[0] > REALMS[i - 1][0])) fail('los reinos deben ir de menor a mayor:', r[1]);
  if (realmIds.indexOf(r[1]) !== i) fail('reino repetido:', r[1]);
  if (!/^#[0-9a-f]{6}$/.test(r[2])) fail('tinte no válido en el reino', r[1]);
});

/* Cada tamaño, con su fuente: todos los objetos del catálogo tienen sitio, y uno solo, en la tabla de las NOTAS */
{
  const tabla = (/\n## De dónde sale cada tamaño\n([^]*?)\n## /.exec(read('escalas-NOTAS.md')) || [])[1] || '';
  const conFuente = tabla.split('\n').filter(l => l.startsWith('| `')).flatMap(l => [...l.split('|')[1].matchAll(/`([a-z0-9-]+)`/g)].map(m => m[1]));
  for (const id of ids) if (conFuente.filter(x => x === id).length !== 1) fail(id, 'no tiene una fila (y solo una) en «De dónde sale cada tamaño», en escalas-NOTAS.md');
  for (const id of conFuente) if (!ids.has(id)) fail('«De dónde sale cada tamaño» nombra un objeto que no está en el catálogo:', id);
}

/* 1b. imágenes: cada fila de escalas-imagenes.js (la escribe escalas-imagenes-gen.py) con su objeto, su archivo y su fila en
   la tabla de la herramienta; el archivo, AVIF del tamaño que dice la fila y con el cuadro a 512 px; con canal alfa, salvo
   los que rehacen la transparencia del brillo; y el peso, dentro de los topes. El HTML carga con todas: cada KB cuenta. */
const LADO = 512, TOPE = { una: 45, media: 25 };       /* KB */
const dirImg = path.join(here, 'escalas-imagenes'), tablaImg = JSON.parse(read('escalas-imagenes-tabla.json'));
const pesos = [], salen = [];
for (const [id, g] of Object.entries(IMAGENES)) {
  const err = (...a) => fail('imagen', id + ':', ...a);
  if (!ids.has(id)) err('no hay ningún objeto con ese id en el catálogo');
  if (!tablaImg[id]) err('no tiene fila en escalas-imagenes-tabla.json');
  const num = a => Array.isArray(a) && a.every(v => typeof v === 'number' && isFinite(v));
  if (!num(g.r) || g.r.length !== 4 || !(g.r[2] > 0 && g.r[3] > 0)) { err('rectángulo no válido'); continue; }
  if (!num(g.px) || g.px.length !== 2 || !g.px.every(v => v > 0 && Number.isInteger(v))) { err('tamaño en píxeles no válido'); continue; }
  for (const k of Object.keys(g)) if (!['r', 'px', 'brillo', 'negro'].includes(k)) err('campo desconocido:', k);
  if ('brillo' in g && g.brillo !== true) err('brillo solo puede ser true');
  /* el disco negro de un agujero negro: lo dice la tabla, va con una imagen que rehace su transparencia del brillo y cabe dentro de ella */
  const t = tablaImg[id] || {};
  if (!!g.negro !== !!t.disco_negro || ('negro' in g && g.negro !== true)) err('el disco negro no casa con la tabla');
  if (g.negro && !(g.brillo && g.r[0] < 0 && g.r[1] < 0 && g.r[0] + g.r[2] > 100 && g.r[1] + g.r[3] > 100)) err('el disco negro pide una imagen difusa que lo rodee');
  /* un mapa ajustado a su contorno real va a la escala del catálogo: el cuadro es lo que mide el objeto */
  const obj = OBJECTS.find(o => o.id === id);
  if (t.contorno && obj && Math.abs(t.contorno.km * 1000 / obj.s - 1) > 1e-9) err('el contorno está a', t.contorno.km, 'km por cuadro y el catálogo dice', obj.s / 1000);
  if (t.contorno && (g.r[0] < 0 || g.r[1] < 0 || g.r[0] + g.r[2] > 100 || g.r[1] + g.r[3] > 100)) err('el contorno real no cabe en lo que mide el catálogo');
  const file = path.join(dirImg, id + '.avif');
  if (!fs.existsSync(file)) { err('falta escalas-imagenes/' + id + '.avif'); continue; }
  const buf = fs.readFileSync(file), ispe = buf.indexOf('ispe');
  if (buf.subarray(4, 12).toString('latin1') !== 'ftypavif' || ispe < 0) { err('el archivo no es AVIF'); continue; }
  const w = buf.readUInt32BE(ispe + 8), h = buf.readUInt32BE(ispe + 12);
  if (w !== g.px[0] || h !== g.px[1]) err(`el archivo mide ${w} × ${h} y la fila dice ${g.px.join(' × ')}`);
  if (Math.abs(g.px[0] / g.r[2] * 100 / LADO - 1) > .01 || Math.abs(g.px[1] / g.r[3] * 100 / LADO - 1) > .01) err('el cuadro no está a', LADO, 'px: rectángulo y tamaño no casan');
  if (buf.includes('auxiliary:alpha') === !!g.brillo) err(g.brillo ? 'lleva canal alfa y se le rehace la transparencia del brillo' : 'no lleva canal alfa y taparía el fondo');
  if (buf.length > TOPE.una * 1024) err(`pesa ${(buf.length / 1024).toFixed(1)} KB y el tope por imagen es ${TOPE.una}`);
  pesos.push([id, buf.length]);
  const fuera = Math.max(-g.r[0], g.r[0] + g.r[2] - 100, -g.r[1], g.r[1] + g.r[3] - 100);
  if (fuera > 25) salen.push([id, fuera]);
}
for (const id of Object.keys(tablaImg)) if (!IMAGENES[id]) fail('imagen', id + ':', 'está en la tabla de la herramienta y no en escalas-imagenes.js');
for (const f of fs.existsSync(dirImg) ? fs.readdirSync(dirImg) : []) if (!IMAGENES[f.replace(/\.avif$/, '')]) fail('sobra el archivo escalas-imagenes/' + f);
const pesoTotal = pesos.reduce((s, p) => s + p[1], 0), pesoMedio = pesos.length ? pesoTotal / pesos.length : 0;
if (pesoMedio > TOPE.media * 1024) fail(`las imágenes pesan ${(pesoMedio / 1024).toFixed(1)} KB de media y el tope es ${TOPE.media}`);
for (const o of OBJECTS) if (IMAGENES[o.id] && ICON.glow(o.i) && !(Math.abs(IMAGENES[o.id].r[0] + IMAGENES[o.id].r[2] / 2 - 50) < 2 && Math.abs(IMAGENES[o.id].r[1] + IMAGENES[o.id].r[3] / 2 - 50) < 2)) fail('imagen', o.id + ':', 'lleva resplandor y no está centrada en su cuadro');

/* Los objetos que son también un lugar de «Qué verían hoy de nosotros» (MIRADA): son los tecleados aquí; cada enlace lleva a un
   lugar que aquella exposición entiende, y ninguno al de partida, que en un enlace no se nombra; y un objeto que es una distancia
   mide lo que hay hasta el lugar con que se enlaza, con un 2 % de margen (la que más se aparta es la de Andrómeda: 2,37e22 m aquí
   y 761 kpc allí, un 0,9 %). Lo que se lee en el enlace, en cada idioma, más abajo, con los textos */
const DESDE = require('../mirada/mirada-partes.js').desde;
{
  const N = require('../notas/notas-lib.js'), M = N.datos().EXPOS.mirada, x = N.expo('mirada'), mir = {}; vm.createContext(mir);
  vm.runInContext(['../base/base-cosmos.js', '../mirada/mirada-mat.js', '../mirada/mirada-data.js'].map(read).join('\n;') + '\n;this.LUGARES = LUGARES; this.K = MIRADA;', mir);
  const DEBE = { luna: 'luna', 'tierra-luna': 'luna', marte: 'marte', jupiter: 'jupiter', neptuno: 'neptuno', sol: 'sol', ua: 'sol', 'dia-luz': 'voyager', proxima: 'proxima', sirio: 'sirio', betelgeuse: 'betelgeuse', orion: 'orion',
    sgra: 'centro', 'nube-magallanes': 'nube', andromeda: 'andromeda', 'dist-andromeda': 'andromeda', virgo: 'virgo', universo: 'borde' };
  const DISTANCIAS = ['tierra-luna', 'ua', 'dia-luz', 'proxima', 'dist-andromeda'], { C, DIA, PC } = mir.K, inicial = DESDE('es').inicial;
  const metros = g => g.km ? g.km[1] * 1e3 : g.dias != null ? g.dias * DIA * C : g.plx != null ? 1e3 / g.plx * PC : g.pc != null ? g.pc * PC : NaN;
  if (JSON.stringify(Object.entries(MIRADA || {}).sort()) !== JSON.stringify(Object.entries(DEBE).sort())) fail('los objetos que enlazan con «Qué verían hoy de nosotros» (MIRADA, en escalas-data.js) no son los tecleados en esta comprobación');
  for (const [id, lugar] of Object.entries(MIRADA || {})) {
    const o = OBJECTS.find(q => q.id === id), g = mir.LUGARES.find(q => q.id === lugar);
    if (!o) { fail('MIRADA: «' + id + '» no es un objeto del catálogo'); continue; }
    if (!g || lugar === inicial || !M.vale(x, 'luz&lugar=' + lugar)) fail('MIRADA: el enlace de', id, 'no lleva a un lugar que «Qué verían hoy de nosotros» entienda:', lugar);
    else if ((o.k === 'd') !== DISTANCIAS.includes(id)) fail('MIRADA:', id, o.k === 'd' ? 'es una distancia y esta comprobación no la tiene por tal' : 'no es una distancia y esta comprobación la tiene por tal');
    else if (o.k === 'd' && !(Math.abs(o.s / metros(g) - 1) < .02)) fail('MIRADA:', id, 'mide', o.s, 'm y hasta', lugar, 'hay', metros(g), 'm: se apartan más de un 2 %');
  }
}

/* 2. plantilla y lógica: qué textos piden */
const tpl = read('escalas-template.html'), app = read('escalas-app.js');
if (!/window\.FOTO\s*=/.test(app) || !/FOTO\("/.test(read('escalas-build.js'))) fail('el ensamblado entrega cada imagen con FOTO(id, base64) y escalas-app.js tiene que definirla');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'DATA', 'MIRADA', 'ICONS', 'APP', 'FOTOS']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
/* el enlace con «Qué verían hoy de nosotros»: la dirección la pone el ensamblado, que también trae de allí cómo se dice «desde» cada lugar, antes de la lógica */
{
  const build = read('escalas-build.js'), o = ['DATA', 'MIRADA', 'APP'].map(k => tpl.indexOf('{{' + k + '}}'));
  if (o.some((v, i) => i && v < o[i - 1])) fail('la plantilla debe cargar DATA, MIRADA y APP en ese orden');
  if (tpl.split('{{EXPO:mirada}}').length !== 2 || !tpl.includes('<p class="p-luz"><span id="p-light"></span><span id="p-otra" hidden> <a id="p-mirada" href="{{EXPO:mirada}}"></a></span></p>') || !build.includes("vecinas: ['mirada']") || !build.includes("MIRADA: require('../mirada/mirada-partes.js').desdeJs,")) fail('la plantilla debe enlazar una vez con «Qué verían hoy de nosotros», en la ficha, y escalas-build.js declararla vecina y pedirle cómo dice «desde» cada lugar');
  if (!/const MIRADA_BASE = \$\('#p-mirada'\)\.getAttribute\('href'\);/.test(app) || !/const lugar = Object\.prototype\.hasOwnProperty\.call\(MIRADA, o\.id\) \? MIRADA\[o\.id\] : ''/.test(app) || !/\$\('#p-otra'\)\.hidden = !de;/.test(app) || !/\$\('#p-mirada'\)\.href = MIRADA_BASE \+ '#luz&lugar=' \+ lugar;/.test(app)) fail('escalas-app.js ya no compone el enlace con «Qué verían hoy de nosotros» a partir de MIRADA y de DESDE_LUGAR: revisar esta comprobación');
}
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
/* Un toque en el visor abre la ficha al levantar el dedo, y en una pantalla táctil el navegador manda después un «mousedown»
   y un «click» al mismo punto, que caen en la ficha recién abierta. El toque que la abre apunta la hora; el visor anula en
   el «touchend» lo que vendría detrás y, por si llega, ese click se descarta. Y el visor no escucha el «click», que le
   quitaría al dedo la ayuda del navegador junto a los botones (NOTAS) */
{
  const fin = (/\nfunction pointerEnd\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  const abre = fin.match(/\bselect\(/g) || [], apunta = fin.match(/\bselect\([^;]*\);\s*abierta = performance\.now\(\);/g) || [];
  if (!abre.length || abre.length !== apunta.length) fail('escalas-app.js: el toque que abre la ficha al levantar el dedo (pointerEnd) debe apuntar la hora en «abierta»');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*abierta = 0;\s*\}, true\)/.test(app)) fail('escalas-app.js: un toque nuevo debe poner «abierta» a cero antes que nada (pointerdown en captura)');
  if (/stage\.addEventListener\('click'/.test(app)) fail('escalas-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(abierta && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('escalas-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás del toque que abrió la ficha');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/abierta = 0;/.test(quita) || !/panel\.contains\(e\.target\)/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('escalas-app.js: falta el «click» en captura que descarta el que cae en la ficha recién abierta por un toque');
}
/* La exposición se vuelve a abrir donde se dejó: se guarda también lo que se movió justo antes de parar o de salir (NOTAS). Se hace correr el
   bucle de verdad con un reloj de mentira y sin nada que dibujar, y se abre otra vez con lo guardado */
{
  const trozo = re => (re.exec(app) || [''])[0], bucle = trozo(/\nfunction frame\(t\) \{\n[^]*?\n\}\n/), guarda = trozo(/\nfunction guardar\(\) \{\n[^]*?\n\}\n(?=const alSalir = )/);
  const sale = trozo(/\nconst alSalir = [^\n]*\naddEventListener\([^\n]*\n/), abre = trozo(/\n\(function start\(\) \{\n[^]*?\n\}\)\(\);\n/);
  if (!bucle || !guarda || !sale || !abre) fail('no encuentro en escalas-app.js el bucle (frame), guardar, alSalir o start, los que guardan la posición y la vuelven a leer');
  else {
    const G = vm.runInNewContext(`(() => {
      let ahora = 0; const cajon = {}, escrito = [], oye = {}, nada = () => {}, addEventListener = (n, f) => { oye[n] = f; }, document = { addEventListener }, performance = { now: () => ahora }, location = { hash: '' };
      const avanza = nada, localStorage = { getItem: k => k in cajon ? cajon[k] : null, setItem: (k, v) => { cajon[k] = String(v); escrito.push(cajon[k]); } }, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), byId = {}, logFor = () => 0;
      const reduced = false, pide = nada, ponHash = nada, hideHint = nada, setTimeout = nada, hint = { classList: { remove: nada } }, select = nada, asienta = nada, layout = nada, processQueue = nada, drawScene = nada, requestAnimationFrame = nada, S = { min: -40, max: 40, logS: 0, target: 0, lastT: 0, frame: 0, dirty: true, saveAt: 0, saved: null, tour: false };
      ${guarda}${sale}${bucle}
      return { oye: n => oye[n] && oye[n](), saca: () => escrito.splice(0).join(' '), mueve: v => { S.target = v; }, recorre: si => { S.tour = si; },
        pasan: ms => { for (const fin = ahora + ms; ahora < fin;) frame(ahora += 16); }, reabre: () => { S.logS = S.target = 0; ${abre} return [S.logS, S.target].join(); } }; })()`);
    const guardado = (que, v) => { const h = G.saca(); if (h !== v) fail('escalas-app.js: ' + que + ' (ha guardado «' + h + '» y se esperaba «' + v + '»)'); };
    G.oye('pagehide'); guardado('una pestaña que no se ha llegado a ver no tiene nada que guardar', '');
    G.pasan(16); guardado('al abrirse, guarda la posición', '0');
    G.mueve(.003); G.pasan(48); G.mueve(.0052); G.pasan(2000); guardado('lo que se movió justo antes de parar también se guarda, aunque sea poco', '0.0052');
    if (G.reabre() !== '0.0052,0.0052') fail('escalas-app.js: al volver a abrirse no lee la posición que guardó');
    G.pasan(5000); guardado('si nada se mueve, no vuelve a guardar', '');
    G.recorre(true); G.mueve(1.5); G.pasan(2000); G.oye('pagehide'); guardado('por donde pasa el recorrido no es donde se dejó', ''); G.mueve(.0052); G.recorre(false); G.pasan(2000); guardado('tras el recorrido, si se vuelve al mismo sitio, tampoco guarda', '');
    for (const [n, v] of [['pagehide', 3.25], ['visibilitychange', 4.5]]) { G.mueve(v); G.oye(n); guardado('al salir o al cambiar de pestaña («' + n + '») guarda sin esperar adonde se iba', String(v)); }
  }
}
/* Lo que se ve se dice con una sola frase al asentarse el movimiento, venga de donde venga, o al abrirse una ficha; lo de antes se borra en el
   acto y lo dicho se vacía a los pocos segundos. Al abrir la página no se dice nada, ni se repite lo ya dicho (NOTAS). Se prueban las
   funciones de verdad con un reloj de mentira */
{
  const voz = (/\nconst live = \$\('#live'\);[^\n]*\nfunction callar\(\)[^]*?\nfunction frase\(\) \{\n[^]*?\n\}\n/.exec(app) || [''])[0];
  if (!voz || !/if \(S\.dirty\) \{ layout\(\); asienta\(\); S\.dirty = false; \}/.test(app) || !/\ndicho = va = donde\(\);\nrequestAnimationFrame\(frame\);/.test(app) || !/id="live" class="sr" role="status" aria-live="polite"/.test(tpl)) fail('escalas-app.js: falta anunciar lo que se ve cuando el movimiento se asienta (asienta, frase y #live)');
  else if (/<aside id="panel"[^>]*aria-live/.test(tpl)) fail('la ficha no es una región viva: lo que dice lo dice #live, entero y una vez');
  else {
    const V = vm.runInNewContext(`(() => {
      let espera = null; const setTimeout = (f, ms) => { espera = { f, ms }; return 1; }, clearTimeout = () => { espera = null; }, el = {}, $ = id => el[id] || (el[id] = { textContent: '' });
      const O = { 1: { n: 'uno', sub: 'largo', d: 'Es uno.' }, 2: { n: 'dos', sub: 'alto', d: 'Es dos.' } }, S = { target: 0, sel: null, tour: false }, foco = x => x, lectura = x => ({ o: O[x], ri: 0, cifra: x + ' m', luz: 'Luz' }), T = { realms: { r: ['Reino'] } }, REALMS = [[0, 'r']], luzDe = () => 'Tarda.';
      ${voz} dicho = va = donde();
      return { va: (x, ficha, tour) => { S.target = x; S.sel = ficha ? O[ficha] : null; S.tour = !!tour; asienta(); asienta(); return live.textContent; }, pasa: ms => { if (espera && espera.ms <= ms) { const { f } = espera; espera = null; f(); } return live.textContent; } }; })()`);
    const dice = (que, v, s) => { if (v !== s) fail('escalas-app.js: ' + que + ' (dice «' + v + '»)'); };
    V.va(0); dice('al abrirse no anuncia nada', V.pasa(9e3), ''); V.va(.5); dice('mientras se mueve calla', V.pasa(100), ''); dice('entre dos objetos anuncia la escala y la cifra', V.pasa(1e3), 'Reino: 0.5 m. Luz.');
    dice('repintar no lo borra', V.va(.5), 'Reino: 0.5 m. Luz.'); dice('con el cambio se borra en el acto', V.va(1), ''); dice('parado en un objeto dice cuál es', V.pasa(1e3), 'uno. Reino: 1 m. Luz.'); dice('a los tres segundos sigue ahí', V.pasa(3e3), 'uno. Reino: 1 m. Luz.'); dice('y a los pocos segundos se vacía', V.pasa(6e3), '');
    V.va(2, 2); dice('la ficha se dice entera', V.pasa(1e3), 'dos. 2 m, alto. Es dos. Tarda.'); V.va(2); dice('al cerrarla no repite nada', V.pasa(1e3), ''); V.va(2.5, 2); dice('con la ficha abierta y en otro sitio dice el sitio', V.pasa(1e3), 'Reino: 2.5 m. Luz.');
    V.va(1, 1, true); dice('en el recorrido, solo el nombre y la cifra', V.pasa(1e3), 'uno. Reino: 1 m. Luz.');
  }
}
/* un rótulo se mide con su letra, y cada peso llega cuando llega: al llegar se vuelven a medir, o se pisan o se cortan (NOTAS) */
if (!/\nconst letras = \(\) => \{ medirRotulos\(\); bordes\(\); \};/.test(app) || !/document\.fonts\.ready\.then\(letras\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', letras\)/.test(app)) fail('escalas-app.js debe volver a medir los rótulos y los bordes cuando llega una tipografía (fonts.ready y loadingdone)');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
/* el buscador compara lo que se teclea, con espacios normales, con textos que `prose` ya ha afinado: norm los iguala */
const norm = vm.runInNewContext((/\nconst norm = (s => .*);\n/.exec(app) || [])[1] || 'null');
if (typeof norm !== 'function') fail('no encuentro en escalas-app.js la función norm del buscador');
/* la cifra grande y la notación científica, que van juntas en la ficha y en el pie, se redondean igual */
const cienDe = vm.runInNewContext('(withUnit, sci) => ' + ((/\nconst cien = (m => .*);\n/.exec(app) || [])[1] || 'null'));

/* 3. textos: un archivo por idioma; el español es la referencia y los demás deben tener las mismas claves */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^escalas-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta escalas-textos.es.js');
const texts = {}, summary = [], figSummary = []; let enlaces = 0;
for (const lang of langs) {
  const file = 'escalas-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const { prose, withUnit, sci, fmtLen } = base.BASEFMT(lang), cien = cienDe(withUnit, sci), cifras = s => s.split(/×|[a-zµ]/i)[0].replace(/\D/g, '').replace(/^0+/, '');
  if (!cien) err('no encuentro en escalas-app.js la función cien de la notación científica');
  else for (const o of OBJECTS) { const a = fmtLen(o.s), b = cien(o.s), n = Math.min(3, cifras(a).length), v = s => (+('.' + cifras(s))).toPrecision(n); if (/m$/.test(a) && v(a) !== v(b)) err('en', o.id, 'no casan', a, 'y', b); }
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('escalas-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('escalas-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  if (!same(Object.keys(T.cats), Object.keys(CATS))) err('cats no coincide con las categorías del catálogo');
  for (const [k, v] of Object.entries(T.cats)) str(v, 'cats.' + k);
  if (!same(Object.keys(T.realms), realmIds)) err('realms no coincide con los reinos del catálogo');
  for (const [k, v] of Object.entries(T.realms)) { if (!Array.isArray(v) || v.length !== 2) err('realms.' + k, 'debe ser [nombre, subtítulo]'); else { str(v[0], 'realms.' + k); str(v[1], 'realms.' + k); } }
  for (const o of OBJECTS) {
    const t = T.obj[o.id];
    if (!t) { err('falta el objeto', o.id); continue; }
    str(t.n, o.id + '.n'); str(t.sub, o.id + '.sub'); str(t.d, o.id + '.d (descripción)', 40);
    for (const c of DICE[o.id] || []) if (c instanceof RegExp ? !c.test(t.d) : !String(t.d).includes(c)) err(o.id + '.d', 'no dice «' + c + '», que es la cifra comprobada');
    if (norm && t.d && norm(prose(t.d)) !== norm(t.d)) err(o.id + '.d', 'no saldría en el buscador al teclear una de sus cifras');
    for (const k of Object.keys(t)) if (!['n', 'sub', 'd', 'lab', 'img'].includes(k)) err(o.id, 'tiene un campo desconocido:', k);
    if ('img' in t) { str(t.img, o.id + '.img (nota de la imagen)', 20); if (!IMAGENES[o.id]) err(o.id, 'lleva img y no tiene imagen'); }
    if ('lab' in t) { str(t.lab, o.id + '.lab'); if (!ICON.make([o.i[0], Object.assign({}, o.i[1], { label: '§§' })]).includes('§§')) err(o.id, 'lleva lab y su icono no admite rótulo'); }
    const svg = ICON.make('lab' in t ? [o.i[0], Object.assign({}, o.i[1], { label: t.lab })] : o.i);
    if (!svg.startsWith('<svg') || !svg.endsWith('</svg>') || /NaN|undefined/.test(svg)) err('SVG defectuoso en', o.id);
  }
  for (const id of Object.keys(T.obj)) if (!ids.has(id)) err('objeto que no está en el catálogo:', id);
  /* lo que se lee en el enlace de cada objeto que es un lugar de «Qué verían hoy de nosotros»: empieza por cómo dice ella «desde» ese lugar, sigue
     con el nombre que ella se da en este idioma (en minúscula, tras los dos puntos) y no es una frase con punto */
  { const de = DESDE(lang).lugares, otra = loadTexts(path.join(here, '..', 'mirada', 'mirada-textos.' + lang + '.js')).ui.titulo, cola = ': ' + otra.charAt(0).toLocaleLowerCase(lang) + otra.slice(1);
    for (const [id, lugar] of Object.entries(MIRADA || {})) { const t = de[lugar] && typeof T.f.fichaMirada === 'function' ? T.f.fichaMirada(de[lugar]) : ''; str(t, 'el enlace de ' + id + ' con «Qué verían hoy de nosotros»', 20); if (t && (t !== de[lugar] + cola || t.length > 90)) err('el enlace de', id, 'con «Qué verían hoy de nosotros» debería ser «' + de[lugar] + cola + '» y es', '«' + t + '»'); enlaces++; } }
  if (ref && T !== ref) {
    if (!same(Object.keys(T.ui), Object.keys(ref.ui))) err('ui no tiene las mismas claves que el español:', Object.keys(ref.ui).filter(k => !(k in T.ui)).concat(Object.keys(T.ui).filter(k => !(k in ref.ui))).join(', '));
    if (!same(Object.keys(T.f), Object.keys(ref.f))) err('f no tiene las mismas frases que el español');
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    for (const o of OBJECTS) for (const k of ['lab', 'img']) if (T.obj[o.id] && ref.obj[o.id] && (k in T.obj[o.id]) !== (k in ref.obj[o.id])) err(o.id, 'lleva', k, 'en un idioma y no en el otro');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala (billón = 10¹², billion = 10⁹) */
    const pairs = Object.keys(ref.ui).map(k => ['ui «' + k + '»', ref.ui[k], T.ui[k]]).concat(Object.keys(ref.cats).map(k => ['cats.' + k, ref.cats[k], T.cats[k]]));
    for (const id of realmIds) if (T.realms[id]) pairs.push(['realms.' + id, ref.realms[id].join(' | '), T.realms[id].join(' | ')]);
    for (const o of OBJECTS) for (const k of ['n', 'sub', 'd', 'lab', 'img']) if (ref.obj[o.id] && T.obj[o.id] && k in ref.obj[o.id] && k in T.obj[o.id]) pairs.push([o.id + '.' + k, ref.obj[o.id][k], T.obj[o.id][k]]);
    let figs = 0;
    for (const [what, a, b] of pairs) { if (typeof a !== 'string' || typeof b !== 'string') continue; figs++; const d = sameFigures(a, 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1])); }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.obj).length} fichas)`);
}

const cats = {}; for (const o of OBJECTS) cats[o.c] = (cats[o.c] || 0) + 1;
console.log('objetos:', OBJECTS.length, cats);
const kb = n => (n / 1024).toFixed(1).replace('.', ','), mayor = pesos.slice().sort((a, b) => b[1] - a[1])[0];
console.log(`imágenes: ${pesos.length}, ${kb(pesoTotal)} KB (${kb(pesoMedio)} de media; la mayor, ${mayor ? mayor[0] + ', ' + kb(mayor[1]) : '—'})`);
if (salen.length) console.log('  se salen de su cuadro más de un 25 % del lado:', salen.sort((a, b) => b[1] - a[1]).map(([id, v]) => `${id} ${Math.round(v)} %`).join(', '));
console.log(`enlaces con «Qué verían hoy de nosotros»: ${Object.keys(MIRADA || {}).length} objetos, ${enlaces} rótulos en ${langs.length} idiomas`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
