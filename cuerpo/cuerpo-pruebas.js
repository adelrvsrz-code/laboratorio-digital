/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El censo de tu cuerpo». El formato, en su FICHA.
   Uso: node base/base-pruebas.js cuerpo */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, si se cuenta o se pesa, el interruptor del núcleo, los dos mandos, la lectura, lo que haya abierto encima y lo
   guardado para otra visita. Y lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura');
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, modo: document.body.dataset.modo, nucleo: M.q('#b-nu').getAttribute('aria-pressed') === 'true', hace: M.q('#r-t').getAttribute('aria-valuetext'), edad: M.q('#r-e').value,
    lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('cuerpo:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* los rótulos del último fotograma del dibujo, con la caja de cada uno, y cuáles caen encima de un cuerpo o dentro de un contorno. Pesando, los de
   las bacterias van dentro del que hacían contadas, a propósito. El dibujo se pinta otra vez al cerrarse una ficha: así no se toca el tamaño de la
   ventana, que volvería a medirlo todo y escondería lo que solo falla con la escena quieta */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect, stroke } = C, lienzo = document.createElement('canvas').getContext('2d'); let l = [], cuerpos = [];
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') { l = []; cuerpos = []; } return clearRect.apply(this, a); };
  C.stroke = function (...a) { if (this.canvas.id === 'scene' && a[0] instanceof Path2D && !(document.body.dataset.modo === 'pesar' && this.getLineDash().length)) cuerpos.push([a[0], this.getTransform().inverse()]); return stroke.apply(this, a); };
  C.fillText = function (s, x, y) {
    if (this.canvas.id === 'scene' && s) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x; l.push({ s: M.T(s), px, l: x0, r: x0 + w, t: y - px * .74, b: y + px * .2 }); }
    return fillText.apply(this, arguments);
  };
  for (let i = 0; i < 3; i++) { M.q('#d-ficha').dispatchEvent(new Event('close')); await new Promise(requestAnimationFrame); } Object.assign(C, { fillText, clearRect, stroke });
  const dentro = a => cuerpos.some(([c, m]) => { let n = 0; for (let x = a.l; x <= a.r; x += 2) for (let y = a.t; y <= a.b; y += 2) { const q = new DOMPoint(x, y).matrixTransform(m); if (lienzo.isPointInPath(c, q.x, q.y)) n++; } return n > 2; });
  return { l, encima: l.filter(dentro).map(a => a.s), techo: M.q('.arriba').getBoundingClientRect().bottom, suelo: M.q('#dock').getBoundingClientRect().top, ancho: innerWidth };
});
/* cuántos puntos del dibujo son del color de los glóbulos rojos, que no lleva nada más */
const rojos = p => p.eval(() => { const c = window.__mira.q('#scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, [r, g, b] = '#ff7d6e'.match(/\w\w/g).map(x => parseInt(x, 16)); let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 12) n++; return n; });
/* los que se pisan, los que se salen del dibujo y los que tapan un cuerpo */
const estorban = ({ l, encima, techo, suelo, ancho }) => {
  const pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
  return [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...l.filter(a => a.l < 4 || a.r > ancho - 4 || a.t < techo - 2 || a.b > suelo + 1).map(a => `«${a.s}» se sale`), ...encima.map(s => `«${s}» tapa un cuerpo`)];
};

module.exports = {
  salas: { queda: { dedo: [[.36, .4], [.6, .4]], raton: [[.36, .25], [.6, .25]] } },
  dibujo: { censo: 370, queda: 330 },
  enlaces: {
    'censo&nucleo=1': 'te quedan unos 3,3 billones de células',
    'censo&modo=pesar&nucleo=1': 'Las células con núcleo pesan unos 43 kg',
    'queda&hace=10a&modo=pesar&edad=55': 'De cada 100 kilos de tus células, 42',
  },
  marcha: ['#b-play', '[aria-pressed="true"]'],
  vuelve: true,
  conRaton: { '.ancha .pz': 26 },      // la lista de las partes: a 44 px, sus diecisiete renglones no cabrían en un portátil sin desplazarla (NOTAS, «Zona de los controles»)
  propias: {
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada; y mientras el tiempo pasa solo o se
       arrastra, tampoco: al pararse, dónde se ha quedado. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'queda', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con una fecha', clic, '#fechas [data-v="30d"]'], ['con el mando del tiempo', mando, '#r-t', 1], ['con otra edad', mando, '#r-e', 25], ['pesando', clic, '#modos [data-v="pesar"]'], ['con la infancia', clic, '#fechas [data-v="infancia"]'], ['hoy', clic, '#fechas [data-v="hoy"]'], ['con la pestaña de la sala 1', clic, '#t-censo'], ['solo con las que tienen núcleo', clic, '#b-nu'], ['con la tecla m', tecla, 'm'], ['con la tecla n', tecla, 'n'], ['con la tecla 2', tecla, '2'], ['con un enlace', pon, 'censo&modo=pesar']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice === lee && sinVer.startsWith(lee), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), t0 = performance.now(), va = () => (performance.now() - t0) / 1000; while (voz.textContent && va() < 12) await new Promise(z => setTimeout(z, 50)); return Math.round(va() * 10) / 10; }); t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
      }),
      t.usa(t.MESA, { hash: 'queda&hace=14d' }, async p => {
        await t.quieto(p, 900, 8000); const mira = async (que, f) => {
          const r = p.eval(async () => { const M = window.__mira, voz = M.q('#live'), l = new Set(), lee = () => M.T(M.q('#lectura').textContent); let cogido = true; addEventListener('mouseup', () => { cogido = false; }, { capture: true, once: true }); for (const t0 = performance.now(); (!voz.textContent || l.size < 2) && performance.now() - t0 < 40000;) { l.add(lee()); if (voz.textContent && l.size < 2) break; await new Promise(requestAnimationFrame); } return { pasan: l.size, cogido, dice: M.T(voz.textContent), lee: lee() }; });
          await f(); const { pasan, cogido, dice, lee } = await r; t.exige(pasan > 2 && !cogido && dice && dice === lee, `${que} pasan ${pasan} lecturas, y lo primero que se oye${cogido ? ', antes de soltarlo,' : ''} es «${dice.slice(0, 90)}», con «${lee.slice(0, 90)}» a la vista`, p); await t.espera(200);
        };
        await mira('al dejar correr el tiempo', () => t.pulsa(p, '#b-play')); await ir(t, p, 'queda'); await t.espera(900); await p.eval(() => { window.__mira.q('#live').textContent = ''; });
        const [y, ...x] = await p.eval(() => { const a = window.__mira.q('.arriba').getBoundingClientRect().bottom, b = window.__mira.q('#dock').getBoundingClientRect().top; return [a + (b - a) * .7, innerWidth * .38, innerWidth * .66]; });
        await mira('al arrastrarlo en la gráfica', () => p.arrastra([x[0], y], [x[1], y], { pasos: 60, queda: 900 }));
      }),
    ]),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo. Lo mismo en cualquier
       pantalla: también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['censo', 'censo&nucleo=1', 'censo&modo=pesar', 'censo&modo=pesar&nucleo=1', 'queda', 'queda&modo=pesar', 'queda&hace=hoy', 'queda&hace=infancia'];
      const lee = (m, i) => t.usa(m, { calma: true }, async p => {
        const l = [], dibujado = []; await t.quieto(p, 300);
        for (const h of van) { await ir(t, p, h); const { sinVer } = await ve(p); l.push(['#' + h, sinVer]); if (!i && h.startsWith('censo')) dibujado.push([h, (await rotulos(p)).l.map(x => x.s.replace(/^1 \S+ = /, '')), sinVer]); }
        const nino = i ? [] : await p.eval(() => Object.values(T.nino).map(x => window.__mira.T(x[0] + ': ' + x[1])).concat(' 1973'));
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 12; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 11) await p.eval(clic, '#c-next'); } return { l, dibujado, nino };
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(640, 360)], [mesa, ...otras] = await Promise.all(tamanos.map(lee));
      const cifras = s => s.match(/\d+(?:[ .,]\d+)*/g) || [];
      for (const [h, l, s] of mesa.dibujado) { const hay = cifras(s), faltan = l.flatMap(cifras).filter(c => !hay.includes(c)); t.exige(l.length > 4 && !faltan.length, `en #${h}, de lo que dicen los rótulos (${l.join(' / ')}) no se encuentra ${faltan.join(', ')}: «${s}»`); }
      const deNino = mesa.l.find(x => x[0] === '#queda&hace=infancia')[1], faltan = mesa.nino.filter(x => !deNino.includes(x)); t.exige(mesa.nino.length > 5 && !faltan.length, `de la infancia no se encuentra lo que solo dice el dibujo (${faltan.join('; ')}): «${deNino.slice(-300)}»`);
      const [contando, pesando] = ['#queda', '#queda&modo=pesar'].map(h => cifras(mesa.l.find(x => x[0] === h)[1])), [c, k] = [contando, pesando].map(l => l.find(x => x !== '100')); t.exige(contando.includes(k) && pesando.includes(c), `en la sala 2 se cuentan ${c} de cada 100 y se pesan ${k}, y no se encuentran las dos en las dos: ${contando.join(', ')} y ${pesando.join(', ')}`);
      for (const [donde, s] of mesa.l) { const f = s.match(/[^.]+?\.(?= |$)/g) || [], dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(s.length > 60 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      otras.forEach(({ l }, i) => l.forEach(([donde, s], j) => t.exige(s === mesa.l[j][1], `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s.slice(0, 200)}», y en una pantalla grande, «${mesa.l[j][1].slice(0, 200)}»`)));
    },
    /* Donde la lectura no cabe entera se acorta, pero no se queda en blanco ni se corta, en ninguna de las fechas del mando: en el móvil más
       estrecho, en uno corriente y tumbado; y en la pantalla más pequeña del barrido, lo primero que se ve. */
    'la lectura, nunca en blanco': t => Promise.all([[dedo(320, 568)], [dedo(360, 640)], [dedo(568, 320)], [dedo(480, 320), 2]].map(([m, solo]) => t.usa(m, { hash: 'censo', calma: true }, async p => {
      await t.quieto(p, 300); const [n, mal] = await p.eval(async solo => {
        const e = window.__mira.q('#lectura'), van = ['censo', 'censo&nucleo=1', 'censo&modo=pesar', 'censo&modo=pesar&nucleo=1'], mal = []; for (const { id } of TIEMPOS) for (const modo of ['', '&modo=pesar']) van.push('queda' + modo + '&hace=' + id + '&edad=90');
        for (const h of van.slice(0, solo || van.length)) { await new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }); await new Promise(requestAnimationFrame); if (!e.textContent || e.scrollHeight > e.clientHeight + 1) mal.push('#' + h); } return [solo || van.length, mal];
      }, solo);
      t.exige((solo || n > 160) && !mal.length, `a ${m.ancho} × ${m.alto}, de ${n} escenas, la lectura se queda en blanco o no cabe en ${mal.length}: ${mal.slice(0, 4).join(', ')}`, p);
    }))),
    /* La dirección dice lo que se ve: el nombre de una sala la abre; una edad o un momento que se salen van al más cercano; lo que no existe y lo de
       la otra sala no cuentan, y lo que falta es lo de siempre, no lo que hubiera. Nada de eso cambia lo guardado, que es lo de las dos salas: al
       recargar, al volver atrás y al volver sin enlace, las dos están como se dejaron. Un enlace nuevo cierra la ventana o el recorrido, que
       hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'queda&modo=pesar&hace=10a&edad=55', van = {
        ritmo: '', constructor: '', '%E0%A4%A': '', '&modo=contar': '', pesar: '', CENSO: 'censo', 'El censo': 'censo', 'what-is-left-of-you': 'queda',
        'censo&modo=inventado&nucleo=7': 'censo', 'censo&modo=constructor': 'censo', 'censo&nucleo=1&modo=pesar': 'censo&modo=pesar&nucleo=1', 'censo&modo=pesar&hace=1a&edad=62': 'censo&modo=pesar', 'queda&nucleo=1': 'queda',
        'queda&modo=inventado&edad=999&hace=ayer': 'queda&edad=90', 'queda&edad=5': 'queda&hace=1a&edad=20', 'queda&edad=25&hace=20a': 'queda&hace=5a&edad=25', 'queda&hace=100a': 'queda&hace=20a', 'queda&hace=constructor': 'queda',
      };
      const pide = (r, debe, donde, p) => {
        const q = Object.fromEntries(debe.split('&').slice(1).map(x => x.split('='))), hace = q.hace ? q.hace.replace(/^(\d+)a$/, (_, n) => `hace ${n} año${n === '1' ? '' : 's'}`) : 'hace 7 años', sala = debe.split('&')[0];
        const bien = r.sala === sala && r.modo === (q.modo || 'contar') && (sala === 'censo' ? r.nucleo === (q.nucleo === '1') : r.hace.replace(/\s/g, ' ') === hace && r.edad === (q.edad || '40'));
        t.exige(r.hash === debe && bien, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${r.modo}, ${r.sala === 'censo' ? 'núcleo ' + r.nucleo : r.hace + ', ' + r.edad}; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['ritmo', '%E0%A4%A', 'El censo', 'censo&nucleo=1&modo=pesar', 'queda&nucleo=1', 'queda&modo=inventado&edad=999&hace=ayer', 'queda&edad=25&hace=20a'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'censo', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, otra, debe] of [['queda&nucleo=1', 'censo', 'censo'], ['censo&modo=pesar&hace=1a&edad=62', 'queda', 'queda&modo=pesar']]) { await ir(t, p, hash); await t.pulsa(p, '#t-' + otra); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `tras #${hash}, al pasar a la otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p); }
        /* lo de las dos no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        await ir(t, p, habia); await t.pulsa(p, '#t-censo'); await t.pulsa(p, '#b-nu'); await t.quieto(p, 700); const suyo = 'censo&modo=pesar&nucleo=1';
        const estan = async como => { for (const [sala, debe] of [['queda', habia], ['censo', suyo]]) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `${como}, en #t-${sala} se ve #${r.hash}, y había #${debe}`, p); } };
        await p.recarga(); await t.quieto(p, 300); let r = await ve(p); t.exige(r.hash === suyo && r.nucleo, `al recargar se ve #${r.hash}`, p); await estan('al recargar');
        await ir(t, p, 'queda&edad=62'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.nucleo, `al volver atrás se ve #${r.hash}`, p); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#ritmo')); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.nucleo, `al llegar con #ritmo, con ${r.guardado} guardado, se ve #${r.hash}`, p);
        /* y un cambio en la otra sala que dura menos de lo que se tarda en guardar, tampoco */
        await p.eval(() => { for (const s of ['#t-queda', '#fechas [data-v="20a"]', '#t-censo']) window.__mira.q(s).click(); }); await t.quieto(p, 700); r = await ve(p); t.exige(r.hash === suyo && /hace=20a/.test(r.guardado), `una fecha elegida deprisa en la otra sala no se guarda: hay ${r.guardado}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#partes [data-v="grasa"]', '#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'censo&nucleo=1'); r = await ve(p); t.exige(r.hash === 'censo&nucleo=1' && r.nucleo && !r.abierto, `con ${sel} pulsado, al ir a #censo&nucleo=1 se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las dos salas, se cierre como se cierre; y mientras dura, lo guardado para otra visita
       no cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), enlace = 'queda&hace=30d';
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'censo'], ['con Escape', p => p.tecla('Escape'), 4, 'censo'], ['con su botón', p => t.pulsa(p, '#b-tour'), 8, 'censo'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 11, 'censo'], ['con otra pestaña', p => t.pulsa(p, '#t-queda'), 5, 'queda', grande], ['con una tecla', p => p.tecla('2'), 7, 'queda'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-censo'), 3, 'censo', grande], ['con un enlace', p => ir(t, p, enlace), 6, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => { const suyo = i % 4 < 2 ? 'hace=10a&edad=55' : 'hace=1a&edad=22', todo = 'censo&modo=pesar&nucleo=1&' + suyo, de = { censo: 'censo&modo=pesar&nucleo=1', queda: 'queda&modo=pesar&' + suyo, '': enlace }; return t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.queda, calma: true }, async p => {      /* con 22 años no se puede mirar siete atrás, y el recorrido pone otra edad */
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-censo'); await t.pulsa(p, '#b-nu'); await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de.censo && a.guardado === todo, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'censo' || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === todo, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!sala) return;
        for (const s of ['queda', 'censo']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      }); }));
      await t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.sala === 'queda' && b.guardado === null, `en una primera visita, en la séptima parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'censo' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(() => { for (const s of ['#b-nu', '#b-tour']) window.__mira.q(s).click(); }); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'censo&nucleo=1', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
        /* la parada 8 tiene la misma dirección que lo que se estaba viendo, pero no lo mismo en la otra sala: al recargar después de cerrarlo tampoco se pierde */
        await p.tecla('Escape'); await t.pulsa(p, '#modos [data-v="pesar"]'); await t.pulsa(p, '#t-queda'); await t.quieto(p, 700); const a = await ve(p);
        await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 7; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const z = await ve(p); t.exige(z.abierto && z.hash === a.hash && a.hash === 'queda&modo=pesar', `en la octava parada se ve #${z.hash}, y antes #${a.hash}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); await p.recarga(); await t.quieto(p, 300); await t.pulsa(p, '#t-censo'); await t.quieto(p, 700); const y = await ve(p); t.exige(y.nucleo && y.hash === 'censo&modo=pesar&nucleo=1', `cerrado el recorrido y recargada, la otra sala es #${y.hash}`, p);
      });
    },
    /* «Solo las que tienen núcleo» vale contando y pesando, y no cambia una cosa por la otra: el dibujo, la lectura, la lista y la dirección hablan de
       las mismas células. */
    'solo las que tienen núcleo': t => Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { hash: 'censo&modo=pesar', calma: true }, async p => {
      const son = async (que, hash, cifra, sin) => {
        await t.quieto(p, 700); const r = await ve(p), { l } = await rotulos(p), color = await rojos(p), lista = await p.eval(() => ['rojos', 'plaquetas', 'grasa'].map(id => window.__mira.q(`#partes [data-v="${id}"] b`).textContent === T.ui.sinnucleo)), dibujado = l.map(x => x.s).join(' / ');
        t.exige(r.hash === hash && r.nucleo === sin && r.modo === (hash.includes('pesar') ? 'pesar' : 'contar'), `${que} se ve #${r.hash}, con el interruptor ${r.nucleo ? 'encendido' : 'apagado'}`, p); t.exige(sin ? !color : color > 9, `${que} hay ${color} puntos del color de los glóbulos rojos`, p);
        t.exige(cifra.test(r.sinVer) && cifra.test(dibujado), `${que} se lee «${r.sinVer.slice(0, 120)}» y en el dibujo pone «${dibujado}»`, p); t.exige(lista.join() === [sin, sin, false].join(), `${que} en la lista, los glóbulos rojos, las plaquetas y la grasa van sin núcleo: ${lista.join(', ')}`, p);
      };
      await son('pesando', 'censo&modo=pesar', /46 kg/, false); await t.pulsa(p, '#b-nu'); await son('pesando, al pulsar el interruptor,', 'censo&modo=pesar&nucleo=1', /43 kg/, true);
      await t.pulsa(p, '#modos [data-v="contar"]'); await son('al pasar a contar', 'censo&nucleo=1', /3[.,]3 (billones|trillion)/, true); await t.pulsa(p, '#b-nu'); await son('contando, al pulsarlo otra vez,', 'censo', /30 (billones|trillion)/, false);
    }))),
    /* Ninguna cifra del censo va sola en el dibujo: las que traen margen en su fuente lo llevan debajo, en todas las pantallas, y las que no, dicen que
       son redondas. Donde caben dos renglones, va además lo que da otra cuenta. Y ningún rótulo pisa a otro ni a un cuerpo. */
    'cada cifra del censo, con su margen': async t => {
      const [unos, otra] = { es: [/^(pesas, y )?unos (46|43) kg/, /^otra cuenta/], en: [/^(including )?about (46|43) kg/, /^another count/] }[t.idioma], bichos = { es: /^unos 200 g$/, en: /^about 200 g$/ }[t.idioma];
      await Promise.all([[t.MESA, 1], [raton(1920, 1000), 1], [raton(1024, 768), 1], [raton(700, 620), 1], [raton(761, 561)], [t.MOVIL, 1], [dedo(360, 640), 1], [dedo(430, 740), 1], [dedo(320, 568)], [dedo(768, 1024), 1], [dedo(844, 390)], [dedo(568, 320)]].map(([m, holgado]) => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); for (const hash of ['censo', 'censo&nucleo=1', 'censo&modo=pesar', 'censo&modo=pesar&nucleo=1']) {
          await ir(t, p, hash); const r = await rotulos(p), l = r.l.map(x => x.s), mal = estorban(r), en = `a ${m.ancho} × ${m.alto}, con #${hash}, pone ${l.map(s => `«${s}»`).join(', ')}`, hay = q => l.some(s => q.test(s)), pesar = hash.includes('pesar'), nucleo = hash.includes('nucleo');
          t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, con #${hash}, ${mal.slice(0, 3).join('; ')}`, p); t.exige(pesar ? hay(unos) && hay(bichos) : hay(/bacteri.*± 25/) && (nucleo || hay(/(células|cells).*± 2\s?%/)), `${en}: falta un margen`, p);
          if (holgado && !(pesar && nucleo)) t.exige(hay(otra), `${en}: falta lo que da otra cuenta`, p);
        }
      })));
    },
    /* En la sala 2 la cifra va siempre con lo que cambia de un estudio a otro, lo mismo en el dibujo que en la lectura. Donde con todos sale igual se
       dice eso, y solo ahí: «entre 83 y 83» no es un margen. La lectura se mira en todos los momentos del mando, contando y pesando; el dibujo, donde
       los estudios coinciden y en uno de cada seis de los demás. */
    'lo que queda de ti, con su margen': t => t.usa(t.MESA, { hash: 'queda&edad=90', calma: true }, async p => {
      await t.quieto(p, 300); const l = await p.eval(async () => {
        const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C, r = M.q('#r-t'), cuadro = () => new Promise(requestAnimationFrame), sale = []; let pone = [];
        C.clearRect = function (...a) { if (this.canvas.id === 'scene') pone = []; return clearRect.apply(this, a); }; C.fillText = function (s, ...a) { if (this.canvas.id === 'scene') pone.push(M.T(s)); return fillText.call(this, s, ...a); };
        for (const modo of ['contar', 'pesar']) {
          M.q(`#modos [data-v="${modo}"]`).click();
          for (let i = +r.min + 1; i < +r.max; i++) {
            pone = []; r.value = i; r.dispatchEvent(new Event('input', { bubbles: true })); const lee = M.T(M.q('#lectura').textContent), m = (/\(([^)]*)\)/.exec(lee) || [])[1] || '', { q } = CUE.cuerpo(PARTES, modo, TIEMPOS[i].d), [corta, larga] = [q[0], q[2]].map(x => Math.round(x * (q[1] < 1.5 ? 10 : 1))), mira = i % 6 < 1 || corta === larga;
            for (let k = 0; mira && k < 60 && !pone.includes(m); k++) await cuadro(); sale.push({ modo, cuando: M.T(r.getAttribute('aria-valuetext')), lee, m, van: corta === larga ? '' : `${corta} y ${larga}`, dibujado: !mira || pone.includes(m), pone: pone.slice(0, 4).join(' / ') });
          }
        }
        Object.assign(C, { fillText, clearRect }); return sale;
      });
      t.exige(l.length > 100, `solo hay ${l.length} momentos que mirar`, p);
      for (const x of l) {
        t.exige(x.m && (x.m.match(/\d+/g) || []).join(' y ') === x.van, `${x.cuando}, al ${x.modo}, los estudios dan ${x.van || 'todos lo mismo'} y la lectura dice «${x.lee.slice(0, 160)}»`, p);
        t.exige(x.dibujado, `${x.cuando}, al ${x.modo}, la lectura dice «${x.m}» y el dibujo, «${x.pone}»`, p);
      }
    }),
    /* La fecha elegida se distingue de un vistazo. La que no se puede elegir se lee, no se confunde con las demás y dice por qué: el motivo va escrito
       junto a la edad y es también su descripción y la de los dos mandos. */
    'las fechas, la elegida y las apagadas': t => Promise.all([t.MESA, raton(1024, 768)].map(m => t.usa(m, { hash: 'queda&edad=20', calma: true }, async p => {
      await t.quieto(p, 300); const mira = () => p.eval(() => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f, q = 1) => [r, g, b].map((v, i) => v * a * q + f[i] * (1 - a * q)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor)), nota = M.q('#n-e');
        return { nota: nota.getClientRects().length ? M.T(nota.textContent) : '', mandos: M.qq('#r-t,#r-e').map(e => e.getAttribute('aria-describedby')).join(), l: M.qq('#fechas button').map(e => { const c = getComputedStyle(e), q = +c.opacity, fondo = sobre(son(c.backgroundColor), pie, q); return { s: M.T(e.textContent), on: e.getAttribute('aria-pressed') === 'true', no: e.disabled, porque: e.getAttribute('aria-describedby'), dice: M.T(e.title), lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo, q), fondo), raya: c.borderTopStyle }; }) };
      });
      const en = `a ${m.ancho} × ${m.alto}`, a = await mira(), no = a.l.filter(x => x.no), si = a.l.filter(x => x.on); t.exige(no.length === 3 && si.length === 1 && /^1 (año|year)$/.test(si[0].s), `${en}, con 20 años están apagadas ${no.map(x => x.s).join(', ')} y elegida ${si.map(x => x.s).join(', ')}`, p);
      t.exige(/\b1 (año|year)\b/.test(a.nota) && a.mandos === 'n-e,n-e', `${en}, junto a la edad pone «${a.nota}», y describe los mandos ${a.mandos}`, p);
      for (const x of a.l) t.exige(x.letra > 4.5 && (x.on ? x.lleno > 3 : x.lleno < 1.5) && x.raya === (x.no ? 'dashed' : 'solid') && x.porque === (x.no ? 'n-e' : null) && x.dice === (x.no ? a.nota : ''), `${en}, «${x.s}»${x.on ? ', elegida' : x.no ? ', apagada' : ''}: relleno ${x.lleno.toFixed(2)}, letra ${x.letra.toFixed(2)}, contorno ${x.raya}, descrita por ${x.porque}, «${x.dice}»`, p);
      await p.eval(mando, '#r-e', 60); await t.quieto(p, 300); const b = await mira(); t.exige(!b.l.some(x => x.no || x.porque || x.dice) && /\b40\b/.test(b.nota), `${en}, con 60 años pone «${b.nota}», y sin poder elegirse o con motivo quedan ${b.l.filter(x => x.no || x.porque || x.dice).map(x => x.s).join(', ')}`, p);
    }))),
    /* El botón que deja correr el tiempo dice lo que hace donde no le quita sitio a nada: las fechas no bajan de fila por él. Donde no cabe, se queda
       en el dibujo de siempre, con su nombre. */
    'el botón de dejar correr el tiempo': t => Promise.all([[768, true], [1024, true], [1100, false], [1280, true], [1920, true]].map(([ancho, dice]) => t.usa(raton(ancho, 800), { hash: 'queda&hace=120d', calma: true }, async p => {
      await t.quieto(p, 300); const mira = () => p.eval(() => { const M = window.__mira, b = M.q('#b-play'), s = M.qq('b', b).filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible'), alto = M.q('#f-tiempo').getBoundingClientRect().height, q = b.style; q.cssText = 'width:36px;padding:0'; const suelto = M.q('#f-tiempo').getBoundingClientRect().height; q.cssText = ''; return { pone: s.map(e => M.T(e.textContent)).join(' '), ancho: b.getBoundingClientRect().width, alto, suelto }; });
      const a = await mira(); t.exige(dice ? /^(hasta hoy|to today)$/.test(a.pone) : !a.pone && a.ancho < 40, `a ${ancho} de ancho, el botón dice «${a.pone}» y mide ${a.ancho}`, p); t.exige(a.alto === a.suelto, `a ${ancho} de ancho, por el rótulo del botón la fila pasa de ${a.suelto} a ${a.alto}`, p);
    }))),
    /* La pista es para quien llega por primera vez: ni con un enlace, ni al volver a donde se dejó, ni después de haberle hecho caso. */
    'la pista, solo en la escena de partida': t => Promise.all([t.MESA, t.MOVIL].map(async m => {
      const hay = p => p.eval(() => { const h = document.getElementById('hint'); return h && !h.classList.contains('off') ? window.__mira.T(h.textContent) : ''; });
      await Promise.all(['censo', 'censo&modo=pesar', 'queda', 'ritmo'].map(hash => t.usa(m, { hash, calma: true }, async p => { await t.quieto(p, 300); const s = await hay(p); t.exige(!s, `con #${hash} sale «${s}»`, p); })));
      await t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); t.exige(await hay(p), 'en la primera visita no sale', p); await t.pulsa(p, '#modos [data-v="pesar"]'); await t.quieto(p, 900); const s = await hay(p); t.exige(!s, `después de pulsar «pesar» sigue «${s}»`, p);
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); const r = await ve(p), z = await hay(p); t.exige(r.modo === 'pesar' && !z, `al volver se ve ${r.modo}, y sale «${z}»`, p);
      });
    })),
    /* La interfaz se aprieta por pasos cuando al dibujo le falta sitio, y mientras se lleva un mando o corre el tiempo no se afloja, para que no baile bajo el dedo. Pero
       se afloja al soltarlo y con cada opción que se elige: si no, la misma escena se ve más apretada por haber pasado antes por otra con la lectura más
       larga, y no como en una visita nueva. Se le pone a mano el paso más fuerte, que a este tamaño no hace falta y solo toca al pie */
    'la interfaz no se queda apretada': t => t.usa(t.MESA, { hash: 'queda&hace=10a', calma: true }, async p => {
      await t.quieto(p, 300); const tiene = () => p.eval(() => document.documentElement.classList.contains('ap4')), pon = async () => { await p.eval(() => document.documentElement.classList.add('ap4')); await t.espera(250); };
      if (!t.exige(!await tiene(), 'a 1280 × 800 la interfaz sale con el paso más fuerte del apriete, y así la prueba no vale', p)) return;
      await pon(); t.exige(await tiene(), 'el apriete puesto a mano no aguanta ni sin tocar nada, y así la prueba no vale', p);
      /* con movimiento reducido el tiempo va de fecha en fecha, cada 1,7 s: se mira después de la primera, con el tiempo todavía corriendo */
      await p.eval(() => window.__mira.q('#b-play').click()); await pon(); await t.espera(2100); const r = await p.eval(() => ({ corre: window.__mira.q('#b-play').getAttribute('aria-pressed') === 'true', tiene: document.documentElement.classList.contains('ap4') }));
      t.exige(r.corre && r.tiene, r.corre ? 'la interfaz se afloja con el tiempo corriendo' : 'el tiempo se ha parado antes de poder mirarlo, y así la prueba no vale', p);
      if (r.corre) await p.eval(() => window.__mira.q('#b-play').click()); await t.quieto(p, 300); t.exige(!await tiene(), 'tras parar el tiempo, la interfaz sigue apretada', p); await pon();
      t.exige(await t.pulsa(p, '#modos button[aria-pressed="false"]'), 'no se puede pulsar la otra manera de mirar', p); await t.quieto(p, 300); t.exige(!await tiene(), 'tras cambiar entre contar y pesar, la interfaz sigue apretada como la dejó la escena anterior', p);
      await pon(); const [a, b] = await p.eval(() => { const r = window.__mira.q('#r-e').getBoundingClientRect(), y = r.top + r.height / 2; return [[r.left + r.width * .3, y], [r.left + r.width * .7, y]]; });
      const lleva = p.arrastra(a, b, { queda: 2500 }); await t.espera(1200); const cogido = await tiene(); await lleva; await t.quieto(p, 300);
      t.exige(cogido, 'la interfaz se afloja con el mando de la edad todavía cogido', p); t.exige(!await tiene(), 'tras soltar el mando de la edad, la interfaz sigue apretada', p);
    }),
  },
};
