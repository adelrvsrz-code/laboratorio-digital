/* Comprueba «El censo de tu cuerpo» sin navegador: las cuentas del modelo, contra las mismas cuentas hechas de otra manera
   (sumando a trozos, sin sus fórmulas); el censo, los pesos y lo que dura cada parte, contra las cifras de sus fuentes,
   tecleadas aquí otra vez; los granos, uno a uno: cuántos hay de cada parte, que caen dentro del cuerpo y en su órgano, y que
   salen siempre iguales; la prueba del carbono 14, contra la curva de «Cuánto tarda en irse el CO₂»; los datos, la plantilla,
   los textos de cada idioma y que cada texto traducido diga las mismas cifras que el original. Cada cifra que dicen los textos
   se vuelve a calcular o a teclear, y lo que afirman con palabras («la mitad», «una cabeza más alto») se comprueba también.
   De dónde sale cada cifra, y cómo se cotejó, está en cuerpo-NOTAS.md.
   Uso: node cuerpo-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const j = JSON.stringify, same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol, rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const redondo = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d, cifras = (x, n) => Number(x.toPrecision(n));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(['cuerpo-mat.js', 'cuerpo-data.js'].map(read).join('\n')
  + '\nthis.X = { CUE, VISTAS, MODOS, GRANO, HOMBRE, BACTERIAS, OTRA, PARTES, MATERIA, PRUEBAS, PRUEBA_DE, HUESOS, CUERPOS, EDAD, DIAS, ANOS, TIEMPOS, FECHAS, EJE, RITMO, INICIAL, SEMILLAS, CERTEZAS, CERTEZA, NOTAS, RECORRIDO };', ctx);
const { CUE, VISTAS, MODOS, GRANO, HOMBRE, BACTERIAS, OTRA, PARTES, MATERIA, PRUEBAS, PRUEBA_DE, HUESOS, CUERPOS, EDAD, DIAS, ANOS, TIEMPOS, FECHAS, EJE, RITMO, INICIAL, SEMILLAS, CERTEZAS, CERTEZA, NOTAS, RECORRIDO } = ctx.X;
const ANO = 365.25, PARTE = Object.create(null); for (const p of PARTES) PARTE[p.id] = p;
const suma = (l, k) => l.reduce((s, p) => s + p[k], 0);

/* ---------- 1. las cuentas, hechas de otra manera ---------- */
/* el área de f entre a y b, por Simpson */
const area = (f, a, b, n = 1200) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const campana = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
if (CUE.ANO !== ANO) fail('un año son 365,25 días');
let peorCola = 0; for (let z = -4; z <= 6; z += .25) peorCola = Math.max(peorCola, Math.abs(CUE.cola(z) - area(campana, z, 12)));
if (peorCola > 1e-7) fail('la cola de la campana no es la suya:', peorCola);
/* las que viven un plazo: de hoy, las que tienen más de t días. Hay de todas las edades según cuántas llegan a cada una, así
   que es la vida que les queda por delante, de media, a partir de t, entre lo que viven */
const plazo = (t, L, cv) => cv ? area(x => (x - t) * campana((x - L) / (cv * L)) / (cv * L), t, L * (1 + 9 * cv)) / L : Math.max(0, 1 - t / L);
let peorPlazo = 0; for (const [L, cv] of [[106, .15], [106, 0], [85, .15], [39, .3], [9.3, .05]]) for (let t = 0; t < 1.6 * L; t += L / 9) peorPlazo = Math.max(peorPlazo, Math.abs(CUE.fija(t, L, cv) - plazo(t, L, cv)));
if (peorPlazo > 2e-7 + 5e-4) fail('las que viven un plazo no se van como deben:', peorPlazo);
/* al azar: día a día, quitando cada vez la misma parte de las que quedan */
const diaADia = (t, r) => { let q = 1; const n = 4000; for (let i = 0; i < n; i++) q *= 1 - r * t / ANO / n; return q; };
for (const [t, r] of [[30, .1], [365.25, .33], [3652.5, .0835], [7305, .07]]) if (!rel(CUE.azar(t, r), diaADia(t, r), 3e-3)) fail('las que se cambian al azar no se van como deben:', t, r);
/* la edad media: se sigue a cada tanda. En cada momento nacen las que hacen crecer el tejido (por igual hasta los C años) y las
   que reponen lo que se va; a los T años quedan de cada tanda las que no se han ido */
function edadSeguida(r, T, C) {
  const nacen = b => (b < C ? 1 / C : 0) + r * Math.min(1, b / C), queda = b => nacen(b) * Math.exp(-r * (T - b)), tramo = f => area(f, 0, C - 1e-9) + (T > C ? area(f, C, T) : 0);
  const todas = tramo(queda); if (!igual(todas, 1, 1e-6)) fail('la cuenta de tandas no da el tejido entero:', todas);
  return tramo(b => queda(b) * (T - b));
}
let peorMedia = 0;
for (const [T, C] of [[37.5, 20], [34.8, 20], [60, 18], [90, 25]]) for (const r of [0, .005, .03, .07, .2, 1]) {
  const m = CUE.edadMedia(r, T, C); peorMedia = Math.max(peorMedia, Math.abs(m - edadSeguida(r, T, C)));
  if (r && !rel(CUE.tasa(m, T, C), r, 1e-6)) fail('la vuelta de la edad media al recambio no es la suya:', r, T, C, CUE.tasa(m, T, C));
}
if (peorMedia > 1e-4) fail('la edad media de un tejido que crece y se renueva no es la suya:', peorMedia);
/* las piezas pequeñas */
if (j(CUE.reparto([1, 1, 1], 10)) !== '[4,3,3]' || j(CUE.reparto([5, 0, 5], 3)) !== '[2,0,1]' || j(CUE.reparto([.1, .9], 1)) !== '[0,1]') fail('el reparto de granos no da a cada una lo suyo');
{ const l = [{ n: 1, kg: 3, v: { k: 'siempre' }, nino: 1 }, { n: 2, kg: 1, v: { k: 'azar', r: [2, 1, 0] }, nino: 0 }, { n: 1, kg: 4, v: null, nino: null }], c = CUE.cuerpo(l, 'contar', ANO), k = CUE.cuerpo(l, 'pesar', ANO), i = CUE.infancia(l, 'pesar');
  if (!c.q.every((x, n) => igual(x, 25 + 50 * Math.exp(n - 2), 1e-9)) || c.sin !== 25 || !k.q.every((x, n) => igual(x, 37.5 + 12.5 * Math.exp(n - 2), 1e-9)) || k.sin !== 50 || j(i) !== j({ q: [37.5, 37.5, 37.5], sin: 50 }) || !igual(CUE.nuevas(l), 2 / ANO, 1e-12)) fail('la cuenta del cuerpo entero no suma bien'); }

/* ---------- 2. las fuentes, tecleadas otra vez ---------- */
/* El censo y los pesos. Sender, Fuchs y Milo (2016), S1 Data: [billones de células, kg de célula], fila a fila. Los nombres son
   los de la hoja «Bianconi,2013», menos los totales de «HumanCellsSummary» y «TissuesMass»; de los fibroblastos, 2 300 µm³ a
   1,1 g/cm³; de los pulmones, el peso es el de todas sus células, sin el endotelio, que va con los vasos */
const HOJA = {
  Erythrocytes: [24.877, 2.4877], Platelets: [1.45, .0609], 'Nucleate cells': [.753, 1.6566], 'surface endothel': [.62355, .189], 'Endothelial cells, lungs': [.141, .01551],
  lymphocytes: [.46, .10143], Hepatocytes: [.241, 1.29899], 'Epidermal nucleate cells': [.137, .293865], 'Dermal fibroblasts': [.02665, .02665 * 2300 * 1.1e-3],
  Neurons: [.086, .5], 'Glial cells': [.085, .5], Adipocytes: [.05, 13.1316], 'Muscle fibers': [.00025, 19.7579], 'Heart muscle cells': [.002, .17], 'Connective tissue cells': [.004, 0],
  'Glomerulus total cells': [.0103, .14], Enterocytes: [.0167, .5], Stomach: [0, .14],
  'Interstitial cells': [.137, .317726 - .01551], 'Alveolar cells (type I)': [.0386, 0], 'Alveolar cells (type II)': [.0699, 0], 'Alveolar macrophages': [.029, 0],
};
const FILAS = {
  rojos: ['Erythrocytes'], plaquetas: ['Platelets'], medula: ['Nucleate cells'], vasos: ['surface endothel', 'Endothelial cells, lungs'], linfocitos: ['lymphocytes'], higado: ['Hepatocytes'],
  pulmon: ['Interstitial cells', 'Alveolar cells (type I)', 'Alveolar cells (type II)', 'Alveolar macrophages'], epidermis: ['Epidermal nucleate cells'], dermis: ['Dermal fibroblasts'], neuronas: ['Neurons'], glia: ['Glial cells'],
  grasa: ['Adipocytes'], musculo: ['Muscle fibers'], corazon: ['Heart muscle cells', 'Connective tissue cells'], rinon: ['Glomerulus total cells'], intestino: ['Enterocytes', 'Stomach'],
};
if (!same(PARTES.map(p => p.id), Object.keys(FILAS).concat('otras')) || !same([].concat(...Object.values(FILAS)), Object.keys(HOJA))) fail('las partes del censo no son las que esta comprobación tiene tecleadas');
for (const id of Object.keys(FILAS)) { const [n, kg] = [0, 1].map(i => FILAS[id].reduce((s, f) => s + HOJA[f][i], 0)), p = PARTE[id]; if (!igual(p.n, n, 1e-9) || !igual(p.kg, kg, 6e-5)) fail('el censo de', id, 'no es el de su fuente:', p.n, 'en vez de', n, '·', p.kg, 'en vez de', kg); }
/* el total de células es el de la hoja; el del peso, los 46 kg que el artículo calcula para un hombre de 70, con otros 24 fuera
   de las células; y las bacterias, 0,91912·10¹¹ por gramo en 0,4 l de colon a 1,04 kg/l */
