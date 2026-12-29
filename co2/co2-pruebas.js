/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Cuánto tarda en irse el CO₂». El formato, en su FICHA.
   Uso: node base/base-pruebas.js co2 */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, lo elegido en ella, la lectura, lo que haya abierto encima y lo guardado para otra visita. Y lo que encuentra
   quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e && e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura'), puesta = s => M.qq(s + ' [aria-pressed=true]').map(e => e.dataset.v).join(), encendido = s => M.q(s).getAttribute('aria-pressed') === 'true';
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, tiempo: M.T(M.q('#r-t').getAttribute('aria-valuetext')), suelta: puesta('#cantidades'), tuyos: encendido('#b-tu'), bomba: encendido('#b-bo'), aire: M.q('#r-p').value, conNombre: puesta('#aires'), modo: puesta('#modos'),
    lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('co2:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* el último fotograma del dibujo: los rótulos, con la caja de cada uno, y los granos, por puñados del mismo color. Se pinta otra vez moviendo el mando a
   donde ya estaba, que lleva cada grano a su casilla, o midiendo de nuevo la ventana, que lo pinta como estuviera */
const dibujo = (p, midiendo = false) => p.eval(async midiendo => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect, beginPath, arc, fill, stroke } = C, mando = M.qq('#r-t,#r-p').find(e => e.getClientRects().length); let l = [], granos = [], ruta = [];
  const cierra = (f, color) => function (...a) { if (ruta.length > 1) granos.push({ color: this[color], hueco: color === 'strokeStyle', sitios: ruta }); ruta = []; return f.apply(this, a); };
  C.clearRect = function (...a) { l = []; granos = []; return clearRect.apply(this, a); }; C.beginPath = function () { ruta = []; return beginPath.call(this); }; C.arc = function (x, y, r, ...a) { ruta.push([x, y, r]); return arc.call(this, x, y, r, ...a); };
  C.fill = cierra(fill, 'fillStyle'); C.stroke = cierra(stroke, 'strokeStyle');
  C.fillText = function (s, x, y) {
    if (s) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x; l.push({ s: M.T(s), px, l: x0, r: x0 + w, t: y - px * .74, b: y + px * (px > 20 ? .12 : .2) }); }
    return fillText.apply(this, arguments);
  };
  for (let i = 0; i < 3; i++) { if (midiendo) dispatchEvent(new Event('resize')); else mando.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(requestAnimationFrame); } Object.assign(C, { fillText, clearRect, beginPath, arc, fill, stroke });
  return { l, granos, techo: M.q('.arriba').getBoundingClientRect().bottom, suelo: M.q('#dock').getBoundingClientRect().top, ancho: innerWidth };
}, midiendo);
/* los rótulos que se pisan, los que se salen del dibujo y los que tapan granos */
const estorban = ({ l, granos, techo, suelo, ancho }) => {
  const pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1.5, sitios = granos.flatMap(g => g.sitios), tapa = a => sitios.filter(([x, y, r]) => x + r > a.l + 1 && x - r < a.r - 1 && y + r > a.t + 1 && y - r < a.b - 1).length;
  return [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...l.filter(a => a.l < -1 || a.r > ancho + 1 || a.t < techo - 2 || a.b > suelo + 1).map(a => `«${a.s}» se sale`), ...l.filter(tapa).map(a => `«${a.s}» tapa ${tapa(a)} granos`)];
};
const cifras = s => s.match(/\d+(?:[ .,]\d+)*/g) || [];

