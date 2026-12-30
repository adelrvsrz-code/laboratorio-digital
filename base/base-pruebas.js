/* Pruebas en un navegador de verdad: lo que las comprobaciones (*-check.js) no pueden ver, porque leen los archivos y no abren
   la página. Se pasan solas en cada pull request (.github/workflows/pruebas.yml) y, antes de abrirlo, con una orden:
     node base/base-pruebas.js                 lo mismo que hará GitHub: comprueba las fuentes, ensambla el sitio en una
                                               carpeta temporal y prueba todas las exposiciones
     node base/base-pruebas.js tiempo co2      solo esas
     --solo enlaces,voz                        solo esas pruebas
     --idioma en                               solo en ese idioma
     --parte 2/7                               la segunda de siete partes: así las reparte GitHub entre siete máquinas
     --movil 360x640                           otro móvil, en vez del de 390 × 664 y de los tres pequeños
     --sitio <carpeta>                         un sitio ya ensamblado: ni comprueba las fuentes ni lo ensambla
     --fotos <carpeta>                         una captura de cada fallo
   Hace falta tener Chrome, Chromium o Edge (base-navegador.js lo busca). No se instala nada.

   Qué se prueba en cada exposición:
     entrada   se abre sin errores, sin sonar y sin pedir nada de fuera, salvo las tipografías; el espacio de los miles se ve, en
               los textos y en los dibujos; y dos primeras visitas, en días distintos y con el azar contrario, encuentran la misma escena
     enlaces   la dirección dice lo que se ve. La que escriben cada sala, tal como se abre y con todo cambiado, y cada parada del
               recorrido vuelve a lo mismo en una visita nueva, y no lleva nada de las otras salas; los enlaces que ya circulan, los del
               propio sitio y los de su ficha, siguen llevando adonde llevaban; una dirección estropeada, un valor que no existe o una
               cantidad fuera de sus límites abren la escena de siempre, y de lo que no valía no queda nada en la dirección; un enlace a
               medias se completa con la escena de partida, también con la página ya abierta y otra cosa puesta; y cada sala se abre
               también con el nombre que se lee en su pestaña, en cualquier idioma
     recorrido al cerrarlo, a mitad o al terminarlo, vuelve lo que el visitante tenía en todas las salas; y mientras dura no cambia
               lo que se guarda para otra visita
     pista     el bocadillo de la primera visita: como mucho uno, solo en la escena de partida, y se va con el primer cambio, se
               cambie lo que se cambie; y no tapa ningún rótulo ni ningún mando, en siete pantallas
     voz       si un gesto cambia lo que se lee, se anuncia a quien no ve la pantalla, y con las mismas cifras: al arrastrar o
               tocar el dibujo, al arrastrar un mando y con el teclado. Al abrir la página no se dice nada; lo que se decía se borra con
               cada cambio; lo nuevo se dice una sola vez, cuando la escena se asienta, y a los pocos segundos se vacía; y en la
               página no queda una copia escondida de la lectura
     nombres   todo lo que se pulsa tiene nombre accesible, y en él está lo que se ve escrito; la opción elegida se distingue
     tactil    todo lo que se pulsa responde en 44 × 44 px, medidos punto a punto desde el rectángulo del elemento, con el dedo y con el
               ratón; y la cabecera, además, en los móviles más estrechos, con el aviso de idioma y sin él
     cabe      nada se sale de la pantalla, nada se corta, nada se pisa, la lectura no se queda en blanco y al dibujo le queda su sitio
     apriete   la interfaz, que retira cosas por pasos donde al dibujo le falta alto, las devuelve en cuanto caben: al elegir una opción, al
               soltar un mando y al parar el tiempo, y no antes. Y en los móviles pequeños, tras mover los mandos al azar, la escena se ve como
               en una visita nueva
     propias   lo que solo tiene sentido en ella
   Nombres, tactil y cabe se miran a 390 × 664 (un iPhone con las barras de Safari) y con el dedo, en cada sala, en cada
   ventana, en cada parada del recorrido y tras pulsar cada botón. Lo de caber se mira en los mismos sitios a 320 × 568, el móvil
   más estrecho; y en él y en otro pequeño, de pie y tumbado, moviendo los mandos al azar y abriendo los enlaces de donde se
   llega. Cómo se mira cada cosa, en base-mirar.js.

   Lo que una exposición tiene de particular lo dice su ficha, <prefijo>/<prefijo>-pruebas.js. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFile } = require('child_process');
const { abrir, espera } = require('./base-navegador.js'), { mirar } = require('./base-mirar.js'), { figures } = require('./base-cifras.js'), B = require('./base-build.js');
const RAIZ = path.join(__dirname, '..'), EXPOS = require('../notas/notas-lib.js').datos().EXPOS;

/* Las exposiciones que aún no pasan lo común y se dejan fuera hasta que lo pasen. Hoy, ninguna: «Mientras tanto» lo estuvo
   hasta el 25 de diciembre de 2026. */