if (!igual(suma(PARTES, 'n'), 29.668, 1e-9) || !igual(suma(PARTES, 'kg'), 46, 1e-9)) fail('el censo no suma lo que su fuente:', suma(PARTES, 'n'), suma(PARTES, 'kg'));
if (j(HOMBRE) !== j({ peso: 70, alto: 170, n: 29.668, err: .02, var: .14, kg: 46, fuera: 24, solido: 4.9 }) || HOMBRE.kg + HOMBRE.fuera !== HOMBRE.peso || !igual(HOMBRE.solido, .07 * HOMBRE.peso)) fail('el hombre de la tabla no es el de su fuente');
if (!rel(BACTERIAS.n, .91912e11 * .4 * 1040 / 1e12, 2e-4) || BACTERIAS.err !== .25 || BACTERIAS.var !== .52 || BACTERIAS.kg !== .2) fail('las bacterias no son las de su fuente');
if (!same(PARTES.filter(p => p.nucleo === false).map(p => p.id), ['rojos', 'plaquetas'])) fail('sin núcleo solo están los glóbulos rojos y las plaquetas');
/* Hatton y otros (2023), para otro hombre de 70 kg: «≈36 trillion cells in the male», «≈7 trillion nucleated cell count», «all 45 kg of cell biomass in the body».
   Se enseña al lado de las del censo, así que tiene que ser de verdad otra */
if (j(OTRA) !== j({ n: 36, con: 7, kg: 45 }) || OTRA.n < HOMBRE.n * (1 + HOMBRE.err) || OTRA.kg === HOMBRE.kg) fail('la otra cuenta no es la de su fuente');
/* su tabla 3: kg, billones de células, billones de bacterias y su cociente */
const TABLA3 = { hombre: [70, 30, 38, 1.3], mujer: [63, 21, 44, 2.2], mes: [4.4, 1.9, 4.4, 2.3], ano: [9.6, 4, 7, 1.7], mayor: [70, 22, 38, 1.8], obesidad: [140, 40, 56, 1.4] };
if (j(CUERPOS.map(c => [c.id, [c.kg, c.n, c.b, c.r]])) !== j(Object.entries(TABLA3)) || CUERPOS.some(c => Math.abs(c.b / c.n - c.r) > .11)) fail('los otros cuerpos no son los de su fuente');
/* Hall, Forbes y Szpak (2026), el hombre nacido en 1948 */
if (j(HUESOS) !== j([['cubito', 68.6], ['femur', 42], ['humero', 35.3], ['costilla', 27.2], ['cadera', 12], ['vertebra', .2]].map(([id, v]) => ({ id, v })))) fail('los huesos no son los de su fuente');

/* Lo que dura cada parte, con las cifras y las unidades de su estudio */
const M = {
  rojos: { dias: 106, dos: 21, gente: 9, una: [70, 140] },          /* Khera (2015), dos desviaciones típicas; dentro de una persona, Franco (2012) */
  plaquetas: { horas: 224, mas: 23, gente: 28 },                    /* Wessels (1985) */
  medula: { dias: 6.6 },                                            /* Dancey (1976) */
  vasos: { anos: 6 },                                               /* Bergmann (2015) */
  linfocitos: { t: [311, 484, 1245], b: 1.9, mas: 1, sonT: 5 / 8 }, /* días de media, y en % al día: Vrisekoop (2008) con De Boer y Perelson (2013); Macallan (2005). Cuántos son T, Sender (2023) */
  higado: { anos: 3, de: 20, a: 80, gente: 34, deprisa: 77, despacio: 11 },        /* Heinke (2022): edad media; de qué edades; en % al año */
  epidermis: { dias: 39 },                                          /* Weinstein (1984) */
  neuronas: { despues: 2, antes: 5 },                               /* Bhardwaj (2006): nacidas después y antes de las pruebas nucleares */
  glia: { gris: 2.5, blanca: .32 },                                 /* Yeung (2014), en % al año */
  grasa: { alAno: 8.35, mas: 6.6, celula: 9.5, dentro: 1.6 },       /* Spalding (2008), en % al año; las edades, Arner (2011) */
  intestino: { dias: 3.48, mas: 1.55, gente: 265, pared: 15.9, en: 3, con: 34.8, forro: .42 },         /* Darwich (2014); la pared, Spalding (2005) */
  corazon: { alAno: .5, vida: 40 },                                 /* Derks (2024), del grupo de Bergmann (2009 y 2015): en % al año, y lo que se cambia, casi, en toda la vida */
  musculo: { anos: 15.1, en: [37, 38], mas: 2 },                    /* Spalding (2005); el margen, de esta exposición */
  agua: { alDia: 9.9 },                                             /* Yamada (2022), en % al día */
  cristalino: { gente: 13 }, esmalte: { dientes: 33, gente: 24, error: 1.6 }, tendon: { hasta: 17, muestras: 28 },        /* Lynnerup (2008); Spalding (2005), en Nature; Heinemeier (2013) */
  huesos: { antes: 30, murio: 72 }, cartilago: { gente: 23, alAno: 9 },                                /* Hall (2026); Heinemeier (2016) y Nadeau y Grootes (2025) */
};
/* de cada una, qué parte queda a los t días con las duraciones más cortas (0), las centrales (1) y las más largas (2); null, si
   nadie lo ha medido. Contando y, donde no es lo mismo, pesando. Ninguna depende de la edad de quien mira */
const tres = f => (t, i) => f(t, i, i - 1), porAno = r => t => Math.exp(-r * t / ANO);
const recambio = (m, T) => { let a = 0, b = 3; for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (edadSeguida(x, T, EDAD.crece) > m) a = x; else b = x; } return a; };
const musculo = [-1, 0, 1].map(s => recambio(M.musculo.anos + s * M.musculo.mas, (M.musculo.en[0] + M.musculo.en[1]) / 2)), pared = [-1, 0, 1].map(s => recambio(M.intestino.pared + s * M.musculo.mas, M.intestino.con));
const forro = tres((t, i, s) => plazo(t, M.intestino.dias + s * M.intestino.mas));
const QUEDAN = {
  rojos: tres((t, i, s) => plazo(t, M.rojos.dias + s * M.rojos.dos, .15)), plaquetas: tres((t, i, s) => plazo(t, (M.plaquetas.horas + s * M.plaquetas.mas) / 24)), medula: t => plazo(t, M.medula.dias),
  vasos: (t, i) => i === 2 ? 1 : porAno(1 / M.vasos.anos)(t), epidermis: t => plazo(t, M.epidermis.dias), neuronas: () => 1,
  linfocitos: tres((t, i, s) => M.linfocitos.sonT * Math.exp(-t / M.linfocitos.t[i]) + (1 - M.linfocitos.sonT) * Math.exp(-(M.linfocitos.b - s * M.linfocitos.mas) / 100 * t)),
  higado: (t, i) => porAno([M.higado.deprisa / 100, 1 / M.higado.anos, M.higado.despacio / 100][i])(t),
  glia: (t, i) => { const g = porAno(M.glia.gris / 100)(t), b = porAno(M.glia.blanca / 100)(t); return [g, (g + b) / 2, b][i]; },
  grasa: tres((t, i, s) => porAno((M.grasa.alAno - s * M.grasa.mas) / 100)(t)), musculo: (t, i) => porAno(musculo[i])(t),
  corazon: porAno(M.corazon.alAno / 100), intestino: forro,
};
const PESANDO = { intestino: (t, i) => M.intestino.forro * forro(t, i) + (1 - M.intestino.forro) * porAno(pared[i])(t) };
let peorQueda = 0;
for (const p of PARTES) for (const modo of MODOS) {
  const f = modo === 'pesar' && PESANDO[p.id] || QUEDAN[p.id], v = CUE.dura(p, modo);
  if (!f !== !v) { fail('de', p.id, f ? 'hay medidas y los datos no las tienen' : 'no hay medidas y los datos tienen una'); continue; } if (!v) continue;
  for (const t of [1, 3, 9, 30, 80, 100, 120, ANO, 7 * ANO, 10 * ANO, 70 * ANO]) {
    const q = [0, 1, 2].map(i => CUE.queda(v, t, i)); q.forEach((x, i) => { const d = Math.abs(x - f(t, i)); peorQueda = Math.max(peorQueda, d); if (d > 6e-4) fail('lo que queda de', p.id, 'a los', t, 'días no es lo que dice su estudio:', x, f(t, i)); });
    if (!(q[0] <= q[1] + 1e-12 && q[1] <= q[2] + 1e-12)) fail('las duraciones de', p.id, 'no van de la más corta a la más larga');
  }
  /* cuántas se cambian al día es lo que se pierde el primer día, a ese paso */
  for (const i of [0, 1, 2]) { const h = 1e-3, d = (1 - CUE.queda(v, h, i)) / h; if (!igual(CUE.alDia(v, i), d, 2e-5 + 1e-3 * d)) fail('lo que se cambia al día de', p.id, 'no cuadra con lo que queda:', CUE.alDia(v, i), d); }
}
/* dentro de una persona, casi todos los glóbulos rojos duran entre 70 y 140 días: es de donde sale lo que se apartan unos de otros */
{ const { d, cv } = PARTE.rojos.v, [a, b] = M.rojos.una.map(x => CUE.cola((x - d[1]) / (cv * d[1]))); if (!(a - b > .95 && a - b < .99)) fail('lo que se aparta la vida de unos glóbulos rojos de la de otros no es lo que dice su estudio:', a - b); }
/* de los 20 a los 90 años la cuenta cambia menos corazón del que dice su estudio, que cuenta la vida entera, con los años de
   crecer: por eso de la infancia se dice lo publicado */
{ const c = 100 * (1 - CUE.queda(PARTE.corazon.v, (EDAD.max - EDAD.crece) * ANO, 1)); if (!(c > 25 && c < M.corazon.vida)) fail('la cuenta del corazón ya no cambia algo menos de lo que dice su estudio:', c); }
/* lo que se sabe que sigue desde la infancia: las neuronas y el corazón; de lo que se cambia en meses o en pocos años, nada; y de
   lo demás, lo que nadie ha medido */
