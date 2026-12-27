/* Comprueba «El mapa que miente» sin navegador: la esfera y sus giros; los siete mapas, contra los valores que da PROJ
   tecleados aquí y contra sus fórmulas; la familia del mando, contra la fuerza bruta; lo que un mapa agranda una
   figura medido por su borde, contra casquetes con solución exacta y contra el muestreo; las siluetas, contra las
   superficies de sus fuentes tecleadas otra vez (la tabla de la ONU, la del censo de los Estados Unidos y la del
   British Antarctic Survey); la ruta, contra otras fórmulas; la cáscara, contra una integral; los datos, la
   plantilla, los textos de cada idioma y que cada texto traducido diga las mismas cifras que el original. Cada cifra
   que dicen los textos se vuelve a calcular, y se escribe con las mismas funciones que usa la aplicación.
   Uso: node mapa-check.js [carpeta]
   Con la carpeta donde estén los archivos de Natural Earth (ver mapa-piezas-gen.js) comprueba además que
   mapa-piezas.js es, letra por letra, lo que escribe la herramienta. Sin ella lo vigila una huella. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));

const ctx = { console }; vm.createContext(ctx);
vm.runInContext(['../luna/luna-mapa.js', '../luna/luna-render.js', 'mapa-geo.js', 'mapa-ras.js', 'mapa-piezas.js', 'mapa-data.js'].map(read).join('\n')
  + '\nthis.X = { GEO, RAS, SILUETAS, LAND, RENDER, VISTAS, MARGEN, HOLGURA, PIEZAS, INICIAL, LADO, PASO, PROPIEDADES, MAPAS, ENTRE, MANDO, BORDE, CIRCULOS, CIUDADES, RUTA, CUADRICULA, CASCARA, MODOS, IMAGEN, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { GEO, RAS, SILUETAS, LAND, RENDER, VISTAS, MARGEN, HOLGURA, PIEZAS, INICIAL, LADO, PASO, PROPIEDADES, MAPAS, ENTRE, MANDO, BORDE, CIRCULOS, CIUDADES, RUTA, CUADRICULA, CASCARA, MODOS, IMAGEN, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const { PI, TAU, MEDIO, RAD, R } = GEO;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const pc = x => (x * 100).toFixed(3) + ' %', ex = x => x.toExponential(1);
/* números al azar, pero los mismos cada vez */
let semilla = 20261222; const azar = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
/* la integral de f entre a y b por la regla de Simpson, con n tramos (par) */
const simpson = (f, a, b, n) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };

/* ---------- 1. la esfera ---------- */
if (R !== 6371.0088) fail('el radio de la Tierra debe ser el radio medio de la IUGG, 6371,0088 km');
let peorGiro = 0, peorCentro = 0;
for (let i = 0; i < 400; i++) {
  const lon = (azar() * 2 - 1) * PI, lat = (azar() * 2 - 1) * MEDIO, m = GEO.giro(lon, lat), cf = Math.cos(lat), sf = Math.sin(lat), cl = Math.cos(lon), sl = Math.sin(lon);
  /* las columnas del giro son, en ese punto, el vector del punto, el este y el norte */
  const quiere = [[cf * cl, cf * sl, sf], [-sl, cl, 0], [-sf * cl, -sf * sl, cf]];
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((v, k) => { const o = GEO.lleva(m, v); for (let j = 0; j < 3; j++) peorGiro = Math.max(peorGiro, Math.abs(o[j] - quiere[k][j])); });
  const v = GEO.vec((azar() * 2 - 1) * PI, (azar() * 2 - 1) * MEDIO), w = GEO.trae(m, GEO.lleva(m, v));
  for (let j = 0; j < 3; j++) peorGiro = Math.max(peorGiro, Math.abs(w[j] - v[j]));
  /* arrastrar: con el centro donde dice centroPara, el punto o de la figura cae sobre q; si q queda más cerca del
     polo de lo que ese punto puede llegar, al menos queda en su meridiano */
  const o = GEO.vec((azar() * 2 - 1) * .9, (azar() * 2 - 1) * .9), q = GEO.vec(lon, lat), c = GEO.centroPara(o, q), p = GEO.lleva(GEO.giro(c[0], c[1]), o);
  const llega = Math.abs(q[2]) <= Math.hypot(o[0], o[2]) - 1e-9 && Math.abs(c[1]) < MEDIO - 1e-9;
  if (llega) peorCentro = Math.max(peorCentro, GEO.angulo(p, q));
  else if (Math.hypot(p[0], p[1]) > 1e-6 && Math.abs(GEO.envuelve(Math.atan2(p[1], p[0]) - lon)) > 1e-9) fail('centroPara: el punto que se arrastra no queda en el meridiano del puntero');
}
if (peorGiro > 1e-14) fail('giro, lleva o trae no hacen un giro que deje el norte arriba:', peorGiro);
if (peorCentro > 1e-9) fail('centroPara no deja el punto cogido bajo el puntero:', peorCentro);
if (!rel(GEO.angulo(GEO.vec(0, 0), GEO.vec(1e-9, 0)), 1e-9, 1e-12) || !igual(GEO.angulo(GEO.vec(0, 0), GEO.vec(PI, 0)), PI, 1e-15)) fail('angulo pierde cifras con ángulos muy pequeños o falla con los opuestos');
if (GEO.envuelve(PI) !== PI || GEO.envuelve(-PI) !== PI || !igual(GEO.envuelve(.5 + TAU), .5, 1e-12) || !igual(GEO.envuelve(-.5 - 2 * TAU), -.5, 1e-12)) fail('envuelve no lleva las longitudes a (−π, π]');

/* ---------- 2. los mapas ---------- */
/* Ocho puntos [longitud, latitud] y lo que da PROJ 9.8.1 para cada mapa sobre una esfera de radio 1, tecleado de su
   salida (pyproj, con +R=1): merc; cea con lat_ts=0 (solo la y; la x es la longitud) y con lat_ts=45; eqc; eqearth;
   aeqd con lat_0=90; wintri (con +lat_1=50.4597762521898, que es arccos(2/π): PROJ, sin ese dato, toma otro). */
const PUNTOS = [[-75, 35], [100, -20], [-41.3, 74.8], [139.69, 35.69], [170, -80], [0, 0], [-120, 60], [45, -45]];
const PROJ = {
  mercator: [[-1.308996939, 0.652836580], [1.745329252, -0.356378505], [-0.720820981, 2.014189619], [2.438050432, 0.667600784], [2.967059728, -2.436246054], [0, 0], [-2.094395102, 1.316957897], [0.785398163, -0.881373587]],
  lambert: [0.573576436, -0.342020143, 0.965016494, 0.583399467, -0.984807753, 0, 0.866025404, -0.707106781].map((y, i) => [PUNTOS[i][0] * RAD, y]),
  equi: PUNTOS.map(p => [p[0] * RAD, p[1] * RAD]),
  gallpeters: [[-0.925600612, 0.811159575], [1.234134149, -0.483689525], [-0.509697404, 1.364739414], [1.723961993, 0.825051439], [2.098028054, -1.392728481], [0, 0], [-1.480960979, 1.224744871], [0.555360367, -1.000000000]],
  equalearth: [[-1.029037082, 0.685334916], [1.460171093, -0.400825218], [-0.401183463, 1.251847553], [1.909434453, 0.697853766], [1.577484003, -1.288211196], [0, 0], [-1.359373392, 1.088300836], [0.579927250, -0.860231086]],
  acimutal: [[-0.927222230, -0.248448448], [1.890695157, 0.333380568], [-0.175091873, -0.199302897], [0.613210640, 0.722817385], [0.515224515, 2.921983424], [0, -1.570796327], [-0.453449841, 0.261799388], [1.666081102, -1.666081102]],
  winkel: [[-0.983133352, 0.631212329], [1.388567969, -0.372427268], [-0.355622534, 1.311198461], [1.798296143, 0.702544806], [1.213585066, -1.464233105], [0, 0], [-1.256146094, 1.113078203], [0.556971563, -0.793776757]],
};
/* y dos inversas: del punto (1, 0,5) del mapa, la longitud y la latitud en grados */
const PROJ_INV = { equalearth: [69.66980136, 25.10725722], winkel: [73.78449032, 27.71207919] };
const hacer = id => { const d = MAPAS.find(m => m.id === id); return d.p !== undefined ? GEO.cilindrico(d.p) : id === 'gallpeters' ? GEO.gallPeters() : id === 'equalearth' ? GEO.equalEarth() : id === 'acimutal' ? GEO.acimutal() : id === 'winkel' ? GEO.winkel() : null; };
const MAPA = {}; let peorProj = 0, peorVuelta = 0, peorRapida = 0;
if (!same(MAPAS.map(m => m.id), Object.keys(PROJ))) fail('los mapas de los datos no son los siete que esta comprobación coteja con PROJ');
for (const d of MAPAS) {
  const m = MAPA[d.id] = hacer(d.id), o = [0, 0], q = [0, 0];
  if (!m) { fail('mapa-geo.js no sabe hacer el mapa', d.id); continue; }
  PUNTOS.forEach((p, i) => {
    if (!m.fwd(p[0] * RAD, p[1] * RAD, o)) { fail(d.id, 'no dibuja el punto', p.join(', ')); return; }
    const e = Math.max(Math.abs(o[0] - PROJ[d.id][i][0]), Math.abs(o[1] - PROJ[d.id][i][1])); peorProj = Math.max(peorProj, e);
    if (e > 6e-10) fail(d.id, 'no coincide con PROJ en', p.join(', '), '→', o.join(', '));
  });
  /* ida y vuelta, en una red de puntos que no toca ni los polos ni el borde */
  for (let lon = -175; lon <= 175; lon += 10) for (let lat = -80; lat <= 80; lat += 8) {
    if (Math.abs(lat * RAD) >= m.fmax) continue;
    m.fwd(lon * RAD, lat * RAD, o);
    if (Math.abs(o[0]) > m.W + 1e-12 || Math.abs(o[1]) > m.H + 1e-12) fail(d.id, 'dibuja un punto fuera de su propio marco:', lon, lat);
    if (!m.inv(o[0], o[1], q)) { fail(d.id, 'no sabe volver del punto', lon, lat); continue; }
    const e = GEO.angulo(GEO.vec(lon * RAD, lat * RAD), GEO.vec(q[0], q[1])); peorVuelta = Math.max(peorVuelta, e);
    if (e > 2e-8) fail(d.id, 'no vuelve al mismo punto:', lon, lat, e);
    if (m.invRapida) { if (!m.invRapida(o[0], o[1], q)) fail(d.id, 'la inversa rápida no encuentra el punto', lon, lat); else peorRapida = Math.max(peorRapida, GEO.angulo(GEO.vec(lon * RAD, lat * RAD), GEO.vec(q[0], q[1]))); }
  }
  /* fuera del marco no hay mapa */
  if (m.inv(m.W * 1.01, 0, q) || m.inv(0, m.H * 1.01, q)) fail(d.id, 'da un punto de la Tierra para un punto de fuera del mapa');
  if (PROJ_INV[d.id]) { m.inv(1, .5, q); if (!igual(q[0] / RAD, PROJ_INV[d.id][0], 2e-7) || !igual(q[1] / RAD, PROJ_INV[d.id][1], 2e-7)) fail(d.id, 'su inversa no coincide con la de PROJ:', q[0] / RAD, q[1] / RAD); }
  /* el borde que se dibuja es el del mapa: cabe en su marco y lo toca por los cuatro lados */
  const b = m.contorno(), xs = b.map(p => p[0]), ys = b.map(p => p[1]);
  if (!igual(Math.max(...xs), m.W, 1e-9) || !igual(Math.min(...xs), -m.W, 1e-9) || !igual(Math.max(...ys), m.H, 1e-3) || !igual(Math.min(...ys), -m.H, 1e-3)) fail(d.id, 'su contorno no llena su marco');
}
/* la inversa rápida de Winkel solo sirve para rellenar el mapa: basta con que no se aparte lo que mide un píxel */
if (peorRapida > .004) fail('la inversa rápida de Winkel Tripel se aparta demasiado de la buena:', peorRapida / RAD, 'grados');
/* el tamaño de cada mapa, en radios: medio ancho y medio alto */
{ const T = { lambert: [PI, 1], equi: [PI, MEDIO], mercator: [PI, PI], gallpeters: [PI / Math.SQRT2, Math.SQRT2], equalearth: [2.7066297, 1.3173627], acimutal: [PI, PI], winkel: [1 + MEDIO, MEDIO] };
  for (const id of Object.keys(T)) if (MAPA[id] && (!igual(MAPA[id].W, T[id][0], 1e-6) || !igual(MAPA[id].H, T[id][1], 1e-6))) fail(id, 'no mide lo que debe:', MAPA[id].W, MAPA[id].H); }