const APARTE = [];
const PRUEBAS = ['entrada', 'enlaces', 'recorrido', 'pista', 'voz', 'nombres', 'tactil', 'cabe', 'apriete', 'propias'], VISTAS = ['nombres', 'tactil', 'cabe'];
const MOVIL = { ancho: 390, alto: 664, dedo: true }, MESA = { ancho: 1280, alto: 800, dedo: false };
const ESTRECHOS = [{ ancho: 320, alto: 568, dedo: true }, { ancho: 360, alto: 640, dedo: true }, { ancho: 384, alto: 700, dedo: true }], [ESTRECHO] = ESTRECHOS;      // los móviles más estrechos: en ellos la cabecera tiene el sitio justo; y en el primero, también los textos
const PEQUENOS = [{ ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, ESTRECHO], PASOS = 120;      // de pie, un iPhone SE con las barras de Safari; tumbado, el alto de ese y el ancho de un Android pequeño; y el más estrecho. Y cuántas veces se mueve algo en cada sala
const TABLETA = { ancho: 768, alto: 1024, dedo: true };      // de pie: la cabecera es ya la del ordenador, y va llena
const elDeSiempre = () => MOVIL.ancho === 390 && MOVIL.alto === 664;      // las fichas dan el alto del dibujo y los gestos del dedo para este móvil: con otro no se exigen
/* las pruebas viven siempre en el mismo día, con el reloj en marcha, y con el mismo azar */
const HOY = '2026-12-24T09:00:00Z', OTRO_DIA = '2027-01-30T14:47:00Z', AZAR = 20261224;

/* La ficha de una exposición. Todo es optativo.
     salas      { sala: { dedo, raton, antes } }: qué gesto en el dibujo tiene que cambiar la lectura: 'arrastre', 'toque' o, si
                hay que acertar en algo, el punto [x, y] que se toca o los dos, [desde, hasta], entre los que se arrastra, en
                partes del ancho y del alto del dibujo; y qué botón se pulsa antes
     dibujo     { sala: px } o { sala: { es: px, en: px } }: el alto del dibujo de cada sala a 390 × 664, medido y redondeado
                hacia abajo. Con menos, falla: si se le quita sitio a sabiendas, se cambia aquí
     enlaces    { hash: 'trozo de la lectura en español' }: enlaces que ya circulan y lo que tiene que leerse al abrirlos; si es más
                de una cosa, en una lista
     abierto    /…/: los enlaces que, a propósito, no llevan todo lo que se lee
     sinEnlace  los botones y los mandos que, a propósito, no van en el enlace: el sonido, la marcha, por dónde va una animación
     marcha     ['#b-play', '[aria-pressed="true"]']: el botón que echa a andar el tiempo, si lo hay, y cómo está mientras corre
     vuelve     true si la dirección limpia abre la escena en que se dejó; false si abre siempre la misma
     hoy        true si su primera escena depende del día en que se abre
     cifra      dónde está la cifra que hay que oír, si no es el titular de la lectura
     escena     lo que, además de la lectura, dice en qué escena se está: en la Luna, los nombres de los lugares
     recorrido  { siguiente, posa }: el botón que lo hace avanzar, si no es #c-next (null si avanza solo), y los milisegundos sin
                cambios con que se da por asentada una parada, si se mueve a saltos
     dibujado   lo que es dibujo aunque sea HTML (barras, teclas, rótulos que siguen a un objeto): ni 44 px ni caber
     rotulos    los textos sueltos encima del dibujo que son suyos (el título de un mapa, el pie de una figura) y están siempre: lo demás que
                flote, si no es un mando ni lleva ninguno, es la pista de la primera visita
     encima     lo que se abre encima de los mandos a propósito
     conRaton   { selector: px }: lo que con el ratón responde en menos de 44 px de alto a propósito, y en cuántos por lo menos. Con el dedo no
                hay excepciones
     propias    { nombre: async t => … }: sus propias pruebas; qué lleva `t`, en `propias`, más abajo */
const FICHA = { salas: {}, dibujo: {}, enlaces: {}, abierto: null, sinEnlace: '', marcha: null, vuelve: null, hoy: false, cifra: '', escena: '', recorrido: { siguiente: '#c-next' }, dibujado: '', rotulos: '', encima: '', conRaton: {}, propias: {} };
const archivoDe = id => path.join(RAIZ, id, id + '-pruebas.js'), fichaDe = id => ({ ...FICHA, ...(fs.existsSync(archivoDe(id)) ? require(archivoDe(id)) : {}) });

/* ---------- el sitio que se prueba ---------- */
const orden = args => new Promise(si => execFile(process.execPath, args, { cwd: RAIZ, maxBuffer: 1 << 26 }, (e, out, err) => si({ mal: !!e, que: 'node ' + args.join(' '), dice: (out + err).trim() })));
const enParalelo = (lista, n, f) => { const cola = [...lista]; return Promise.all(Array.from({ length: Math.min(n, cola.length) }, async () => { while (cola.length) await f(cola.shift()); })); };

/* Las mismas órdenes que el despliegue, leídas de su archivo: lo que allí se añada, se comprueba también aquí. */
async function comoAlPublicar(destino, avisa) {
  const ordenes = [...fs.readFileSync(path.join(RAIZ, '.github/workflows/pages.yml'), 'utf8').matchAll(/^ +node ([^\n]+)$/gm)].map(m => m[1].trim().split(/\s+/)), alSitio = a => a.includes('--sitio');
  const comprueba = ordenes.filter(a => !alSitio(a)), monta = ordenes.filter(alSitio).map(a => a.map(x => x === '_site' ? destino : x)), malas = [];
  const pasa = async a => { const r = await orden(a); if (r.mal) malas.push(r); };
  await enParalelo(comprueba, os.cpus().length, pasa);
  avisa(`fuentes: ${comprueba.length} comprobaciones, ` + (malas.length ? 'PROBLEMAS: ' + malas.length : 'sin problemas')); if (malas.length) return malas;
  /* las exposiciones no dependen unas de otras; las notas, la portada y el remate van detrás, en su orden */
  const expos = monta.filter(a => !/^(notas|portada|base)\//.test(a[0]));
  await enParalelo(expos, os.cpus().length, pasa); for (const a of monta) if (!expos.includes(a) && !malas.length) await pasa(a);
  avisa('sitio: ' + (malas.length ? 'NO SE ENSAMBLA' : 'ensamblado como al publicar')); return malas;
}

const TIPO = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const servir = dir => new Promise(si => {
  const s = http.createServer((q, r) => {
    let f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith(path.sep)) f += 'index.html';
    if (!path.resolve(f).startsWith(path.resolve(dir)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(q.url === '/favicon.ico' ? 204 : 404); r.end(); return; }
    r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  s.listen(0, '127.0.0.1', () => si({ url: `http://127.0.0.1:${s.address().port}/`, cerrar: () => { s.closeAllConnections(); s.close(); } }));
});

/* los enlaces con hash que el propio sitio lleva a cada exposición, en español: notas, portada y unas exposiciones a otras */
function enlacesDelSitio(dir) {
  const por = {}, rutas = Object.entries(EXPOS).map(([id, e]) => [e.rutas.es, id]);
  const mira = d => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const g = path.join(d, f.name); if (f.isDirectory()) { if (g !== path.join(dir, 'en')) mira(g); continue; }
      if (f.name.endsWith('.html')) for (const [, ruta, hash] of fs.readFileSync(g, 'utf8').matchAll(/href="([^"#]*)#([^"]+)"/g)) {
        const va = rutas.find(([r]) => ruta === r || ruta.endsWith('/' + r)); if (va) (por[va[1]] = por[va[1]] || new Set()).add(hash.replace(/&amp;/g, '&'));
      }
    }
  };
  mira(dir); return por;
}

/* cómo se llama cada sala en cada idioma, como lo lee el ensamblado */
const nombresDeSalas = id => B.nombresDeSalas(fs.readFileSync(path.join(RAIZ, id, id + '-template.html'), 'utf8'), Object.keys(B.LANGS).map(l => B.loadTexts(path.join(RAIZ, id, `${id}-textos.${l}.js`))));

/* ---------- manejar una visita ---------- */
const estado = p => p.eval(() => window.__mira.estado()), quieto = (p, ms = 140, max = 4000) => p.eval((ms, max) => window.__mira.quieto(ms, max), ms, max);
/* un rato, con el reloj de la página: en una máquina lenta el suyo se retrasa, y así lo que ella tenía para antes ya ha ocurrido */
const pasan = (p, ms) => p.eval(ms => new Promise(si => setTimeout(() => setTimeout(si), ms)), ms);
const nombre = s => s ? s.replace('t-', '') : 'inicio';      // una exposición sin salas tiene una, `inicio`
const salasDe = p => p.eval(() => { const l = window.__mira.qq('.salas [role=tab]').map(e => e.id); return l.length ? l : [null]; });
/* el centro de un control, si se ve entero, no está apagado y nada lo tapa */
const punto = (p, sel) => p.eval(sel => {
  const M = window.__mira, e = M.q(sel); if (!e || !M.seVe(e) || M.apagado(e)) return null;
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const [x, y] = M.centro(e), t = document.elementFromPoint(x, y); return t && (e === t || e.contains(t)) ? [x, y] : null;
}, sel);
const pulsa = async (p, sel) => { const c = await punto(p, sel); if (c) { await p.pulsa(c); await quieto(p); } return !!c; };
const usa = async (t, m, o, f) => { const p = await t.abre(m, o); try { return await f(p); } finally { await p.cerrar(); } };
/* en una visita nueva puede haber a la vista opciones que el recorrido escondía: se comparan las que se ven en las dos */
const otraOpcion = (a, b) => Object.keys(a).filter(k => k in b && a[k] !== b[k]).map(k => `${k[0] === '#' ? k + ', ' : ''}«${a[k]}» y «${b[k]}»`).join('; ');
const igual = (a, b) => a.lectura === b.lectura && a.rotulo === b.rotulo && !otraOpcion(a.elegidos, b.elegidos);
const corto = (x, n = 160) => x.length > n ? x.slice(0, n) + '…' : x;
/* dos textos, desde un poco antes de donde se separan */
const separan = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; i = Math.max(0, i - 40); return [a, b].map(x => `«${i ? '…' : ''}${corto(x.slice(i), 110)}»`).join(' y '); };
const DEMASIADO = '999999999', ESCRITA = 650;      // la dirección se escribe medio segundo después del último cambio: antes de leerla se espera algo más
/* en qué se separa lo que se ve de lo que había; vacío, en nada */
const cambia = (a, b) => [a.hash !== b.hash && `la dirección era «${a.hash}» y es «${b.hash}»`, a.lectura !== b.lectura && 'se leía y se lee ' + separan(a.lectura, b.lectura), a.rotulo !== b.rotulo && `la escena era y es ${separan(a.rotulo, b.rotulo)}`, otraOpcion(a.elegidos, b.elegidos)].filter(Boolean).join('; ');
/* otra dirección, con la página abierta */
const va = async (p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await quieto(p, ESCRITA, 8000); };
/* lo que se ve en cada sala, una detrás de otra */
const porSalas = async (p, salas) => { const son = []; for (const s of salas) { if (s) await pulsa(p, '#' + s); await quieto(p, ESCRITA, 8000); son.push(await estado(p)); } return son; };

/* ---------- las pruebas ----------
   Cada una recibe `t`: la exposición, el idioma, su ficha, `abre` para una visita nueva y `exige` para apuntar lo que sale.
   Piden a la vez todas las visitas que quieren; main() pone el tope. */

/* Se abre bien, y siempre igual. */
async function entrada(t) {
  const lee = (m, o, f = () => {}) => usa(t, m, o, async p => { await quieto(p, ESCRITA, 8000); const e = await estado(p); await f(p, e); t.sinErrores('entrada', p, 'al abrirla'); return e; });
  const pide = (ok, dice) => t.exige('entrada', ok, 'al abrirla', dice);
  const [a, b] = await Promise.all([
    lee(MOVIL, { calma: true }, async (p, e) => {
      const x = await p.eval(() => ({ idioma: document.documentElement.lang, titulo: document.title, salas: window.__mira.qq('.salas [role=tab]').length, elegidas: window.__mira.qq('.salas [aria-selected=true]').length }));
      pide(x.idioma === t.idioma, `la página dice que está en «${x.idioma}»`); pide(x.titulo.length > 3, 'no tiene título');
      pide(e.lectura.length > 10, `no hay lectura: «${e.lectura}»`); pide(!x.salas || x.elegidas === 1, `hay ${x.elegidas} salas elegidas`);
      pide(!e.dialogo, 'recibe con una ventana abierta, #' + e.dialogo);
      for (const [letras, mide] of await p.eval(() => window.__mira.miles())) pide(Math.abs(mide - .2) < .005, `el espacio de los miles mide ${mide.toFixed(2)} de la letra, y tiene que medir 0.20 (base-fino.css), en ${letras}`);
    }),
    lee(MOVIL, { calma: true, semilla: -AZAR, dia: t.ficha.hoy ? HOY : OTRO_DIA }),
    lee(MESA, {}, async p => { await espera(900); pide(!await p.eval(() => window.__mira.sonidos()), 'abre el sonido sin que nadie lo pida'); }),
  ]);
  const otra = [a.lectura !== b.lectura && 'se lee ' + separan(a.lectura, b.lectura), a.hash !== b.hash && `la dirección es «${a.hash}» y «${b.hash}»`, otraOpcion(a.elegidos, b.elegidos)].filter(Boolean).join('; ');
  t.exige('entrada', !otra, 'en otra primera visita', 'la escena es otra: ' + otra);
}

/* Cada dirección, a lo suyo. El hash no lleva idioma: basta con probarlo en uno, el español si no se pide otro. */
const ESTROPEADOS = ['%E0%A4%A', 'constructor', '__proto__&a=constructor&s=toString', 'no-existe&x=NaN&t=-1e999'], RESTOS = /%E0%A4%A|constructor|__proto__|toString|no-existe|NaN|1e999/;      // «constructor» está en cualquier mapa que no se haya hecho con Object.create(null)
/* dos lecturas dicen lo mismo aunque una lleve al final una frase más */
const mismaLectura = (a, b) => a.startsWith(b) || b.startsWith(a);
/* en la sala que se ve, otra opción en cada grupo y cada mando movido; `menos`, lo que no se toca */
async function cambiaTodo(p, menos) {
  const vale = `:not(.salas *${menos && ',' + menos})`, ya = [];      // pulsar una opción puede traer otros grupos a la vista
  for (let g; ya.length < 20 && (g = await p.eval((vale, ya) => {
    const M = window.__mira, todos = M.grupos(), k = Object.keys(todos).find(k => !ya.includes(k) && todos[k].some(e => e.matches(vale))); if (!k) return '';
    const l = todos[k].filter(e => e.matches(vale)), i = l.findIndex(M.marcada), otra = [...l.slice(i + 1), ...l].find(e => !M.marcada(e) && !M.apagado(e));
    for (const e of M.qq('[data-otra]')) delete e.dataset.otra; if (otra) otra.dataset.otra = ''; return k;
  }, vale, ya)); ya.push(g)) await pulsa(p, '[data-otra]');
  for (const id of await p.eval(vale => window.__mira.mandos().filter(e => e.matches(vale)).map(e => e.id), vale)) {
    const alFinal = await p.eval(id => { const e = document.getElementById(id); e.focus(); return +e.value === +e.max; }, id); await p.tecla(alFinal ? 'ArrowLeft' : 'ArrowRight', 3);
  }
}
async function enlaces(t) {
  const { siguiente, posa = ESCRITA } = t.ficha.recorrido, enFicha = t.ficha.enlaces, escritos = [], todas = []; let inicio, salas;
  const pide = (ok, donde, dice, p) => t.exige('enlaces', ok, donde, dice, p);
  const apunta = async (p, donde, ms = ESCRITA) => { await quieto(p, ms, 20000); escritos.push({ donde, ...await estado(p) }); };
  await usa(t, MESA, { calma: true }, async p => {
    await quieto(p, 250, 6000); inicio = await estado(p); salas = await salasDe(p);
    for (const s of salas) if (s) { await pulsa(p, '#' + s); await apunta(p, 'sala ' + nombre(s)); }
    if (siguiente && await pulsa(p, '#b-tour')) for (let k = 1; k < 40; k++) { await apunta(p, 'parada ' + k, posa); if (!await pulsa(p, siguiente) || !await punto(p, siguiente)) break; }
    t.sinErrores('enlaces', p, 'en el recorrido');
  });
  /* con todo cambiado, además: a una dirección que no vale, con la página abierta, no se le hace caso; y el nombre de la sala a secas, al cargar
     la página y con ella abierta. De eso último se mira más abajo si hereda algo */
  const aSecas = []; await Promise.all(salas.map(s => usa(t, MESA, { calma: true }, async p => {
    const donde = `sala ${nombre(s)}, con todo cambiado`; await quieto(p, 250, 6000); if (s) await pulsa(p, '#' + s); await cambiaTodo(p, t.ficha.sinEnlace); await apunta(p, donde);
    const a = await estado(p), sola = a.hash.slice(1).split('&')[0]; await va(p, 'no-existe'); const otra = cambia(a, await estado(p)); pide(!otra, donde, `llega la dirección #no-existe, y ${otra}`, p);
    if (a.hash.includes('&')) {
      const lee = async como => aSecas.push({ sola, donde: `#${sola}, ${como} después de haber estado en ${a.hash}`, ...await estado(p) });
      await p.ir('about:blank'); await p.ir(t.url(sola)); await quieto(p, ESCRITA, 8000); await lee('al cargar la página'); await va(p, a.hash.slice(1)); await va(p, sola); await lee('con la página abierta');
    }
    t.sinErrores('enlaces', p, donde);
  })));
  /* cada enlace se abre una vez, aunque lo pidan dos pruebas */
  const abiertos = new Map();
  const abre = hash => {
    if (!abiertos.has(hash)) abiertos.set(hash, usa(t, MESA, { calma: true, hash }, async p => { await quieto(p, ESCRITA, 8000); const e = await estado(p); t.sinErrores('enlaces', p, '#' + hash); return e; }));
    return abiertos.get(hash);
  };
  const prueba = (hash, f) => todas.push(abre(hash).then(f));

  /* 1. la que escribe cada sala y cada parada abre lo mismo */
  const vistos = new Set();
  for (const a of escritos) {
    const clave = a.hash + a.lectura; if (vistos.has(clave)) continue; vistos.add(clave);
    if (!a.hash && a.lectura === inicio.lectura) continue;      // la escena de siempre es la de la dirección limpia
    if (pide(a.hash, a.donde, 'no escribe su dirección')) prueba(a.hash.slice(1), b => {
      const otra = otraOpcion(a.elegidos, b.elegidos), donde = `${a.donde}, ${a.hash}`, dice = 'y al abrir su enlace'; pide(!otra, donde, `lo elegido allí ${dice}: ${otra}`);
      if (t.ficha.abierto && t.ficha.abierto.test(a.hash)) return;
      pide(mismaLectura(a.lectura, b.lectura), donde, `se leía «${corto(a.lectura)}» ${dice} se lee «${corto(b.lectura)}»`); pide(mismaLectura(a.rotulo, b.rotulo), donde, `la escena era «${corto(a.rotulo)}» ${dice} es «${corto(b.rotulo)}»`);
    });
  }
  /* 2. los que ya circulan: los de la ficha dicen lo que decían, y los que lleva el propio sitio hacen algo. Lo que se lee en los
     de la ficha está escrito en español: con --idioma en no hay con qué compararlo */
  if (t.idioma === 'es') for (const h in enFicha) prueba(h, b => { for (const x of [enFicha[h]].flat()) pide((b.lectura + ' ' + b.rotulo).includes(x), '#' + h, `tiene que leerse «${x}» y se lee «${corto(b.lectura)}»`); });
  for (const h of t.enlacesDelSitio) if (!enFicha[h]) {
    const [sala, ...valores] = h.split('&');
    if (valores.length) prueba(h, async b => pide(!igual(b, await abre(sala)), '#' + h, `lo lleva el propio sitio y abre lo mismo que #${sala}. Si es a propósito, que su ficha diga qué se lee`));
    else prueba(h, b => pide(!igual(b, inicio) || Object.values(inicio.elegidos).includes('t-' + h), '#' + h, 'lo lleva el propio sitio y abre la escena de siempre'));
  }
  /* 3. una dirección estropeada abre la escena de siempre, y un valor que no existe, la de su sala. Y la dirección pasa a decir lo que se ve: de
     lo que no valía no queda nada, tampoco una cantidad que se sale de sus límites */
  for (const h of ESTROPEADOS) prueba(h, b => {
    pide(igual(b, inicio), '#' + h, `una dirección estropeada tiene que abrir la escena de siempre, y se lee «${corto(b.lectura, 120)}»`); pide(!RESTOS.test(b.hash), '#' + h, `no vale, y la dirección se queda en ${b.hash}`);
  });
  const claves = {};
  for (const h of [...escritos.map(a => a.hash.slice(1)), ...Object.keys(enFicha), ...t.enlacesDelSitio]) {
    const [sala, ...valores] = h.split('&'); for (const v of valores) (claves[sala] = claves[sala] || new Set()).add(v.split('=')[0]);
  }
  for (const sala in claves) {
    const h = sala + [...claves[sala]].map(k => `&${k}=constructor`).join('');
    prueba(h, async b => {
      const a = await abre(sala); pide(igual(a, b), '#' + h, `ninguno de esos valores existe, y no abre lo mismo que #${sala}: se lee «${corto(b.lectura, 120)}» ${otraOpcion(a.elegidos, b.elegidos)}`);
      pide(a.hash === b.hash, '#' + h, `ninguno de esos valores existe, y la dirección se queda en ${b.hash}`);
    });
    prueba(h.replace(/constructor/g, DEMASIADO), b => pide(!b.hash.includes(DEMASIADO), '#' + sala, `con ${[...claves[sala]].join(', ')} en ${DEMASIADO}, que no hay nada que llegue, la dirección se queda en ${b.hash}`));
  }
  /* 4. la dirección limpia, después de haber estado en otra escena */
  const sala = salas.find(s => s && !Object.values(inicio.elegidos).includes(s)), enlace = Object.keys(enFicha)[0];
  if (t.ficha.vuelve !== null) todas.push(usa(t, MESA, { calma: true, hash: sala ? '' : enlace }, async p => {
    await quieto(p, 250, 6000); if (sala) await pulsa(p, '#' + sala); await quieto(p, ESCRITA, 8000); const a = await estado(p);
    await p.eval(() => window.dispatchEvent(new Event('pagehide'))); await espera(1200); await p.ir(t.url()); await quieto(p, 300, 8000); const b = await estado(p);
    pide(b.lectura === (t.ficha.vuelve ? a : inicio).lectura, `la dirección limpia, después de ${sala ? 'la sala ' + nombre(sala) : '#' + enlace}`, `tiene que abrir ${t.ficha.vuelve ? 'la escena en que se dejó' : 'la de siempre'}, y se lee «${corto(b.lectura, 120)}»`, p);
  }));
  /* 5. el nombre de cada sala, escrito en la dirección como se lee en su pestaña, la abre y pasa a ser el de siempre: el de la última, al
     llegar; y todos, los de este idioma y los de los demás, con la página ya abierta */
  const nombres = Object.entries(nombresDeSalas(t.id) || {}).flatMap(([id, l]) => l.map(n => [id, n]));
  if (nombres.length) todas.push(usa(t, MESA, { calma: true, hash: encodeURIComponent(nombres[nombres.length - 1][1]) }, async p => {
    const lee = p => p.eval(() => ({ ve: (window.__mira.q('.salas [aria-selected=true]') || {}).id, hash: location.hash })), es = (id, n, r) => pide(r.ve === 't-' + id && r.hash.split('&')[0] === '#' + id, '#' + n, `es el nombre de la sala ${id}, y con él se ve ${nombre(r.ve)} y la dirección queda en ${r.hash}`, p);
    await quieto(p, 250, 6000); es(...nombres[nombres.length - 1], await lee(p));
    for (const [id, n] of nombres) { await p.eval(n => new Promise(ya => { addEventListener('hashchange', () => ya(), { once: true }); location.hash = n; }), n); es(id, n, await lee(p)); }
    t.sinErrores('enlaces', p, 'con el nombre de cada sala');
  }));
  /* 6. un enlace a medias se completa con la escena de partida, y no con lo que hubiera */
  for (const a of aSecas) todas.push(abre(a.sola).then(b => { const otra = cambia(b, a); pide(!otra, a.donde, `no abre lo mismo que a quien llega por primera vez: ${otra}`); }));
  /* 7. la dirección de una sala no lleva nada de las otras. Con todo cambiado en todas, a la de cada una se le quita cada cosa, y tiene que verse; y
     se le añade lo de las demás, y no puede quedarse */
  if (salas[0]) todas.push(usa(t, MESA, { calma: true }, async p => {
    await quieto(p, 250, 6000); for (const s of salas) { await pulsa(p, '#' + s); await cambiaTodo(p, t.ficha.sinEnlace); } return porSalas(p, salas);
  }).then(son => Promise.all(son.map(async a => {
    const [sala, ...lleva] = a.hash.slice(1).split('&'), clave = x => x.split('=')[0], suyas = [...lleva.map(clave), ...claves[sala] || []], ajeno = son.flatMap(b => b.hash.slice(1).split('&').slice(1)).filter(x => !suyas.includes(clave(x))), donde = `sala ${sala}, con todo cambiado en todas`;
    if (!igual(a, await abre(sala))) await Promise.all(lleva.map(async x => pide(!igual(a, await abre([sala, ...lleva.filter(y => y !== x)].join('&'))), donde, `la dirección es ${a.hash}, y «${x}» no es de lo que se ve: sin ello se ve lo mismo`)));
    if (ajeno.length) { const b = await abre([sala, ...lleva, ...ajeno].join('&')); pide(b.hash === a.hash, donde, `con «${ajeno.join('&')}», que es de otra sala, la dirección se queda en ${b.hash}`); }
  }))));
  await Promise.all(todas);
}

/* El recorrido es un paseo: se cierre a mitad o al terminarlo, vuelve lo que el visitante tenía puesto, en la sala en la que estaba y en las demás. Y
   mientras dura no cambia lo que se guarda para otra visita, que también es suyo. */
async function recorrido(t) {
  const { siguiente, posa = ESCRITA } = t.ficha.recorrido, pide = (ok, donde, dice, p) => t.exige('recorrido', ok, donde, dice, p), enFicha = Object.keys(t.ficha.enlaces), salas = await usa(t, MESA, { calma: true }, salasDe);
  const corre = p => p.eval(() => window.__mira.q('#b-tour').getAttribute('aria-pressed') === 'true'), guardado = p => p.eval(() => JSON.stringify(Object.entries(localStorage).sort()));
  const fines = [['a mitad, con Escape', MESA, 2, p => p.tecla('Escape')], ['a mitad, con su botón', MOVIL, 1, p => pulsa(p, '#b-tour')], ...(siguiente ? [['al terminarlo', MESA, 40, () => {}]] : [])];
  await Promise.all(fines.map(([como, m, paradas, cierra], i) => usa(t, m, { calma: true, hash: salas[0] ? '' : enFicha[enFicha.length - 1] }, async p => {
    /* se deja algo puesto en cada sala, y se abre el recorrido desde una distinta cada vez */
    const orden = [...salas.slice(i % salas.length), ...salas.slice(0, i % salas.length)], donde = 'cerrado ' + como;
    await quieto(p, 250, 6000); for (const s of orden) { if (s) await pulsa(p, '#' + s); await cambiaTodo(p, t.ficha.sinEnlace); }
    const habia = await porSalas(p, orden), a = habia[habia.length - 1], suyo = await guardado(p); if (!pide(await pulsa(p, '#b-tour'), donde, '#b-tour no se puede pulsar', p)) return;
    let k = 1; for (; siguiente && k < paradas && await corre(p); k++) await pulsa(p, siguiente);
    if (paradas < 40) {
      await quieto(p, posa, 20000); if (k > 1) pide(cambia(a, await estado(p)), 'recorrido', `en la parada ${k} se sigue viendo lo del visitante`, p); const ahora = await guardado(p); pide(ahora === suyo, 'recorrido', `en la parada ${k} se guarda ${corto(ahora)}, y había ${corto(suyo)}`, p);
    } else pide(!await corre(p), 'recorrido', `no se acaba en ${k} paradas`, p);
    await cierra(p); await quieto(p, posa, 20000); if (!pide(!await corre(p), donde, 'sigue abierto', p)) return;
    const otra = cambia(a, await estado(p)); pide(!otra, donde, `no vuelve lo que había: ${otra}`, p);
    if (salas.length > 1) (await porSalas(p, orden)).forEach((b, j) => { const otra = cambia(habia[j], b); pide(!otra, `${donde}, sala ${nombre(orden[j])}`, `no vuelve lo que había: ${otra}`, p); });
    t.sinErrores('recorrido', p, donde);
  })));
}

/* La pista de la primera visita (el bocadillo que dice qué se puede hacer): como mucho una, solo en la escena de partida, y se va con el primer
   cambio, se cambie lo que se cambie. */
async function pista(t) {
  const pide = (ok, donde, dice, p) => t.exige('pista', ok, donde, dice, p), flota = p => p.eval(() => window.__mira.flota()), cuantos = o => Object.keys(o).length, dice = o => Object.values(o).map(s => `«${s}»`).join(' y ');
  const abre = (m, o, f) => usa(t, m, { calma: true, fijas: true, ...o }, f), salas = await abre(MESA, {}, salasDe), menos = t.ficha.sinEnlace, vale = `:not(.salas *${menos && ',' + menos})`, llega = async p => { await quieto(p, 300, 6000); return flota(p); };
  /* las maneras de cambiar algo en la escena de partida: una opción de cada grupo, cada mando, el gesto de su ficha, otra sala, otra dirección y el
     recorrido. Unas se prueban en el ordenador y otras en el móvil, donde puede haber controles distintos */
  const [mesa, movil] = await Promise.all([MESA, MOVIL].map(m => abre(m, {}, async p => { await quieto(p, 300, 6000); return p.eval(vale => {
    const M = window.__mira, g = M.grupos(), t = M.q('.salas [aria-selected=true]'); return { inicio: t && t.id, escena: M.estado(), grupos: Object.keys(g).filter(k => g[k].some(e => e.matches(vale) && !M.marcada(e) && !M.apagado(e))), mandos: M.mandos().filter(e => e.matches(vale)).map(e => e.id) };
  }, vale); })));
  const { inicio } = mesa, cada = (que, f) => [...new Set([...mesa[que], ...movil[que]])].map((k, i) => [...f(k), movil[que].includes(k) && (i % 2 || !mesa[que].includes(k)) ? MOVIL : MESA]);
  const gesto = (t.ficha.salas[nombre(inicio)] || {}).raton, otraSala = salas.find(s => s && s !== inicio), enlace = Object.keys(t.ficha.enlaces).filter(h => h.split('&')[0] !== nombre(inicio)).pop();
  const cambios = [
    ...cada('grupos', g => [`al elegir otra opción de #${g.trim()}`, p => p.eval((g, vale) => { const M = window.__mira; M.grupos()[g].find(e => e.matches(vale) && !M.marcada(e) && !M.apagado(e)).click(); }, g, vale)]),
    ...cada('mandos', id => ['al mover #' + id, async p => { const alFinal = await p.eval(id => { const e = document.getElementById(id); e.focus(); return +e.value === +e.max; }, id); await p.tecla(alFinal ? 'ArrowLeft' : 'ArrowRight', 3); }]),
    gesto && ['con el gesto de su ficha en el dibujo', async p => {
      const c = await p.eval(() => window.__mira.campo()), en = ([x, y]) => [c.x + c.w * x, c.y + c.h * y], a = await estado(p);
      const donde = Array.isArray(gesto) ? [gesto] : gesto === 'arrastre' ? [.3, .55, .8].map(y => [[.35, y], [.7, y]]) : [[.3, .3], [.6, .5], [.75, .75]];
      for (const q of donde) { if (Array.isArray(q[0])) await p.arrastra(...q.map(en)); else await p.pulsa(en(q)); await quieto(p); if (cambia(a, await estado(p))) return true; }
      return false;      /* no hay nada que agarrar ahí: no ha cambiado nada */
    }, MESA],
    otraSala && ['al pasar a la sala ' + nombre(otraSala), p => p.eval(s => window.__mira.q('#' + s).click(), otraSala)],
    enlace && ['al ir a #' + enlace, async p => { const a = await estado(p); await va(p, enlace); return cambia(a, await estado(p)); }],
    ['con el recorrido', p => pulsa(p, '#b-tour')],
  ].filter(Boolean);
  await Promise.all(cambios.map(([como, haz, m], i) => abre(m || (i % 2 ? MOVIL : MESA), {}, async p => {
    const a = await llega(p), hecho = await haz(p); pide(cuantos(a) < 2, 'al abrirla', `hay ${cuantos(a)} bocadillos: ${dice(a)}`, p);
    if (hecho === false) return; await quieto(p, 1000, 6000); const b = await flota(p); pide(!cuantos(b), como, `sigue habiendo un bocadillo: ${dice(b)}`, p);
  })));
  /* con un enlace y al entrar en otra sala, ninguno; al volver otro día, tampoco, salvo que lo que se abra sea la escena de partida */
  const ninguno = (p, a, donde, como) => pide(!cuantos(a), donde, `${como} sale el bocadillo ${dice(a)}`, p);
  const otroDia = async (p, m, donde) => { await quieto(p, 1000, 6000); await p.ir(t.url()); const a = await llega(p); if (cambia((m === MOVIL ? movil : mesa).escena, await estado(p))) ninguno(p, a, donde, 'al volver a donde se dejó'); };
  await Promise.all([
    ...[...new Set([...Object.keys(t.ficha.enlaces), ...salas.filter(Boolean).map(nombre)])].map((hash, i) => abre(i % 2 ? MOVIL : MESA, { hash }, async p => ninguno(p, await llega(p), '#' + hash, 'con un enlace'))),
    ...salas.filter(s => s && s !== inicio).map((s, i) => abre(i % 2 ? MOVIL : MESA, {}, async p => { await quieto(p, 300, 6000); await pulsa(p, '#' + s); ninguno(p, await llega(p), 'sala ' + nombre(s), 'al entrar'); })),
    ...salas.map((s, i) => [s, i % 2 ? MOVIL : MESA]).map(([s, m]) => abre(m, {}, async p => { await quieto(p, 300, 6000); if (s && s !== inicio) await pulsa(p, '#' + s); await cambiaTodo(p, menos); await otroDia(p, m, s ? 'sala ' + nombre(s) : 'con todo cambiado'); })),
    enlace && abre(MESA, { hash: enlace }, p => otroDia(p, MESA, 'tras #' + enlace)),
  ]);
}

/* El bocadillo no tapa nada escrito ni nada que se pulse, y no se sale. Se mira en todos los idiomas y en más pantallas, porque los rótulos cambian de
   sitio con las dos cosas. De que lo cumpla se ocupa base-pista.js, que donde no cabe sin tapar lo esconde. */
const pistaTapa = t => Promise.all([MESA, TABLETA, MOVIL, ...PEQUENOS, ESTRECHOS[1]].map(m => usa(t, m, { calma: true, fijas: true }, async p => {
  await quieto(p, 700, 6000); const l = await p.eval(() => window.__mira.tapa()); t.exige('pista', !l.length, `al abrirla, a ${m.ancho} × ${m.alto}`, 'el bocadillo ' + l.slice(0, 4).join(', '), p);
})));

/* Lo que cambia, se dice. En el segundo idioma la lógica es la misma: basta, por sala, un gesto que cambie la lectura. */
const voz = t => Promise.all([...(t.segundo ? [MOVIL] : [MOVIL, MESA]).map(async m => {
  const salas = await usa(t, m, {}, salasDe); await Promise.all(salas.map(s => usa(t, m, {}, p => vozEnSala(t, p, s))));
}), !t.segundo && vozEntera(t)]);
/* Y se dice a tiempo. `oido` es lo que pasa por la región viva y lo que cambia en la lectura, con una marca delante de cada gesto: con cada cambio
   lo de antes se borra en el acto, y lo nuevo se escribe cuando todo lleva un momento quieto, y una sola vez. Si la cifra aún se desliza y se dice
   ya la del final, vale: se mira con qué titular acaba el gesto */
const ASENTADA = 350;      // ms; La misma Luna espera 450 y las demás, 700
function aDestiempo(oido, idioma) {
  const mal = []; let hay = '', lee = null, dicha = null;
  const acaba = i => { let k = i, z = null; while (k < oido.length && oido[k].que !== 'mano') { if (oido[k].que === 'lee') z = oido[k]; k++; } return z || lee; };
  const yaDice = (voz, x) => { const son = x ? figures(x.titular, idioma) : [], dice = figures(voz, idioma); return son.length > 0 && son.every(n => dice.includes(n)); };
  oido.forEach((x, i) => {
    if (x.que === 'mano') return;
    if (x.que === 'voz') {
      if (x.dice && dicha && dicha.dice === x.dice && dicha.escena === x.escena) mal.push(`se anuncia otra vez, sin que haya cambiado nada, «${corto(x.dice, 90)}»`);
      if (x.dice && lee && x.t - lee.t + x.lento < ASENTADA && !yaDice(x.dice, acaba(i))) mal.push(`se anuncia «${corto(x.dice, 90)}» a los ${Math.round(x.t - lee.t)} ms del último cambio, sin esperar a que se asiente`);
      hay = x.dice; if (hay) dicha = x; return;
    }
    if (lee && lee.dice === x.dice) return; if (!hay) dicha = null; lee = x;
    if (hay && !oido.slice(i + 1).some(y => y.que === 'voz' && y.t - x.t < 100) && !yaDice(hay, acaba(i))) mal.push(`lo que se lee ha cambiado, y en la región viva queda lo de antes: ${separan(x.dice, hay)}`);
  });
  return [...new Set(mal)];
}
/* Del principio al final: al abrir la página no se dice nada, que la lectura ya está ahí; tras un cambio, la lectura, una vez, aunque se vuelva a
   medir; y a los cinco segundos no queda ni en la región viva ni en otro sitio escondido, donde quien recorre la página la encontraría repetida */
const vozEntera = t => usa(t, MESA, { calma: true }, async p => {
  const pide = (ok, donde, dice) => t.exige('voz', ok, donde, dice, p), oye = () => p.eval(() => window.__mira.oir()), enlace = Object.keys(t.ficha.enlaces).pop();
  await quieto(p, 300, 6000); await pasan(p, 1500); const alAbrir = (await oye()).filter(x => x.que === 'voz' && x.dice); pide(!alAbrir.length, 'al abrirla', `se anuncia «${corto((alAbrir[0] || {}).dice || '', 110)}», y nadie ha tocado nada`);
  if (!pide(enlace, 'su ficha', 'no trae ningún enlace, y hace falta uno para ver qué se oye al abrirlo')) return;
  await p.eval(h => { location.hash = h; }, enlace); const l = [], t0 = Date.now(), dichas = () => l.filter(x => x.que === 'voz' && x.dice), ultima = () => l.filter(x => x.que === 'voz').pop(), acaba = () => dichas().length > 0 && !ultima().dice; let medido = false;
  while (!acaba() && Date.now() - t0 < 14000) { await espera(100); l.push(...await oye()); if (dichas().length && !medido) { medido = true; await p.eval(() => { dispatchEvent(new Event('resize')); }); } }
  const donde = 'al ir a #' + enlace; if (!pide(dichas().length, donde, 'no se anuncia nada')) return; await pasan(p, 1200); l.push(...await oye());
  const veces = dichas().length, dura = acaba() ? (ultima().t - dichas()[0].t) / 1000 : 99; pide(veces === 1, donde, `se anuncia ${veces} veces «${corto(dichas()[0].dice, 90)}»`); pide(dura > 3 && dura < 8, donde, dura > 90 ? 'lo dicho se queda escrito en la región viva' : `lo dicho se borra a los ${dura.toFixed(1)} s, y tienen que ser unos cinco`);
  for (const x of aDestiempo(l, t.idioma)) t.mal('voz', donde, x, p); const copias = await p.eval(() => window.__mira.copias()); pide(!copias.length, donde, `la lectura está escrita otra vez donde no se ve: ${copias.slice(0, 2).join('; ')}`);
  t.sinErrores('voz', p, donde);
});
async function vozEnSala(t, p, s) {
  const sala = `${nombre(s)}, ${p.dedo ? 'con el dedo' : 'con el ratón'}`, { antes, ...gestos } = t.ficha.salas[nombre(s)] || {}, pide = gestos[p.dedo ? 'dedo' : 'raton'];
  const cambian = new Set(), basta = () => t.segundo && cambian.size > 0;      // las clases de gesto que han cambiado la lectura
  const oido = [], oye = async () => { const l = await p.eval(() => window.__mira.oir()); oido.push(...l); return l.filter(x => x.que === 'voz' && x.dice).map(x => x.dice); };
  await quieto(p, 300, 6000); if (s) await pulsa(p, '#' + s); if (antes) t.exige('voz', await pulsa(p, antes), sala, antes + ' no se puede pulsar', p);

  const gesto = async (clase, que, f) => {
    if (basta()) return;
    /* desde que todo lleva un momento parado, también lo que se escribe sin que se note: una cifra que acaba de deslizarse es del gesto anterior */
    await quieto(p, 120); for (let k = 0, n = -1; k < 12 && n !== oido.length; k++) { if (n >= 0) await espera(60); n = oido.length; await oye(); }
    oido.push({ que: 'mano' }); const a = await estado(p), puesto = await f(); await quieto(p, 180, 5000);
    let d = await estado(p); if (a.dialogo !== d.dialogo) { await p.tecla('Escape'); await quieto(p); return; }
    t.cuenta('voz'); if (a.lectura === d.lectura) return; cambian.add(puesto === d.lectura ? 'toque' : clase);
    /* se anuncia un rato después, cuando el cambio se ha asentado; puede llegar antes lo que quedaba por decir del gesto anterior */
    let ultimo = '', faltan = [];
    for (let k = 0; k < 70; k++) {
      ultimo = (await oye()).pop() || ultimo;
      if (ultimo) { d = await estado(p); const dichas = figures(ultimo, t.idioma); faltan = figures(d.principal, t.idioma).filter(x => !dichas.includes(x)); if (!faltan.length) break; }
      await espera(50);
    }
    if (t.exige('voz', ultimo, `${sala}, ${que}`, `se lee «${corto(d.lectura, 110)}» y no se anuncia`, p)) t.exige('voz', !faltan.length, `${sala}, ${que}`, `se lee «${corto(d.principal, 130)}» y se anuncia «${corto(ultimo, 130)}»`, p);
  };

  /* el dibujo: el gesto de su ficha y, por si algún otro lo cambia, unos cuantos arrastres */
  const c = await p.eval(() => window.__mira.campo()), en = ([x, y]) => [c.x + c.w * x, c.y + c.h * y], suyo = Array.isArray(pide), clase = suyo ? 'suyo' : pide;
  /* al arrastrar se mira también qué se lee con el dedo puesto y sin moverse: si ya ha cambiado del todo, lo ha hecho el toque */
  const arrastra = (clase, que, a, b) => gesto(clase, que, async () => {
    let puesto; await p.arrastra(en(a), en(b), { apretado: async () => { await quieto(p, 50, 400); puesto = (await estado(p)).lectura; } }); return puesto;
  });
  const toca = (clase, que, a) => gesto(clase, que, () => p.pulsa(en(a)));
  if (suyo) await (Array.isArray(pide[0]) ? arrastra(clase, 'con el gesto de su ficha', ...pide) : toca(clase, 'con el gesto de su ficha', pide));
  for (const y of [.3, .55, .8]) await arrastra('arrastre', 'arrastrando el dibujo de lado', [.35, y], [.7, y]);
  await arrastra('arrastre', 'arrastrando el dibujo hacia abajo', [.5, .35], [.52, .7]);
  if (pide === 'toque') for (const q of [[.3, .3], [.6, .5], [.75, .75]]) await toca('toque', 'tocando el dibujo', q);
  if (pide && !basta() && (!p.dedo || elDeSiempre())) t.exige('voz', cambian.has(clase), sala, `el gesto de su ficha, ${JSON.stringify(pide)}, no cambia la lectura`, p);

  /* los mandos, arrastrados y con las flechas */
  const mandos = await p.eval(() => {
    const M = window.__mira, sitio = e => { const r = e.getBoundingClientRect(), f = (e.value - e.min) / (e.max - e.min); return { id: e.id, x: r.left, y: r.top + r.height / 2, w: r.width, f: getComputedStyle(e).direction === 'rtl' ? 1 - f : f }; };
    return M.controles().filter(e => e.type === 'range' && !M.apagado(e) && M.asoma(e)).map(sitio);
  });
  for (const r of mandos) {
    const x = r.x + 18 + (r.w - 36) * r.f, vale = () => p.eval(id => { const e = document.getElementById(id); return [e.value, +e.value === +e.max]; }, r.id);
    await gesto('mando', 'arrastrando #' + r.id, () => p.arrastra([x, r.y], [x + r.w * (r.f < .5 ? .3 : -.3), r.y]));
    if (!p.dedo) await gesto('mando', 'con las flechas en #' + r.id, async () => {
      await p.eval(id => document.getElementById(id).focus(), r.id); const [valia, alFinal] = await vale();
      await p.tecla(alFinal ? 'ArrowLeft' : 'ArrowRight', 3); await quieto(p, 100, 1500); t.exige('voz', valia !== (await vale())[0], `${sala}, #${r.id}`, 'las flechas no mueven el mando', p);
    });
  }
  t.cuenta('voz'); for (const x of aDestiempo(oido, t.idioma)) t.mal('voz', sala, x, p);
  t.sinErrores('voz', p, sala);
}

/* Todo lo que se puede ver en un móvil: cada sala, cada botón, cada ventana y cada parada. `que`: qué se mira en cada vista. Si no es en el
   de siempre, se dice en cuál. */
async function paseo(t, que, m = MOVIL) {
  const { siguiente } = t.ficha.recorrido, vistas = new Set(), abiertas = new Set(), aqui = m === MOVIL ? '' : `a ${m.ancho} × ${m.alto}, `, pide = (ok, donde, dice, p) => t.exige(que[0], ok, aqui + donde, dice, p);
  const mira = async (p, donde, minimo = 0) => {
    const vista = await p.eval(() => document.body.innerText + location.hash + document.documentElement.className + (document.querySelector('dialog[open]') || {}).id);
    if (vistas.has(vista)) return; vistas.add(vista);
    for (const k of que) { const r = await p.eval((k, minimo) => window.__mira[k](minimo), k, minimo); t.cuenta(k, r.n); for (const [quien, dice] of r.mal) t.mal(k, aqui + donde, quien + ': ' + dice, p); }
  };
  const sala = s => usa(t, m, { calma: true }, async p => {
    await quieto(p, 250, 6000); if (s) pide(await pulsa(p, '#' + s), s, 'la pestaña de la sala no se puede pulsar', p);
    const donde = s ? 'sala ' + nombre(s) : 'al abrirla', alto = !aqui && elDeSiempre() && t.ficha.dibujo[nombre(s)] || 0; await mira(p, donde, alto[t.idioma] || +alto || 0);
    /* de una fila de opciones iguales basta con la primera, la del medio y la última */
    const botones = await p.eval(() => {
      const M = window.__mira, filas = new Map(); let k = 0;
      for (const e of M.controles()) if (e.tagName === 'BUTTON' && !M.apagado(e) && e.id !== 'b-tour' && e.getAttribute('role') !== 'tab') filas.set(e.parentElement, [...(filas.get(e.parentElement) || []), e]);
      return [...filas.values()].flatMap(l => l.length > 6 && !l[0].id ? [l[0], l[l.length >> 1], l[l.length - 1]] : l).map(e => { e.dataset.prueba = ++k; return { k, como: M.como(e) }; });
    });
    for (const b of botones) {
      if (!await pulsa(p, `[data-prueba="${b.k}"]`)) continue;
      const { dialogo } = await estado(p); if (!dialogo) { await mira(p, `${donde}, tras pulsar ${b.como}`); continue; }
      if (!abiertas.has(dialogo)) { abiertas.add(dialogo); await mira(p, 'ventana #' + dialogo); }
      await p.tecla('Escape'); await quieto(p); if (!pide(!(await estado(p)).dialogo, `${donde}, ventana #${dialogo}`, 'no se cierra con Escape', p)) await p.eval(() => document.querySelector('dialog[open]').close());
    }
    t.sinErrores(que[0], p, aqui + donde);
  });
  const recorrido = () => usa(t, m, { calma: true }, async p => {
    await quieto(p, 250, 6000); if (!pide(await pulsa(p, '#b-tour'), 'recorrido', '#b-tour no se puede pulsar', p)) return; let k = 1;
    for (; k < 40; k++) { await quieto(p, 160, 5000); await mira(p, siguiente ? 'recorrido, parada ' + k : 'recorrido'); if (!siguiente || !await pulsa(p, siguiente) || !await punto(p, siguiente)) break; }
    if (siguiente) pide(k > 2, 'recorrido', 'se acaba en la parada ' + k, p); else pide(await p.eval(() => document.getElementById('b-tour').getAttribute('aria-pressed') === 'true'), 'recorrido', 'no arranca', p);
    t.sinErrores(que[0], p, aqui + 'en el recorrido');
  });
  const salas = await usa(t, m, { calma: true }, salasDe); await Promise.all([...salas.map(sala), recorrido()]);
}

/* La cabecera, donde tiene menos sitio y donde tiene más: en cada sala y con el recorrido abierto, y también con el aviso de idioma, que
   sale a quien tiene el navegador en otro y cambia de sitio los enlaces. Y en el ordenador, que lleva otros estilos, todo lo demás. */
async function cabecera(t) {
  await Promise.all((elDeSiempre() ? [...ESTRECHOS, MESA] : [MOVIL]).flatMap(m => [false, true].map(aviso => usa(t, m, { calma: true, aviso }, async p => {
    const tamano = `a ${m.ancho} × ${m.alto}${aviso ? ', con el aviso de idioma' : ''}`;
    const mira = async donde => { for (const arriba of m === MESA ? [true, false] : [true]) { const r = await p.eval(arriba => window.__mira.tactil(0, arriba), arriba); t.cuenta('tactil', r.n); for (const [quien, dice] of r.mal) t.mal('tactil', tamano + donde, quien + ': ' + dice, p); } };
    await quieto(p, 250, 6000); t.exige('tactil', await p.eval(() => !!document.querySelector('.idioma.aviso')) === aviso, tamano, aviso ? 'el aviso de idioma no sale' : 'el aviso de idioma sale en el idioma del navegador', p);
    for (const s of await salasDe(p)) { if (s) await pulsa(p, '#' + s); await mira(s ? ', sala ' + nombre(s) : ''); }
    if (await pulsa(p, '#b-tour')) { await quieto(p, 160, 5000); await mira(', con el recorrido'); }
    t.sinErrores('tactil', p, tamano);
  }))));
}

/* Lo que depende de por dónde se ha pasado: una frase puede caber al abrir su enlace y no caber cuando se llega a ella desde otra más
   corta, con la interfaz ya apretada, o al revés. En un móvil pequeño, de pie y tumbado, y en el más estrecho se mueven al azar los mandos de
   cada sala, sin recargar, y tras cada movimiento se mira que quepa todo; y cada cuarenta, en un idioma, también al abrir el enlace de donde se ha
   llegado, con las letras ya puestas. El azar lleva semilla: lo que falla una vez falla siempre. */
async function alAzar(t) {
  const salas = await usa(t, MOVIL, { calma: true }, salasDe), tamanos = elDeSiempre() ? PEQUENOS : [MOVIL];
  await Promise.all(tamanos.map(async m => { const enlaces = new Set(); await Promise.all(salas.map((s, n) => usa(t, m, { calma: true }, async p => {
    const donde = `a ${m.ancho} × ${m.alto}, ${s ? 'sala ' + nombre(s) + ', ' : ''}moviendo los mandos al azar`; await quieto(p, 250, 6000); if (s) await pulsa(p, '#' + s);
    for (let k = 0; k < PASOS; k += 20) {
      const r = await p.eval(async (pasos, semilla) => {
        const M = window.__mira, sale = { n: 0, mal: [] }, ya = new Set(), cuadro = () => new Promise(si => requestAnimationFrame(() => requestAnimationFrame(si))), azar = n => Math.floor((semilla = semilla * 16807 % 2147483647) / 2147483647 * n);
        for (let i = 0; i < pasos; i++) {
          /* todo menos la cabecera. Primero se elige la fila y después el control: un mando cuenta tanto como toda una fila de opciones */
          const filas = new Map(); for (const e of M.controles()) if (e.matches('button,select,input[type=range]') && !M.apagado(e) && !M.cabecera().contains(e)) filas.set(e.parentElement, [...(filas.get(e.parentElement) || []), e]);
          if (!filas.size) break;
          const una = [...filas.values()][azar(filas.size)], e = una[azar(una.length)], paso = +e.step || 1; let que = M.como(e);
          if (e.type === 'range') { e.value = +e.min + paso * azar(Math.round((e.max - e.min) / paso) + 1); que += ' en ' + e.value; for (const x of ['input', 'change']) e.dispatchEvent(new Event(x, { bubbles: true })); }
          else if (e.matches('select')) { e.selectedIndex = azar(e.options.length); que = '#' + e.id + ' en ' + e.value; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click();
          await cuadro(); const d = M.q('dialog[open]'); if (d) { d.close(); await cuadro(); }
          /* lo que está a medio cambiar no cuenta: ante algo nuevo se espera a que se asiente y se mira otra vez */
          let r = M.cabe(0); if (r.mal.some(x => !ya.has(x.join()))) { await M.quieto(140, 2000); r = M.cabe(0); for (const x of r.mal) ya.add(x.join()); }
          sale.n += r.n; for (const x of r.mal) sale.mal.push([i, que, ...x]);
        }
        /* venga de donde venga, la escena se ve como en una visita nueva, que es lo que deja medirla de cero (un cambio de tamaño de la ventana). Con
           el tiempo en marcha la interfaz no se afloja: antes se para */
        const b = M.anda(); if (b) b.click(); if (await M.quieto(140, 2000)) { sale.queda = M.reparto(); dispatchEvent(new Event('resize')); await cuadro(); sale.nueva = M.reparto(); }
        return sale;
      }, 20, 1 + k + 1000 * n);
      t.cuenta('cabe', r.n); for (const [i, que, quien, dice] of r.mal) t.mal('cabe', `${donde}, paso ${k + i + 1}, ${que}`, quien + ': ' + dice, p);
      if (r.nueva) { const mal = Object.keys(r.nueva).filter(c => r.nueva[c] !== r.queda[c]); t.exige('apriete', !mal.length, `${donde}, paso ${k + 20}`, 'no se ve como en una visita nueva: ' + mal.map(c => c === 'lectura' ? 'se lee, y se leería, ' + separan(r.queda[c], r.nueva[c]) : `${c}, «${r.queda[c]}» y no «${r.nueva[c]}»`).join('; '), p); }
      if (k % 40 && !t.segundo) { await quieto(p, ESCRITA, 2500); enlaces.add((await estado(p)).hash); }
    }
    t.sinErrores('cabe', p, donde);
  })));
  await Promise.all([...enlaces].filter(Boolean).map(hash => usa(t, m, { calma: true, hash: hash.slice(1), letras: true }, async p => {
    const donde = `a ${m.ancho} × ${m.alto}, al abrir ${hash}`; await quieto(p, 300, 8000); const r = await p.eval(() => window.__mira.cabe(0));
    t.cuenta('cabe', r.n); for (const [quien, dice] of r.mal) t.mal('cabe', donde, quien + ': ' + dice, p); t.sinErrores('cabe', p, donde);
  }))); }));
}

/* La interfaz que se aprieta (base-apriete.js). En el ordenador, donde sobra alto, se pone a mano un paso que la escena no pide, como lo dejaría
   otra con la lectura más larga. Aguanta mientras no se toca nada, mientras se lleva un mando cogido y mientras el tiempo corre, y se va al elegir una
   opción, al soltar el mando y al parar el tiempo. Qué paso: el más fuerte de los que dejan algo que pulsar y no tocan la cabecera, porque con
   los que la tocan la página se mide de cero ella sola. */
async function apriete(t) {
  const salas = await usa(t, MESA, { calma: true }, salasDe); let probadas = 0, hay = false;
  await Promise.all(salas.map(s => usa(t, MESA, { calma: true }, async p => {
    const donde = s ? 'sala ' + nombre(s) : 'al abrirla', pide = (ok, dice) => t.exige('apriete', ok, donde, dice, p); await quieto(p, 250, 6000); if (s) await pulsa(p, '#' + s); await quieto(p, 300, 6000);
    const pasos = await p.eval(() => [...new Set([...document.styleSheets].filter(h => !h.href).flatMap(h => [...h.cssRules]).flatMap(r => r.cssText.match(/\.ap\d+\b/g) || []))].map(c => c.slice(1)).sort().reverse()); if (!pasos.length) return; hay = true;
    let paso = ''; const tiene = () => p.eval(c => document.documentElement.classList.contains(c), paso), pon = async () => { await p.eval(c => document.documentElement.classList.add(c), paso); await pasan(p, 250); };
    /* lo que hay a la vista: una opción sin elegir de un grupo que tiene otra elegida o, si no hay, otro botón que no sea el del tiempo, y un mando deslizante */
    const queHay = () => p.eval(marcha => {
      const M = window.__mira, pie = M.pie(), vale = e => pie.contains(e) && M.seVe(e) && !M.apagado(e) && M.asoma(e) && !(marcha && e.matches(marcha[0])), l = Object.values(M.grupos()).filter(g => g.length > 1 && g.some(M.marcada)).map(g => g.find(e => !M.marcada(e) && vale(e))).filter(Boolean), r = M.mandos().find(vale);
      const o = [...l, ...M.controles().filter(e => e.tagName === 'BUTTON' && !e.matches('[role=tab],#b-tour') && !l.includes(e) && vale(e))].slice(0, 8); o.forEach((e, i) => { e.dataset.prueba = 'a' + i; });
      const c = r && r.getBoundingClientRect(); return { botones: o.map((e, i) => ['a' + i, M.como(e)]), mando: r ? { id: r.id, a: [c.left + c.width * .3, c.top + c.height / 2], b: [c.left + c.width * .7, c.top + c.height / 2] } : null };
    }, t.ficha.marcha);
    let q = null; for (const c of pasos) { paso = c; if (await tiene()) continue; await pon(); q = await queHay(); if (await tiene() && (q.botones.length || q.mando)) break; await p.eval(c => { document.documentElement.classList.remove(c); dispatchEvent(new Event('resize')); }, c); q = null; await quieto(p); }
    if (!pide(q, 'ningún paso del apriete aguanta puesto a mano y deja algo que pulsar, y así la prueba no vale')) return;
    for (const [id, como] of q.botones) {
      await pon(); const a = await estado(p); if (!await pulsa(p, `[data-prueba="${id}"]`)) continue; await quieto(p, 200); const b = await estado(p); if (b.dialogo) { await p.tecla('Escape'); await quieto(p); continue; } if (!cambia(a, b)) continue;
      probadas++; pide(!await tiene(), `tras pulsar ${como}, la interfaz sigue apretada como la dejó la escena anterior`);
    }
    if (q.mando) {
      await p.eval(() => dispatchEvent(new Event('resize'))); await pon(); const { mando } = await queHay(); if (mando) {
        const lleva = p.arrastra(mando.a, mando.b, { queda: 1100 }); await espera(800); const cogido = await tiene(); await lleva; await quieto(p, 200); probadas++;
        pide(cogido, `la interfaz se afloja con el mando #${mando.id} todavía cogido`); pide(!await tiene(), `tras soltar el mando #${mando.id}, la interfaz sigue apretada`);
      }
    }
    const boton = t.ficha.marcha && t.ficha.marcha[0]; if (boton && await p.eval(b => { const M = window.__mira, e = M.q(b); return !!e && M.seVe(e) && !M.apagado(e); }, boton)) {
      const alterna = () => p.eval(b => window.__mira.q(b).click(), boton), corre = () => p.eval(() => !!window.__mira.anda()); if (await corre()) { await alterna(); await quieto(p, 200); }
      await pon(); await alterna(); const a = await estado(p); for (let i = 0; i < 20 && !cambia(a, await estado(p)); i++) await pasan(p, 200);      // con movimiento reducido, el tiempo va a saltos
      if (pide(await corre(), `con ${boton} el tiempo no echa a andar, y así la prueba no vale`)) { pide(await tiene(), 'la interfaz se afloja con el tiempo corriendo'); await alterna(); await quieto(p, 200); probadas++; pide(!await tiene(), 'tras parar el tiempo, la interfaz sigue apretada'); }
    }
    t.sinErrores('apriete', p, donde);
  })));
  if (hay) t.exige('apriete', probadas, 'en todas las salas', 'no hay nada que pulsar que cambie la escena');
}

/* Las de su ficha. Allí, `t` lleva `usa(tamaño, { hash, calma }, async p => …)` para una visita, `exige(cierto, 'qué se dice si
   no', p)`, los dos tamaños, MOVIL y MESA, y lo de manejar una visita: estado, quieto, pulsa y espera. */
const propias = t => Promise.all(Object.entries(t.ficha.propias).map(([que, f]) => f({
  idioma: t.idioma, MOVIL, MESA, estado, quieto, pulsa, espera, usa: (m, o, g) => usa(t, m, o, g), exige: (ok, dice, p) => t.exige('propias', ok, que, dice, p),
})));

/* ---------- pasarlas ---------- */
async function main(args) {
  const opcion = n => { const i = args.indexOf('--' + n); return i < 0 ? '' : args.splice(i, 2)[1] || ''; };
  const solo = (opcion('solo') || PRUEBAS.join()).split(','), idiomas = (opcion('idioma') || 'es,en').split(','), fotos = opcion('fotos'), parte = opcion('parte'), [ancho, alto] = opcion('movil').split('x').map(Number);
  let sitio = opcion('sitio'), temporal = ''; if (ancho && alto) Object.assign(MOVIL, { ancho, alto });
  const todas = args.length ? args : Object.keys(EXPOS).filter(id => !APARTE.includes(id)), raro = [...todas.filter(id => !EXPOS[id]), ...solo.filter(s => !PRUEBAS.includes(s))];
  if (raro.length) { console.log(`no conozco ${raro.join(', ')}. Exposiciones: ${Object.keys(EXPOS).join(' ')}. Pruebas: ${PRUEBAS.join(' ')}`); return 2; }
  const [cual, partes] = parte.split('/').map(Number), ids = parte ? todas.filter((_, i) => i % partes === cual - 1) : todas;
  if (!ids.length) { console.log(`--parte ${parte} no deja ninguna exposición: de siete partes, la segunda es 2/7`); return 2; }
  const t0 = Date.now(), avisa = s => console.log('  ' + s), nav = await abrir(), sinFicha = ids.filter(id => !fs.existsSync(archivoDe(id))); console.log('pruebas en el navegador:', nav.version);
  if (solo.includes('enlaces') && !idiomas.includes('es')) avisa('sin el español, de los enlaces de cada ficha no se mira qué se lee');
  if (sinFicha.length) avisa(`sin ficha, solo se prueba lo común: ${sinFicha.map(id => path.relative(RAIZ, archivoDe(id))).join(', ')}`);
  if (!sitio) {
    sitio = temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'escalario-sitio-')); const malas = await comoAlPublicar(sitio, avisa);
    if (malas.length) { for (const x of malas) console.log(`\n${x.que}\n${x.dice.slice(-1500)}`); await nav.cerrar(); fs.rmSync(temporal, { recursive: true, force: true }); return 1; }
  }
  const s = await servir(sitio), propios = enlacesDelSitio(sitio), cuentas = Object.fromEntries(ids.map(id => [id, {}])), malos = []; if (fotos) fs.mkdirSync(fotos, { recursive: true });

  /* A la vez, unas pocas visitas por procesador. Casi todo el tiempo se espera, pero con más de la cuenta una animación llega
     tarde y parece un fallo. */
  const TOPE = +process.env.TOPE || Math.max(6, os.cpus().length * 3), cola = []; let hay = 0;
  const turno = () => hay < TOPE ? Promise.resolve(hay++) : new Promise(si => cola.push(si)), libre = () => { const otra = cola.shift(); if (otra) otra(); else hay--; };

  /* un trabajo: una prueba, o las que se miran a la vez, de una exposición en un idioma */
  const haz = async ({ id, idioma, que, f, segundo }) => {
    const n = {}, mal = [], capturas = new Map(), ficha = fichaDe(id), t1 = Date.now();
    const t = {
      id, idioma, ficha, segundo, enlacesDelSitio: propios[id] || new Set(), url: (hash = '') => s.url + EXPOS[id].rutas[idioma] + (hash && '#' + hash),
      /* con `aviso`, en un navegador que está en otro idioma que la página */
      async abre(m, { calma = false, hash = '', semilla = AZAR, dia = HOY, letras = false, fijas = false, aviso = false } = {}) {
        await turno(); let p;
        try { p = await nav.pagina({ ...m, calma, idioma: aviso ? Object.keys(EXPOS[id].rutas).find(l => l !== idioma) : idioma, antes: { f: mirar, args: [semilla, dia, { ...ficha, letras, fijas }] } }); await p.ir(t.url(hash)); } catch (e) { if (p) await p.cerrar(); libre(); throw e; }
        const { cerrar } = p; p.cerrar = async () => { await Promise.allSettled(capturas.values()); await cerrar(); libre(); }; return p;
      },
      cuenta(k, cuantas = 1) { n[k] = (n[k] || 0) + cuantas; },
      mal(k, donde, dice, p) {
        const ya = mal.find(x => x.k === k && x.dice === dice); if (ya) { ya.mas++; return; } mal.push({ id, idioma, k, donde, dice, mas: 0 });
        const nombre = [id, idioma, k, donde].join(' ').normalize('NFD').replace(/[^a-z0-9]+/gi, '-').slice(0, 90) + '.png'; if (fotos && p && capturas.size < 6 && !capturas.has(nombre)) capturas.set(nombre, p.foto(path.join(fotos, nombre)));
      },
      exige(k, ok, donde, dice, p) { t.cuenta(k); if (!ok) t.mal(k, donde, dice, p); return !!ok; },
      sinErrores(k, p, donde) { t.exige(k, !p.errores.length, donde, p.errores.slice(0, 3).join('; ')); t.exige(k, !p.fuera.size, donde, 'pide algo de fuera: ' + [...p.fuera].slice(0, 3).join(', ')); },
    };
    try { await f(t, que); } catch (e) { t.mal(que[0], 'la prueba', 'no ha podido acabar: ' + e.message.split('\n')[0]); }
    if (process.env.TIEMPOS) avisa(`${id}, ${idioma}, ${que.join(' y ')}: ${((Date.now() - t1) / 1000).toFixed(1)} s` + (mal.length ? ', con ' + mal.length + ' problemas' : ''));
    return { n, mal };
  };
  /* los enlaces son los mismos en todos los idiomas: basta con uno, y mejor el de las fichas */
  const deEnlaces = idiomas.includes('es') ? 'es' : idiomas[0];
  const trabajos = ids.flatMap(id => idiomas.flatMap((idioma, i) => {
    const vistas = VISTAS.filter(k => solo.includes(k)), uno = (k, f) => solo.includes(k) && { id, idioma, que: [k], f, segundo: i > 0 };
    return [vistas.length && { id, idioma, que: vistas, f: paseo }, uno('tactil', cabecera), elDeSiempre() && uno('cabe', (t, que) => paseo(t, que, ESTRECHO)), uno('cabe', alAzar), uno('voz', voz), uno('pista', pistaTapa), uno('entrada', entrada), uno('propias', propias), ...(idioma === deEnlaces ? [uno('enlaces', enlaces), uno('recorrido', recorrido), uno('pista', pista), uno('apriete', apriete)] : [])].filter(Boolean);
  }));
  const linea = m => `${m.idioma}, ${m.k}, ${m.donde}: ${m.dice}` + (m.mas ? ` (y en ${m.mas} vista${m.mas > 1 ? 's' : ''} más)` : ''), deUna = id => malos.filter(m => m.id === id).sort((a, b) => idiomas.indexOf(a.idioma) - idiomas.indexOf(b.idioma) || PRUEBAS.indexOf(a.k) - PRUEBAS.indexOf(b.k));
  const saldo = n => n ? 'PROBLEMAS: ' + n : 'sin problemas', quedan = Object.fromEntries(ids.map(id => [id, trabajos.filter(j => j.id === id).length])), repite = [];
  /* cada exposición se cuenta en cuanto acaba */
  const apunta = (j, r) => {
    const { id } = j, n = cuentas[id]; for (const k in r.n) n[k] = (n[k] || 0) + r.n[k]; malos.push(...r.mal); if (--quedan[id]) return;
    console.log(`${id}: ${PRUEBAS.filter(k => n[k]).map(k => `${k}, ${n[k]}`).join('; ')}; ${saldo(deUna(id).length)}`); for (const m of deUna(id)) console.log('    ' + linea(m));
  };
  await Promise.all(trabajos.map(async j => { const r = await haz(j); if (r.mal.length) repite.push([j, r.mal]); else apunta(j, r); }));
  /* lo que falla se repite una vez, con el navegador ya tranquilo */
  await enParalelo(repite, 2, async ([j, antes]) => { const r = await haz(j); if (!r.mal.length) avisa(`falló a la primera y no a la segunda: ${j.id}, ${linea(antes[0])}`); apunta(j, r); });

  if (nav.sinTipos) avisa('alguna tipografía no ha llegado: lo que ocupan los textos se ha medido con la del sistema');
  console.log(`${ids.length} exposiciones${parte && ` (parte ${parte})`}, ${idiomas.join(' y ')}, en ${Math.round((Date.now() - t0) / 1000)} s: ${saldo(malos.length)}`);
  /* en GitHub, una tabla en la página de la ejecución */
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `| Exposición | ${PRUEBAS.join(' | ')} | |`, `|---|${PRUEBAS.map(() => '--:|').join('')}---|`,
    ...ids.map(id => `| ${id} | ${PRUEBAS.map(k => cuentas[id][k] || '').join(' | ')} | ${deUna(id).length ? '❌ ' + deUna(id).length : '✅'} |`),
    '', ...ids.flatMap(deUna).map(m => `- **${m.id}**, ${linea(m).replace(/[<>|]/g, ' ')}`), '',
  ].join('\n'));
  await nav.cerrar(); s.cerrar(); if (temporal) fs.rmSync(temporal, { recursive: true, force: true });
  return malos.length ? 1 : 0;
}

if (require.main === module) main(process.argv.slice(2)).then(c => process.exit(c), e => { console.error(e); process.exit(1); });
module.exports = { FICHA, PRUEBAS, APARTE };