const NINO = { rojos: 0, plaquetas: 0, medula: 0, linfocitos: 0, higado: 0, epidermis: 0, intestino: 0, neuronas: 1, corazon: 1 - M.corazon.vida / 100 };
for (const p of PARTES) if (p.nino !== (p.id in NINO ? NINO[p.id] : null) || 'ninokg' in p !== (p.id === 'intestino') || (p.id === 'intestino' && p.ninokg !== null)) fail('lo que queda de la infancia de', p.id, 'no es lo que se sabe');
for (const p of PARTES) if (p.nino === 0 && CUE.queda(p.v, 20 * ANO, 1) > .002) fail('de', p.id, 'se dice que no queda nada de la infancia y la cuenta deja algo');

/* ---------- 3. los granos ---------- */
const PIEZAS = require('./cuerpo-partes.js'), GR = PIEZAS.calcular(), { dist } = PIEZAS, E = GR.escala;
const TODO = { contar: suma(PARTES, 'n'), pesar: suma(PARTES, 'kg') }, CON = suma(PARTES.filter(p => p.nucleo !== false), 'n');
const suelta = g => { const b = Buffer.from(g.p, 'base64'), l = []; for (let i = 0; i < b.length; i += 3) l.push([E.x0 + (b[i] << 4 | b[i + 1] >> 4) / 4095 * E.w, E.y0 + ((b[i + 1] & 15) << 8 | b[i + 2]) / 4095 * E.h]); return l; };
const P = { contar: suelta(GR.contar), pesar: suelta(GR.pesar), bacterias: suelta(GR.bacterias) }, son = l => l.reduce((s, x) => s + x, 0), granosDe = (id, modo) => GR[modo].n[PIEZAS.LISTA[modo].indexOf(id)];
if (GRANO.n !== .01 || GRANO.kg !== .025 || son(GR.contar.n) !== Math.round(HOMBRE.n / .01) || son(GR.pesar.n) !== 70 / .025 || son(GR.bacterias.n) !== Math.round(BACTERIAS.n / .01)) fail('los granos de cada cuerpo no son los que salen del censo');
for (const modo of ['contar', 'pesar', 'bacterias']) {
  const l = P[modo], paso = GR[modo].paso; if (l.length !== son(GR[modo].n)) fail('hay más o menos sitios que granos:', modo, l.length);
  const fuera = l.filter(p => dist(p[0], p[1]) > .03).length; if (fuera) fail(fuera, 'granos caen fuera del cuerpo:', modo);
  /* ninguno se encima con otro: el sello mide 0,84 veces el paso */
  let cerca = 9; const caja = new Map(), clave = (x, y) => Math.floor(x / 4) + '|' + Math.floor(y / 4); l.forEach(p => { const k = clave(p[0], p[1]); if (!caja.has(k)) caja.set(k, []); caja.get(k).push(p); });
  for (const p of l) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of caja.get(clave(p[0] + 4 * a, p[1] + 4 * b)) || []) if (q !== p) cerca = Math.min(cerca, Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) / paso);
  if (cerca < .5) fail('hay granos encimados:', modo, cerca);
}
for (const modo of MODOS) {
  const ids = PIEZAS.LISTA[modo], todo = modo === 'pesar' ? HOMBRE.peso : TODO.contar, cabe = son(GR[modo].n);
  if (!same(ids, PARTES.map(p => p.id).concat(modo === 'pesar' ? ['liquido', 'solido'] : [])) || ids.length !== GR[modo].n.length) fail('los tramos de granos no son las partes:', modo);
  ids.forEach((id, i) => { const w = id === 'liquido' ? HOMBRE.fuera - HOMBRE.solido : id === 'solido' ? HOMBRE.solido : modo === 'pesar' ? PARTE[id].kg : PARTE[id].n; if (Math.abs(GR[modo].n[i] - w / todo * cabe) >= 1) fail('los granos de', id, 'no son los que le tocan:', GR[modo].n[i], w / todo * cabe); });
  /* cada órgano, en su sitio: el recuadro, en centímetros desde la coronilla y desde el eje */
  const SITIO = { neuronas: [0, 8, 0, 23], glia: [0, 8, 0, 23], corazon: [0, 8, 41, 56], higado: [0, 15, 51, 65], rinon: [2, 10, 58, 70], intestino: [0, 14, 60, 84], pulmon: [0, 16, 30, 56], medula: [0, 18, 30, 105] };
  let k = 0; ids.forEach((id, i) => { const l = P[modo].slice(k, k += GR[modo].n[i]), c = SITIO[id]; if (!c) return; const mal = l.filter(([x, y]) => Math.abs(x) < c[0] || Math.abs(x) > c[1] || y < c[2] || y > c[3]).length; if (mal) fail(mal, 'granos de', id, 'caen fuera de su sitio:', modo); });
}
/* el corazón cae del lado izquierdo del cuerpo y el hígado, del derecho: el cuerpo está de frente */
for (const [id, signo] of [['corazon', 1], ['higado', -1]]) { const i = PIEZAS.LISTA.pesar.indexOf(id), a = son(GR.pesar.n.slice(0, i)), l = P.pesar.slice(a, a + GR.pesar.n[i]); if (!(signo * son(l.map(p => p[0])) / l.length > 1)) fail(id, 'no está de su lado'); }
/* el contorno: cerrado, de la altura del hombre de la tabla, sobre el borde, y con todos los granos dentro */
{ const c = GR.contorno, L = []; for (let i = 0; i < c.length; i += 2) L.push([c[i], c[i + 1]]);
  const y = L.map(p => p[1]), alto = Math.max(...y) - Math.min(...y); if (L.length < 40 || Math.abs(alto - HOMBRE.alto) > 1 || L.some(p => Math.abs(dist(p[0], p[1])) > .09)) fail('el contorno no es el borde de la figura:', L.length, alto);
  const [a, z] = [L[0], L[L.length - 1]]; if (Math.sqrt((a[0] - z[0]) ** 2 + (a[1] - z[1]) ** 2) > 1) fail('el contorno no se cierra');
  const dentro = ([px, py]) => { let si = false; for (let i = 0, k = L.length - 1; i < L.length; k = i++) if ((L[i][1] > py) !== (L[k][1] > py) && px < (L[k][0] - L[i][0]) * (py - L[i][1]) / (L[k][1] - L[i][1]) + L[i][0]) si = !si; return si; };
  if (!Object.values(P).every(l => l.every(dentro))) fail('hay granos fuera del contorno'); }
/* la misma semilla da siempre el mismo cuerpo: se calcula otra vez, desde cero */
{ delete require.cache[require.resolve('./cuerpo-partes.js')]; const otra = require('./cuerpo-partes.js'); if (otra.granos() !== PIEZAS.granos() || otra.bomba() !== PIEZAS.bomba()) fail('los granos no salen siempre iguales'); }
if (new Set(Object.values(SEMILLAS)).size !== Object.keys(SEMILLAS).length) fail('las semillas se repiten');

/* La fecha que da el carbono 14. La curva es la de «Cuánto tarda en irse el CO₂», sin copiarla; la mediana de cada año va en su
   mitad. Lo que se midió, tecleado otra vez: las neuronas, en milésimas; el tendón y el músculo, en % del carbono moderno, que
   se pasan a milésimas con la fecha de la muestra */
const BOMBA = PIEZAS.curva(), CO2 = {}; vm.createContext(CO2); vm.runInContext(fs.readFileSync(path.join(here, '../co2/co2-tablas.js'), 'utf8') + '\nthis.b = TABLAS.bomba;', CO2);
if (j(BOMBA) !== j(CO2.b)) fail('la curva del carbono 14 no es la de «Cuánto tarda en irse el CO₂»');
const aire = a => { const x = a - .5 - BOMBA.desde, i = Math.floor(x); return BOMBA.v[i] + (BOMBA.v[i + 1] - BOMBA.v[i]) * (x - i); };
const milesimas = (pMC, toma) => 1000 * (pMC / 100 * Math.exp((1950 - toma) / 8267) - 1), MAXIMO = BOMBA.desde + BOMBA.v.indexOf(Math.max(...BOMBA.v));
const T = PRUEBAS.tendon, N = PRUEBAS.neuronas;
if (N.nace !== 1973.3 || N.lee.length !== 1 || N.lee[0].id !== 'neuronas' || N.lee[0].c14 !== 420 || N.lee[0].ano !== 1973.2) fail('la prueba de las neuronas no es la de su fuente');
if (T.nace !== 1958 || T.toma !== 2000 || j(T.lee.map(l => [l.id, l.ano, l.o || 0])) !== j([['tendon', 1972, 1962], ['musculo', 1998, 0]]) || !igual(T.lee[0].c14, milesimas(148.48, 2000.2), .06) || !igual(T.lee[1].c14, milesimas(109.79, 2000.2), .06)) fail('la prueba del tendón no es la de su fuente:', milesimas(148.48, 2000.2), milesimas(109.79, 2000.2));
for (const id of Object.keys(PRUEBAS)) for (const l of PRUEBAS[id].lee) for (const a of [l.ano].concat(l.o || [])) { const v = [a - 1, a, a + 1, a + 2].map(aire); if (!(Math.min(...v) <= l.c14 && Math.max(...v) >= l.c14)) fail('la curva no pasa por lo que se midió en', l.id, 'cerca de', a, ':', l.c14, v.map(x => redondo(x)).join(' ')); }
if (!same(Object.keys(PRUEBA_DE), PARTES.concat(MATERIA).filter(p => p.prueba).map(p => p.id)) || Object.entries(PRUEBA_DE).some(([id, k]) => !PRUEBAS[k] || !PRUEBAS[k].lee.some(l => l.id === id))) fail('las fichas con prueba no son las que la tienen');