const merc = MAPA.mercator, lam = MAPA.lambert, equi = MAPA.equi, aci = MAPA.acimutal;
const CORTE = Math.atan(Math.sinh(PI));                      /* donde el mapa de Mercator queda cuadrado */
if (!igual(merc.fmax, CORTE, 1e-12) || !igual(merc.fmax / RAD, 85.0511287798, 1e-9)) fail('Mercator debe cortarse a 85,0511°, donde queda cuadrado:', merc.fmax / RAD);
if (merc.fwd(0, 86 * RAD, [0, 0])) fail('Mercator no debe dibujar más allá de su corte');

/* la familia del mando: con la tabla (numérica) debe salir lo mismo que con las tres fórmulas, y lo mismo que
   integrando a lo bruto; y la latitud que da para una altura es la que dio esa altura */
let peorFam = 0, peorBruta = 0;
for (const p of [1, 0, -1]) {
  const a = GEO.cilindrico(p), b = GEO.cilindrico(p, true);
  if (!igual(a.fmax, b.fmax, 2e-7) || !igual(a.H, b.H, 1e-7)) fail('la familia numérica no acaba donde la fórmula con p =', p, ':', b.fmax / RAD, b.H);
  for (let g = -84; g <= 84; g += 3.5) { const e = Math.abs(a.y(g * RAD) - b.y(g * RAD)); peorFam = Math.max(peorFam, e); if (e > 5e-8) fail('la familia numérica se aparta de la fórmula con p =', p, 'a', g, 'grados:', e); }
}
/* Con otros exponentes, contra la integral hecha a lo bruto. Si el mapa llega al polo, su medio alto es toda la
   integral, que tiene fórmula: (√π/2)·Γ((p + 1)/2)/Γ(p/2 + 1). Si no (por debajo de p ≈ −0,6), se corta donde la
   integral vale π. */
const lgamma = x => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -.000005395239384953]; let a = 1.000000000190015, y = x; for (const c of g) a += c / ++y; const t = x + 5.5; return (x + .5) * Math.log(t) - t + Math.log(2.5066282746310005 * a / x); };
for (const p of [.5, .2, -.3, -.5, -.74, -.9]) {
  const m = GEO.cilindrico(p, true), o = [0, 0], entero = Math.sqrt(PI) / 2 * Math.exp(lgamma((p + 1) / 2) - lgamma(p / 2 + 1));
  for (const g of [5, 30, 60, 75, 85, 89]) {
    const f = g * RAD; if (f >= m.fmax) continue;
    const y = simpson(t => Math.pow(Math.cos(t), p), 0, f, 20000), e = Math.abs(m.y(f) - y); peorBruta = Math.max(peorBruta, e / y);
    if (e > 2e-7 * Math.max(1, y)) fail('la familia con p =', p, 'no coincide con la integral a', g, 'grados:', m.y(f), y);
    if (!igual(m.y(-f), -m.y(f), 1e-15)) fail('la familia con p =', p, 'no es simétrica');
    m.inv(0, m.y(f), o); if (!igual(o[1], f, 1e-8)) fail('la familia con p =', p, 'no vuelve a la latitud', g, ':', o[1] / RAD);
  }
  if (m.igual) fail('un mapa de la familia con p =', p, 'no conserva las superficies');
  if (entero < PI) { if (m.fmax !== MEDIO || !igual(m.H, entero, 2e-6)) fail('con p =', p, 'el mapa debería llegar al polo y medir de medio alto', entero, ':', m.fmax / RAD, m.H); }
  else if (!(m.fmax < MEDIO) || !igual(m.H, PI, 1e-9) || !igual(simpson(t => Math.pow(Math.cos(t), p), 0, m.fmax, 20000), PI, 2e-6)) fail('con p =', p, 'el mapa debería cortarse donde mide de alto lo que de medio ancho:', m.fmax / RAD, m.H);
}

/* Lo que cada mapa le hace a un punto, contra su fórmula: h, lo que estira el meridiano; k, el paralelo. Y lo que
   dice el marcador (mapa-data.js) se mide: quien dice conservar las superficies las conserva en todas partes; quien
   dice conservar las formas estira igual en todas las direcciones; y los demás, no. */
const RED = []; for (let lon = -170; lon <= 170; lon += 20) for (let lat = -80; lat <= 80; lat += 10) RED.push([lon * RAD, lat * RAD]);
const peor = (m, f) => RED.reduce((s, p) => Math.abs(p[1]) < m.fmax - .01 ? Math.max(s, f(GEO.escala(m, p[0], p[1]), p)) : s, 0);
if (peor(merc, (t, p) => Math.abs(t.h - 1 / Math.cos(p[1])) + Math.abs(t.k - 1 / Math.cos(p[1]))) > 1e-6) fail('la escala de Mercator no es 1/cos φ en las dos direcciones');
if (peor(lam, (t, p) => Math.abs(t.h - Math.cos(p[1])) + Math.abs(t.k - 1 / Math.cos(p[1]))) > 1e-6) fail('la escala de Lambert no es cos φ a lo alto y 1/cos φ a lo ancho');
if (peor(equi, (t, p) => Math.abs(t.h - 1) + Math.abs(t.k - 1 / Math.cos(p[1]))) > 1e-6) fail('la escala del equirrectangular no es 1 a lo alto y 1/cos φ a lo ancho');
if (peor(MAPA.gallpeters, (t, p) => Math.abs(t.h - Math.SQRT2 * Math.cos(p[1])) + Math.abs(t.k - 1 / (Math.SQRT2 * Math.cos(p[1])))) > 1e-6) fail('la escala de Gall-Peters no es la del cilíndrico de áreas iguales con la escala justa a 45°');
if (peor(aci, (t, p) => Math.abs(t.h - 1) + Math.abs(t.k - (MEDIO - p[1]) / Math.cos(p[1]))) > 1e-6) fail('la escala del acimutal no es 1 hacia el centro y r/cos φ alrededor');
{ const t = GEO.escala(MAPA.gallpeters, .3, 45 * RAD); if (!igual(t.a, 1, 1e-7) || !igual(t.b, 1, 1e-7)) fail('Gall-Peters debería tener la escala justa a 45°:', t.a, t.b); }
for (const d of MAPAS) {
  const m = MAPA[d.id]; if (!m) continue;
  const sup = peor(m, t => Math.abs(t.s - 1)), forma = peor(m, t => Math.abs(t.a / t.b - 1)), alto = peor(m, t => Math.abs(t.h - 1));
  if ((d.marca[0] === 2) !== (sup < 1e-6) || (d.marca[0] === 2) !== !!m.igual) fail(d.id, 'el marcador y la geometría no dicen lo mismo de las superficies:', d.marca[0], sup);
  if ((d.marca[1] === 2) !== (forma < 1e-6)) fail(d.id, 'el marcador y la geometría no dicen lo mismo de las formas:', d.marca[1], forma);
  if (d.marca[0] === 1 || d.marca[1] === 1) fail(d.id, 'las superficies y las formas se conservan en todo el mapa o no se conservan');
  /* la distancia: nadie la conserva entera; a medias, quien no estira los meridianos (o los radios desde el centro) */
  if (d.marca[2] === 2 || (d.marca[2] === 1) !== (alto < 1e-6)) fail(d.id, 'el marcador y la geometría no dicen lo mismo de las distancias:', d.marca[2], alto);
  if (d.marca.every(x => x === 2)) fail(d.id, 'ningún mapa plano puede conservar las cuatro cosas');
}
/* la dirección: entera, solo Mercator (ahí un rumbo fijo es una recta, y se mira más abajo, con la ruta); a medias,
   el acimutal: desde su centro, el ángulo del dibujo es la longitud */
if (MAPAS.some(d => (d.marca[3] === 2) !== (d.id === 'mercator') || (d.marca[3] === 1) !== (d.id === 'acimutal'))) fail('la dirección la conserva entera Mercator y, desde su centro, el acimutal: el marcador dice otra cosa');
{ const o = [0, 0]; for (const g of [-150, -40, 10, 95]) { aci.fwd(g * RAD, 40 * RAD, o); if (!igual(GEO.envuelve(Math.atan2(o[0], -o[1]) - g * RAD), 0, 1e-12) || !igual(Math.hypot(o[0], o[1]), 50 * RAD, 1e-12)) fail('en el acimutal, la dirección y la distancia desde el centro deben ser las de verdad'); } }
/* un punto del mando sin nombre no conserva nada */
{ const m = GEO.cilindrico(.5, true); if (peor(m, t => Math.abs(t.s - 1)) < .05 || peor(m, t => Math.abs(t.a / t.b - 1)) < .05 || peor(m, t => Math.abs(t.h - 1)) < .05 || ENTRE.some(x => x !== 0)) fail('un mapa de la familia sin nombre no conserva nada, y así debe decirlo ENTRE'); }
const MERC60 = GEO.escala(merc, 0, 60 * RAD).s, MERC80 = GEO.escala(merc, 0, 80 * RAD).s;
if (!igual(MERC60, 4, 1e-6) || !igual(MERC80, 1 / Math.cos(80 * RAD) ** 2, 1e-5)) fail('Mercator debería agrandar 4 veces las superficies a 60° y 33 a 80°:', MERC60, MERC80);

/* ---------- 3. superficies: las siluetas y sus fuentes ---------- */
/* el lado de un anillo es una recta en el plano de la longitud y la latitud: un «rectángulo» de ese plano tiene
   superficie exacta, y un lado inclinado se compara con la integral hecha a lo bruto */
{ const a = GEO.superficie([[[10, 20], [50, 20], [50, 60], [10, 60]]]), q = 40 * RAD * (Math.sin(60 * RAD) - Math.sin(20 * RAD));
  if (!rel(a, q, 1e-13)) fail('la superficie de un rectángulo de longitudes y latitudes no es la exacta:', a, q);
  /* un triángulo con dos lados inclinados: (0,0), (40,0), (40,50) */
  const t = GEO.superficie([[[0, 0], [40, 0], [40, 50]]]), b = simpson(l => Math.sin(l * 50 / 40), 0, 40 * RAD, 4000);
  if (!rel(t, b, 1e-10)) fail('la superficie con un lado inclinado no coincide con la integral:', t, b); }

/* La tabla 3 del anuario demográfico de las Naciones Unidas de 2024 («surface area», km²), tecleada otra vez de su
   PDF: las piezas que salen de ella… */
