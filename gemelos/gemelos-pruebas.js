/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El gemelo que vuelve más joven». El formato, en su FICHA.
   Uso: node base/base-pruebas.js gemelos */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, sus mandos y sus opciones, si los relojes están parados, la lectura, lo que haya abierto encima y lo guardado
   para otra visita. Y lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura'), en = s => M.q(s + ' [aria-pressed=true]').dataset.v;
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, vel: M.T(M.q('#r-vel').getAttribute('aria-valuetext') || ''), v: M.q('#r-v').value, d: M.q('#r-d').value, mandos: ['#r-vel', '#r-v', '#r-d'].map(s => M.q(s).value).join(' y '), desde: en('#s-desde'), capa: en('#s-capa'), parado: M.q('#b-pausa').classList.contains('parado'),
    lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('gemelos:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* los rótulos del último fotograma del dibujo, con la caja de cada uno; el dibujo se pinta otra vez como si cambiara la ventana */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C; let l = [];
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); };
  C.fillText = function (s, x, y) { if (this.canvas.id === 'scene') { const m = this.measureText(s); l.push({ s: M.T(s), l: x - m.actualBoundingBoxLeft, r: x + m.actualBoundingBoxRight, t: y - m.actualBoundingBoxAscent, b: y + m.actualBoundingBoxDescent }); } return fillText.apply(this, arguments); };
  dispatchEvent(new Event('resize')); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); Object.assign(C, { fillText, clearRect }); return l;
});
const pisa = (a, b, x = 1) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > x && Math.min(a.b, b.b) - Math.max(a.t, b.t) > x;
const tics = async p => (await rotulos(p)).map(x => x.s).filter(s => /^\d.* tic/.test(s)).join(' y ');
const frases = s => (s.match(/.+?\.(?= |$)/g) || []).map(x => x.trim());
/* un sitio de la gráfica de la sala 1, en partes del ancho y del alto del hueco que deja la interfaz: en las anchas está a la derecha; en las altas, abajo */
const enGrafica = (p, x, y) => p.eval((x, y) => { const a = window.__mira.q('.arriba').getBoundingClientRect().bottom, b = window.__mira.q('#dock').getBoundingClientRect().top; return innerWidth > innerHeight ? [innerWidth * (.55 + .4 * x), a + (b - a) * y] : [innerWidth * (.25 + .7 * x), a + (b - a) * (.55 + .35 * y)]; }, x, y);

