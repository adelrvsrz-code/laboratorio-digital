/* Comprobaciones de la portada, sin navegador y sin instalar nada: node portada/portada-check.js
   1. datos: están todas las exposiciones, una vez cada una; vistas y recortes que valen; iconos
   2. imágenes: las que tocan, a su medida y sin pasarse de peso, y ninguna de sobra
   3. textos: mismas claves y mismas cifras en todos los idiomas, y cada cifra, recalculada con la exposición
   4. páginas: se componen en los tres modos, sin restos, y enlazan con todas las exposiciones en su orden
   Que las exposiciones enlazadas estén de verdad en el sitio lo comprueba portada-build.js al ensamblarlo.
   Si algo falla, sale con error y el despliegue no publica nada. */
const fs = require('fs'), path = require('path');
const P = require('./portada-lib.js'), N = require('../notas/notas-lib.js'), S = require('../base/base-sitio.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, repo = path.join(here, '..'), read = f => fs.readFileSync(path.resolve(here, f), 'utf8');
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const ok = (cond, ...a) => { n++; if (!cond) fail(...a); };

const { LISTA, MEDIDAS, CORTE, MUESTRA, ICONOS } = P.datos(), { EXPOS, NOTAS } = N.datos(), langs = P.idiomas();
const ids = LISTA.map(x => x.id), junto = a => [...a].sort().join(' '), claves = o => junto(Object.keys(o));

/* ---------- 1. datos ---------- */
ok(new Set(ids).size === ids.length, 'una exposición está dos veces en LISTA');
/* las del laboratorio son las carpetas con su build; las tres que no son una exposición no cuentan */
const hechas = fs.readdirSync(repo).filter(d => !['base', 'notas', 'portada'].includes(d) && fs.existsSync(path.join(repo, d, d + '-build.js')));
ok(junto(ids) === junto(hechas), 'LISTA no tiene las exposiciones del laboratorio: faltan ' + (hechas.filter(d => !ids.includes(d)).join(', ') || 'ninguna') + ' y sobran ' + (ids.filter(d => !hechas.includes(d)).join(', ') || 'ninguna'));
ok(claves(EXPOS) === junto(ids), 'las exposiciones de LISTA no son las de EXPOS (notas-data.js)');
const forma = m => m[0] / m[1], cerca = (a, b, tol) => Math.abs(a / b - 1) <= tol;
LISTA.forEach((x, i) => {
  const w = 'LISTA, «' + x.id + '»: ', [W, H] = x.ventana || [0, 0];
  for (const k of Object.keys(x)) ok(['id', 'hash', 'ventana', 'recorte', 'grande', 'rotulos', 'cajas', 'calidad', 'margen'].includes(k), w + 'no se sabe qué es «' + k + '»');
  ok(typeof x.hash === 'string' && EXPOS[x.id] && (x.hash === '' || EXPOS[x.id].vale(N.expo(x.id), x.hash)), w + 'la exposición no entiende la vista «' + x.hash + '»');
  ok(W >= 300 && W <= 1600 && H >= 300 && H <= 1000, w + 'ventana de ' + W + ' × ' + H);
  ok(i ? x.grande === undefined : Array.isArray(x.grande), w + (i ? 'solo la primera lleva recorte grande' : 'a la primera le falta el recorte grande'));
  for (const [k, m] of [['recorte', MEDIDAS.normal]].concat(x.grande ? [['grande', MEDIDAS.grande]] : [])) {
    const r = x[k] || [];
    ok(r.length === 4 && r.every(Number.isInteger) && r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= W && r[1] + r[3] <= H, w + 'el ' + k + ' se sale de la ventana');
    ok(cerca(r[2] / r[3], forma(m), .01), w + 'el ' + k + ' no tiene la proporción de ' + m.join(' × '));
    ok(r[2] * 2 >= m[0] * .85, w + 'el ' + k + ' es pequeño: ampliado hasta ' + m[0] + ' px se vería borroso');   /* se captura a doble densidad */
  }
  ok([undefined, true].includes(x.rotulos) && [undefined, false].includes(x.cajas) && !(x.rotulos && x.cajas === false), w + 'rotulos o cajas mal puestos');
  ok(x.calidad === undefined || (x.calidad >= .5 && x.calidad < 1), w + 'la calidad tiene que estar entre 0,5 y 1');
  /* con margen, el recorte ocupa lo que queda: se le pide lo mismo que sin él, que ampliado no se vea borroso */
  ok(x.margen === undefined || (Array.isArray(x.grande) && x.margen >= .02 && x.margen <= .12 && x.grande[2] * 2 >= MEDIDAS.grande[0] * (1 - 2 * x.margen) * .85), w + 'el margen es solo para el recorte grande y va de 0,02 a 0,12');
});
/* en dos columnas el hueco grande tiene la proporción de los demás: lo que le quita a su imagen por arriba y por abajo
   sale de las medidas, y CORTE no puede decir menos */
ok(Array.isArray(CORTE) && CORTE.length === 2 && CORTE.every(v => v > 0 && v < .15) && CORTE[1] >= (1 - forma(MEDIDAS.grande) / forma(MEDIDAS.normal)) / 2, 'CORTE no cubre lo que el hueco grande le recorta a su imagen en dos columnas');
ok(MUESTRA.length === 8 && new Set(MUESTRA).size === 8 && MUESTRA.every(id => ids.includes(id)), 'MUESTRA debe tener ocho exposiciones distintas de LISTA');
ok(claves(ICONOS) === junto(ids), 'los iconos no son los de las exposiciones de LISTA');
for (const [id, s] of Object.entries(ICONOS)) {
  const w = 'icono de «' + id + '»: ', pila = [];
  ok(s.startsWith('<svg viewBox="0 0 96 96" aria-hidden="true">') && s.endsWith('</svg>'), w + 'no es un SVG de 96 × 96 oculto a los lectores de pantalla');
  ok(!/<(text|image|script|style|foreignObject)\b|\son\w+=|href/i.test(s), w + 'lleva texto, código o algo de fuera');
  for (const m of s.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) if (m[1]) { if (pila.pop() !== m[2]) pila.push('mal cerrado'); } else if (!m[3]) pila.push(m[2]);
  ok(!pila.length, w + 'etiquetas sin cerrar: ' + pila.join(', '));
}

/* ---------- 2. imágenes ---------- */
const TOPE = { normal: 40, grande: 90 };   /* KB */
const deben = P.imagenes(), hay = fs.existsSync(P.DIR) ? fs.readdirSync(P.DIR) : [];
for (const m of deben) {
  const f = path.join(P.DIR, m.archivo), que = m.grande ? 'grande' : 'normal', w = 'site/portada/' + m.archivo + ': ';
  if (!hay.includes(m.archivo)) { ok(false, w + 'falta: node portada/portada-imagenes-gen.js _site ' + m.id); continue; }
  const b = fs.readFileSync(f), t = P.medidaWebp(b);
  ok(t && t.join() === MEDIDAS[que].join(), w + 'mide ' + (t ? t.join(' × ') : 'no se sabe cuánto, porque no es un WebP') + ' y debería medir ' + MEDIDAS[que].join(' × '));
  ok(b.length <= TOPE[que] * 1024, w + 'pesa ' + (b.length / 1024).toFixed(0) + ' KB, más de ' + TOPE[que]);
}
for (const f of hay) ok(deben.some(m => m.archivo === f), 'site/portada/' + f + ' sobra: la portada no lo usa');

/* ---------- 3. textos ---------- */
ok(junto(langs) === claves(S.PORTADAS), 'hay rutas de portada para idiomas sin archivo de textos');
const T = Object.fromEntries(langs.map(l => [l, P.textos(l)]));
/* las cifras de las frases salen de las cuentas de su exposición, las mismas que usa su nota; las del CO₂, de los granos que
   hay en el aire el día que se sueltan y de hasta dónde llega el tiempo; la del cuerpo, de los años con los que se abre; la de
   las encuestas, de las que lleva la vista de su imagen; la de los lugares, de los que se ven al entrar (DEFECTO): en los datos hay
   más, que cada cual pone, y la portada cuenta lo que enseña la página al abrirla */
const cuenta = (id, k, d = 0) => +N.crudas(NOTAS.find(x => x.id === id))[k][0].toFixed(d);
const { CO2, TABLAS, ESTUDIOS, EJE } = N.expo('co2'), granos = CO2.granos(TABLAS, ESTUDIOS, 0).aire.reduce((a, b) => a + b);
const CIFRAS = { gemelos: [cuenta('gemelos', 'nave'), cuenta('gemelos', 'casa')], reloj: [cuenta('gps', 'neto', 1)], primos: [2], co2: [granos, EJE.max], cuerpo: [parseInt(N.expo('cuerpo').INICIAL.hace, 10)], encuesta: [+LISTA.find(x => x.id === 'encuesta').hash.match(/k=(\d+)/)[1]], mientras: [N.expo('mientras').DEFECTO.length] };
const AMERICANO = /\b((met|cent|lit|fib)er(s|ed)?\b|(col|neighb|fav|harb)or|gray|analyz|(travel|model|label)(ed|ing)\b)/i;
for (const l of langs) {
  ok(claves(T[l].ui) === claves(T.es.ui), l + ': ui no tiene las mismas claves que en español');
  ok(claves(T[l].frases) === junto(ids), l + ': las frases no son las de las exposiciones de LISTA');
  ok(T[l].ui.descripcion.length <= 170 && T[l].ui.entrada.length <= 200, l + ': la descripción pasa de 170 caracteres o la entrada, de 200');
  for (const [k, v] of Object.entries(T[l].ui).concat(Object.entries(T[l].frases))) {
    const w = l + ', «' + k + '»: ', frase = k in T[l].frases;
    ok(v === v.trim() && !/\s{2}|[<>]/.test(v), w + 'espacios de más o HTML');
    ok(k === 'reciente' || /[^.]\.$/.test(v), w + 'no acaba en punto');
    if (frase) ok(v.length <= 90 && !/[.:;!?] /.test(v.replace(/: \d/, '')), w + 'tiene que ser una sola frase de hasta 90 caracteres (tiene ' + v.length + ')');
    if (l === 'en') ok(!AMERICANO.test(v), w + 'ortografía no británica');
    if (l === 'es') ok(!/\d\s+mil\s+millones/.test(v), w + '«mil millones» tras una cifra');
    const es = (frase ? T.es.frases : T.es.ui)[k];
    if (es !== undefined) ok(!sameFigures(es, 'es', v, l), w + 'no dice las mismas cifras que en español');
    if (frase) ok(JSON.stringify(figures(v, l)) === JSON.stringify(CIFRAS[k] || []), w + 'dice ' + JSON.stringify(figures(v, l)) + ' y la exposición da ' + JSON.stringify(CIFRAS[k] || []));
  }
}

/* ---------- 4. páginas ---------- */
const plantilla = read('portada-template.html'), css = read('portada-styles.css');
ok(!/\p{L}/u.test(plantilla.replace(/<!--[\s\S]*?-->|<[^>]+>|\{\{[^{}]+\}\}/g, '')), 'la plantilla lleva texto: va en portada-textos.*.js');
ok(!/backdrop-filter|mix-blend-mode|will-change|text-transform/.test(css), 'los estilos usan algo que el laboratorio no usa');
for (const l of langs) for (const mode of ['sitio', 'dist', 'suelto']) {
  const w = 'portada, ' + l + ', ' + mode + ': ', h = P.pagina(l, mode), sin = h.replace(/<(script|style)>[\s\S]*?<\/\1>/g, ''), aqui = N.lugar.portada(l), otras = langs.filter(x => x !== l);
  const lista = (h.match(/<ul class="expos">([\s\S]*?)<\/ul>/) || ['', ''])[1], fichas = lista.split('<li ').slice(1);
  ok(!/\{\{|\}\}|undefined|\[object/.test(sin), w + 'quedan restos de la plantilla');
  ok(h.includes('<html lang="' + l + '">') && (h.match(/<h1>/g) || []).length === 1 && h.includes('<h1>' + S.escHtml(S.CONFIG.nombre) + '</h1>'), w + 'idioma o título mal puestos');
  ok(fichas.length === ids.length, w + 'la rejilla tiene ' + fichas.length + ' fichas y hay ' + ids.length + ' exposiciones');
  fichas.forEach((f, i) => {
    const id = ids[i], a = (f.match(/<a href="([^"]*)"/) || [])[1], src = (f.match(/<img src="([^"]*)" alt=""/) || [])[1] || '', nombre = P.archivo(id, !i);
    const lugar = N.lugar.expo(id, l), quiere = mode === 'suelto' ? S.CONFIG.url + lugar.route : mode === 'dist' ? lugar.file : null;
    /* en el sitio, los enlaces son relativos: se resuelven como lo haría el navegador */
    ok(quiere ? a === quiere : new URL(a, S.CONFIG.url + aqui.route).href === S.CONFIG.url + lugar.route, w + 'la ficha de «' + id + '» enlaza con ' + a);
    ok(mode === 'suelto' ? src.startsWith('data:image/webp;base64,') : mode === 'dist' ? src === '../site/portada/' + nombre : new URL(src, S.CONFIG.url + aqui.route).href === S.CONFIG.url + 'portada/' + nombre, w + 'la imagen de «' + id + '» es ' + src.slice(0, 60));
    ok(f.includes(S.conSubindices('<h2>' + S.escHtml(N.textos(l).expos[id]) + '</h2>')) && f.includes('--tint:' + EXPOS[id].tinte), w + 'nombre o color de «' + id + '»');
    ok(f.includes('class="n"') === !i && f.includes('loading="lazy"') === i >= P.DE_ENTRADA, w + 'el rótulo de la más reciente va solo en la primera, y las que no se ven al abrir se cargan después («' + id + '»)');
  });
  ok((h.match(/<section class="notas"/g) || []).length === 1 && (sin.match(/<p class="errores">/g) || []).length === (S.CONFIG.correo ? 1 : 0), w + 'falta el bloque de notas o el aviso de errores');
  ok(h.includes(read('../base/base-fino.css')), w + 'falta la letra del espacio de los miles, base-fino.css');
  ok((h.match(/hreflang="[a-z]+" lang=/g) || []).length === (mode === 'suelto' ? 0 : otras.length), w + 'enlace a los otros idiomas');
  /* los enlaces antiguos (…/#tierra) solo llegan a la raíz del sitio */
  ok(/location\.replace\("ordenes-de-magnitud\/" \+ location\.hash\)/.test(h) === (mode === 'sitio' && aqui.route === ''), w + 'la redirección de los enlaces antiguos va solo en la raíz');
  ok(mode !== 'sitio' || (h.includes('rel="canonical"') && h.includes('<p class="lede">' + S.escHtml(T[l].ui.entrada) + '</p>')), w + 'falta la cabecera o la entrada, que es el subtítulo de la imagen para compartir');
}

console.log('portada:', ids.length, 'exposiciones y', deben.length, 'imágenes, en', langs.join(' y ') + ';', n, 'comprobaciones', bad ? 'PROBLEMAS: ' + bad : 'sin problemas');
process.exit(bad ? 1 : 0);