const ONU = { groenlandia: 2166086, rusia: 17098246, canada: 9984670, brasil: 8510417, australia: 7692024, mexico: 1964375, rdcongo: 2345410, kazajistan: 2724910, indonesia: 1892410,
  mongolia: 1564116, peru: 1285216, colombia: 1141748, sudafrica: 1221037, madagascar: 587041, espana: 506009, francia: 551500, alemania: 357581, italia: 302068, noruega: 323772,
  suecia: 438574, finlandia: 336884, nuevazelanda: 268164,
  china: 9600000, india: 3287263, argelia: 2381741, chile: 756102, ucrania: 603500, filipinas: 300000, reinounido: 244376, islandia: 103000 };
/* las que entran con holgura: su silueta se aparta de esa cifra más del 2 % de todas y menos del 5 %; tecleadas aquí
   otra vez, con el signo de lo que se apartan. De tres la causa está medida y de las otras solo en parte
   (mapa-NOTAS.md, decisión 5), y la nota de la exposición lo dice así, con sus nombres */
const HOLGADAS = { china: -1, india: -1, argelia: -1, chile: -1, filipinas: -1, reinounido: -1, islandia: -1 };
const CAUSA_MEDIDA = ['india', 'reinounido', 'islandia'];
/* … y su parte de África, fila a fila y con los nombres de la tabla. Sudán viene en blanco. */
const AFRICA_ONU = { Algeria: 2381741, Angola: 1246700, Benin: 114763, Botswana: 581730, 'Burkina Faso': 272969, Burundi: 27834, 'Cabo Verde': 4033, Cameroon: 475650, 'Central African Republic': 622984,
  Chad: 1284000, Comoros: 2235, Congo: 342000, 'Côte d\'Ivoire': 322462, 'Democratic Republic of the Congo': 2345410, Djibouti: 23200, Egypt: 1002000, 'Equatorial Guinea': 28051, Eritrea: 121144,
  Eswatini: 17363, Ethiopia: 1104300, Gabon: 267668, Gambia: 11295, Ghana: 238537, Guinea: 245836, 'Guinea-Bissau': 36125, Kenya: 591958, Lesotho: 30355, Liberia: 111369, Libya: 1676198,
  Madagascar: 587041, Malawi: 117726, Mali: 1240192, Mauritania: 1030700, Mauritius: 1979, Mayotte: 368, Morocco: 446550, Mozambique: 799380, Namibia: 825229, Niger: 1267000, Nigeria: 923768,
  'Republic of South Sudan': 658841, Reunion: 2510, Rwanda: 26338, 'Saint Helena ex. dep.': 123, 'Saint Helena: Ascension': 88, 'Saint Helena: Tristan da Cunha': 98, 'Sao Tome and Principe': 964,
  Senegal: 196712, Seychelles: 457, 'Sierra Leone': 72300, Somalia: 637657, 'South Africa': 1221037, Sudan: null, Togo: 56785, Tunisia: 163610, Uganda: 241550, 'United Republic of Tanzania': 947303,
  'Western Sahara': 266000, Zambia: 752612, Zimbabwe: 390757 };
const SUDAN_BM = 1878000;                                    /* Banco Mundial, indicador AG.SRF.TOTL.K2 */
const AFRICA_SUMA = Object.values(AFRICA_ONU).reduce((s, x) => s + (x || 0), 0);
if (Object.keys(AFRICA_ONU).length !== 60 || AFRICA_SUMA !== 28405585) fail('la parte de África de la tabla de la ONU ya no suma lo que sumaba al teclearla:', Object.keys(AFRICA_ONU).length, AFRICA_SUMA);
if (AFRICA_ONU['Democratic Republic of the Congo'] !== ONU.rdcongo || AFRICA_ONU.Madagascar !== ONU.madagascar || AFRICA_ONU['South Africa'] !== ONU.sudafrica || AFRICA_ONU.Algeria !== ONU.argelia) fail('las dos copias de la tabla de la ONU no dicen lo mismo de un país');
/* la Oficina del Censo de los Estados Unidos (2010, «State Area Measurements»), en km²: el país (los 50 estados y el
   distrito de Columbia) y Alaska. De Alaska cuenta la tierra firme; del país, además, las aguas interiores y los
   Grandes Lagos, que es lo que dibuja la silueta */
const CENSO = { pais: { total: 9833517, tierra: 9147593, interiores: 221824, costeras: 109652, lagos: 155643, territorial: 198806 }, alaska: { total: 1723337, tierra: 1477953, interiores: 49997, costeras: 67647, lagos: 0, territorial: 127739 } };
for (const k of Object.keys(CENSO)) { const c = CENSO[k]; if (Math.abs(c.tierra + c.interiores + c.costeras + c.lagos + c.territorial - c.total) > 2) fail('las partes de la tabla del censo no suman su total:', k); }
/* el British Antarctic Survey: la Antártida con sus plataformas de hielo y sus islas */
const BAS = 13829430;
const REF = Object.assign({}, ONU, { africa: AFRICA_SUMA + SUDAN_BM, antartida: BAS, alaska: CENSO.alaska.tierra, eeuu: CENSO.pais.tierra + CENSO.pais.interiores + CENSO.pais.lagos });
const DE = { onu: Object.keys(ONU), suma: ['africa'], bas: ['antartida'], censo: ['alaska', 'eeuu'] };

const idOk = id => /^[a-z][a-z0-9]*$/.test(id);
const piezaIds = PIEZAS.map(p => p.id), paises = PIEZAS.filter(p => p.radio === undefined), circulos = PIEZAS.filter(p => p.radio !== undefined);
if (new Set(piezaIds).size !== piezaIds.length || !piezaIds.every(idOk) || piezaIds.includes('nada')) fail('ids de pieza repetidos o no válidos («nada» es, en el enlace, ninguna)');
if (!same(paises.map(p => p.id), Object.keys(SILUETAS))) fail('las piezas de mapa-data.js y las siluetas de mapa-piezas.js no son las mismas:', paises.map(p => p.id).filter(i => !(i in SILUETAS)).concat(Object.keys(SILUETAS).filter(i => !piezaIds.includes(i))).join(', '));
if (!same(paises.map(p => p.id), Object.keys(REF))) fail('esta comprobación no tiene tecleada la superficie de referencia de alguna pieza, o le sobra alguna');
if (MARGEN !== .02 || HOLGURA !== .05) fail('el margen que se exige a las siluetas es el 2 % que dicen los textos, y el de las que entran con holgura, el 5 %');
const holgadas = paises.filter(p => p.holgada !== undefined);
if (holgadas.some(p => p.holgada !== true) || !same(holgadas.map(p => p.id), Object.keys(HOLGADAS))) fail('las piezas que entran con holgura no son las que esta comprobación tiene tecleadas:', holgadas.map(p => p.id).join(' '));
if (circulos.length !== 1 || circulos[0] !== PIEZAS[PIEZAS.length - 1] || !(circulos[0].radio > 0) || !Array.isArray(circulos[0].c) || circulos[0].ref !== undefined) fail('la última pieza, y solo ella, debe ser el círculo');
const dentroDe = (id, lon, lat) => { let n = 0; for (const r of GEO.anillos(SILUETAS[id])) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if ((a[1] <= lat) !== (b[1] <= lat) && a[0] + (lat - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) > lon) n++; } return n % 2 === 1; };
const FIG = {}, CASA = {}, APARTA = {}; let peorSil = ['', 0], peorMarco = 0, vertices = 0;
for (const p of paises) {
  const s = SILUETAS[p.id]; if (!s) continue;
  if (!DE[p.de] || !DE[p.de].includes(p.id)) fail('la pieza', p.id, 'no dice bien de qué fuente sale su superficie');
  if (p.ref !== REF[p.id]) fail('la superficie de referencia de', p.id, 'no es la de su fuente:', p.ref, REF[p.id]);
  const rings = GEO.anillos(s), km2 = GEO.superficie(rings) * R * R, e = km2 / p.ref - 1; vertices += rings.reduce((t, r) => t + r.length, 0);
  if (Math.round(km2) !== s.km2) fail('la superficie que mapa-piezas.js dice de', p.id, 'no es la de su silueta:', s.km2, km2);
  if (p.holgada) {
    /* con holgura: fuera del margen de todas (si cabe en él, la marca sobra y el aviso sería mentira), dentro del
       suyo, y hacia donde dice esta comprobación; lo que la exposición enseña sale de la superficie que dice el archivo */
    APARTA[p.id] = s.km2 / p.ref - 1;
    if (!(Math.abs(e) > MARGEN && Math.abs(e) <= HOLGURA) || Math.sign(e) !== HOLGADAS[p.id]) fail('la silueta de', p.id, 'entra con holgura y no se aparta de su referencia entre el 2 % y el 5 %, o no hacia donde se dijo:', pc(e));
  } else {
    if (Math.abs(e) > MARGEN) fail('la silueta de', p.id, 'no mide lo que su referencia con el margen:', pc(e));
    if (Math.abs(e) > Math.abs(peorSil[1])) peorSil = [p.id, e];
  }
  for (const r of rings) for (const q of r) if (Math.abs(q[0]) > 180 || Math.abs(q[1]) > 90) fail('la silueta de', p.id, 'tiene un punto fuera del mundo');
  /* la misma superficie, medida de otra manera: por el borde de la figura girada a su marco propio */
  const casa = CASA[p.id] = [s.c[0] * RAD, s.c[1] * RAD], fig = FIG[p.id] = GEO.propia(rings, casa); GEO.medida(fig, GEO.giro(casa[0], casa[1]), lam);
  const em = fig.sr * R * R / km2 - 1; peorMarco = Math.max(peorMarco, Math.abs(em));
  if (Math.abs(em) > 2e-4) fail('la silueta de', p.id, 'no mide lo mismo en su marco propio:', pc(em));
  /* el radio que dice es lo que se aparta de su centro el punto más lejano */
  const lejos = Math.max(...rings.flat().map(q => GEO.angulo(GEO.vec(casa[0], casa[1]), GEO.vec(q[0] * RAD, q[1] * RAD)))) / RAD;
  if (!(s.r >= lejos - 1e-9 && s.r < lejos + .1 + 1e-9) || !igual(2 * Math.atan(fig.ext / 2) / RAD, lejos, .02)) fail('el radio de la silueta de', p.id, 'no es el de su punto más lejano, redondeado hacia arriba a décimas de grado:', s.r, lejos);
}
if (!dentroDe('africa', 22, 2) || dentroDe('africa', -20, 0) || dentroDe('rusia', 34.1, 45.3) || !dentroDe('rusia', 37.6, 55.75) || !dentroDe('antartida', -175, -81) || !dentroDe('antartida', -60, -78.5) || !dentroDe('alaska', -150, 64) || dentroDe('alaska', -100, 40) || !dentroDe('eeuu', -100, 40) || !dentroDe('eeuu', -150, 64))
  fail('alguna silueta no es lo que dicen las notas: África entera, Rusia sin Crimea, la Antártida con sus plataformas de hielo, Alaska sola y el país con ella');
/* y las que dicen los textos de las que entran con holgura, y Ucrania: Crimea (Simferópol) está en Ucrania; la India
   llega a Srinagar y a Itanagar, y no a Gilgit ni al Aksai Chin, que está en China; China no lleva Taipéi ni
   Itanagar, y sí Hainan; el Reino Unido lleva Belfast y no la isla de Man; Chile no lleva la isla de Pascua */