module.exports = {
  salas: { pulso: { dedo: 'arrastre', raton: 'arrastre' }, molecula: { dedo: 'arrastre', raton: [[.75, .6], [.9, .6]] }, mar: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { pulso: 325, molecula: 370, mar: 330 },
  enlaces: {
    'pulso&t=100': 'Al cabo de 100 años',
    'pulso&t=1000&q=mundo': 'de cada 100 siguen en el aire 25',
    'molecula&y=20': 'Al cabo de 20 años quedan 28 ± 7 granos de más',
    'molecula&y=20&c=1': 'quedan 28 ± 7 granos de más, pero solo unos 8 de los tuyos',
    'mar&ppm=560&modo=caliza': 'se quedan unos 7 de cada 100',
  },
  marcha: ['#b-play', '[aria-pressed="true"]'],
  vuelve: true,
  propias: {
    /* en un móvil más bajo que el de siempre, la frase de la caliza no cabe: se dice la corta, y no nada */
    'la caliza, en un móvil bajo': t => t.usa({ ...t.MOVIL, ancho: 360, alto: 640 }, { hash: 'mar&modo=caliza', calma: true }, async p => {
      await t.quieto(p); const { lectura } = await t.estado(p); t.exige(/\b7\b.*\b100\b/.test(lectura), `a 360 × 640 se lee «${lectura}»`, p);
    }),
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada; y mientras el tiempo pasa solo o se
       arrastra, tampoco: al pararse, dónde se ha quedado. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'pulso', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con una fecha', clic, '#fechas [data-v="1000"]'], ['con otra cantidad', clic, '#cantidades [data-v="mundo"]'], ['con el mando del tiempo', mando, '#r-t', 40], ['con la tecla m', tecla, 'm'], ['con la pestaña de la sala 2', clic, '#t-molecula'], ['sin marcar los tuyos', clic, '#b-tu'], ['con el carbono 14', clic, '#b-bo'], ['con la tecla c', tecla, 'c'], ['con la tecla 3', tecla, '3'], ['con un aire con nombre', clic, '#aires [data-v="doble"]'], ['con el mando del aire', mando, '#r-p', 700], ['con la caliza', clic, '#modos [data-v="caliza"]'], ['con un enlace', pon, 'molecula&y=40']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice === lee && sinVer.startsWith(lee), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), t0 = performance.now(), va = () => (performance.now() - t0) / 1000; while (voz.textContent && va() < 12) await new Promise(z => setTimeout(z, 50)); return Math.round(va() * 10) / 10; }); t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
      }),
      t.usa(t.MESA, { hash: 'pulso&t=10000' }, async p => {
        await t.quieto(p, 900, 8000); const mira = async (que, f) => {
          const r = p.eval(async () => { const M = window.__mira, voz = M.q('#live'), l = new Set(), lee = () => M.T(M.q('#lectura').textContent); let cogido = true; addEventListener('mouseup', () => { cogido = false; }, { capture: true, once: true }); for (const t0 = performance.now(); (!voz.textContent || l.size < 2) && performance.now() - t0 < 40000;) { l.add(lee()); if (voz.textContent && l.size < 2) break; await new Promise(requestAnimationFrame); } return { pasan: l.size, cogido, dice: M.T(voz.textContent), lee: lee() }; });
          await f(); const { pasan, cogido, dice, lee } = await r; t.exige(pasan > 2 && !cogido && dice && dice === lee, `${que} pasan ${pasan} lecturas, y lo primero que se oye${cogido ? ', antes de soltarlo,' : ''} es «${dice.slice(0, 90)}», con «${lee.slice(0, 90)}» a la vista`, p); await t.espera(200);
        };
        await mira('al dejar pasar el tiempo', () => t.pulsa(p, '#b-play')); await ir(t, p, 'pulso'); await t.espera(900); await p.eval(() => { window.__mira.q('#live').textContent = ''; });
        const [y, ...x] = await p.eval(() => { const { x, y, w, h } = window.__mira.campo(); return [y + h * .85, x + w * .4, x + w * .7]; });
        await mira('al arrastrarlo en la gráfica', () => p.arrastra([x[0], y], [x[1], y], { pasos: 60, queda: 900 }));
      }),
    ]),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo. Lo mismo en cualquier
       pantalla: también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['pulso', 'pulso&t=0&q=mundo', 'pulso&t=20&q=mundo', 'pulso&t=1000', 'pulso&t=100000&q=pulso', 'molecula', 'molecula&y=0', 'molecula&y=60&tu=0&c=1', 'molecula&y=20&c=1', 'mar', 'mar&ppm=280&modo=disolver', 'mar&ppm=560&modo=caliza', 'mar&ppm=700'];
      const lee = (m, i) => t.usa(m, { calma: true }, async p => {
        const l = [], dibujado = []; await t.quieto(p, 300);
        for (const h of van) { await ir(t, p, h); const { sinVer } = await ve(p); l.push(['#' + h, sinVer]); if (!i) dibujado.push([h, (await dibujo(p)).l.filter(x => x.px > 12).map(x => x.s), sinVer]); }      /* con 12 px van los ejes */
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 15; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 14) await p.eval(clic, '#c-next'); } return { l, dibujado };
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(640, 331)], [mesa, ...otras] = await Promise.all(tamanos.map(lee));
      for (const [h, l, s] of mesa.dibujado) { const hay = cifras(s), faltan = l.flatMap(cifras).filter(c => !hay.includes(c)); t.exige(l.length > 6 && !faltan.length, `en #${h}, de lo que dicen los rótulos (${l.join(' / ')}) no se encuentra ${faltan.join(', ')}: «${s}»`); }
      for (const [donde, s] of mesa.l) { const f = s.match(/[^.]+?\.(?= |$)/g) || [], dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(s.length > 60 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      otras.forEach(({ l }, i) => l.forEach(([donde, s], j) => t.exige(s === mesa.l[j][1], `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s.slice(0, 200)}», y en una pantalla grande, «${mesa.l[j][1].slice(0, 200)}»`)));
    },
    /* Donde la lectura no cabe entera se acorta, pero no se queda en blanco ni se corta, en ningún momento de los mandos ni con ningún aire: en el móvil
       más estrecho, en uno corriente y en dos tumbados. */
    'la lectura, nunca en blanco': t => Promise.all([dedo(320, 568), dedo(360, 640), dedo(568, 320), dedo(640, 331)].map(m => t.usa(m, { hash: 'pulso', calma: true }, async p => {
      await t.quieto(p, 300); const [n, mal] = await p.eval(async () => {
        const e = window.__mira.q('#lectura'), van = [], mal = []; TIEMPOS.forEach((t, i) => { if (!(i % 4)) van.push('pulso&t=' + t + '&q=mundo'); }); for (let y = 0; y <= 100; y += 10) for (const c of [0, 1]) van.push('molecula&y=' + y + '&c=' + c); for (const m of MODOS) for (let p = 280; p <= 1000; p += 120) van.push('mar&ppm=' + p + '&modo=' + m);
        for (const h of van) { await new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }); for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); if (!e.textContent || e.scrollHeight > e.clientHeight + 1) mal.push('#' + h); } return [van.length, mal];
      });
      t.exige(n > 60 && !mal.length, `a ${m.ancho} × ${m.alto}, de ${n} escenas, la lectura se queda en blanco o no cabe en ${mal.length}: ${mal.slice(0, 4).join(', ')}`, p);
    }))),
    /* El enlace a lo que pasó hace ese mismo tiempo se ve entero, esté junto a los granos o junto a la lectura, en todos los momentos del mando. En un
       móvil tumbado comparten renglón, y la que se acorta es la lectura; solo en los más estrechos, donde no caben los dos, falta el enlace. */
    'el suceso de hace ese tiempo, entero': t => Promise.all([dedo(480, 320), dedo(568, 320), dedo(640, 331), dedo(844, 390), t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'pulso', calma: true }, async p => {
      await t.quieto(p, 300); const [hay, faltan, mal] = await p.eval(async () => {
        const M = window.__mira, r = M.q('#r-t'), e = M.q('#lectura'), a = M.q('#a-tiempo'), nombre = M.q('#h-nom'), mal = []; let hay = 0, faltan = 0;
        for (let i = 0; i <= +r.max; i++) {
          r.value = i; r.dispatchEvent(new Event('input', { bubbles: true })); for (let k = 0; k < 2; k++) await new Promise(requestAnimationFrame); if (!HITOS.lista.some(h => TIEMPOS[i] >= h.j * .93 && TIEMPOS[i] <= h.v * 1.07)) continue; if (!e.textContent) mal.push(`«${M.T(a.textContent)}» deja la lectura en blanco`);
          if (!a.getClientRects().length || getComputedStyle(a).visibility === 'hidden') { faltan++; continue; } hay++; const c = nombre.getBoundingClientRect(), l = e.getBoundingClientRect(), s = a.getBoundingClientRect();
          if (c.left < 0 || c.right > innerWidth || c.bottom > innerHeight || Math.min(l.right, s.right) - Math.max(l.left, s.left) > 1 && Math.min(l.bottom, s.bottom) - Math.max(l.top, s.top) > 1) mal.push(`«${M.T(a.textContent)}» se sale o pisa la lectura`);
        }
        return [hay, faltan, mal];
      });
      t.exige(hay > 15 && !mal.length, `a ${m.ancho} × ${m.alto}, de ${hay} momentos con suceso a la vista, mal ${mal.length}: ${mal.slice(0, 3).join('; ')}`, p); if (m.ancho > m.alto && m.ancho > 480) t.exige(!faltan, `a ${m.ancho} × ${m.alto} no se ve el suceso en ${faltan} momentos`, p);
    }))),
    /* La dirección dice lo que se ve: el nombre de una sala la abre; un momento, unos años o un aire que se salen van al extremo, y un momento que no
       está en el mando, al más cercano; lo que no existe y lo de las otras salas no cuentan, y lo que falta es lo de siempre, no lo que hubiera. Nada de
       eso cambia lo guardado, que es lo de las tres salas: al recargar, al volver atrás y al volver sin enlace, están como se dejaron. Un enlace nuevo
       cierra la ventana o el recorrido, que hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'mar&ppm=560&modo=caliza', otro = { pulso: 'pulso&t=1000&q=mundo', molecula: 'molecula&y=40&tu=0&c=1' }, van = {
        ritmo: '', constructor: '', '%E0%A4%A': '', '&t=1000': '', atmosfera: '', PULSO: 'pulso', 'El pulso': 'pulso', 'the-molecule': 'molecula',
        'pulso&t=abc&q=inventado': 'pulso', 'pulso&t=999999': 'pulso&t=100000', 'pulso&t=-5': 'pulso&t=0', 'pulso&t=1e3': 'pulso', 'pulso&t=1234&q=mundo': 'pulso&t=1200&q=mundo', 'pulso&t=20&q=constructor': 'pulso&t=20', 'pulso&t=1000&y=40&modo=disolver': 'pulso&t=1000', 'pulso&q=pulso&t=0': 'pulso&t=0&q=pulso',
        molecula: 'molecula', 'molecula&y=400': 'molecula&y=100', 'molecula&y=-3': 'molecula&y=0', 'molecula&y=dos&c=7&tu=no': 'molecula', 'molecula&c=1&tu=0&y=40': 'molecula&y=40&tu=0&c=1', 'molecula&t=1000&modo=disolver': 'molecula',
        'mar&ppm=100': 'mar&ppm=280', 'mar&ppm=99999&modo=constructor': 'mar&ppm=1000', 'mar&modo=inventado': 'mar', 'mar&modo=reaccionar&ppm=426': 'mar', 'mar&y=40&c=1': 'mar',
      };
      const pide = (r, debe, donde, p) => {
        const [sala, ...l] = debe.split('&'), q = Object.fromEntries(l.map(x => x.split('='))), cuando = n => n === '0' ? /^el día/ : new RegExp(`^${n.replace(/\B(?=(\d{3})+$)/g, ' ')} años$`);
        const bien = r.sala === sala && (sala === 'pulso' ? cuando(q.t || '100').test(r.tiempo) && r.suelta === (q.q || 'deposito') : sala === 'molecula' ? cuando(q.y || '20').test(r.tiempo) && r.tuyos === (q.tu !== '0') && r.bomba === (q.c === '1') : r.aire === (q.ppm || '426') && r.modo === (q.modo || 'reaccionar'));
        const se = sala === 'mar' ? `${r.aire} ppm, ${r.modo}` : r.tiempo + ', ' + (sala === 'pulso' ? r.suelta : `tuyos ${r.tuyos}, carbono 14 ${r.bomba}`); t.exige(r.hash === debe && bien, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${se}; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['ritmo', '%E0%A4%A', 'El pulso', 'molecula', 'pulso&t=abc&q=inventado', 'pulso&t=999999', 'mar&y=40&c=1', 'molecula&t=1000&modo=disolver'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'pulso', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { const de = otro[debe.split('&')[0]] || habia; await ir(t, p, de); await ir(t, p, raro(hash)); pide(await ve(p), debe || de, `al pasar de #${de} a #${hash}`, p); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, otra, debe] of [['pulso&t=1000&y=40&modo=disolver', 'molecula', 'molecula'], ['molecula&t=1000&modo=disolver', 'pulso', 'pulso'], ['mar&y=40&c=1', 'molecula', 'molecula']]) { await ir(t, p, hash); await t.pulsa(p, '#t-' + otra); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `tras #${hash}, al pasar a otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p); }
        /* lo de las tres no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        const suyo = { mar: habia, molecula: 'molecula&c=1', pulso: 'pulso&t=1000' }; await ir(t, p, habia); await t.pulsa(p, '#t-molecula'); await t.pulsa(p, '#b-bo'); await t.pulsa(p, '#t-pulso'); await t.pulsa(p, '#fechas [data-v="1000"]'); await t.quieto(p, 700);
        const estan = async como => { for (const sala in suyo) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === suyo[sala], `${como}, en #t-${sala} se ve #${r.hash}, y había #${suyo[sala]}`, p); } }, sigue = async (como, hash = suyo.pulso) => { const r = await ve(p); t.exige(r.hash === hash && r.sala === 'pulso' && /^1 000/.test(r.tiempo), `${como}, con ${r.guardado} guardado, se ve #${r.hash}, ${r.sala}, ${r.tiempo}`, p); };
        await p.recarga(); await t.quieto(p, 300); await sigue('al recargar'); await estan('al recargar');
        await ir(t, p, 'mar&ppm=700'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); await sigue('al volver atrás'); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await sigue('al volver sin enlace', ''); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#ritmo')); await p.recarga(); await t.quieto(p, 300); await sigue('al llegar con #ritmo');
        /* y un cambio en otra sala que dura menos de lo que se tarda en guardar, tampoco */
        await p.eval(() => { for (const s of ['#t-mar', '#modos [data-v="disolver"]', '#t-pulso']) window.__mira.q(s).click(); }); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === suyo.pulso && /modo=disolver/.test(r.guardado), `lo elegido deprisa en otra sala no se guarda: hay ${r.guardado}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'molecula&y=40'); r = await ve(p); t.exige(r.hash === 'molecula&y=40' && /^40 /.test(r.tiempo) && !r.abierto, `con ${sel} pulsado, al ir a #molecula&y=40 se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las tres salas, se cierre como se cierre; y mientras dura, lo guardado para otra visita no
       cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), enlace = 'mar&ppm=700', de = { pulso: 'pulso&t=1000&q=mundo', molecula: 'molecula&y=40&c=1', mar: 'mar&ppm=560&modo=caliza', '': enlace }, resto = '&t=1000&q=mundo&y=40&c=1&ppm=560&modo=caliza';
      /* cómo se cierra, después de cuántas paradas, en qué sala se estaba al abrirlo y en cuál se queda */
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'mar', 'mar'], ['con Escape', p => p.tecla('Escape'), 8, 'pulso', 'pulso'], ['con su botón', p => t.pulsa(p, '#b-tour'), 12, 'molecula', 'molecula'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 14, 'molecula', 'molecula'], ['con otra pestaña', p => t.pulsa(p, '#t-mar'), 9, 'pulso', 'mar', grande], ['con una tecla', p => p.tecla('2'), 5, 'mar', 'molecula'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-pulso'), 11, 'pulso', 'pulso', grande], ['con un enlace', p => ir(t, p, enlace), 6, 'molecula', '']];
      await Promise.all(fines.map(([como, cierra, n, sala, fin, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.mar, calma: true }, async p => {
        await t.quieto(p, 300, 8000); await p.eval(sala => { const M = window.__mira, c = s => M.q(s).click(); c('#t-molecula'); c('#b-bo'); const r = M.q('#r-t'); r.value = 40; r.dispatchEvent(new Event('input', { bubbles: true })); c('#t-pulso'); c('#fechas [data-v="1000"]'); c('#cantidades [data-v="mundo"]'); c('#t-' + sala); }, sala);
        await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de[sala] && a.guardado === sala + resto, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[fin] && (sala !== fin || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[fin]}`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === a.guardado, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!fin) return;
        for (const s of ['pulso', 'molecula', 'mar']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await t.usa(t.MESA, { calma: true }, async p => {
        const pasa = n => p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n);
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await pasa(10); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.sala === 'mar' && b.modo === 'disolver' && b.guardado === null, `en una primera visita, en la undécima parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'pulso' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(() => { for (const s of ['#cantidades [data-v="mundo"]', '#b-tour']) window.__mira.q(s).click(); }); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'pulso&q=mundo', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
        /* la parada 9 tiene la misma dirección que lo que se estaba viendo, pero no lo mismo en las otras salas: al recargar después de cerrarlo tampoco se pierde */
        await p.tecla('Escape'); await t.pulsa(p, '#t-molecula'); await t.quieto(p, 700); const a = await ve(p);
        await t.pulsa(p, '#b-tour'); await pasa(8); await t.quieto(p, 700); const z = await ve(p); t.exige(z.abierto && z.hash === a.hash && a.hash === 'molecula', `en la novena parada se ve #${z.hash}, y antes #${a.hash}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); await p.recarga(); await t.quieto(p, 300); await t.pulsa(p, '#t-pulso'); await t.quieto(p, 700); const y = await ve(p); t.exige(y.hash === 'pulso&q=mundo' && y.suelta === 'mundo', `cerrado el recorrido y recargada, la otra sala es #${y.hash}`, p);
      });
    },
    /* Ninguna cifra que salga de un modelo va sola en el dibujo. Donde son varios lleva su margen, y en la sala 2 van huecos tantos granos como dice; donde
       es una sola cuenta, «unos». La gráfica de la sala 3, donde cabe, dice que es un cálculo de esta página. Y ningún rótulo pisa a otro, ni a un
       grano. */
    'cada cifra, con lo que se sabe de ella': async t => {
      const unos = { es: 'unos', en: 'about' }[t.idioma], deMas = { es: 'de más', en: 'extra' }[t.idioma], tuyos = { es: /tuyos/, en: /yours/ }[t.idioma], calculo = { es: /^cálculo/, en: /calculat/ }[t.idioma], DEMAS = '#dfe5ff';
      await Promise.all([[t.MESA, 1], [raton(1920, 1000), 1], [raton(1024, 768), 1], [raton(700, 620), 1], [raton(900, 400), 1], [t.MOVIL, 1], [dedo(360, 640), 1], [dedo(320, 568)], [dedo(768, 1024), 1], [dedo(844, 390), 1], [dedo(640, 331)], [dedo(568, 320)]].map(([m, holgado]) => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); for (const hash of ['pulso', 'pulso&t=10000', 'molecula', 'molecula&y=40&c=1', 'molecula&y=80&tu=0', 'mar&ppm=280&modo=disolver', 'mar', 'mar&modo=caliza']) {
          await ir(t, p, hash); const d = await dibujo(p), { sinVer } = await ve(p), sala = hash.split('&')[0], pone = d.l.map(x => x.s), en = `a ${m.ancho} × ${m.alto}, con #${hash}, pone ${pone.map(s => `«${s}»`).join(', ')}`, mal = estorban(d);
          t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, con #${hash}, ${mal.slice(0, 3).join('; ')}`, p);
          /* la cifra grande, y lo que lleva pegado detrás o delante */
          const grandes = d.l.filter(x => x.px > 23 && /^\d/.test(x.s)), junto = (x, s, a, b) => d.l.some(y => y.s === s && y.px < x.px && Math.abs(a(y) - b(x)) < x.px * .35 && y.t < x.b && y.b > x.t), detras = (x, s) => junto(x, s, y => y.l, y => y.r), delante = (x, s) => junto(x, s, y => y.r, y => y.l);
          if (sala === 'mar') { const n = (sinVer.match(new RegExp(unos + ' (\\d+)')) || [])[1]; t.exige(grandes.some(x => x.s === n) && grandes.every(x => delante(x, unos)), `${en}: se lee ${n}, y falta un «${unos}»`, p); if (holgado) t.exige(pone.some(s => calculo.test(s)), `${en}: la gráfica no dice que es un cálculo`, p); continue; }
          if (hash === 'pulso&t=10000') { t.exige(pone.includes('6–11'), `${en}: falta lo que dan los estudios`, p); continue; }
          const [, n, mas] = (sala === 'pulso' ? /\b(41)\b.*\b(13)\b/ : /(\d+) ± (\d+)/).exec(sinVer) || []; t.exige(grandes.some(x => x.s === n && detras(x, '± ' + mas)) || sala === 'molecula' && pone.includes(`${n} ± ${mas} ${deMas}`), `${en}: se lee ${n} ± ${mas}`, p); if (sala === 'pulso') continue;
          const hay = hueco => d.granos.filter(g => g.color === DEMAS && g.hueco === hueco).map(g => g.sitios.length).join(); t.exige(hay(true) === mas && (hash.includes('tu=0') || hay(false) === String(n - mas)), `a ${m.ancho} × ${m.alto}, con #${hash}, se lee ${n} ± ${mas}, y de más hay ${hay(false)} granos llenos y ${hay(true)} huecos`, p);
          const solos = pone.filter(s => tuyos.test(s) && /\d/.test(s) && !new RegExp(unos + ' \\d+ ').test(s) && !/47/.test(s)); t.exige(!solos.length, `a ${m.ancho} × ${m.alto}, con #${hash}, pone ${solos.join(', ')}, sin «${unos}»`, p);
        }
      })));
    },
    /* Los granos están en su casilla también cuando el pie cambia de alto después de que hayan llegado, que en un móvil tumbado cambia las columnas de la
       rejilla: se quedaban donde estaban, encima del texto. El pie cambia con la lectura y, aquí, también a propósito. */
    'los granos, en su sitio': t => Promise.all([dedo(560, 320), dedo(640, 331), dedo(844, 390), t.MOVIL].map(m => t.usa(m, { hash: 'pulso', calma: true }, async p => {
      const sitios = async midiendo => (await dibujo(p, midiendo)).granos.map(g => g.color + (g.hueco ? ' hueco ' : ' ') + g.sitios.map(s => s.map(v => Math.round(v)).join()).join(' ')).join('\n'), estan = async que => { await t.quieto(p, 150); const hay = await sitios(true); t.exige(hay && hay === await sitios(false), `a ${m.ancho} × ${m.alto}, ${que}, los granos no están en su casilla`, p); };
      for (const sala of ['pulso', 'mar']) for (const px of [30, 60, 0]) { await p.eval((sala, px) => { const M = window.__mira; if (document.body.dataset.vista !== sala) M.q('#t-' + sala).click(); M.q('#dock').style.paddingBottom = px ? px + 'px' : ''; }, sala, px); await estan(`en la sala ${sala}, con ${px} px más de pie`); }
      for (const sel of ['#modos [data-v="caliza"]', '#modos [data-v="disolver"]', '#modos [data-v="reaccionar"]', '#aires [data-v="doble"]', '#modos [data-v="caliza"]', '#t-molecula', '#b-bo', '#t-pulso', '#fechas [data-v="100000"]', '#fechas [data-v="20"]']) { await p.eval(clic, sel); await estan('tras pulsar ' + sel); }
    }))),
    /* Lo elegido se distingue de un vistazo: va relleno, y lo demás no. Al entrar en la sala 3 hay un aire de partida, y su nombre está pulsado. */
    'las fichas, la elegida rellena': t => Promise.all([t.MESA, raton(1024, 768)].map(m => t.usa(m, { calma: true }, async p => {
      const mira = () => p.eval(() => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f) => [r, g, b].map((v, i) => v * a + f[i] * (1 - a)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor));
        return M.qq('#fechas,#cantidades,#aires,#modos').filter(g => g.getClientRects().length).map(g => ({ g: g.id, l: M.qq('button', g).map(e => { const c = getComputedStyle(e), fondo = sobre(son(c.backgroundColor), pie); return { s: M.T(e.textContent), v: e.dataset.v, on: e.getAttribute('aria-pressed') === 'true', lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo), fondo) }; }) }));
      });
      await t.quieto(p, 300); for (const [hash, debe] of [['pulso', { fechas: '100', cantidades: 'deposito' }], ['pulso&t=45&q=pulso', { fechas: '', cantidades: 'pulso' }], ['mar', { aires: 'hoy', modos: 'reaccionar' }], ['mar&ppm=500&modo=caliza', { aires: '', modos: 'caliza' }]]) {
        if (hash === 'mar') { await t.pulsa(p, '#t-mar'); await t.quieto(p, 300); } else await ir(t, p, hash); const l = await mira(), en = `a ${m.ancho} × ${m.alto}, con #${hash},`, son = Object.fromEntries(l.map(({ g, l }) => [g, l.filter(x => x.on).map(x => x.v).join()]));
        t.exige(JSON.stringify(son) === JSON.stringify(debe), `${en} está elegido ${JSON.stringify(son)}`, p); for (const x of l.flatMap(g => g.l)) t.exige(x.letra > 4.5 && (x.on ? x.lleno > 3 : x.lleno < 1.5), `${en} «${x.s}»${x.on ? ', elegida' : ''}: relleno ${x.lleno.toFixed(2)}, letra ${x.letra.toFixed(2)}`, p);
      }
    }))),
    /* El botón que deja pasar el tiempo dice lo que hace donde no le quita sitio a nada: los mandos no bajan de fila por él. Donde no cabe, se queda en el
       dibujo de siempre, con su nombre. */
    'el botón de dejar pasar el tiempo': t => Promise.all([[800, false], [860, true], [976, true], [1024, false], [1126, true], [1280, true], [1920, true]].map(([ancho, dice]) => t.usa(raton(ancho, 800), { calma: true }, async p => {
      await t.quieto(p, 300); for (const hash of ['pulso&t=100000', 'molecula&y=100']) {
        await ir(t, p, hash); const a = await p.eval(() => { const M = window.__mira, b = M.q('#b-play'), s = M.qq('b', b).filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible'), alto = M.q('#f-tiempo').getBoundingClientRect().height, q = b.style, { width } = b.getBoundingClientRect(); q.cssText = 'width:36px;padding:0'; const suelto = M.q('#f-tiempo').getBoundingClientRect().height; q.cssText = ''; return { pone: s.map(e => M.T(e.textContent)).join(' '), nombre: M.T(b.getAttribute('aria-label')), ancho: width, alto, suelto }; });
        t.exige(dice ? a.pone && a.nombre.toLowerCase().includes(a.pone) : !a.pone && a.ancho < 45, `a ${ancho} de ancho, con #${hash}, el botón dice «${a.pone}», se llama «${a.nombre}» y mide ${a.ancho}`, p); t.exige(a.alto === a.suelto, `a ${ancho} de ancho, con #${hash}, por el rótulo del botón la fila pasa de ${a.suelto} a ${a.alto}`, p);
      }
    }))),
    /* La pista es para quien llega por primera vez: ni con un enlace, ni al volver a donde se dejó, ni después de haberle hecho caso. */
    'la pista, solo en la escena de partida': t => Promise.all([t.MESA, t.MOVIL].map(async m => {
      const hay = p => p.eval(() => { const h = document.getElementById('hint'); return h && !h.classList.contains('off') ? window.__mira.T(h.textContent) : ''; });
      await Promise.all(['pulso', 'pulso&t=1000', 'molecula', 'ritmo'].map(hash => t.usa(m, { hash, calma: true }, async p => { await t.quieto(p, 300); const s = await hay(p); t.exige(!s, `con #${hash} sale «${s}»`, p); })));
      await t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); t.exige(await hay(p), 'en la primera visita no sale', p); await t.pulsa(p, '#fechas [data-v="1000"]'); await t.quieto(p, 900); const s = await hay(p); t.exige(!s, `después de elegir una fecha sigue «${s}»`, p);
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); const r = await ve(p), z = await hay(p); t.exige(/^1 000/.test(r.tiempo) && !z, `al volver se ve ${r.tiempo}, y sale «${z}»`, p);
      });
    })),
    /* El enlace al suceso de «Hace cuánto» se esconde donde no hay ninguno, pero sigue ocupando su sitio: no puede guardar el texto ni la dirección del
       anterior, o el pie mide más que en una visita nueva y los rótulos del dibujo pierden un renglón */
    'el enlace escondido no guarda el suceso anterior': async t => {
      const mira = p => p.eval(() => { const M = window.__mira, a = M.q('#a-tiempo'); return { nada: a.classList.contains('nada'), dice: M.T(a.textContent), va: a.getAttribute('href'), pie: M.q('#dock').getBoundingClientRect().height }; });
      const nueva = await t.usa(t.MESA, { hash: 'pulso&t=0', calma: true }, async p => { await t.quieto(p, 300); return mira(p); });
      await t.usa(t.MESA, { hash: 'pulso&t=100', calma: true }, async p => {
        await t.quieto(p, 300); const con = await mira(p); t.exige(!con.nada && con.dice && con.va.includes('#'), `a los cien años no hay suceso que enlazar: ${JSON.stringify(con)}`, p);
        await ir(t, p, 'pulso&t=0'); const sin = await mira(p); t.exige(sin.nada && !sin.dice && sin.va === nueva.va, `en el día cero, el enlace escondido dice «${sin.dice}» y va a ${sin.va}`, p);
        t.exige(Math.abs(sin.pie - nueva.pie) < .5, `en el día cero el pie mide ${sin.pie} px viniendo de los cien años, y ${nueva.pie} en una visita nueva`, p);
      });
    },
  },
};