/* ---------- 4. los datos ---------- */
const MOM = Object.create(null); for (const t of TIEMPOS) MOM[t.id] = t;
const idOk = id => /^[a-z][a-z0-9]*$/.test(id), sala = v => VISTAS.indexOf(v) + 1, todoId = PARTES.concat(MATERIA).map(p => p.id).concat('fuera', 'bacterias', 'cuerpos');
if (j(VISTAS) !== j(['censo', 'queda']) || j(MODOS) !== j(['contar', 'pesar'])) fail('las salas son censo y queda, y los modos, contar y pesar');
if (TIEMPOS[0].id !== 'infancia' || TIEMPOS[0].d !== Infinity || TIEMPOS[TIEMPOS.length - 1].id !== 'hoy' || TIEMPOS.some((t, i) => i && t.d >= TIEMPOS[i - 1].d) || TIEMPOS.length !== DIAS.length + ANOS.length + 2) fail('los momentos del mando van del más lejano a hoy, sin repetirse');
if (TIEMPOS.slice(1, -1).some(t => !/^\d+[ad]$/.test(t.id) || !rel(t.d, parseInt(t.id, 10) * (t.id.endsWith('a') ? ANO : 1)))) fail('el nombre de un momento no dice los días que son');
if (FECHAS.some((id, i) => !(id in MOM) || (i && MOM[id].d >= MOM[FECHAS[i - 1]].d)) || FECHAS[0] !== 'infancia' || FECHAS[FECHAS.length - 1] !== 'hoy') fail('las fechas con ficha son momentos del mando, en su orden');
if (!rel(EJE.max, ANOS[0] * ANO) || !(0 < EJE.nino && EJE.nino < EJE.desde && EJE.desde < EJE.hasta && EJE.hasta < 1) || EDAD.max - EDAD.crece !== ANOS[0] || EDAD.min !== EDAD.crece || !(EDAD.min <= EDAD.def && EDAD.def <= EDAD.max)) fail('el eje del tiempo o los límites de la edad no cuadran');
if (!(RITMO.decada > 0 && RITMO.primero > 0 && RITMO.parada >= 1000)) fail('RITMO tiene un valor imposible');
if (!MODOS.includes(INICIAL.modo) || INICIAL.nucleo !== false || !(INICIAL.hace in MOM) || INICIAL.edad !== EDAD.def) fail('INICIAL no vale');
if (!same(Object.keys(CERTEZA), todoId) || Object.values(CERTEZA).some(z => !CERTEZAS.includes(z))) fail('cada ficha debe tener su nivel de certeza');
for (const p of PARTES) if ((CERTEZA[p.id] === 'nada') !== !p.v) fail('la ficha de', p.id, 'dice que está sin medir, o que no, y los datos dicen lo contrario');
const notaIds = NOTAS.map(o => o.id), pasoIds = RECORRIDO.map(p => p.id);
if (new Set(notaIds).size !== notaIds.length || new Set(pasoIds).size !== pasoIds.length || !notaIds.concat(pasoIds, todoId, CUERPOS.map(c => c.id), HUESOS.map(h => h.id)).every(idOk)) fail('ids repetidos o no válidos');
if (NOTAS.some(o => !CERTEZAS.includes(o.z)) || CERTEZAS.some(z => !NOTAS.some(o => o.z === z))) fail('cada nota lleva un nivel de certeza de la lista, y cada nivel lo usa alguna');
/* el recorrido: cada parada pone lo que cuenta su texto */
const PARADAS = { censo: 'censo contar', sangre: 'censo contar foco=rojos', margen: 'censo contar foco=bacterias', diez: 'censo contar nucleo=true', pesar: 'censo pesar', infancia: 'queda contar hace=infancia', prueba: 'queda contar hace=infancia prueba=neuronas',
  siete: 'queda pesar hace=7a', musculo: 'queda pesar hace=7a foco=musculo', meses: 'queda contar hace=120d', ochenta: 'queda contar hace=80d', hoy: 'queda contar hace=hoy' };
if (j(RECORRIDO.map(p => [p.id, [p.vista, p.modo].concat(Object.entries(p).filter(([k]) => !['id', 'vista', 'modo'].includes(k)).map(([k, v]) => k + '=' + v)).join(' ')])) !== j(Object.entries(PARADAS))) fail('alguna parada no enseña lo que cuenta su texto');
for (const p of RECORRIDO) if ((p.vista === 'queda') !== 'hace' in p || (p.hace && !(p.hace in MOM)) || (p.foco && !todoId.includes(p.foco)) || (p.prueba && !(p.prueba in PRUEBAS))) fail('la parada', p.id, 'pide algo que no existe');

/* ---------- 5. lo que los textos dicen con palabras ---------- */
const cuerpo = (modo, d) => CUE.cuerpo(PARTES, modo, d), de = (modo, id) => cuerpo(modo, MOM[id].d).q.map(x => Math.round(x));
/* cuándo quedaba la mitad */
const mitad = modo => { let a = 0, b = 60 * ANO; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cuerpo(modo, m).q[1] > 50) a = m; else b = m; } return a; }, MITAD = { contar: mitad('contar'), pesar: mitad('pesar') };
if (!(MITAD.contar < 2 * 30 && MITAD.pesar > 7 * ANO)) fail('«contando, la mitad no tiene ni dos meses; pesando, la mitad tiene más de siete años» ya no es verdad:', MITAD.contar, 'días y', MITAD.pesar / ANO, 'años');
const RAZON = BACTERIAS.n / TODO.contar, CARNE = [PARTE.musculo, PARTE.grasa], ALTO = Math.sqrt(son(GR.bacterias.n) / son(GR.contar.n));
if (!(RAZON > 1 && RAZON < 1.5) || !(RAZON * (1 - BACTERIAS.err) < 1) || !(RAZON * (1 - BACTERIAS.var) < 1) || !(RAZON * (1 - 1 / 4) < 1)) fail('«más o menos otras tantas bacterias», y que con el margen, con lo que cambia de una persona a otra o con una visita al baño puedan ser menos que las células, ya no es verdad:', RAZON);
/* una cabeza: de la coronilla al cuello, que es donde la figura es más estrecha */
{ const ancho = y => { let x = 0; while (dist(x, y) < 0) x += .05; return x; }; let cuello = 16; for (let y = 16; y < 32; y += .1) if (ancho(y) < ancho(cuello)) cuello = y; const mas = HOMBRE.alto * (ALTO - 1); if (Math.abs(mas - cuello) > 3) fail('el cuerpo de las bacterias ya no es una cabeza más alto:', mas, 'cm, y la cabeza mide', cuello); }
if (granosDe('musculo', 'contar') !== 0 || PARTE.musculo.n >= GRANO.n) fail('las fibras del músculo ya llenan un grano');
if (!igual(BACTERIAS.kg / GRANO.kg, 8, 1e-9)) fail('las bacterias pesadas ya no son ocho granos');
if (!(M.corazon.vida < 50)) fail('del corazón ya no queda más de la mitad');
/* hace siete años: a peso, casi todo es músculo y grasa; contando, casi todas las demás tienen meses */
{ const d = 7 * ANO, k = son(CARNE.map(p => p.kg * CUE.queda(p.v, d, 1))) / TODO.pesar * 100 / cuerpo('pesar', d).q[1], c = (cuerpo('contar', ANO).q[1] - cuerpo('contar', d).q[1] + cuerpo('contar', d).sin) / 100;
  if (!(k > .9) || !(c < .06)) fail('«casi todas de músculo y de grasa» o «casi todas las demás tienen meses» ya no es verdad:', k, c); }
/* ochenta días: se hacen tantas como hay, casi todas de la sangre, y las plaquetas se cambian varias veces */
const SIN_PLAQUETAS = PARTES.filter(p => p.id !== 'plaquetas'), HOY = CUE.nuevas(SIN_PLAQUETAS), HOY_TODAS = CUE.nuevas(PARTES);
{ const sangre = CUE.nuevas(PARTES.filter(p => ['rojos', 'sangre'].includes(p.g))); if (!(80 * HOY / TODO.contar > .95 && sangre / HOY_TODAS > .95 && 80 * CUE.alDia(PARTE.plaquetas.v, 1) > 5)) fail('lo que se dice de los 80 días ya no es verdad:', 80 * HOY / TODO.contar, sangre / HOY_TODAS); }
/* la revista: 330 000 millones al día, y de 80 a 100 días, 30 billones */
if (!(80 * 330e9 < 30e12 && 100 * 330e9 > 30e12)) fail('la cuenta de la revista no está bien');
/* las neuronas nuevas del hipocampo, a 700 al día durante 90 años, no llegan a la centésima parte de un grano; ni todos los óvulos
   que se forman, unos millones, a uno */
if (!(700 * ANO * 90 < GRANO.n * 1e12 / 100) || !(7e6 < GRANO.n * 1e12)) fail('las neuronas del hipocampo o los óvulos ya llenan lo que se dice');
if (!igual(Math.log(2) / (M.agua.alDia / 100), 7, .1)) fail('la mitad del agua ya no se cambia en 7 días');
if (redondo(M.higado.deprisa / M.higado.despacio) !== 7) fail('las células del hígado con más cromosomas ya no se cambian siete veces más despacio');
/* las cifras de las paradas valen para cualquier edad: al poner otra solo cambia hasta dónde se puede mirar atrás, y por eso ni
   las cuentas ni las partes la piden */