if (!dentroDe('ucrania', 34.1, 45.3) || !dentroDe('ucrania', 30.52, 50.45) || !dentroDe('india', 74.8, 34.08) || !dentroDe('india', 93.6, 27.1) || dentroDe('india', 74.3, 35.9) || dentroDe('india', 79.5, 35) || !dentroDe('china', 79.5, 35)
  || dentroDe('china', 121.5, 25.03) || dentroDe('china', 93.6, 27.1) || !dentroDe('china', 109.7, 19.2) || !dentroDe('reinounido', -5.93, 54.6) || dentroDe('reinounido', -4.55, 54.23) || dentroDe('chile', -109.35, -27.12) || !dentroDe('chile', -70.65, -33.45))
  fail('alguna silueta nueva no es lo que dicen sus textos: Ucrania con Crimea; la India con la parte de Cachemira que administra y sin la demás; China sin Taiwán; el Reino Unido con Irlanda del Norte; Chile sin sus islas del Pacífico');
/* mapa-piezas.js es lo que escribe su herramienta: la huella de su parte de datos, tecleada aquí al generarlo; y, si
   se da la carpeta con los archivos de Natural Earth, letra por letra */
const HUELLA = '828d34726400b576a85d61c481826a77663afe11d4fd14f8f4567b55b6f31eb4';
{ const txt = read('mapa-piezas.js'), i = txt.indexOf('const SILUETAS = {'), gen = require('./mapa-piezas-gen.js');
  if (i < 0 || !/^\/\* Siluetas de/.test(txt) || txt.slice(0, i).replace(/\/\*[\s\S]*?\*\//, '').trim()) fail('mapa-piezas.js debe ser una cabecera y los datos');
  else if (require('crypto').createHash('sha256').update(txt.slice(i)).digest('hex') !== HUELLA) fail('los datos de mapa-piezas.js no son los que escribió su herramienta (o falta poner aquí la huella nueva)');
  if (!txt.includes('versión ' + gen.VERSION + ',') || gen.RADIO !== R || !same(gen.PIEZAS.map(p => p.id), paises.map(p => p.id))) fail('mapa-piezas-gen.js y los datos no hablan de la misma versión, del mismo radio o de las mismas piezas');
  const dir = process.argv[2];
  if (dir) { if (gen.generar(dir).txt !== txt) fail('mapa-piezas.js no es, letra por letra, lo que escribe mapa-piezas-gen.js con los archivos de', dir); else console.log('mapa-piezas.js es lo que escribe su herramienta con los archivos de', dir); } }

/* ---------- 4. lo que un mapa agranda una figura ---------- */
/* Casquetes, que tienen solución exacta. Alrededor del polo norte, de radio ρ: en el equirrectangular ocupa 2πρ y en
   el acimutal πρ²; en Mercator, lo que queda dentro del corte, 2π(π − y(90° − ρ)), y se queda fuera la parte
   (1 − sen φc)/(1 − cos ρ). Alrededor del polo sur, en el acimutal: π(π² − (π − ρ)²). */
let peorCasq = 0;
const casq = (que, da, quiere, tol = 3e-5) => { const e = Math.abs(da / quiere - 1); peorCasq = Math.max(peorCasq, e); if (e > tol) fail('casquete', que + ':', da, 'y debería ser', quiere); };
for (const g of [8, 25, 60]) {
  const ro = g * RAD, c = GEO.circuloPropio(ro, 720), N = GEO.giro(.7, MEDIO), S = GEO.giro(-2, -MEDIO), sup = 1 - Math.cos(ro);
  casq('de ' + g + '° en el polo, equirrectangular', GEO.medida(c, N, equi).f, ro / sup);
  casq('de ' + g + '° en el polo, acimutal', GEO.medida(c, N, aci).f, ro * ro / (2 * sup));
  casq('de ' + g + '° en el polo sur, acimutal', GEO.medida(c, S, aci).f, (PI * PI - (PI - ro) ** 2) / (2 * sup));
  const m = GEO.medida(c, N, merc);
  casq('de ' + g + '° en el polo, Mercator', m.f, (PI - Math.asinh(Math.tan(MEDIO - ro))) / sup);
  casq('de ' + g + '° en el polo, lo que Mercator deja fuera', m.fuera, (1 - Math.sin(CORTE)) / sup, 2e-4);
  if (GEO.medida(c, N, lam).f !== 1 || GEO.medida(c, N, MAPA.equalearth).f !== 1 || GEO.medida(c, N, MAPA.winkel) !== null) fail('medida: un mapa que conserva las superficies da 1, y Winkel Tripel no se puede medir por el borde');
  /* la superficie de verdad no depende de dónde se ponga la figura */
  for (let i = 0; i < 6; i++) { const e = Math.abs(GEO.contorno(c, GEO.giro((azar() * 2 - 1) * PI, (azar() * 2 - 1) * MEDIO), Math.sin, 1, -1) / (TAU * sup) - 1); peorCasq = Math.max(peorCasq, e); if (e > 3e-5) fail('la superficie de un casquete de', g, 'grados cambia al moverlo:', e); }
  /* en el ecuador, de radio pequeño: lo que agranda el mapa en su centro, más un poco */
  if (g === 8) for (const m2 of [merc, equi]) { const f = GEO.medida(c, GEO.giro(1, 0), m2).f; if (!(f > 1 && f < 1.01)) fail('un casquete pequeño en el ecuador debería salir casi con su tamaño:', f); }
}
/* Y las piezas de verdad. Lo que dicen los textos sale de aquí. */
const giroDe = id => GEO.giro(CASA[id][0], CASA[id][1]), enCasa = (id, m) => GEO.medida(FIG[id], giroDe(id), m);
const ref = id => PIEZAS.find(p => p.id === id).ref;
const G0 = enCasa('groenlandia', merc), A0 = enCasa('africa', merc), N0 = enCasa('antartida', merc);
const REAL = ref('africa') / ref('groenlandia'), PARECE = REAL * A0.f / G0.f;
/* el mismo número por muestreo, que es como se mide Winkel Tripel: debe quedar cerca */
let peorMuestra = 0, peorCentroSil = 0; const MK = {};
for (const id of ['groenlandia', 'africa', 'espana']) {
  const mk = MK[id] = RAS.mascara(FIG[id], LADO);
  for (const m of [merc, equi, aci]) { const a = enCasa(id, m), b = RAS.factor(mk, giroDe(id), m), e = Math.abs(b.f / a.f - 1); peorMuestra = Math.max(peorMuestra, e); if (e > .01) fail('el muestreo y el borde no dan lo mismo para', id, 'en', m.id + ':', b.f, a.f); }
  const w = RAS.factor(mk, giroDe(id), MAPA.winkel); if (!(w.f > .7 && w.f < 2.2) || w.fuera || w.infinito) fail('Winkel Tripel da una cifra rara para', id + ':', w.f);
  /* el centro que dice la silueta es el de su superficie: la media de sus muestras cae en el centro del marco propio */
  { const v = [0, 0, 0]; for (let k = 0; k < mk.mw.length; k++) for (let j = 0; j < 3; j++) v[j] += mk.mw[k] * mk.mo[3 * k + j]; const a = Math.atan2(Math.hypot(v[1], v[2]), v[0]) / RAD; peorCentroSil = Math.max(peorCentroSil, a); if (a > .1) fail('el centro de la silueta de', id, 'no es el de su superficie: se aparta', a, 'grados'); }
}
/* la Antártida en Mercator: lo que queda fuera, por muestreo, y que una parte toque el polo */
{ const mk = RAS.mascara(FIG.antartida, LADO), b = RAS.factor(mk, giroDe('antartida'), merc), a = RAS.factor(mk, giroDe('antartida'), aci);
  if (!igual(b.fuera, N0.fuera, .004) || !igual(b.f / N0.f, 1, .03)) fail('la Antártida en Mercator: el muestreo y el borde no dan lo mismo:', b.f, b.fuera, N0.f, N0.fuera);
  if (!(a.f > 1.5) || !isFinite(enCasa('antartida', aci).f)) fail('la Antártida en el acimutal debería salir muy agrandada, pero con una cifra:', a.f); }
/* Las que llegan al borde de un mapa que no se corta ahí, y de las que la lectura dice que están enteras. Las que casi lo
   tocan (BORDE), cada una en su sitio, son las que cuenta mapa-data.js: aquí, con las latitudes tal como están en la
   silueta. Y el polo sur cae dentro de la Antártida, que por eso se extiende por todo el borde; el norte, en ninguna */
{ const P = [0, 0], pegadas = [], polo = (id, h) => { const o = GEO.trae(giroDe(id), [0, 0, h]); return RAS.distancia(RAS.mascara(FIG[id], LADO), 2 * o[1] / (1 + o[0]), 2 * o[2] / (1 + o[0])) < 0; };
  for (const id of Object.keys(FIG)) { if (id === 'antartida') continue; const lat = Math.max(...GEO.anillos(SILUETAS[id]).flat().map(q => Math.abs(q[1]))); for (const d of MAPAS) if (d.id !== 'mercator' && d.id !== 'acimutal') { MAPA[d.id].fwd(0, lat * RAD, P); if (1 - P[1] / MAPA[d.id].H < BORDE) pegadas.push(d.id + ' ' + id); } }
  if (!same(pegadas, ['lambert groenlandia', 'lambert canada', 'gallpeters groenlandia', 'gallpeters canada'])) fail('las piezas que en su sitio casi tocan el borde de un mapa ya no son las que dice mapa-data.js (BORDE):', pegadas.join(', '));
  if (!polo('antartida', -1) || polo('groenlandia', 1) || polo('rusia', 1) || polo('canada', 1)) fail('el polo sur debe caer dentro de la Antártida, y el norte, en ninguna pieza en su sitio'); }
/* el círculo que se puede arrastrar: su superficie es la del casquete, y en el ecuador el mapa casi no lo cambia */
{ const d = circulos[0] || { radio: 1000, c: [0, 0] }, c = GEO.circuloPropio(d.radio / R), f = GEO.medida(c, GEO.giro(d.c[0] * RAD, d.c[1] * RAD), merc).f, sup = GEO.casquete(d.radio).superficie;
  if (!rel(c.sr * R * R, sup, 3e-4) || !rel(sup, TAU * R * R * (1 - Math.cos(d.radio / R)), 1e-12) || !(f > 1 && f < 1.02)) fail('el círculo no mide lo que su casquete, o Mercator lo cambia demasiado en su sitio:', c.sr * R * R, sup, f); }

/* ---------- 5. la máscara de una pieza ---------- */
{ const ro = .35, c = GEO.circuloPropio(ro, 720), mk = RAS.mascara(c, 256), rr = 2 * Math.tan(ro / 2); let cerca = 0, lejos = 0;
  if (Math.fround(mk.tope) !== mk.tope || !(mk.tope > 2 * Math.SQRT2 * mk.medio)) fail('el tope de la máscara debe caber justo en 32 bits y ser mayor que cualquier distancia de dentro');
  if (!igual(mk.medio, c.ext / (1 - 2 * RAS.ORILLA), 1e-12) || !(RAS.ORILLA > 0 && RAS.ORILLA < .2)) fail('la máscara debe dejar su orilla alrededor de la figura');
  for (let i = 0; i < 4000; i++) { const X = (azar() * 2 - 1) * mk.medio * .98, Y = (azar() * 2 - 1) * mk.medio * .98, d = RAS.distancia(mk, X, Y), q = Math.hypot(X, Y) - rr, e = Math.abs(d - q) / mk.px; if (Math.abs(q) < mk.px) cerca = Math.max(cerca, e); else lejos = Math.max(lejos, e); }
  if (cerca > .1 || lejos > .75) fail('el campo de distancias de la máscara se aparta de la distancia de verdad (en celdas):', cerca, lejos);
  if (RAS.distancia(mk, mk.medio * 1.2, 0) !== mk.tope || RAS.distancia(mk, 0, -mk.medio * 3) !== mk.tope) fail('fuera de la rejilla la distancia debe ser el tope');
  if (!(RAS.distancia(mk, 0, 0) < 0) || !(RAS.distancia(mk, mk.medio * .97, 0) > 0)) fail('la distancia de la máscara debe ser negativa dentro y positiva fuera'); }
if (LADO !== 512) fail('las piezas se guardan con 512 celdas de lado: lo medido sobre ellas (Winkel Tripel) depende de eso');

/* ---------- 6. la ruta ---------- */
const CA = CIUDADES[RUTA.a].map(x => x * RAD), CB = CIUDADES[RUTA.b].map(x => x * RAD), CORTO = GEO.ortodromica(CA, CB), FIJO = GEO.loxodromica(CA, CB);
/* por otras fórmulas: el semiverseno para el camino corto; la latitud «estirada» de Mercator para el de rumbo fijo */
const hav = 2 * Math.asin(Math.sqrt(Math.sin((CB[1] - CA[1]) / 2) ** 2 + Math.cos(CA[1]) * Math.cos(CB[1]) * Math.sin((CB[0] - CA[0]) / 2) ** 2));
const psi = f => Math.log(Math.tan(PI / 4 + f / 2)), lox = Math.hypot(CB[1] - CA[1], (CB[1] - CA[1]) / (psi(CB[1]) - psi(CA[1])) * (CB[0] - CA[0]));
if (!rel(CORTO.d, hav, 1e-12) || !rel(FIJO.d, lox, 1e-12)) fail('la ruta no mide lo que dan las otras fórmulas:', CORTO.d * R, hav * R, FIJO.d * R, lox * R);
const KM_CORTO = CORTO.d * R, KM_FIJO = FIJO.d * R, DEMAS = FIJO.d / CORTO.d - 1;
let latMax = -9, tMax = 0;
{ const A = GEO.vec(CA[0], CA[1]), B = GEO.vec(CB[0], CB[1]), n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], o = [0, 0], o0 = [0, 0], o1 = [0, 0];
  merc.fwd(CA[0], CA[1], o0); merc.fwd(CB[0], CB[1], o1); let tuerce = 0;
  for (let i = 0; i <= 2000; i++) {
    const t = i / 2000, p = CORTO.punto(t), v = GEO.vec(p[0], p[1]); if (p[1] > latMax) { latMax = p[1]; tMax = t; }
    if (Math.abs(GEO.dot(v, n)) > 1e-12 || !igual(GEO.angulo(A, v), t * CORTO.d, 1e-12)) { fail('el camino más corto se sale de su círculo máximo o no avanza a paso fijo, en t =', t); break; }
    const q = FIJO.punto(t); merc.fwd(q[0], q[1], o); tuerce = Math.max(tuerce, Math.abs((o[0] - o0[0]) * (o1[1] - o0[1]) - (o[1] - o0[1]) * (o1[0] - o0[0])));
  }
  if (tuerce > 1e-12) fail('el camino de rumbo fijo no es una recta en el mapa de Mercator:', tuerce);
  if (!igual(Math.atan2(o1[0] - o0[0], o1[1] - o0[1]), FIJO.rumbo, 1e-12)) fail('el rumbo fijo no es el ángulo de esa recta con el norte');
  /* la latitud más alta del círculo se alcanza dentro del camino, no fuera */
  if (!igual(latMax, CORTO.latMax, 1e-6) || !(tMax > .05 && tMax < .95)) fail('el punto más alto del camino corto no cae dentro del camino:', latMax / RAD, CORTO.latMax / RAD, tMax); }
/* cuánto se aparta cada camino, dibujado en un mapa, de la recta que une sus extremos (en partes de esa recta) */
const comba = (m, camino) => { const a = [0, 0], b = [0, 0], o = [0, 0]; let p = camino.punto(0); m.fwd(p[0], p[1], a); p = camino.punto(1); m.fwd(p[0], p[1], b); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = 0;
  for (let i = 1; i < 400; i++) { p = camino.punto(i / 400); m.fwd(p[0], p[1], o); s = Math.max(s, Math.abs((o[0] - a[0]) * (b[1] - a[1]) - (o[1] - a[1]) * (b[0] - a[0])) / L); } return s / L; };
const COMBA = { mercCorto: comba(merc, CORTO), aciCorto: comba(aci, CORTO), aciFijo: comba(aci, FIJO) };
if (!(COMBA.mercCorto > .1 && COMBA.aciFijo > .1 && COMBA.aciCorto < COMBA.aciFijo / 3)) fail('parada de la ruta: en el acimutal el camino corto debería salir casi recto y el de rumbo fijo, curvo:', JSON.stringify(COMBA));

/* ---------- 7. la cáscara ---------- */
let peorCas = 0;
for (const r of [1, 10, 100, 1000, 1900, 1911.31, 1912, 3000, 6000, CASCARA.max]) {
  const c = GEO.casquete(r), a = r / R, dif = simpson(t => 2 * Math.sin(t / 2) ** 2, 0, a, 2000);      /* a − sen a, sin restar */
  const e = Math.max(Math.abs(c.falta / (TAU * R * dif) - 1), Math.abs(c.estira / (dif / Math.sin(a)) - 1), Math.abs(c.hueco / (dif / a) - 1)); peorCas = Math.max(peorCas, e);
  if (e > 1e-11 || !rel(c.borde, TAU * R * Math.sin(a), 1e-14) || !rel(c.plano, TAU * r, 1e-14) || !rel(c.superficie, TAU * R * R * (1 - Math.cos(a)), 1e-7)) fail('casquete de', r, 'km: no da lo que su definición:', e);
  /* el mapa de Milnor es el acimutal equidistante: lo que estira el borde es lo que estira ese mapa el paralelo */
  if (r >= 100 && !rel(1 + c.estira, GEO.escala(aci, 0, MEDIO - a).k, 1e-6)) fail('lo que hay que estirar el borde de un casquete de', r, 'km no es lo que estira el acimutal equidistante');
}
if (!igual(CASCARA.max, R * MEDIO, 1e-9) || CASCARA.max !== GEO.R * Math.PI / 2) fail('el radio mayor de la sala 3 es un cuarto de vuelta al mundo');
const CAS = { ini: GEO.casquete(CASCARA.inicial), cerca: GEO.casquete(CASCARA.min), medio: GEO.casquete(CASCARA.max) };

/* ---------- 8. datos ---------- */
if (!same(VISTAS, ['pieza', 'precio', 'cascara']) || VISTAS.length !== 3) fail('las salas son pieza, precio y cascara');
if (!(INICIAL.a in SILUETAS) || !(INICIAL.b in SILUETAS) || INICIAL.a === INICIAL.b) fail('las piezas del principio deben ser dos del catálogo');
if (INICIAL.a !== 'groenlandia' || INICIAL.b !== 'africa') fail('los textos (la pista, la descripción, las primeras paradas) cuentan con empezar por Groenlandia y África');
if (PASO.tecla !== 1 || !(PASO.mucho > PASO.tecla)) fail('la ayuda dice que una flecha mueve la pieza un grado');
if (!same(PROPIEDADES, ['sup', 'forma', 'dist', 'dir']) || PROPIEDADES.length !== 4) fail('las propiedades del marcador son cuatro: superficie, forma, distancia y dirección');
const mapaIds = MAPAS.map(m => m.id);
if (new Set(mapaIds).size !== mapaIds.length || !mapaIds.every(idOk)) fail('ids de mapa repetidos o no válidos');
for (const m of MAPAS) if (!Array.isArray(m.marca) || m.marca.length !== PROPIEDADES.length || m.marca.some(x => ![0, 1, 2].includes(x))) fail('el mapa', m.id, 'debe decir qué conserva: cuatro valores entre 0 y 2');
if (ENTRE.length !== PROPIEDADES.length) fail('ENTRE debe tener un valor por propiedad');
/* el mando: las tres paradas caen en pasos enteros, en este orden, y el imán de una no llega a la otra */
{ const tDe = p => (1 - p) * MANDO.pasos / 2, fam = MAPAS.filter(m => m.p !== undefined);
  if (!same(fam.map(m => m.id), ['lambert', 'equi', 'mercator']) || fam.map(m => tDe(m.p)).join() !== [0, MANDO.pasos / 2, MANDO.pasos].join() || MANDO.pasos % 2) fail('el mando va de Lambert a Mercator con el equirrectangular justo en medio');
  if (!(MANDO.iman >= 1 && MANDO.iman * 2 < MANDO.pasos / 2) || !(MANDO.tecla >= 1 && MANDO.mucho > MANDO.tecla) || !(MANDO.latitud > 0 && MANDO.latitud < 85)) fail('MANDO tiene un valor imposible'); }
/* los círculos iguales: ninguno toca el borde por donde se cortan los mapas ni pisa a su vecino */
{ const ro = CIRCULOS.radio / R, lons = CIRCULOS.lons, lats = CIRCULOS.lats;
  if (lons.some((l, i) => i && l - lons[i - 1] !== lons[1] - lons[0]) || lats.some((l, i) => i && l - lats[i - 1] !== lats[1] - lats[0]) || !(CIRCULOS.lados >= 24)) fail('los círculos van en una red regular');
  for (const la of lats) {
    const ancho = Math.asin(Math.sin(ro) / Math.cos(la * RAD)) / RAD;
    if (!(Math.max(...lons.map(Math.abs)) + ancho < 180)) fail('un círculo a', la, 'grados de latitud toca el borde del mapa');
    if (!(GEO.angulo(GEO.vec(0, la * RAD), GEO.vec((lons[1] - lons[0]) * RAD, la * RAD)) > 2 * ro)) fail('a', la, 'grados de latitud los círculos se pisan');
    if (!(Math.abs(la) * RAD + ro < merc.fmax)) fail('un círculo a', la, 'grados se sale del mapa de Mercator');
  }
  if (!((lats[1] - lats[0]) * RAD > 2 * ro)) fail('los círculos de dos latitudes vecinas se pisan'); }
if (!(RUTA.a in CIUDADES) || !(RUTA.b in CIUDADES) || RUTA.a === RUTA.b || !(RUTA.puntos >= 60) || !(CASCARA.centro in CIUDADES)) fail('la ruta y la sala 3 necesitan ciudades del catálogo');
for (const k of Object.keys(CIUDADES)) if (!idOk(k) || Math.abs(CIUDADES[k][0]) > 180 || Math.abs(CIUDADES[k][1]) > 90) fail('ciudad mal puesta:', k);
if (180 % CUADRICULA || 90 % CUADRICULA) fail('la cuadrícula debe caer en el ecuador y en el meridiano de 180°');
{ const ms = CASCARA.marcas, n = ms.map(v => v === 'medio' ? CASCARA.max : v);
  if (ms[ms.length - 1] !== 'medio' || n.some((v, i) => typeof v !== 'number' || (i && v <= n[i - 1])) || n[0] !== CASCARA.min || !ms.includes(CASCARA.inicial)) fail('las marcas de la sala 3 van de menor a mayor, del radio menor a medio mundo, y el radio inicial es una de ellas');
  if (!same(MODOS, ['cortar', 'estirar']) || !(CASCARA.gajos >= 6) || !(CASCARA.pasos >= 100)) fail('la sala 3 corta en gajos o estira'); }
if (!(IMAGEN.tope >= 5e5) || !(IMAGEN.espera > 0) || !(IMAGEN.tierra >= 1024) || !(Array.isArray(IMAGEN.disco) && IMAGEN.disco.length === 2 && IMAGEN.disco[0] >= 128 && IMAGEN.disco[1] >= 2 * IMAGEN.disco[0] && IMAGEN.disco[1] <= IMAGEN.tierra / 2)) fail('IMAGEN tiene un valor imposible');

const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z)) fail('ninguna nota usa el nivel de certeza', z);
/* las cifras de las notas que salen de la geometría o de los datos, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); if (cifrasDe(id).length !== lista.length) fail('la nota', id, 'declara cifras que esta comprobación no recalcula:', cifrasDe(id).join(' ')); };
const sala = v => VISTAS.indexOf(v) + 1, millones = x => Math.round(x / 1e5) * 1e5;
exige('esfera', [Math.round(R), r1(100 / 298.257223563)]);                          /* el achatamiento del elipsoide WGS 84, en % */
exige('siluetas', [1, 5e7, MARGEN * 100, holgadas.length, HOLGURA * 100]);
exige('holgura', [holgadas.length, MARGEN * 100, HOLGURA * 100]);
/* la nota de las siluetas remite a «la nota siguiente»: la de las piezas con holgura va justo detrás */
if (NOTAS.findIndex(o => o.id === 'holgura') !== NOTAS.findIndex(o => o.id === 'siluetas') + 1) fail('la nota «holgura» debe ir justo detrás de «siluetas», que remite a ella como «la nota siguiente»');
if (CAUSA_MEDIDA.some(id => !(id in HOLGADAS))) fail('una pieza de causa medida no está entre las que entran con holgura');
exige('superficies', [2024, millones(ref('africa')), ref('groenlandia'), millones(ref('antartida'))]);
exige('veces', [r1(G0.f)]);
exige('globo', []);
exige('mercator', [1569, 60, Math.round(MERC60), 80, Math.round(MERC80), r2(merc.fmax / RAD)]);
exige('familia', [MAPAS.find(m => m.id === 'lambert').p, MAPAS.find(m => m.id === 'equi').p, 1772]);
exige('mapas', [1855, 1973, 45, 2018, 1921]);
exige('circulos', [CIRCULOS.radio]);
exige('ruta', [2, Math.round(KM_CORTO), Math.round(KM_FIJO), Math.round(DEMAS * 100)]);                /* «dos puntos de una esfera» */
exige('cascara', [1775, 1827, 1969, sala('cascara')]);
exige('onu', [4, 2026, 164, 1, 6]);
exige('fuera', []);
if (MAPAS.find(m => m.id === 'mercator').p !== -1) fail('nota de la familia: el exponente de Mercator es −1');