module.exports = {
  salas: { luz: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { luz: { es: 370, en: 355 }, viaje: { es: 270, en: 255 } },
  enlaces: {
    'luz&vel=gps': 'Satélite GPS: su reloj atrasa 7,21 microsegundos al día',
    'luz&w=-3.25': 'atrasa 48,6 segundos al día',
    'viaje&v=0.6&d=8&desde=ida&capa=ahora': 'En casa pasan 26,7 años y a bordo, 21,3 años',
    'iones-de-litio': 'Iones de litio: cada segundo de su reloj dura 1,06 segundos',
  },
  vuelve: true,
  propias: {
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera, con lo que no quepa, y una vez: la de antes se borra en el acto, la nueva se dice
       cuando el cambio se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada; y mientras se arrastra, tampoco: al
       soltar, dónde se ha quedado. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'luz&vel=litio', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con una velocidad con nombre', clic, '#velocidades [data-v="optico"]'], ['con el mando de la velocidad', mando, '#r-vel', 500], ['con la flecha', tecla, 'ArrowRight'], ['con la pestaña de la sala 2', clic, '#t-viaje'], ['con la velocidad de la nave', mando, '#r-v', .6], ['con otra estrella', mando, '#r-d', 8], ['desde la nave', clic, '#s-desde [data-v="ida"]'], ['con el ahora', clic, '#s-capa [data-v="ahora"]'], ['con la tecla c', tecla, 'c'], ['con el espacio', tecla, ' '], ['con la tecla 1', tecla, '1'], ['con un enlace', pon, 'viaje&capa=ahora']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p), oidas = frases(dice), escritas = frases(sinVer); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice.startsWith(frases(lee).slice(0, 3).join(' ')) && frases(lee).every(x => oidas.includes(x)) && oidas.every(x => escritas.includes(x)) && escritas.length - oidas.length < 2, `${que} se lee «${lee}», se oye «${dice}» y se encuentra «${sinVer}»`, p);      /* todo menos lo que solo dice el dibujo */
        }
        const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), t0 = performance.now(), va = () => (performance.now() - t0) / 1000; while (voz.textContent && va() < 12) await new Promise(z => setTimeout(z, 50)); return Math.round(va() * 10) / 10; }); t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
      }),
      t.usa(t.MESA, { hash: 'luz' }, async p => {
        await t.quieto(p, 900, 8000); const r = p.eval(async () => { const M = window.__mira, voz = M.q('#live'), l = new Set(), lee = () => M.T(M.q('#lectura').textContent); let suelta = 0; addEventListener('mouseup', () => { suelta = performance.now(); }, { capture: true, once: true }); for (const t0 = performance.now(); !voz.textContent && (suelta ? performance.now() - suelta < 10000 : performance.now() - t0 < 45000);) { l.add(lee()); await new Promise(requestAnimationFrame); } return { pasan: l.size, cogido: !suelta, dice: M.T(voz.textContent), lee: lee() }; });
        await p.arrastra(await enGrafica(p, .1, .7), await enGrafica(p, .6, .7), { pasos: 30, queda: 900 }); const { pasan, cogido, dice, lee } = await r; t.exige(pasan > 9 && !cogido && dice && dice === lee, `al arrastrar la gráfica pasan ${pasan} lecturas, y lo primero que se oye${cogido ? ', antes de soltarla,' : ''} es «${dice.slice(0, 90)}», con «${lee.slice(0, 90)}» a la vista`, p);
      }),
    ]),
    /* Quien recorre la página sin verla encuentra cada frase una sola vez, y con ellas lo que solo dice el dibujo. Las mismas en cualquier pantalla:
       también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['luz', 'luz&vel=optico', 'luz&vel=gps', 'luz&vel=muon', 'luz&vel=anillo', 'luz&vel=lhc', 'luz&w=-3.25', 'viaje', 'viaje&desde=ida', 'viaje&desde=vuelta&capa=luz', 'viaje&v=0.6&d=8&capa=ahora'];
      const lee = (m, i) => t.usa(m, { calma: true }, async p => {
        const l = [], dibujado = []; await t.quieto(p, 300);
        for (const h of van) { await ir(t, p, h); const { sinVer } = await ve(p); l.push(['#' + h, sinVer]); if (!i) dibujado.push([h, (await rotulos(p)).map(x => x.s).filter(s => !/^\+|^c$|^1( 000)? k?m\/s$| tic/.test(s)), sinVer]); }      /* sin las escalas de la gráfica ni la cuenta de los relojes, que no para */
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 10; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 9) await p.eval(clic, '#c-next'); } return { l, dibujado };
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(480, 320)], [mesa, ...otras] = await Promise.all(tamanos.map(lee)), cifras = s => s.match(/\d+(?:[ .,]\d+)*/g) || [];
      for (const [h, l, s] of mesa.dibujado) { const hay = cifras(s), faltan = l.flatMap(cifras).filter(c => !hay.includes(c)), puntos = !h.startsWith('viaje') || l.some(x => /(un punto|one dot) .*/.test(x) && s.includes(/(un punto|one dot) .*/.exec(x)[0])); t.exige(l.length > 4 && l.some(x => /\d/.test(x)) && !faltan.length && puntos, `en #${h}, de lo que dicen los rótulos (${l.join(' / ')}) no se encuentra ${faltan.join(', ') || 'cada cuánto va un punto'}: «${s}»`); }
      for (const [donde, s] of mesa.l) { const f = frases(s), dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(f.length > 3 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      const orden = s => frases(s).sort().join(' '); otras.forEach(({ l }, i) => l.forEach(([donde, s], j) => t.exige(orden(s) === orden(mesa.l[j][1]), `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s}», y en una pantalla grande, «${mesa.l[j][1]}»`)));
    },
    /* La cifra de la lectura no va nunca sola: detrás, si está calculada o si, a esa velocidad, además se ha medido. Donde no cabe entera, la lectura se
       acorta, pero no se corta ni se queda en blanco, en todo el mando y con todas las opciones; ni se queda sin eso. Se mira sin movimiento reducido,
       que tiene dos botones menos y le deja más sitio. */
    'cada cifra dice si está medida': t => Promise.all([t.MESA, t.MOVIL, dedo(360, 640), dedo(320, 568), dedo(844, 390), dedo(568, 320), dedo(480, 320)].map(m => t.usa(m, { hash: 'luz' }, async p => {
      await t.quieto(p, 300); const [n, medidas, mal] = await p.eval(async () => {
        const M = window.__mira, e = M.q('#lectura'), z = M.q('#lec-z'), mal = [], medidas = [], van = VELOCIDADES.map(o => 'luz&vel=' + o.id); for (let w = -16; w <= 4; w += .5) van.push('luz&w=' + w);
        for (const v of ['', '&v=0.1&d=20', '&v=0.99&d=11']) for (const desde of DESDE) for (const capa of CAPAS) van.push(`viaje${v}&desde=${desde}&capa=${capa}`);
        for (const h of van) {
          await new Promise(ya => { addEventListener('hashchange', () => ya(), { once: true }); location.hash = h + '&x=' + van.indexOf(h); }); await new Promise(requestAnimationFrame);
          const dice = M.T(z.textContent), cabe = e.scrollHeight <= e.clientHeight + 1 && [...z.getClientRects()].some(c => c.bottom <= e.getBoundingClientRect().bottom + 1); if (dice === T.ui['lec.medido']) medidas.push(h); else if (dice !== T.ui['lec.calculado']) mal.push(`#${h} «${M.T(e.textContent).slice(0, 80)}»`);
          if (!/\d/.test(M.q('#lec-t').textContent) || !cabe) mal.push(`#${h} no cabe o está en blanco`);
        } return [van.length, medidas.join(', '), mal];
      });
      t.exige(n > 75 && !mal.length, `a ${m.ancho} × ${m.alto}, de ${n} escenas, la lectura no cabe o no dice si su cifra está medida en ${mal.length}: ${mal.slice(0, 4).join('; ')}`, p); t.exige(medidas === 'luz&vel=optico, luz&vel=litio, luz&vel=anillo', `a ${m.ancho} × ${m.alto} da por medidas ${medidas}`, p);
    }))),
    /* La dirección dice lo que se ve: el nombre de una sala la abre, y el de una velocidad, su sala con ella; lo que se sale de su mando va al extremo; lo
       que no existe y lo de la otra sala no cuentan, y lo que falta es lo de siempre, no lo que hubiera. Nada de eso cambia lo guardado, que es lo de
       las dos salas: al recargar, al volver atrás y al volver sin enlace, las dos están como se dejaron. Un enlace nuevo cierra la ventana o el
       recorrido, que hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'viaje&v=0.6&d=8&desde=ida&capa=ahora', van = {
        ritmo: '', constructor: '', '%E0%A4%A': '', '&v=0.5': '', casa: '', LUZ: 'luz', 'El reloj de luz': 'luz', 'out-and-back': 'viaje', gps: 'luz&vel=gps', 'Satélite GPS': 'luz&vel=gps', 'lithium-ion': 'luz&vel=litio', 'la nave': 'luz',
        'luz&vel=iones-de-litio': 'luz&vel=litio', 'luz&vel=constructor': 'luz', 'luz&vel=inventado&w=99': 'luz&w=4', 'luz&w=-99': 'luz&w=-16', 'luz&w=abc': 'luz', 'luz&vel=gps&v=0.5&desde=vuelta': 'luz&vel=gps',
        'viaje&vel=gps': 'viaje', 'viaje&v=9&d=999&desde=luna&capa=nada': 'viaje&v=0.99&d=20', 'viaje&v=0.123456': 'viaje&v=0.12', 'viaje&d=0&v=-1': 'viaje&v=0.1&d=1', 'viaje&v=1e-1&desde=constructor': 'viaje', 'viaje&v=0.8': 'viaje', 'viaje&capa=luz&desde=vuelta': 'viaje&desde=vuelta&capa=luz',
      };
      const VEL = { undefined: '0,8 c', gps: '3,87 km/s', litio: '0,338 c' }, W = { 4: '1,5 m/s menos que la luz', '-16': '4,24 m/s' };
      const pide = (r, debe, donde, p) => {
        const [sala, ...x] = debe.split('&'), q = Object.fromEntries(x.map(y => y.split('='))), bien = r.sala === sala && (sala === 'luz' ? r.vel === (W[q.w] || VEL[q.vel]) : [r.v, r.d, r.desde, r.capa].join() === [q.v || '0.8', q.d || '4', q.desde || 'casa', q.capa || 'marcas'].join());
        t.exige(r.hash === debe && bien, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${r.sala === 'luz' ? r.vel : [r.v, r.d, r.desde, r.capa].join(', ')}; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['ritmo', '%E0%A4%A', 'Satélite GPS', 'lithium-ion', 'luz&vel=iones-de-litio', 'luz&vel=inventado&w=99', 'viaje&vel=gps', 'viaje&v=9&d=999&desde=luna&capa=nada'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'luz', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, otra] of [['viaje&vel=gps', 'luz'], ['luz&v=0.6&d=8&desde=ida&capa=ahora', 'viaje']]) { await ir(t, p, hash); await t.pulsa(p, '#t-' + otra); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === otra, `tras #${hash}, al pasar a la otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p); }
        /* lo de las dos no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        await ir(t, p, habia); await t.pulsa(p, '#t-luz'); await p.eval(mando, '#r-vel', 500); await t.quieto(p, 700); const { hash: suyo } = await ve(p); t.exige(/^luz&w=-6(\.0\d+)?$/.test(suyo), `con el mando a la mitad se ve #${suyo}`, p);
        const estan = async como => { for (const [sala, debe] of [['viaje', habia], ['luz', suyo]]) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `${como}, en #t-${sala} se ve #${r.hash}, y había #${debe}`, p); } };
        await p.recarga(); await t.quieto(p, 300); let r = await ve(p); t.exige(r.hash === suyo, `al recargar se ve #${r.hash}`, p); await estan('al recargar');
        await ir(t, p, 'viaje&v=0.3'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo, `al volver atrás se ve #${r.hash}`, p); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#ritmo')); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo, `al llegar con #ritmo, con ${r.guardado} guardado, se ve #${r.hash}`, p);
        /* y un cambio en la otra sala, con tres teclas que se pulsan antes de soltar la primera, tampoco */
        await p.eval(() => { for (const key of ['2', 'c', '1']) document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); }); await t.quieto(p, 700); r = await ve(p); t.exige(r.hash === suyo && /capa=luz/.test(r.guardado), `una opción elegida deprisa en la otra sala no se guarda: se ve #${r.hash} y hay ${r.guardado}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'luz&vel=gps'); r = await ve(p); t.exige(r.hash === 'luz&vel=gps' && r.vel === VEL.gps && !r.abierto, `con ${sel} pulsado, al ir a #luz&vel=gps se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* La dirección se escribe en cuanto acaba el gesto: quien copia el enlace o recarga nada más soltar se lleva lo que ve. Mientras se arrastra, solo de
       vez en cuando, que un navegador limita cuántas veces se puede. */
    'la dirección, al soltar': async t => {
      if (t.idioma !== 'es') return;
      const cuenta = p => p.eval(() => { const { replaceState } = history; window.__n = []; history.replaceState = function (...a) { window.__n.push(performance.now()); return replaceState.apply(this, a); }; }), ya = p => p.eval(() => [location.hash.slice(1), (window.__n || []).map((x, i, l) => i ? Math.round(x - l[i - 1]) : 0)]);
      await Promise.all([...[t.MESA, t.MOVIL].flatMap(m => [['luz', p => Promise.all([enGrafica(p, .1, .6), enGrafica(p, .6, .6)])], ['viaje', p => p.eval(() => { const q = document.querySelector('#r-v').getBoundingClientRect(), y = q.top + q.height / 2; return [[q.left + q.width * .79, y], [q.left + q.width * .3, y]]; })]].map(([sala, donde]) => t.usa(m, { hash: sala, calma: true }, async p => {
        await t.quieto(p, 700, 8000); await cuenta(p); const [a, b] = await donde(p); await p.arrastra(a, b, { pasos: 70, queda: 60 }); const [hash, n] = await ya(p); await t.quieto(p, 900); const [luego] = await ya(p), { lee } = await ve(p), otra = await t.usa(m, { hash, calma: true }, async q => { await t.quieto(q, 300); return (await ve(q)).lee; });
        t.exige(hash === luego && hash !== sala && n.length > 1 && n.slice(1, -1).every(ms => ms > 400), `a ${m.ancho} × ${m.alto}, en #${sala}, al soltar la dirección es #${hash}, y un segundo después, #${luego}; se ha escrito ${n.length} veces, separadas ${n.slice(1).join(', ')} ms`, p);      /* la última es la de soltar */
        t.exige(otra === lee, `a ${m.ancho} × ${m.alto}, #${hash} abre «${otra.slice(0, 120)}», y se veía «${lee.slice(0, 120)}»`, p);
      }))), t.usa(t.MESA, { hash: 'viaje', calma: true }, async p => {
        await t.quieto(p, 700, 8000); await p.tecla('c'); let [hash] = await ya(p); t.exige(hash === 'viaje&capa=ahora', `nada más pulsar la tecla c, la dirección es #${hash}`, p); await t.pulsa(p, '#t-luz'); await p.eval(clic, '#velocidades [data-v="iss"]'); [hash] = await ya(p); t.exige(hash === 'luz&vel=iss', `nada más pulsar una velocidad, la dirección es #${hash}`, p);
        await p.eval(clic, '#velocidades [data-v="gps"]'); await p.recarga(); await t.quieto(p, 300); const r = await ve(p); t.exige(r.hash === 'luz&vel=gps' && /^viaje|vel=gps/.test(r.guardado), `al recargar en el acto se ve #${r.hash}`, p);
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las dos salas, se cierre como se cierre: también la pausa y la cuenta de los relojes; y
       mientras dura, lo guardado para otra visita no cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), enlace = 'viaje&v=0.3', de = { luz: 'luz&vel=iss', viaje: 'viaje&v=0.6&d=8&desde=ida&capa=ahora', '': enlace }, todo = 'luz&vel=iss&v=0.6&d=8&desde=ida&capa=ahora';
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'luz'], ['con Escape', p => p.tecla('Escape'), 4, 'luz'], ['con su botón', p => t.pulsa(p, '#b-tour'), 6, 'luz'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 9, 'luz'], ['con otra pestaña', p => t.pulsa(p, '#t-viaje'), 3, 'viaje', grande], ['con una tecla', p => p.tecla('2'), 7, 'viaje'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-luz'), 2, 'luz', grande], ['con un enlace', p => ir(t, p, enlace), 5, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.viaje, calma: true }, async p => {
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-luz'); await p.eval(clic, '#velocidades [data-v="iss"]'); await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de.luz && a.guardado === todo, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'luz' || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p);
        if (sala) t.exige(c.mandos === a.mandos, `al cerrarlo ${como} los mandos están en ${c.mandos}, y estaban en ${a.mandos}`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === todo, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!sala) return;
        for (const s of ['viaje', 'luz']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await Promise.all([t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.sala === 'viaje' && b.guardado === null, `en una primera visita, en la séptima parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'luz' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(() => { for (const key of ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'r']) document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); }); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'luz&vel=iss', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
        /* la parada 6 tiene la misma dirección que lo que se estaba viendo, pero no lo mismo en la otra sala: al recargar después de cerrarlo tampoco se pierde */
        await p.tecla('Escape'); await t.pulsa(p, '#t-viaje'); await t.quieto(p, 700); const a = await ve(p); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 5; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const z = await ve(p); t.exige(z.abierto && z.hash === a.hash && a.hash === 'viaje', `en la sexta parada se ve #${z.hash}, y antes #${a.hash}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); await p.recarga(); await t.quieto(p, 300); await t.pulsa(p, '#t-luz'); await t.quieto(p, 700); const y = await ve(p); t.exige(y.hash === 'luz&vel=iss', `cerrado el recorrido y recargada, la otra sala es #${y.hash}`, p);
      }), t.usa(t.MESA, {}, async p => {
        await t.espera(2700); await t.pulsa(p, '#b-pausa'); const a = await tics(p); t.exige(/^[2-9]/.test(a), `a los tres segundos los relojes marcan ${a}`, p); await t.pulsa(p, '#b-tour'); await t.espera(1500); const b = await ve(p), c = await tics(p); t.exige(!b.parado && c !== a, `en el recorrido los relojes siguen parados, en ${c}`, p);
        await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.espera(300); await p.tecla('Escape'); await t.quieto(p, 300); const d = await ve(p), e = await tics(p); t.exige(d.parado && e === a, `al cerrarlo los relojes, que estaban parados en ${a}, están ${d.parado ? 'parados' : 'en marcha'} en ${e}`, p);
      })]);
    },
    /* El botón dice lo que hace: «Pausa» con los relojes en marcha y, parados, «Seguir», con otro icono, sin cambiar de ancho y sin quedarse hundido. */
    'el botón de la pausa': t => Promise.all([[t.MESA, true], [t.MOVIL, true], [dedo(360, 640), false], [dedo(844, 390), true], [dedo(740, 360), false]].map(([m, dice]) => t.usa(m, {}, async p => {
      const mira = () => p.eval(() => { const M = window.__mira, b = M.q('#b-pausa'), hay = s => M.qq(s, b).filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible'); return { pone: hay('span b').map(e => M.T(e.textContent)).join(' '), icono: hay('svg').map(e => e.getAttribute('class')).join(' '), hundido: b.getAttribute('aria-pressed'), avisa: M.T(b.title), ancho: b.getBoundingClientRect().width }; });
      const [para, corre] = { es: [['Pausa', 'Parar los relojes (espacio)'], ['Seguir', 'Dejar que los relojes sigan (espacio)']], en: [['Pause', 'Stop the clocks (space)'], ['Play', 'Let the clocks run again (space)']] }[t.idioma], en = `a ${m.ancho} × ${m.alto}`;
      const vale = (r, [pone, avisa], icono) => r.pone === (dice ? pone : '') && r.avisa === avisa && r.icono === icono && r.hundido === null, di = r => `pone «${r.pone}», dibuja ${r.icono}, avisa «${r.avisa}» y está ${r.hundido === null ? 'suelto' : 'hundido: ' + r.hundido}`;
      await t.espera(1500); const a = await mira(), x = await tics(p); await t.pulsa(p, '#b-pausa'); const b = await mira(), y = await tics(p); await t.espera(1500); const z = await tics(p); await t.pulsa(p, '#b-pausa'); const c = await mira(); await t.espera(1500); const w = await tics(p);
      t.exige(vale(a, para, 'i-para') && vale(c, para, 'i-para'), `${en}, en marcha, ${di(a)}; y al volver a ponerlos en marcha, ${di(c)}`, p); t.exige(vale(b, corre, 'i-corre') && Math.abs(a.ancho - b.ancho) < .5, `${en}, parados, ${di(b)}, y el botón pasa de ${a.ancho} a ${b.ancho} px`, p); t.exige(x && y === z && w !== z, `${en}, los relojes van de ${y} a ${z} parados, y a ${w} en marcha`, p);
    }))),
    /* La pista es para quien llega por primera vez: ni con un enlace, ni al volver a donde se dejó, ni después de haberle hecho caso. Y no tapa nada: ni
       un rótulo, ni la curva, ni un mando. En la gráfica, además, ningún nombre pisa a otro ni queda tachado por la línea de la velocidad de la luz ni
       por la de la fórmula de los satélites, que es la única naranja. */
    'la pista, sin tapar nada': t => Promise.all([...[t.MESA, t.MOVIL].map(async m => {
      const hay = p => p.eval(() => { const h = document.getElementById('hint'); return h && !h.classList.contains('off') ? window.__mira.T(h.textContent) : ''; });
      await Promise.all(['luz', 'luz&vel=gps', 'viaje', 'ritmo'].map(hash => t.usa(m, { hash, calma: true }, async p => { await t.quieto(p, 300); const s = await hay(p); t.exige(!s, `con #${hash} sale «${s}»`, p); })));
      await t.usa(m, {}, async p => {      /* con los relojes en marcha hay dos botones más, y la gráfica es más baja */
        await t.quieto(p, 300); t.exige(await hay(p), `a ${m.ancho} × ${m.alto}, en la primera visita no sale`, p); await p.arrastra(await enGrafica(p, .3, .6), await enGrafica(p, .6, .6)); await t.quieto(p, 900); const s = await hay(p); t.exige(!s, `después de arrastrar la gráfica sigue «${s}»`, p);
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); const r = await ve(p), z = await hay(p); t.exige(r.hash !== 'luz' && !z, `al volver se ve #${r.hash}, y sale «${z}»`, p);
      });
    }), ...[t.MESA, raton(1920, 1000), raton(1024, 768), t.MOVIL, dedo(360, 640), dedo(390, 844), dedo(412, 915), dedo(768, 1024), dedo(844, 390), dedo(740, 360)].map(m => t.usa(m, { calma: true }, async p => {
      await t.quieto(p, 300); const en = `a ${m.ancho} × ${m.alto}`;
      const mira = async donde => {
        const l = await rotulos(p), [nombres, h, mandos, limites] = await p.eval(() => { const M = window.__mira, caja = e => { const q = e.getBoundingClientRect(); return { s: M.T(e.textContent) || e.id, l: q.left, r: q.right, t: q.top, b: q.bottom }; }, h = document.getElementById('hint'); return [[...Object.values(T.velocidades), ...['cv.c', 'cv.exacta', 'cv.aprox'].map(k => T.ui[k])].map(M.T), h && !h.classList.contains('off') ? caja(h) : null, M.qq('button,input,output,a,#lectura').filter(e => e.getClientRects().length).map(caja), [M.q('.arriba').getBoundingClientRect().bottom, M.q('#dock').getBoundingClientRect().top]]; });
        const c = l.find(x => x.s === 'c'), yc = (c.t + c.b) / 2, son = l.filter(x => nombres.includes(x.s)), mal = [...son.filter(x => x.t < yc - 1 && x.b > yc + 1 && x.r > c.r).map(x => `«${x.s}» está tachado`), ...son.flatMap((x, i) => son.slice(i + 1).filter(y => pisa(x, y)).map(y => `«${x.s}» y «${y.s}» se pisan`))];
        mal.push(...await p.eval(son => { const c = window.__mira.q('#scene'), k = c.width / innerWidth, x = c.getContext('2d'); return son.filter(a => { const d = x.getImageData(a.l * k, a.t * k, (a.r - a.l) * k, (a.b - a.t) * k).data; for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 3] > 150 && d[i + 1] / d[i] > .5 && d[i + 1] / d[i] < .7 && d[i + 2] / d[i] < .5) return a.s !== T.ui['cv.aprox']; return false; }).map(a => `la línea naranja cruza «${a.s}»`); }, son));
        t.exige(!mal.length, `${en}, ${donde}, ${mal.slice(0, 3).join('; ')}`, p); if (!h) return;
        const tapa = [...l.filter(x => pisa(x, h, 0)), ...mandos.filter(x => pisa(x, h, 0))].map(x => `«${x.s}»`); t.exige(!tapa.length && h.t > limites[0] && h.b < limites[1] && h.r < m.ancho, `${en}, la pista tapa ${tapa.join(', ') || 'el borde del dibujo'}`, p);
        /* la curva es blanca y opaca, y no hay nada más así debajo de ella */
        const blancos = await p.eval(h => { const c = window.__mira.q('#scene'), k = c.width / innerWidth, d = c.getContext('2d').getImageData(h.l * k, h.t * k, (h.r - h.l) * k, (h.b - h.t) * k).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 1], d[i + 2]) > 200 && d[i + 3] > 150) n++; return n; }, h); t.exige(!blancos, `${en}, la pista tapa la curva: ${blancos} puntos`, p);
      };
      await mira('al abrir'); for (const id of await p.eval(() => VELOCIDADES.map(o => o.id))) { await ir(t, p, 'luz&vel=' + id); await mira('con #luz&vel=' + id); }
    }))]),
    /* En la sala 2 los rótulos se mueven con el punto de vista, y cada uno busca su sitio: ninguno pisa a otro ni se sale del dibujo. */
    'los rótulos del viaje no se pisan': t => Promise.all([t.MESA, raton(1280, 640), t.MOVIL, dedo(390, 844), dedo(375, 667), dedo(768, 1024), dedo(844, 390), dedo(640, 300)].map(m => t.usa(m, { hash: 'viaje', calma: true }, async p => {
      await t.quieto(p, 300); const [luz, arriba, pie] = await p.eval(() => [T.ui['cv.luz'], document.querySelector('.arriba').getBoundingClientRect().bottom, document.querySelector('#dock').getBoundingClientRect().top]); let hay = 0;
      for (const x of ['', '&desde=ida', '&desde=vuelta', '&capa=ahora', '&capa=luz', '&desde=ida&capa=ahora', '&desde=vuelta&capa=luz', '&v=0.1&d=20', '&v=0.99&d=1', '&v=0.6&d=8&desde=ida']) {
        await ir(t, p, 'viaje' + x); const l = await rotulos(p), en = `a ${m.ancho} × ${m.alto}, en #viaje${x},`, mal = [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...l.filter(a => a.l < 0 || a.r > m.ancho || a.t < arriba - 1 || a.b > pie + 30).map(a => `«${a.s}» se sale`)]; hay += l.some(a => a.s === luz);
        t.exige(l.length > 2 && !mal.length, `${en} ${mal.slice(0, 3).join('; ') || 'solo hay ' + l.map(a => a.s).join(', ')}`, p);
      }
      t.exige(hay > 6, `a ${m.ancho} × ${m.alto}, el rayo de luz solo lleva su nombre en ${hay} de diez escenas`, p);
    }))),
    /* La ayuda acaba con un enlace a «Qué verían hoy de nosotros», que enlaza con esta desde la suya. Es un enlace de verdad (la página reescribe
       el texto de los párrafos de la ayuda, y con él se lo llevaría), lleva el nombre que la otra exposición se da en este idioma y la abre en
       ese idioma, en su escena de partida. */
    'la ayuda enlaza con «Qué verían hoy de nosotros»': t => Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { calma: true }, async p => {
      await t.quieto(p, 300); await t.pulsa(p, '#b-help'); await t.quieto(p, 200);
      const de = await p.eval(() => { const M = window.__mira, d = M.q('#d-help'), l = M.qq('p.lee a', d), a = l[0]; if (a) a.scrollIntoView({ block: 'center' }); const r = a ? a.getBoundingClientRect() : null, c = d.getBoundingClientRect();
        return { abierta: d.open, cuantos: l.length, sale: !!a && M.seVe(a) && r.top >= c.top && r.bottom <= c.bottom, dice: a ? M.T(a.innerText) : '', va: a ? a.href : '', parrafo: a ? M.T(a.closest('p').innerText) : '', ultimo: !!a && a.closest('p').nextElementSibling === M.q('#d-help .errores') }; });
      const en = ` a ${m.ancho} × ${m.alto}`;
      t.exige(de.abierta && de.cuantos === 1 && de.sale && de.dice.length > 8, `la ayuda no lleva un enlace a la otra exposición${en}: ${de.cuantos} enlaces, «${de.dice}»`, p); if (!de.va) return;
      t.exige(de.parrafo.endsWith(': ' + de.dice + '.') && de.ultimo, `el enlace no cierra su párrafo, o no es lo último de la ayuda antes del aviso de errores${en}: «${de.parrafo.slice(-120)}»`, p);
      await p.ir(de.va); await t.quieto(p, 650, 6000);
      const alli = await p.eval(() => ({ hash: location.hash, lang: document.documentElement.lang, sala: !!window.__mira.q('#t-luz'), titulo: typeof T === 'object' && T.ui ? window.__mira.T(T.ui.titulo) : '', lee: window.__mira.T(window.__mira.q('#lectura') ? window.__mira.q('#lectura').innerText : '') }));
      t.exige(alli.sala && alli.lang === t.idioma && !alli.hash && alli.lee.length > 20, `el enlace «${de.dice}» lleva a ${de.va}, que queda en «${alli.hash}», en «${alli.lang}»${en}`, p);
      t.exige(alli.titulo === de.dice, `el enlace se llama «${de.dice}» y la exposición a la que lleva, «${alli.titulo}»${en}`, p);
    }))),
  },
};