if (CUE.queda.length !== 3 || CUE.cuerpo.length !== 3 || CUE.nuevas.length !== 1) fail('las cuentas vuelven a pedir algo más que el tiempo: si es la edad, una nota y las NOTAS dicen que no cambia nada');
const PIDE = { siete: ['pesar', '7a'], musculo: ['pesar', '7a'], meses: ['contar', '120d'], ochenta: ['contar', '80d'] }, FIJO = {};
for (const id of Object.keys(PIDE)) FIJO[id] = de(...PIDE[id]);

/* ---------- 6. plantilla y lógica ---------- */
const tpl = read('cuerpo-template.html'), app = read('cuerpo-app.js'), css = read('cuerpo-styles.css'), build = read('cuerpo-build.js'), codigo = app.replace(/\/\*[\s\S]*?\*\//g, '');
const MARCAS = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'GRANOS', 'APP'];
for (const m of MARCAS.concat('CSS', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:co2', 'EXPO:elementos')) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">') || tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe declarar el idioma y llevar el aviso de errores en sus dos ventanas');
if (MARCAS.some((m, i) => i && tpl.indexOf('{{' + m + '}}') < tpl.indexOf('{{' + MARCAS[i - 1] + '}}'))) fail('la plantilla debe cargar en este orden:', MARCAS.join(', '));
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
if (!/GRANOS: \(\) => granos\(\) \+ '\\n' \+ bomba\(\),/.test(build) || !/vecinas: \['co2', 'elementos'\]/.test(build)) fail('cuerpo-build.js debe poner los granos y la curva, y declarar a sus dos vecinas');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que pide la lógica: los que nombra y los que salen de una clave calculada, que van aquí uno a uno */
const CALCULADAS = {
  'T.ui[t]': ['infancia', 'hoy', 'partes.contar', 'partes.contar.nucleo', 'partes.pesar', 'partes.pesar.nucleo', 'partes.ademas', 'partes.queda', 'partes.materia'], "T.ui['escena.' + v]": VISTAS.map(v => 'escena.' + v), "T.ui['cv.' + otro]": MODOS.map(m => 'cv.' + m),
  "T.ui['ficha.' + k]": ['son', 'pesan', 'granos', 'siguen', 'quien', 'kilos', 'celulas', 'bacterias', 'razon', 'hueso', 'antes'].map(k => 'ficha.' + k), "T.ui['cv.g.' + b.g]": ['rojos', 'sangre', 'organos', 'grasa', 'musculo'].map(g => 'cv.g.' + g),
  'T.ui[s]': ['correr', 'parar'], "T.ui[s + '.tip']": ['correr.tip', 'parar.tip'],
};
const pide = [...codigo.matchAll(/T\.ui\[(?:'([^']+)'|[^\]]+)\]/g)].map(m => [m[0], /^T\.ui\['[^']+'\]$/.test(m[0]) ? m[1] : null]);
for (const x of new Set(pide.filter(q => q[1] === null).map(q => q[0]))) if (!(x in CALCULADAS)) fail('cuerpo-app.js pide un texto con una clave calculada que esta comprobación no sigue:', x);
for (const x of Object.keys(CALCULADAS)) if (!pide.some(q => q[0] === x)) fail('cuerpo-app.js ya no pide textos con', x);
const uiApp = [...new Set(pide.map(q => q[1]).filter(Boolean).concat(...Object.values(CALCULADAS)))];
const porModo = [...codigo.matchAll(/\bf\('(\w+)', '(\w+)'\)/g)].flatMap(m => [m[1], m[2]]), fApp = [...new Set([...codigo.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]).concat(porModo))];
if (!/f = \(a, b\) => pesar \? T\.f\[b\] : T\.f\[a\]/.test(codigo) || (codigo.match(/T\.f\[/g) || []).length !== 2 || porModo.length !== 10) fail('cuerpo-app.js elige frases de una manera que esta comprobación no sigue');
for (const nombre of ['cuerpo-app.js', 'cuerpo-mat.js', 'cuerpo-data.js']) if (/[áéíóúñ¿¡]/i.test(read(nombre).replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en cuerpo-textos.<idioma>.js)');
/* fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que los nombres de las teclas
   (<kbd>) y los números de las salas; y los rótulos que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz. Los dos mandos dicen hasta
   dónde se puede mirar con la edad que hay puesta y por qué. Y lo que se esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (mandos.length !== 2 || salidas.length !== mandos.length || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.some(m => !/ aria-describedby="n-e"/.test(m)) || !tpl.includes('<p id="n-e"></p>') || !codigo.includes("txt($('#n-e'), tope)")) fail('los dos mandos deben decir hasta dónde se puede mirar con esa edad (#n-e)');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por
   «#», no cuentan; «t-» se completa con la sala) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 40) fail('la comprobación ya no encuentra los ids que busca cuerpo-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('cuerpo-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en catálogos sin prototipo («hace=constructor» no
   es un momento) y sus números, entre sus límites */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('cuerpo-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/const porId = l => \{ const o = Object\.create\(null\);/.test(app) || !/const PARTE = porId\(PARTES\), MODO = porId\(MODOS\.map\(id => \(\{ id \}\)\)\), MOMENTO = porId\(TIEMPOS\), FICHA = porId\(/.test(app)) fail('cuerpo-app.js debe buscar lo que trae un enlace en catálogos sin prototipo');
}
/* lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador: lo que se sale va al
   extremo, lo que no existe y lo de la otra sala no cuentan, y una sala que no existe no abre nada. En la memoria van las dos salas */
{ const linea = de => (new RegExp('\\n' + de + '[^\\n]*').exec(app) || [''])[0], enlace = (/\nfunction estado\(todo\) \{[\s\S]*?(?=\nfunction guardarLuego)/.exec(app) || [''])[0];
  const c = vm.createContext({}); let abre = null;
  try {
    vm.runInContext(['cuerpo-mat.js', 'cuerpo-data.js'].map(read).join('\n') + ['const clamp = ', 'const porId = ', 'const PARTE = ', 'const LOG = ', 'const aEje = ', 'const PASOS = ', 'const limite = '].map(linea).join('') + '\nconst S = {};' + enlace
      + "\nthis.abre = (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); };", c); abre = c.abre;
  } catch (e) { fail('cuerpo-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); }
  const IGUALES = ['censo', 'queda', 'censo&modo=pesar', 'censo&nucleo=1', 'censo&modo=pesar&nucleo=1', 'queda&hace=infancia', 'queda&modo=pesar&hace=10a&edad=55', 'queda&hace=70a&edad=90', 'queda&hace=1a&edad=20'];
  const CAMBIAN = { 'censo&hace=10a&edad=55': 'censo', 'queda&nucleo=1': 'queda', 'queda&modo=inventado&edad=999&hace=ayer': 'queda&edad=90', 'queda&edad=5': 'queda&hace=1a&edad=20', 'queda&edad=-3&hace=hoy': 'queda&hace=hoy&edad=20', 'queda&edad=25&hace=20a': 'queda&hace=5a&edad=25',
    'queda&hace=100a': 'queda&hace=20a', 'queda&hace=71a&edad=90': 'queda&hace=70a&edad=90', 'queda&hace=21a&edad=90': 'queda&hace=22a&edad=90', 'queda&hace=31d': 'queda&hace=30d', 'queda&hace=0d': 'queda&hace=hoy', 'queda&hace=constructor&edad=toString': 'queda', 'censo&modo=constructor&nucleo=si': 'censo', 'queda&__proto__=1&hace': 'queda', 'queda&hace=7a&edad=40&modo=contar': 'queda' };
  for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre && abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', j(abre(h)), 'y debería dejarla en', j(da));
  for (const h of ['', 'ritmo', 'constructor', '__proto__', '&modo=pesar']) if (abre && abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
  for (const h of ['censo&modo=pesar&nucleo=1&hace=10a&edad=55', 'queda&nucleo=1&hace=infancia']) if (abre && abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', j(abre(h, true)));
  /* cada una de las dos por su lado: lo que llega de la otra sala no se queda esperando en ella, y lo que hay en ella no sale en la dirección */
  for (const [h, da] of [['queda&nucleo=1', 'queda'], ['censo&hace=10a&edad=55', 'censo']]) if (abre && abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la otra sala sin que se vea:', j(abre(h, false, true)));
  for (const [h, da] of [['censo&modo=pesar&nucleo=1&hace=10a&edad=55', 'censo&modo=pesar&nucleo=1'], ['queda&nucleo=1&hace=10a', 'queda&hace=10a']]) if (abre && abre(h, true, false) !== da) fail('la dirección lleva lo de la otra sala:', j(abre(h, true, false))); }
/* El toque en el visor. En una pantalla táctil el navegador manda detrás un «mousedown» y un «click» al mismo punto, y ahí
   está ya la ficha que se acaba de abrir: el visor los anula en el «touchend» y, por si llegan, el click que no cae en él se
   descarta. Y el visor, que ocupa toda la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el
   toque que cae junto a un botón. */
{ const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '', quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin) || !/\nstage\.addEventListener\('pointerup', finArr\); stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('cuerpo-app.js: el visor debe acabar el toque en «pointerup» y en «pointercancel» y, si es un dedo, apuntar la hora en «atendido»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('cuerpo-app.js: el visor no debe escuchar «click»');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app) || !/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('cuerpo-app.js: falta anular lo que el navegador manda detrás de un toque ya atendido, o ponerlo a cero con cada toque nuevo');
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('cuerpo-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor'); }
/* un peso de letra que solo usa el dibujo llega cuando ya está pintado: sin esto, algún rótulo se queda con la letra del sistema, y en la ficha abierta, también */
if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); if \(S\.ficha\) pintarFicha\(\); \}\)/.test(app)) fail('cuerpo-app.js debe volver a pintar cuando llega una tipografía');
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \{([^}]*)\}/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [];
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('cuerpo-app.js y cuerpo-styles.css no hablan de los mismos pasos de aprieto');
  for (const v of VISTAS) { const l = m && new RegExp(v + ': \\[([\\d, ]+)\\]').exec(m[2]), n = l ? l[1].split(',').map(Number) : []; if (n.length !== clases.length || n.some((x, i) => i && x >= n[i - 1])) fail('los mínimos de la sala', v, 'deben ser uno por paso y de más a menos'); } }
/* cuando se pesan, las bacterias son los granos que dibuja OCHO; y lo que queda de la infancia, con sus nombres en los textos */
const lee = (nombre, fin) => { const i = app.indexOf('const ' + nombre + ' = '), k = i < 0 ? -1 : app.indexOf(fin, i); try { return vm.runInNewContext('(' + app.slice(i + 9 + nombre.length, k + fin.length - 1) + ')'); } catch (e) { fail('cuerpo-app.js: no se encuentra', nombre); return null; } };
const OCHO = lee('OCHO', ']];'), SITIOS = lee('SITIO', '};'), DEL_NINO = lee('DEL_NINO', '];');
if (!OCHO || OCHO.length !== Math.round(BACTERIAS.kg / GRANO.kg)) fail('las bacterias pesadas no se dibujan con los granos que son');
if (!DEL_NINO || !SITIOS || DEL_NINO.some(id => !SITIOS[id] || !(id in NINO || MATERIA.some(m => m.id === id))) || !same(Object.keys(SITIOS), DEL_NINO) || Object.values(SITIOS).some(l => l.some(([x, y]) => dist(x, y) > .5))) fail('lo que queda de la infancia no está en su sitio del cuerpo');
if (!DEL_NINO || PARTES.some(p => p.nino > 0 && !DEL_NINO.includes(p.id))) fail('falta en el dibujo algo que se sabe que queda de la infancia');
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe cuerpo-app.js
   (estado()) y ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.cuerpo, rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)()) || !/notas: 'cuerpo'/.test(build)) fail('las rutas de la exposición en notas-data.js no son las de cuerpo-build.js');
    const d = NOTASLIB.expo('cuerpo');
    const si = ['censo', 'queda', 'censo&modo=pesar', 'censo&nucleo=1', 'censo&modo=pesar&nucleo=1', 'censo&modo=contar&nucleo=0', 'queda&hace=infancia', 'queda&hace=hoy&modo=pesar', 'queda&hace=80d', 'queda&hace=20a', 'queda&hace=70a&edad=90', 'queda&edad=20&hace=1a', 'queda&modo=pesar&hace=10a&edad=55'];
    const no = ['', 'nada', 'cuerpo', 'censo&hace=10a', 'censo&edad=55', 'queda&nucleo=1', 'censo&modo=constructor', 'censo&modo=', 'censo&nucleo=2', 'censo&nucleo=si', 'queda&hace=toString', 'queda&hace=71a', 'queda&hace=0d', 'queda&hace=21a', 'queda&hace=2a&edad=20', 'queda&edad=19', 'queda&edad=91', 'queda&edad=040', 'queda&edad=40.5', 'queda&edad=', 'queda&__proto__=1', 'queda&luna=1', 'queda&hace'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    if (!TIEMPOS.every(t => EX.vale(d, 'queda&edad=90&hace=' + t.id))) fail('notas-data.js no acepta todos los momentos del mando');
  }
  /* y cada vecina se abre por lo que dice el enlace: el mismo cuerpo contado por átomos, y la curva del carbono 14 del aire */
  for (const [id, h] of [['elementos', 'balanza&m=atomos'], ['co2', 'molecula&c=1']]) {
    if (!tpl.includes('href="{{EXPO:' + id + '}}#' + h.replace('&', '&amp;') + '"')) fail('el enlace con', id, 'debe abrirla en', h);
    if (!NOTASLIB.datos().EXPOS[id].vale(NOTASLIB.expo(id), h)) fail(id, 'no entiende el enlace', h);
  }
}