const marcaR = v => CASCARA.marcas.includes(v);
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.a !== undefined && !(p.a in SILUETAS) || p.b !== undefined && p.b !== null && !(p.b in SILUETAS) || (p.a || INICIAL.a) === (p.b === undefined ? INICIAL.b : p.b)) fail('la parada', p.id, 'pide una pieza que no está en el catálogo, o la misma dos veces');
  if (p.c !== undefined && !(Array.isArray(p.c) && Math.abs(p.c[0]) <= 180 && Math.abs(p.c[1]) <= 90 && p.c.every(x => r2(x) === x))) fail('la parada', p.id, 'pone la pieza en un sitio imposible o con más de dos decimales');
  if (p.vista === 'pieza' && !(p.mapa === undefined && p.ci === undefined && p.ru === undefined && p.r === undefined && p.modo === undefined)) fail('la parada', p.id, 'de la sala 1 solo puede fijar las piezas y dónde está la primera');
  if (p.vista === 'precio' && !(mapaIds.includes(p.mapa) && p.r === undefined && p.modo === undefined && [undefined, true].includes(p.ci) && [undefined, true].includes(p.ru))) fail('la parada', p.id, 'de la sala 2 debe fijar un mapa y, si acaso, los círculos o la ruta');
  if (p.vista === 'cascara' && !(marcaR(p.r) && MODOS.includes(p.modo) && p.mapa === undefined && p.ci === undefined && p.ru === undefined && p.a === undefined && p.b === undefined && p.c === undefined)) fail('la parada', p.id, 'de la sala 3 debe fijar un radio con marca y un modo');
}
const paso = id => RECORRIDO.find(p => p.id === id) || {};
/* las paradas enseñan lo que cuenta su texto */
const GE = paso('ecuador').c ? GEO.medida(FIG.groenlandia, GEO.giro(paso('ecuador').c[0] * RAD, paso('ecuador').c[1] * RAD), merc) : { f: NaN };
{ const p0 = RECORRIDO[0] || {}, pe = paso('ecuador');
  if (p0.id !== 'mapa' || Object.keys(p0).length !== 2 || p0.vista !== 'pieza') fail('la primera parada es el mapa de siempre, tal como se abre la exposición');
  if (!(PARECE > .85 && PARECE < 1.15)) fail('parada mapa: en Mercator, Groenlandia y África deberían parecer de un tamaño parecido:', PARECE);
  if (!pe.c || pe.a !== undefined || pe.b !== undefined || !dentroDe('africa', pe.c[0], pe.c[1]) || Math.abs(pe.c[1]) > 5 || !(GE.f < 1.05)) fail('parada ecuador: Groenlandia debe quedar sobre África, junto al ecuador');
  if (paso('testigo').vista !== 'pieza' || paso('testigo').c !== undefined) fail('parada testigo: la pieza vuelve a su sitio');
  if (paso('corte').a !== 'antartida' || paso('corte').c !== undefined || !(ref('antartida') / ref('africa') < .5 && ref('antartida') / ref('africa') > .4) || !(N0.fuera > .065 && N0.fuera < .07)) fail('parada corte: la Antártida, en su sitio, mide menos de la mitad que África y pierde casi el 7 %:', ref('antartida') / ref('africa'), N0.fuera);
  if (paso('formas').mapa !== 'mercator' || !paso('formas').ci || paso('superficies').mapa !== 'lambert' || !paso('superficies').ci || paso('mando').mapa !== 'equi' || paso('otros').mapa !== 'equalearth' || paso('ruta').mapa !== 'mercator' || !paso('ruta').ru || paso('ruta').ci) fail('las paradas de la sala 2 no enseñan el mapa que cuenta su texto');
  if (MAPAS.find(m => m.id === paso('elegir').mapa).marca[0] !== 2 || paso('elegir').ci || paso('elegir').ru || RECORRIDO[RECORRIDO.length - 1].id !== 'elegir') fail('la última parada enseña un mapa que conserva las superficies, sin nada encima');
  if (paso('cascara').r !== CASCARA.inicial || paso('cascara').modo !== 'cortar' || paso('estirar').r !== paso('cascara').r || paso('estirar').modo !== 'estirar' || paso('cerca').r !== CASCARA.min || paso('cerca').modo !== 'estirar') fail('las paradas de la sala 3 no enseñan lo que cuenta su texto');
  if (!(CAS.cerca.estira < 1e-4)) fail('parada cerca: con el radio menor la lectura debe decir que la diferencia no se nota'); }

/* ---------- 9. plantilla y lógica: qué textos piden ---------- */
const tpl = read('mapa-template.html'), app = read('mapa-app.js'), build = read('mapa-build.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'GEO', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:mareas']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (!/<p class="lee">[^\n]*\{\{EXPO:mareas\}\}/.test(tpl) || !app.includes("$$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent")) fail('el enlace de la ayuda con «Dos mareas al día» va en un párrafo .lee, y la lógica no debe reescribirlo: lo dejaría sin enlace');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{GEO}}') || tpl.indexOf('{{GEO}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, GEO, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
for (const id of ['f-piezas', 'f-precio', 'f-cascara']) if (!tpl.includes('id="' + id + '"')) fail('la plantilla debe tener la fila de controles', id);
for (const x of MODOS) if (!tpl.includes('data-v="' + x + '"')) fail('la plantilla debe tener el botón del modo', x);
/* las costas y el rasterizado del globo no se copian: se leen de «La misma Luna» al ensamblar */
if (!/GEO: \['\.\.\/luna\/luna-mapa\.js', '\.\.\/luna\/luna-render\.js', 'mapa-geo\.js', 'mapa-ras\.js'\]/.test(build) || !/DATA: \['mapa-piezas\.js', 'mapa-data\.js'\]/.test(build)) fail('mapa-build.js debe tomar las costas de luna-mapa.js y ensamblar la geometría antes que los datos');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que mapa-app.js pide con la clave escrita entera, T.ui['clave'] */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('mapa-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const nombre of ['mapa-app.js', 'mapa-geo.js', 'mapa-ras.js', 'mapa-data.js', 'mapa-piezas.js']) {
  if (/[áéíóúñ¿¡]/i.test(read(nombre).replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en mapa-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* y sin acentos también: fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que
   los nombres de las teclas (<kbd>), y los rótulos que no se ven (aria-label, title, alt, placeholder) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan
   por «#», no cuentan; «t-» se completa con la sala, y esas pestañas ya se han mirado arriba) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca mapa-app.js:', ids.length);
  for (const m of tpl.matchAll(/ id="([^"]+)"/g)) if (color.test(m[1])) fail('el id', m[1], 'se confunde con un color: esta comprobación no lo vería');
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('mapa-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en mapas sin prototipo («a=constructor»
   no es una pieza) */
{ const codigo = app.replace(/\/\*[\s\S]*?\*\//g, ''), usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('mapa-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  for (const k of ['PIEZADE', 'MAPADE', 'MODODE', 'MARCADE']) if (!new RegExp('\\nconst ' + k + ' = Object\\.create\\(null\\);').test(app)) fail('mapa-app.js debe buscar lo que trae un enlace en mapas sin prototipo:', k);
  if (!/\nfunction leer\(str\) \{[\s\S]*?const o = Object\.create\(null\);[\s\S]*?\n\}\n/.test(app)) fail('mapa-app.js debe leer el enlace en un objeto sin prototipo');
  if (!/S\.a = o\.a in PIEZADE \?/.test(app) || !/o\.b in PIEZADE && o\.b !== S\.a \?/.test(app) || !/if \(o\.m in MAPADE\) ponMapa\(o\.m\)/.test(app) || !/S\.r = o\.r in MARCADE \?/.test(app) || !/S\.modo = o\.modo in MODODE \?/.test(app)) fail('mapa-app.js ya no valida las piezas, el mapa, el radio y el modo del enlace contra sus mapas: revisar esta comprobación'); }
/* El toque en el visor coge la pieza y la arrastra. En una pantalla táctil el navegador manda detrás un «mousedown» y
   un «click» al mismo punto, y ahí puede haber ya otra cosa, porque el pie crece cuando la lectura se alarga: el
   visor los anula en el «touchend» y, por si llegan, el click que no cae en él se descarta. Y el visor, que ocupa toda
   la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el toque que cae junto a un
   botón. Fuera de la pieza, el toque no hace nada. */
{
  const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin)) fail('mapa-app.js: al levantar el dedo (finArr) el visor debe apuntar la hora en «atendido»');
  if (!/\nstage\.addEventListener\('pointerup', finArr\);/.test(app) || !/stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('mapa-app.js: el visor debe acabar el arrastre en «pointerup» y en «pointercancel»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('mapa-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('mapa-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás de un toque ya atendido');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('mapa-app.js: un toque nuevo debe poner «atendido» a cero antes que nada (pointerdown en captura)');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('mapa-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor');
  if (!/if \(!sobreA\(e, e\.pointerType === 'touch' \? \d+ : \d+\) \|\| !puntoEn\(e, Q2\)\) return;/.test(app)) fail('mapa-app.js: el visor solo debe coger la pieza cuando el puntero está sobre ella');
}
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe
   mapa-app.js (estado()) y ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.mapa, j = JSON.stringify;
  const rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)())) fail('las rutas de la exposición en notas-data.js no son las de mapa-build.js');
    if (!/notas: 'mapa'/.test(build)) fail('mapa-build.js debe enlazar las notas de esta exposición');
    const d = NOTASLIB.expo('mapa'), rmax = Math.floor(CASCARA.max);
    const si = ['pieza', 'precio', 'cascara', 'pieza&a=antartida', 'pieza&b=nada', 'pieza&a=africa&b=groenlandia', 'pieza&c=22,2', 'pieza&c=-41.81,0', 'pieza&a=circulo&c=10.5,-80', 'pieza&c=180,90', 'precio&m=lambert', 'precio&m=winkel&ci=1&ru=1', 'precio&p=0.37', 'precio&p=-1', 'precio&p=1',
      'precio&a=espana&b=francia&m=equalearth', 'cascara&r=10', 'cascara&r=medio', 'cascara&r=4250', 'cascara&r=' + rmax, 'cascara&modo=estirar', 'cascara&r=100&modo=estirar'];
    const no = ['', 'nada', 'mapa', 'pieza&a=constructor', 'pieza&a=toString', 'pieza&a=nada', 'pieza&b=__proto__', 'pieza&a=africa&b=africa', 'pieza&c=22', 'pieza&c=22,91', 'pieza&c=181,0', 'pieza&c=a,b', 'pieza&c=1,2,3', 'precio&m=constructor', 'precio&m=peters', 'precio&p=1.2', 'precio&p=-1.5',
      'precio&p=', 'precio&p=x', 'precio&ci=2', 'precio&ru=si', 'cascara&r=5', 'cascara&r=' + (rmax + 2), 'cascara&r=constructor', 'cascara&r=', 'cascara&modo=doblar', 'cascara&modo=constructor', 'pieza&__proto__=1', 'pieza&luna=1', 'pieza&a'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    if (!piezaIds.every(id => EX.vale(d, 'pieza&a=' + id + (id === INICIAL.b ? '&b=nada' : ''))) || !mapaIds.every(id => EX.vale(d, 'precio&m=' + id)) || !CASCARA.marcas.every(v => EX.vale(d, 'cascara&r=' + v))) fail('notas-data.js no acepta todas las piezas, todos los mapas y todos los radios con marca');
  }
}

/* ---------- 10. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
/* cuántas letras puede tener, como mucho, la versión breve de lo que dice un mapa: en un móvil tumbado de 568 px a la
   lectura le queda una línea, donde caben unas 95; el margen es por si las letras salen anchas */
const BREVE = 80;
if (!/T\.breve\[S\.mapa\]/.test(app) || !/for \(const b of breves\.concat\(''\)\) \{ txt\(lecturaEl, b\); if \(!sobra\(\)\) break; \}/.test(app)) fail('mapa-app.js ya no pone la versión breve cuando la frase de un mapa no cabe');
/* de una pieza que entra con holgura, la aplicación dice cuánto se aparta y por qué: en el panel, bajo su cifra, y en
   la lectura, pegado a la frase que dice la cifra o que la usa; lo que se aparta sale de la superficie de su silueta */
if (!/return d\.holgada \? SILUETAS\[d\.id\]\.km2 \/ d\.ref - 1 : 0;/.test(app) || !/dev = desvio\(d\);/.test(app) || !/o\.id === 'holgura' \? holgadas : ''/.test(app) || !/orden\.filter\(p => p\.holgada\)\.map\(p => `<p>\$\{esc\(prose\(T\.f\.lecApartaDe\(/.test(app) || !/lecDonde\([^;]*\) \+ aviso\(A, true\)/.test(app) || !/\(dos \? aviso\(A, false\) : ''\) \+ aviso\(Q\.B, false\)/.test(app) || !/T\.porque\[P\.id\]/.test(app) || !/if \(Q\.A\.dev\)[^\n]*cvAparta[^\n]*TENUE, 1\]\); sola = /.test(app) || !/if \(Q\.B && Q\.B\.dev\)[^\n]*cvApartaDe\([^\n]*TENUE, 2\]\);/.test(app) || !/if \(sola && \(suyo < 0 \|\| caben < 1 \+ avisos\)\)/.test(app) || !/if \(A\.dev\) breves = \[T\.f\.lecApartaDe\([^\n]*T\.f\.lecApartaBreve/.test(app))
  fail('mapa-app.js ya no dice, de una pieza que entra con holgura, cuánto se aparta su silueta y por qué, en el panel, en la lectura y en su nota');
const langs = fs.readdirSync(here).map(f => (f.match(/^mapa-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta mapa-textos.es.js');
/* Las cifras que ciertos textos deben decir porque salen de los datos o de la geometría. Se escriben con las mismas
   funciones que usa la aplicación (base-fmt.js) y se leen de lo escrito: así el texto dice lo que dice la pantalla. */
const FE = base.BASEFMT('es'), cifra = s => figures(s, 'es')[0];
const veces = x => cifra(FE.fmtTimes(x)), km = x => cifra(FE.fmtLen(x * 1000)), pc3 = x => cifra(FE.pct(x, x >= .1 ? 1 : x >= .01 ? 2 : 3));
const DEBE = {
  'ui «descripcion»': [veces(REAL)],
  'ui «ayuda.precio»': [MAPAS.length],
  'ui «ayuda.flechas»': [sala('pieza'), PASO.mucho, sala('precio'), sala('cascara')],
  'ui «ayuda.lados»': [sala('pieza'), sala('precio'), sala('cascara')],
  'ui «ayuda.ot»': [sala('precio')],
  'ui «ayuda.mareas.ver»': [2],
  'ui «ayuda.m»': [sala('cascara')],
  'pasos.mapa.d': [veces(REAL)],
  'pasos.ecuador.d': [veces(G0.f), veces(GE.f)],
  'pasos.corte.d': [veces(N0.f), cifra(FE.fmtDeg(merc.fmax / RAD, 2)), Math.ceil(N0.fuera * 100)],
  'pasos.formas.d': [km(CIRCULOS.radio), 1569],
  'pasos.superficies.d': [veces(REAL)],
  'pasos.mando.n': [2],
  'pasos.mando.d': [2],
  'pasos.otros.d': [2018, 1921, PROPIEDADES.length],
  'pasos.ruta.d': [km(KM_FIJO), Math.round(latMax / RAD), km(KM_CORTO)],
  'pasos.cascara.d': [km(CASCARA.inicial), CASCARA.gajos, km(CAS.ini.borde), km(CAS.ini.plano), km(CAS.ini.falta)],
  'pasos.estirar.d': [pc3(CAS.ini.estira), 1969],
  'pasos.cerca.d': [km(CASCARA.min), cifra(FE.fmtLen(CAS.cerca.falta * 1000))],
};
/* de cada nota, el título y el texto juntos: son los que deben decir sus cifras, y ninguna más */
for (const o of NOTAS) DEBE['notas.' + o.id] = o.cifras;
if (veces(REAL) !== 14 || veces(G0.f) !== 16.4 || !/\u00a0cm$/.test(FE.fmtLen(CAS.cerca.falta * 1000))) fail('las cifras de cabecera ya no son las que dicen el título de la nota y los textos: 14 veces, × 16,4 y unos centímetros:', FE.fmtTimes(REAL), FE.fmtTimes(G0.f), FE.fmtLen(CAS.cerca.falta * 1000));
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma. Dos juegos distintos
   por frase al menos: con uno solo, una cifra tecleada en una traducción que coincidiera con el argumento de prueba
   pasaría por buena */
const ARGS = (F, T) => {
  const g = T.frase.groenlandia, a = T.frase.africa, kmF = x => F.fmtLen(x * 1000);
  return {
    paso: [[3, 13], [12, 13]], por: [[F.auto(16.4)], ['∞']], marca: [[T.props.sup, T.estados.si], [T.props.dist, T.estados.parte]], aLat: [[F.fmtDeg(73), 'N'], [F.fmtDeg(80), 'S']],
    cvMide: [[a], [T.frase.antartida], [T.frase.circulo]], cvLoQue: [[g], [T.corta.rdcongo]], cvKm: [[T.piezas.groenlandia, F.withWord(2166086, 'km²')]],
    cvKmAparta: [[F.withWord(3287263, 'km²'), F.pct(.0402, 1), true], [F.withWord(796096, 'km²'), F.pct(.098, 1), false]], cvAparta: [[F.pct(.0402, 1), true], [F.pct(.098, 1), false]], cvApartaC: [[F.pct(.0402, 1), true], [F.pct(.098, 1), false]],
    cvApartaDe: [[T.frase.india, F.pct(.0402, 1), true], [T.frase.reinounido, F.pct(.0222, 1), false]], cvApartaDeC: [[T.piezas.india, F.pct(.0402, 1), true], [T.piezas.reinounido, F.pct(.0222, 1), false]],
    lecEntera: [[g], [T.frase.reinounido], [T.frase.eeuu]], lecPolo: [[g, 'N'], [T.frase.antartida, 'S'], [T.frase.reinounido, 'N']],
    lecAparta: [[F.pct(.0402, 1), true, T.porque.india], [F.pct(.031, 1), false, T.porque.chile]], lecApartaDe: [[T.frase.india, F.pct(.0402, 1), true, T.porque.india], [T.frase.reinounido, F.pct(.0222, 1), false, T.porque.reinounido]],
    lecApartaBreve: [[T.frase.india, F.withWord(3287263, 'km²'), F.pct(.0402, 1), true], [T.frase.reinounido, F.withWord(244376, 'km²'), F.pct(.0222, 1), false]],
    lecDonde: [[g, F.withWord(2166086, 'km²'), T.f.aLat(F.fmtDeg(73), 'N')], [T.frase.circulo, F.withWord(3135000, 'km²'), T.ui['en.ecuador']], [T.frase.antartida, F.withWord(13829430, 'km²'), T.f.aLat(F.fmtDeg(80), 'S')]],
    lecDa: [[F.fmtTimes(16.4)], [F.fmtTimes(1.01)]], lecFuera: [[F.pct(.0689, 2)], [F.pct(.31, 2)]], lecRazon: [[a, g, F.fmtTimes(14), F.fmtTimes(.952)], [T.frase.circulo, T.frase.eeuu, F.fmtTimes(.33), F.fmtTimes(.2)]], lecRazonIgual: [[a, g, F.fmtTimes(14)], [T.frase.circulo, T.frase.eeuu, F.fmtTimes(.33)]],
    lecOtra: [[a, F.fmtTimes(1.12)], [T.frase.antartida, F.fmtTimes(24)], [T.frase.circulo, F.fmtTimes(1.01)], [T.frase.eeuu, F.fmtTimes(2.29)]],
    lecEntre: [[F.fmtDeg(60), F.auto(2), F.auto(.707)], [F.fmtDeg(45), F.auto(1.41), F.auto(.841)]], lecEntreBreve: [[F.fmtDeg(60), F.auto(2), F.auto(.707)], [F.fmtDeg(45), F.auto(1.41), F.auto(.841)]],
    lecEstira: [[F.auto(3.81), F.auto(.262)], [F.auto(1.15), F.auto(.87)]], lecEstiraIgual: [[F.auto(3.81)], [F.auto(1.15)]], lecCirculos: [[kmF(700)], [kmF(350)]],
    lecRuta: [[T.ciudades.madrid, T.ciudades.tokio, kmF(10762), kmF(12559)], [T.ciudades.tokio, T.ciudades.madrid, kmF(9310), kmF(9840)]], lecCasquete: [[kmF(3000), T.ciudades.madrid, kmF(18161)], [kmF(100), T.ciudades.tokio, kmF(628.3)]], lecPlano: [[kmF(18850), kmF(689)], [kmF(62.83), F.fmtLen(.0258)]],
    lecCortar: [[F.pct(.0365, 2)], [F.pct(.363, 2)]], lecEstirar: [[F.pct(.0379, 2)], [F.pct(.571, 2)]],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'mapa-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('mapa-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('mapa-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  const GRUPOS = [['piezas', piezaIds], ['frase', piezaIds], ['porque', Object.keys(HOLGADAS)], ['mapas', mapaIds], ['dice', mapaIds], ['breve', mapaIds], ['props', PROPIEDADES], ['estados', ['no', 'parte', 'si']], ['ciudades', Object.keys(CIUDADES)]];
  for (const [grupo, ids] of GRUPOS) {
    if (!same(Object.keys(T[grupo] || {}), ids)) err(grupo, 'no coincide con los datos'); else for (const id of ids) str(T[grupo][id], grupo + '.' + id);
  }
  /* la versión breve de lo que dice cada mapa empieza por el mismo nombre, es más corta y cabe en una línea de un móvil tumbado */
  for (const id of mapaIds) { const l = (T.dice || {})[id] || '', b = (T.breve || {})[id] || ''; if (!(b.length < l.length && b.length <= BREVE) || b.split(':')[0] !== l.split(/[:,]/)[0]) err('breve.' + id, 'debe empezar como dice.' + id + ', ser más corta y no pasar de', BREVE, 'letras:', b.length); }
  { const a = ARGS(F, T).lecEntreBreve[0], l = T.f.lecEntre && T.f.lecEntre(...a), b = T.f.lecEntreBreve && T.f.lecEntreBreve(...a); if (!(b && l && b.length < l.length && b.length <= BREVE)) err('f.lecEntreBreve', 'debe ser más corta que lecEntre y no pasar de', BREVE, 'letras'); }
  /* por qué se aparta cada pieza que entra con holgura: lo que sigue a los dos puntos de una frase, así que empieza en
     minúscula y acaba en punto; y sin cifras escritas con dígitos: cuánto se aparta lo mide la exposición. Su aviso
     breve, con las cifras de verdad, cabe en la línea de un móvil tumbado */
  for (const id of Object.keys(HOLGADAS)) { const v = (T.porque || {})[id] || '';
    if (!/^[a-zà-ÿ]/.test(v) || !/[^.]\.$/.test(v) || /\d/.test(v)) err('porque.' + id, 'debe empezar en minúscula, acabar en punto y no llevar dígitos');
    const b = T.f.lecApartaBreve && T.f.lecApartaBreve(T.frase[id], F.withWord(REF[id], 'km²'), F.pct(Math.abs(APARTA[id]), 1), APARTA[id] < 0), l = T.f.lecDonde && T.f.lecAparta && T.f.lecDonde(T.frase[id], F.withWord(REF[id], 'km²'), T.ui['en.ecuador']) + ' ' + T.f.lecAparta(F.pct(Math.abs(APARTA[id]), 1), APARTA[id] < 0, v);
    if (!(b && l && b.length < l.length && b.length <= BREVE)) err('f.lecApartaBreve', 'con ' + id + ' debe ser más corta que la frase con su aviso y no pasar de', BREVE, 'letras:', b && b.length); }
  /* la nota de las que entran con holgura nombra a todas: antes de su punto y coma, las de causa medida, y detrás,
     las demás; y a ninguna otra pieza */
  { const d = ((T.notas || {}).holgura || {}).d || '', corte = d.indexOf(';'), antes = d.slice(0, corte), detras = d.slice(corte), nom = id => T.frase[id] || '\u0000';
    const mal = Object.keys(HOLGADAS).filter(id => CAUSA_MEDIDA.includes(id) ? !(antes.includes(nom(id)) && !detras.includes(nom(id))) : !(detras.includes(nom(id)) && !antes.includes(nom(id))));
    const ajenas = piezaIds.filter(id => !(id in HOLGADAS) && nom(id).length > 3 && d.includes(nom(id)));
    if (corte < 0 || mal.length || ajenas.length) err('notas.holgura', 'no nombra a cada pieza que entra con holgura en su sitio (causa medida; solo en parte), o nombra a otra:', mal.concat(ajenas).join(', ')); }
  /* las formas cortas: de piezas del catálogo, y más cortas que la larga */
  for (const [id, v] of Object.entries(T.corta || {})) { str(v, 'corta.' + id); if (!piezaIds.includes(id) || !(T.frase[id] && v.length < T.frase[id].length)) err('corta.' + id, 'no es la forma corta de una pieza del catálogo'); }
  if (tref && !same(Object.keys(T.corta || {}), Object.keys(tref.corta || {}))) console.log('aviso:', file, 'no da forma corta a las mismas piezas que el español (puede estar bien)');
  /* la sala 3 dice que su centro no se mueve, y lo nombra: el de los datos */
  for (const [what, s] of [['ui «ayuda.cascara»', T.ui['ayuda.cascara']], ['ui «escena.cascara»', T.ui['escena.cascara']], ['pasos.cascara.d', ((T.pasos || {}).cascara || {}).d]]) if (!String(s).includes(T.ciudades[CASCARA.centro])) err(what, 'debería nombrar el centro de la sala 3');
  /* la lista se ordena por estos nombres: dos piezas no pueden llamarse igual */
  if (new Set(Object.values(T.piezas || {})).size !== piezaIds.length || new Set(Object.values(T.mapas || {})).size !== mapaIds.length) err('dos piezas o dos mapas se llaman igual');
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const [g] of GRUPOS.concat([['corta']])) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('mapa-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
    /* una frase usa todos sus argumentos: si se le cambia un texto por otro (una marca, o el de otro caso, por si el
       texto elige entre dos, como el hemisferio), o un sí por un no, la frase cambia. Si no, lleva escrito a mano lo
       que tenía que venirle de fuera (un «menos» fijo, el porqué de una sola pieza) */
    args[k].forEach((a, i) => a.forEach((v, j) => { if (typeof v !== 'boolean' && typeof v !== 'string') return;
      const otros = typeof v === 'boolean' ? [!v] : ['§' + j + '§'].concat(args[k].map(o => o[j]).filter(o => typeof o === 'string' && o !== v)), s0 = T.f[k](...a);
      if (!otros.some(o => { const b = a.slice(); b[j] = o; return T.f[k](...b) !== s0; })) err('f.' + k, `(caso ${i + 1}) no usa su argumento número ${j + 1}:`, JSON.stringify(v)); }));
  }
  T.todos = Object.fromEntries(todos);
  /* cada texto que cita un dato debe decir su cifra; y una nota no dice más cifras que las que declara */
  for (const [what, nums] of Object.entries(DEBE)) {
    const nota = (/^notas\.(\w+)$/.exec(what) || [])[1], s = nota ? T.notas[nota] && T.notas[nota].n + ' | ' + T.notas[nota].d : T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
    if (nota) for (const x of figs) if (!nums.some(n => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'dice una cifra que la nota no declara en mapa-data.js:', x);
  }
  /* las paradas del recorrido solo dicen cifras que esta comprobación recalcula */
  for (const id of pasoIds) { const what = `pasos.${id}.d`, s = T.todos[what], nums = DEBE[what] || []; if (typeof s !== 'string') continue;
    for (const x of figures(s, lang)) if (!nums.some(n => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'dice una cifra que esta comprobación no recalcula:', x); }
  /* El globo va junto al mapa o debajo de él según la pantalla, y las cifras, a un lado o debajo: ningún texto puede
     decir dónde está un dibujo respecto a otro. Dentro del mapa sí hay norte y sur, ancho y alto, que no cambian. */
  for (const [what, s] of todos) if (typeof s === 'string' && /\b(izquierda|derecha|(to|on) the (left|right)|(left|right)-hand|al lado del? (mapa|globo|la pieza)|debajo del (mapa|globo)|encima del (mapa|globo)|junto al (mapa|globo)|beside|next to|below the (map|globe)|above the (map|globe)|under the (map|globe))\b/i.test(s)) err(what, 'dice dónde está un dibujo respecto a otro, y eso cambia con la pantalla');
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  /* en español, «de el» y «a el» se contraen: los nombres con artículo («el Reino Unido») entran en frases hechas */
  if (lang === 'es') for (const [what, s] of todos) if (typeof s === 'string' && /\b(de|a) el\b/i.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
  /* comillas y apóstrofos tipográficos (« » en español; “ ” y ’ en inglés): ninguno recto en lo que se lee */
  for (const [what, s] of todos) if (typeof s === 'string' && /["']/.test(s.replace(/<[^>]*>/g, ''))) err(what, 'lleva comillas o apóstrofos rectos');
  if (tref && T !== tref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const k of Object.keys(tref.f)) if (T.f[k] && T.f[k].length !== tref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const km1 = x => x.toFixed(1) + ' km';
console.log(`mapas: frente a PROJ, ${ex(peorProj)}; ida y vuelta, ${ex(peorVuelta)} rad; inversa rápida de Winkel, ${(peorRapida / RAD).toFixed(3)}°; familia numérica frente a las fórmulas, ${ex(peorFam)}, y frente a la integral, ${ex(peorBruta)}; Mercator se corta a ${(merc.fmax / RAD).toFixed(4)}° y agranda ${MERC60.toFixed(2)} veces a 60° y ${MERC80.toFixed(2)} a 80°`);
console.log(`siluetas: ${paises.length} piezas, ${vertices} vértices; la que más se aparta de su referencia, ${peorSil[0]} (${pc(peorSil[1])}); con holgura, ${Object.keys(APARTA).map(id => id + ' ' + pc(APARTA[id])).join(', ')}; en su marco propio, ${ex(peorMarco)}; África, ${AFRICA_SUMA} + ${SUDAN_BM} = ${AFRICA_SUMA + SUDAN_BM} km²`);
console.log(`medida por el borde: casquetes con solución exacta, ${ex(peorCasq)}; frente al muestreo, ${pc(peorMuestra)}; el centro de una silueta, a ${peorCentroSil.toFixed(3)}° del de sus muestras`);
console.log(`sala 1 (Mercator): Groenlandia × ${G0.f.toFixed(4)}, África × ${A0.f.toFixed(4)}, la Antártida × ${N0.f.toFixed(3)} con el ${pc(N0.fuera)} fuera; África mide ${REAL.toFixed(4)} veces Groenlandia y parece ${PARECE.toFixed(4)}; Groenlandia en (${(paso('ecuador').c || []).join(', ')}): × ${GE.f.toFixed(4)}`);
console.log(`ruta: ${km1(KM_CORTO)} por el camino corto, que sube a ${(latMax / RAD).toFixed(3)}°, y ${km1(KM_FIJO)} con rumbo fijo (${pc(DEMAS)} más); lo que se comba en Mercator el corto, ${COMBA.mercCorto.toFixed(3)}; en el acimutal, ${COMBA.aciCorto.toFixed(3)} el corto y ${COMBA.aciFijo.toFixed(3)} el de rumbo fijo`);
console.log(`cáscara: ${CASCARA.inicial} km, borde ${km1(CAS.ini.borde)}, plano ${km1(CAS.ini.plano)}, faltan ${km1(CAS.ini.falta)}, estirar ${pc(CAS.ini.estira)}, huecos ${pc(CAS.ini.hueco)}; ${CASCARA.min} km, faltan ${(CAS.cerca.falta * 1e5).toFixed(3)} cm; medio mundo, estirar ${pc(CAS.medio.estira)}, huecos ${pc(CAS.medio.hueco)}; frente a la integral, ${ex(peorCas)}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