/* ---------- 7. textos: un archivo por idioma; el español es la referencia ---------- */
const bctx = {}; vm.createContext(bctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', bctx);
const langs = fs.readdirSync(here).map(f => (f.match(/^cuerpo-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta cuerpo-textos.es.js');
/* Las cifras que dice cada texto, vueltas a calcular o tecleadas otra vez de su fuente. Son todas: un texto que diga una cifra
   que no esté aquí es un error. Las cantidades vagas («cientos») van como las escribe base-cifras.js */
const uds = x => cifras(x * 1e12, 2), CELULAS = uds(TODO.contar), BACT = uds(BACTERIAS.n), G25 = GRANO.kg * 1e3, GRN = GRANO.n * 1e12, pct = (a, b, d = 0) => redondo(100 * a / b, d), SALA2 = sala('queda');
const D40 = PARTE.rojos.v.d, ROJOS = pct(PARTE.rojos.n, TODO.contar), SIN = MODOS.map(m => redondo(cuerpo(m, 1).sin)), NUCLEO = redondo(BACTERIAS.n / CON);
const [s7, s7a, s7b] = [FIJO.siete[1], FIJO.siete[0], FIJO.siete[2]], o80 = FIJO.ochenta;
const DEBE = {
  'ui «descripcion»': [CELULAS, 7, 2], 'ui «subtitulo»': [parseInt(INICIAL.hace, 10)], 'ui «ficha.antes»': [M.huesos.antes], 'ui «cv.carbono»': [14], 'ui «ayuda.censo»': [GRN, G25],
  'ui «ayuda.arrastrar.que»': [SALA2], 'ui «ayuda.flechas»': [SALA2, EDAD.mucho], 'ui «ayuda.altos»': [SALA2], 'ui «ayuda.espacio»': [SALA2],
  'fichas.rojos.d': [M.rojos.dias, M.rojos.dias - M.rojos.dos, M.rojos.dias + M.rojos.dos, M.rojos.gente], 'fichas.rojos.f': [2015, 2012],
  'fichas.plaquetas.d': [M.plaquetas.gente, M.plaquetas.horas, M.plaquetas.mas, redondo(M.plaquetas.horas / 24)], 'fichas.plaquetas.f': [1985],
  'fichas.medula.d': [M.medula.dias], 'fichas.medula.f': [1976], 'fichas.vasos.d': [M.vasos.anos], 'fichas.vasos.f': [2015],
  'fichas.linfocitos.d': [...M.linfocitos.t, M.linfocitos.b, M.linfocitos.mas], 'fichas.linfocitos.f': [2008, 2013, 2005],
  'fichas.otras.f': [2016], 'fichas.pulmon.f': [2016], 'fichas.dermis.f': [2016], 'fichas.rinon.f': [2016],
  'fichas.higado.d': [M.higado.anos, M.higado.de, M.higado.a, M.higado.deprisa, M.higado.despacio, redondo(M.higado.deprisa / M.higado.despacio)], 'fichas.higado.f': [2022, M.higado.gente],
  'fichas.epidermis.d': [M.epidermis.dias], 'fichas.epidermis.f': [1984], 'fichas.neuronas.d': [M.neuronas.despues, M.neuronas.antes], 'fichas.neuronas.f': [2006, 2005],
  'fichas.glia.d': [M.glia.gris, 1, redondo(1 / M.glia.blanca) * 100], 'fichas.glia.f': [2014],
  'fichas.grasa.d': [redondo(M.grasa.alAno), redondo(M.grasa.mas), M.grasa.celula, M.grasa.dentro], 'fichas.grasa.f': [2008, 2011],
  'fichas.intestino.d': [redondo(M.intestino.dias, 1), redondo(M.intestino.dias - M.intestino.mas), redondo(M.intestino.dias + M.intestino.mas), M.intestino.en, redondo(M.intestino.con), redondo(M.intestino.pared)], 'fichas.intestino.f': [2014, M.intestino.gente, 2005],
  'fichas.corazon.d': [M.corazon.alAno, M.corazon.vida / 10, 10], 'fichas.corazon.f': [2009, 2015, 2024],
  'fichas.musculo.d': ['~1e2', 2, ...M.musculo.en, M.musculo.anos, M.musculo.mas], 'fichas.musculo.f': [2005],
  'fichas.fuera.d': [HOMBRE.peso, HOMBRE.fuera, 7], 'fichas.fuera.f': [2016, 2022],
  'fichas.bacterias.d': [BACT, 100 * BACTERIAS.err, 1e3 * BACTERIAS.kg], 'fichas.bacterias.f': [2016],
  'fichas.cuerpos.f': [2016, 2023, 36e12, 70, 28, 60, 17, 10],                                         /* Hatton (2023): 36, 28 y 17 billones; en inglés, igual */
  'fichas.cristalino.d': [M.cristalino.gente, 14], 'fichas.cristalino.f': [2008], 'fichas.esmalte.d': [M.esmalte.dientes, M.esmalte.gente, M.esmalte.error], 'fichas.esmalte.f': [2005],
  'fichas.tendon.v': [M.tendon.hasta], 'fichas.tendon.d': [M.tendon.hasta], 'fichas.tendon.f': [2013, M.tendon.muestras], 'fichas.huesos.d': [M.huesos.antes, M.huesos.murio], 'fichas.huesos.f': [2026],
  'fichas.cartilago.d': [2016, M.cartilago.gente, 2025, M.cartilago.alAno], 'fichas.cartilago.f': [2016, 2025], 'nino.tendon1': [M.tendon.hasta],
  'personas.hombre': [20, 30], 'personas.mujer': [20, 30], 'personas.mes': [4], 'personas.ano': [1], 'personas.mayor': [66],
  'notas.censo': [2016, HOMBRE.peso, HOMBRE.alto, 20, 30, CELULAS, 100 * HOMBRE.err, 2023, 36e12],
  'notas.diez': [10, 1972, 1977, redondo(RAZON, 1), NUCLEO],                                           /* Luckey (1972) y Savage (1977) */
  'notas.margen': [100 * BACTERIAS.err, HOMBRE.peso, 100 * BACTERIAS.var],
  'notas.materia': [SALA2, 7, M.grasa.celula, M.grasa.dentro, M.musculo.anos], 'notas.bombas': [14, MAXIMO], 'notas.modelo': [EDAD.crece], 'notas.rango': [o80[0], o80[2]],
  'notas.musculo': [pct(PARTE.musculo.kg, TODO.pesar), 2, ...M.musculo.en], 'notas.nadie': [...SIN, 100],
  /* Household Words, 23 de diciembre de 1854, pág. 456: «a perfectly new body once in every seven years, or even less». CORDIS, 12 de agosto de 2005: «7 to 10 years» */
  'notas.siete': [1854, 2005, 7, 10],
  'notas.ochenta': [80, 2021, 330e9, 100, 30e12],                                                      /* Scientific American, abril de 2021 */
  'notas.hipocampo': [2013, 700, 2018, 2025, 2026, 80, 700],                                           /* Spalding (2013), Sorrells (2018), Dumitru (2025) y Disouky (2026) */
  'notas.ovulos': [14], 'notas.granos': [GRN, G25, SALA2], 'notas.fuera': [],
  'pasos.censo.d': [GRN, HOMBRE.peso, CELULAS, son(GR.contar.n), BACT], 'pasos.sangre.d': [100, ROJOS, PARTE.musculo.n * 1e12], 'pasos.margen.d': [redondo(RAZON, 1), 100 * BACTERIAS.err],
  'pasos.diez.n': [10], 'pasos.diez.d': [10, 1972, uds(CON), NUCLEO], 'pasos.pesar.d': [G25, pct(suma(CARNE, 'n'), TODO.contar, 1), pct(suma(CARNE, 'kg'), TODO.pesar), 8, 1e3 * BACTERIAS.kg],
  'pasos.prueba.d': [14, Math.floor(N.nace)], 'pasos.siete.n': [7], 'pasos.siete.d': [s7, 100, 7, de('contar', '7a')[1]],
  'pasos.musculo.n': [Math.floor(M.musculo.anos), 2], 'pasos.musculo.d': [M.musculo.anos, 2, 7, s7a, s7b, 100], 'pasos.meses.n': [120 / 30], 'pasos.meses.d': [D40[1], 100, FIJO.meses[1], 120],
  'pasos.ochenta.n': [80], 'pasos.ochenta.d': [80, o80[1], 100], 'pasos.hoy.d': [cifras(PARTE.rojos.n * 1e12 / D40[1] / 86400, 2), 2, 7],
};
if (Math.floor(N.nace) !== Math.floor(N.lee[0].ano)) fail('las neuronas de la prueba ya no son del año en que nació la persona');
/* Dos juegos de argumentos por frase, ya escritos como los escribiría la base en cada idioma: con uno solo, una cifra tecleada
   en una traducción que coincidiera con la de prueba pasaría por buena */
const ARGS = (F, T) => {
  const y = n => F.withWord(n, 'y'), d = n => F.withWord(n, 'd'), kg = x => F.withUnit(F.sig(x, 3), 'kg'), g = x => F.withUnit(F.fixed(x, 0), 'g'), pc = (x, n) => F.pct(x / 100, n), N = F.fmtCount, mil = F.num(1000), hace = T.f.hace;
  const queda = [['6', '100', hace(d(120)), T.f.cvEstudios('5', '13')], ['12', mil, hace(y(10)), T.f.cvEstudiosC('11', '36')]], sinMargen = [['84', '100', hace(d(7)), '']], nino = [['3', mil], ['2', '100']], cuantasYa = [['6', '100', hace(d(120))], ['12', mil, hace(y(10))]];
  const censo = [[N(38e12), N(30e12), pc(25), pc(2)], [N(44e12), N(21e12), pc(30), pc(3)]], sinNucleo = [[kg(43), '89', kg(2.5)], [kg(39), '86', kg(2.2)]];
  return {
    paso: [[3, 12], [11, 12]], hace: [[y(10)], [d(80)]], decada: [['50', '100'], ['3', mil]],
    lecCenso: censo, lecCensoC: censo.map(l => l.slice()), lecCensoCC: censo.map(l => l.slice()), lecRojos: [['84'], ['79']], lecNucleo: [[N(3.3e12), '11'], [N(2.4e12), '18']], lecNucleoKg: sinNucleo, lecNucleoKgC: sinNucleo.map(l => [l[0], l[2]]), lecNucleoC: [[N(3.3e12), '11'], [N(2.4e12), '18']], lecNucleoCC: [[N(3.3e12), '11'], [N(2.4e12), '18']], lecPesar: [[g(200), kg(70), '8'], [g(150), kg(63), '6']], lecCarne: [[pc(71), pc(.2, 1)], [pc(64), pc(.3, 1)]], lecFuera: [[kg(24)], [kg(21)]],
    masGrano: [[N(1e10)], [N(2e10)]], masGranoKg: [[g(25)], [g(50)]], masPorCelula: [[F.fixed(1.3, 1)], [F.fixed(2.2, 1)]], masOtra: [[N(36e12)], [N(28e12)]], masOtraKg: [[kg(70), kg(46), kg(45)], [kg(63), kg(41), kg(39)]], masOtraNucleo: [[N(7e12)], [N(6e12)]], masBacterias: [[N(38e12), pc(25)], [N(44e12), pc(30)]], masContornos: [[pc(25)], [pc(30)]], masContando: cuantasYa, masPesando: cuantasYa, masNino: [T.nino.neuronas.slice(0, 2), T.nino.tendon.slice(0, 2)], tope: [[y(20)], [y(1)]],
    lecQueda: queda.concat(sinMargen), lecQuedaKg: queda, lecQuedaKgC: queda.concat(sinMargen), lecNino: nino, lecNinoC: nino, lecNinoKg: nino, lecNinoKgC: nino, lecSin: [['3'], ['12']], lecSinKg: [['11'], ['84']], lecHoy: [[N(3.6e11)], [N(3.5e11)]],
    ariaEdad: [[y(40)], [y(71)]], fiSon: [[N(2.49e13), pc(84)], [N(2.5e8), pc(.1, 1)]], fiPesan: [[kg(2.5), pc(5.4, 1)], [kg(19.8), pc(43)]], fiGranos: [['151', '52'], ['0', '790']], fiSiguen: [[pc(50), hace(y(7))], [pc(13), hace(d(80))]], fiSiguenEntre: [[pc(50), hace(y(7)), pc(41), pc(63)], [pc(13), hace(d(80)), pc(9), pc(28)]], fiSin: [[]],
    cvTu: [[kg(46)], [kg(41)]], cvTuC: [[kg(46)], [kg(41)]], cvTuNucleo: [[kg(43)], [kg(39)]], cvTuNucleoC: [[kg(43)], [kg(39)]], cvTuNucleoCC: [[kg(43)], [kg(39)]], cvUnos: [[g(200)], [g(150)]], cvOtra: [[N(36e12)], [kg(45)]], cvOtraC: [[N(36e12)], [kg(45)]],
    cvTuyas: [[pc(2)], [pc(3)]], cvTuyasC: [[pc(2)], [pc(3)]], cvBacterias: [[pc(25)], [pc(30)]], cvBacteriasC: [[pc(25)], [pc(30)]], cvBacteriasCC: [[pc(25)], [pc(30)]],
    cvPorCelula: [[F.fixed(1.3, 1)], [F.fixed(2.2, 1)]], cvPorCelulaC: [[F.fixed(1.3, 1)], [F.fixed(2.2, 1)]], cvPorNucleo: [['11'], ['18']], cvPorNucleoC: [['11'], ['18']], cvMargen: [[pc(25)], [pc(30)]], cvMargenC: [[pc(25)], [pc(30)]], cvMargenCC: [[pc(25)], [pc(30)]], cvGrano: [[N(1e10)], [N(2e10)]], cvGranoKg: [[g(25)], [g(50)]],
    cvYa: [[hace(y(7))], [hace(d(80))]], cvYaKg: [[hace(y(7))], [hace(d(80))]], cvYaC: [[hace(y(7))], [hace(d(80))]], cvYaKgC: [[hace(y(7))], [hace(d(80))]], cvYaCC: [[hace(y(7))], [hace(d(80))]],
    cvNino: [[]], cvNinoKg: [[]], cvNinoC: [[]], cvNinoKgC: [[]], cvHoy: [[]], cvHoySin: [[]],
    cvEstudios: [['41', '63'], ['13', '36']], cvEstudiosC: [['41', '63'], ['13', '36']], cvSin: [['3'], ['12']], cvSinKg: [['11'], ['84']], cvSinC: [['11'], ['84']],
    prNeuronas: [['1973', '1974'], ['1968', '1970']], prTendon: [['1958', '2000', '1962', '1972', '1998'], ['1949', '2003', '1961', '1975', '2001']],
  };
};
/* las cifras que una frase pone por su cuenta, además de las que recibe */
const PONE = { lecRojos: [100], lecNucleoKg: [100], masContornos: [2], cvGrano: [1], cvGranoKg: [1], prNeuronas: [14], prTendon: [14] };
/* lo mismo dicho de más largo a más corto: el dibujo, y la lectura si no le cabe ni la primera frase, ponen lo primero que cabe */
const CORTAS = [['ui', 'cv.nucleo', 'cv.nucleo.c', 'cv.nucleo.m'], ['f', 'cvTuyas', 'cvTuyasC'], ['f', 'cvOtra', 'cvOtraC'], ['f', 'cvBacterias', 'cvBacteriasC', 'cvBacteriasCC'], ['f', 'cvPorCelula', 'cvPorCelulaC'], ['f', 'cvTu', 'cvTuC'], ['f', 'cvTuNucleo', 'cvTuNucleoC', 'cvTuNucleoCC'], ['ui', 'cv.renovadas', 'cv.renovadas.c'], ['ui', 'cv.mismo', 'cv.mismo.c'], ['f', 'cvPorNucleo', 'cvPorNucleoC'], ['f', 'cvYa', 'cvYaC', 'cvYaCC'], ['f', 'cvYaKg', 'cvYaKgC', 'cvYaCC'], ['f', 'cvNino', 'cvNinoC'], ['f', 'cvNinoKg', 'cvNinoKgC'], ['f', 'cvEstudios', 'cvEstudiosC'], ['f', 'cvSin', 'cvSinC'], ['f', 'cvSinKg', 'cvSinC'], ['f', 'cvMargen', 'cvMargenC', 'cvMargenCC'],
  ['f', 'lecCenso', 'lecCensoC', 'lecCensoCC'], ['f', 'lecNucleo', 'lecNucleoC', 'lecNucleoCC'], ['f', 'lecNucleoKg', 'lecNucleoKgC'], ['f', 'lecQuedaKg', 'lecQuedaKgC'], ['f', 'lecNino', 'lecNinoC'], ['f', 'lecNinoKg', 'lecNinoKgC']];
/* los textos que se escriben en el dibujo: ninguno puede llevar «₂», que las tipografías no traen */
/* lo que no se pierde al acortar: el margen de una cifra o, si su fuente no se lo pone, que es una cifra redonda */
const CON_MARGEN = ['cvTuyas', 'cvTuyasC', 'cvBacterias', 'cvBacteriasC', 'cvBacteriasCC', 'lecCenso', 'lecCensoC', 'lecCensoCC', 'masBacterias'], REDONDAS = ['cvTu', 'cvTuC', 'cvTuNucleo', 'cvTuNucleoC', 'cvTuNucleoCC', 'cvUnos', 'lecNucleo', 'lecNucleoC', 'lecNucleoCC', 'lecNucleoKg', 'lecNucleoKgC', 'lecPesar', 'lecFuera', 'lecHoy', 'fiSon', 'fiPesan'], CASI = { es: /\b(unos|unas)\b/i, en: /\babout\b/i };
/* y dónde están las bacterias, que no se reparten por el cuerpo aunque el dibujo haga uno con ellas */
const EN_EL_COLON = ['lecCenso', 'lecCensoC', 'lecNucleo', 'lecNucleoC', 'lecPesar', 'cvBacterias'], COLON = { es: /casi todas en el colon/, en: /almost all in the colon/ };
const DEL_LIENZO = /^(ui «cv\.|f\.(cv|pr|hace|decada)|fichas\.\w+\.n|nino\.)/;
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'cuerpo-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!bctx.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = bctx.BASEFMT(lang), todos = [];
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); todos.push([what, v]); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('cuerpo-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (typeof T.f[k] !== 'function') err('cuerpo-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  const grupo = (g, ids, campos, min = 1) => { if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos:', j(Object.keys(T[g] || {}))); return; }
    for (const id of ids) { const v = T[g][id], c = typeof campos === 'function' ? campos(id) : campos; if (!c) { str(v, g + '.' + id); continue; } if (!same(Object.keys(v), c)) err(g + '.' + id, 'debe tener', c.join(', ')); for (const k of c) str(v[k], `${g}.${id}.${k}`, k === 'd' ? min : 1); } };
  grupo('modos', MODOS); grupo('personas', CUERPOS.map(c => c.id)); grupo('huesos', HUESOS.map(h => h.id)); grupo('notas', notaIds, ['n', 'd'], 60); grupo('pasos', pasoIds, ['n', 'd'], 60);
  /* las de lo que no son células llevan además su edad en dos palabras, que es lo que sale en la lista */
  grupo('fichas', todoId, id => MATERIA.some(m => m.id === id) ? ['n', 'v', 'd', 'f'] : ['n', 'd', 'f'], 60);
  if (!same(Object.keys(T.nino), DEL_NINO || [])) err('nino no coincide con lo que se dibuja');
  for (const [id, l] of Object.entries(T.nino)) { l.forEach((s, i) => str(s, 'nino.' + id + i)); if (l.length < 2 || l.some((s, i) => i > 1 && s.length >= l[i - 1].length)) err('nino.' + id, 'debe ir de más largo a más corto'); }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k + '0'); str(v[1], 'cert.' + k + '1', 20); } }
  const args = ARGS(F, T), iguales = (a, b) => a.length === b.length && a.every((x, i) => typeof x === 'string' ? x === b[i] : typeof b[i] === 'number' && rel(x, b[i])), enOrden = l => l.filter(x => typeof x === 'number').sort((a, b) => a - b).concat(l.filter(x => typeof x === 'string').sort());
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') { err('f.' + k, 'debe ser una función'); continue; }
    if (!args[k]) { err('cuerpo-check.js no tiene argumentos de prueba para la frase', k); continue; }
    if (T.f[k].length !== args[k][0].length) err('f.' + k, 'no recibe', args[k][0].length, 'datos');
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      /* usa todos sus argumentos: si se le cambia uno, la frase cambia */
      a.forEach((v, n) => { const b = a.slice(); b[n] = '§'; if (T.f[k](...b) === s) err('f.' + k, 'no usa su argumento número', n + 1); });
      /* y no dice más cifras que las que recibe y las que le tocan */
      const dice = figures(s, lang), quiere = enOrden(a.flatMap(v => figures(String(v), lang)).concat(PONE[k] || [])); if (!iguales([...new Set(dice)], [...new Set(quiere)])) err('f.' + k, 'dice', j(dice), 'y debería decir', j(quiere)); });
  }
  for (const [g, ...ks] of CORTAS) { const l = ks.map(k => g === 'ui' ? T.ui[k] : T.f[k](...args[k][0])); if (l.some((s, i) => i && s.length >= l[i - 1].length)) err(ks.join(', '), 'deben ir de más largo a más corto'); }
  /* bajo la cifra grande y en la lectura, al pesar, lo que se acorta no es la unidad */
  for (const k of ['cvYaKg', 'cvYaKgC', 'cvNinoKg', 'cvNinoKgC', 'lecQuedaKg', 'lecQuedaKgC', 'lecNinoKg', 'lecNinoKgC', 'masPesando']) if (!/\bkilos\b/.test(T.f[k](...args[k][0]))) err('f.' + k, 'no dice que son kilos');
  for (const k of CON_MARGEN) if (!T.f[k](...args[k][0]).includes('±')) err('f.' + k, 'da la cifra sin su margen');
  for (const k of REDONDAS) if (!CASI[lang].test(T.f[k](...args[k][0]))) err('f.' + k, 'da por exacta una cifra que no lo es');
  for (const k of EN_EL_COLON) if (!COLON[lang].test(T.f[k](...args[k][0]))) err('f.' + k, 'no dice que las bacterias están casi todas en el colon');
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más. De cada nota, el título y el texto juntos */
  const cabe = (x, n) => typeof x === typeof n && (typeof x === 'string' ? x === n : rel(x, n)), mira = (what, s, nums) => { const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => cabe(x, n))) err(what, 'debería decir la cifra', n, 'y dice', j(figs));
    for (const x of figs) if (!nums.some(n => cabe(x, n))) err(what, 'dice una cifra que esta comprobación no calcula:', x); };
  for (const what of Object.keys(DEBE)) if (!/^notas\.\w+$/.test(what) && !(what in T.todos)) err('no existe el texto', what);
  for (const [what, s] of todos) if (typeof s === 'string' && !/^(f|notas)\./.test(what)) mira(what, s, DEBE[what] || []);
  for (const o of NOTAS) mira('notas.' + o.id, T.notas[o.id].n + ' | ' + T.notas[o.id].d, DEBE['notas.' + o.id] || [NaN]);
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (DEL_LIENZO.test(what) && s.includes('₂')) err(what, 'se escribe en el dibujo y lleva «₂», que las tipografías no traen');
    if (/CO2/.test(s)) err(what, 'escribe CO2 sin el subíndice: va «CO₂»');
    /* el cuerpo va de pie o tumbado, y la gráfica, la lista y el otro cuerpo cambian de sitio con la pantalla: ningún texto puede
       decir dónde están */
    if (/\b(izquierda|derecha|a un lado|al otro lado|(on|to) the (left|right)|(left|right)-hand|above|below|beside|next to)\b/i.test(s) || /(dibujo|cuerpo|gráfica|figura|granos?|contornos?|lista|lectura|botón|mando) (de |más )?(arriba|abajo|encima|debajo|al lado)/i.test(s)) err(what, 'dice dónde está algo, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${todoId.length} fichas, ${NOTAS.length} notas, ${RECORRIDO.length} paradas)`);
}

const ex = x => x.toExponential(1), a3 = (modo, id) => cuerpo(modo, MOM[id].d).q.map(x => x.toFixed(1)).join('/');
console.log(`cuentas: frente a la suma a trozos, ${ex(peorPlazo)} en las que viven un plazo y ${ex(peorMedia)} años en la edad media; lo que queda de cada parte, frente a su estudio, ${ex(peorQueda)}`);
console.log(`censo: ${PARTES.length} partes, ${TODO.contar.toFixed(3)} billones de células y ${TODO.pesar.toFixed(1)} kg; ${RAZON.toFixed(2)} bacterias por célula, ${(BACTERIAS.n / CON).toFixed(1)} por cada una con núcleo; ${son(GR.contar.n)}, ${son(GR.pesar.n)} y ${son(GR.bacterias.n)} granos`);
console.log(`queda, contando: ${['30d', '80d', '120d', '1a', '7a', '10a'].map(id => id + ' ' + a3('contar', id)).join(', ')}; pesando: ${['80d', '1a', '7a', '10a', '20a'].map(id => id + ' ' + a3('pesar', id)).join(', ')}`);
console.log(`la mitad: contando, ${MITAD.contar.toFixed(1)} días; pesando, ${(MITAD.pesar / ANO).toFixed(2)} años; hoy se hacen ${(HOY * 1e3).toFixed(0)} mil millones de células, sin plaquetas`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
