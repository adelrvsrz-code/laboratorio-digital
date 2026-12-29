/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Por qué el cielo es azul». El formato, en su FICHA.
   Uso: node base/base-pruebas.js cielo */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, las fichas y los interruptores puestos, los mandos (lo que dicen y por dónde van, de 0 a 100), la lectura, lo que
   haya abierto encima y lo guardado para otra visita. Y lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura');
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, puesto: M.qq('.chipb[aria-pressed=true]').filter(M.seVe).map(e => e.dataset.v || e.id).join(' '), mandos: M.qq('input[type=range]').filter(M.seVe).map(e => M.T(e.getAttribute('aria-valuetext'))).join(' '), van: M.qq('input[type=range]').filter(M.seVe).map(e => Math.round(100 * (e.value - e.min) / (e.max - e.min))).join(' '),
    lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('cielo:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* los rótulos del último fotograma del dibujo, con la caja de cada uno. Para que se vuelva a pintar lo mismo se le dice al mando de la sala el valor
   que ya tiene: así no se toca el tamaño de la ventana, que volvería a medirlo todo y escondería lo que solo falla con la escena quieta */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C; let l = [];
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); };
  C.fillText = function (s, x, y) {
    if (this.canvas.id === 'scene' && s) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x, b = this.textBaseline === 'middle' ? y + px * .36 : y; l.push({ s: M.T(s), l: x0, r: x0 + w, t: b - px * .74, b: b + px * .2 }); }
    return fillText.apply(this, arguments);
  };
  M.q(document.body.dataset.vista === 'cielo' ? '#r-sol' : '#r-masa').dispatchEvent(new Event('input', { bubbles: true })); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); Object.assign(C, { fillText, clearRect });
  return { l, techo: M.q('.arriba').getBoundingClientRect().bottom, suelo: M.q('#dock').getBoundingClientRect().top, ancho: innerWidth };
});
/* los que se pisan y los que se salen del dibujo */
const estorban = ({ l, techo, suelo, ancho }) => {
  const pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
  return [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...l.filter(a => a.l < 4 || a.r > ancho - 4 || a.t < techo - 2 || a.b > suelo + 1).map(a => `«${a.s}» se sale`)];
};
const cifras = s => s.match(/\d+(?:[ .,]\d+)*/g) || [], frases = s => s.match(/[^.]+?(?:\.\d+[^.]*?)*\.(?= |$)/g) || [], deEje = s => /^\d+( nm|°)?$/.test(s);

module.exports = {
  salas: { cielo: { dedo: [[.1, .15], [.1, .45]], raton: [[.1, .2], [.1, .6]] } },      // el Sol sube y baja por la izquierda
  dibujo: { rayo: 280, cielo: 265 },
  enlaces: {
    'rayo&alt=0': 'Con el Sol en el horizonte',
    'cielo&sol=-4': ['Sol 4° bajo el horizonte', 'puro al 28 %'],
  },
  vuelve: true,
  propias: {
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada; y mientras se arrastra el Sol,
       tampoco: al pararse, dónde se ha quedado. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'cielo', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con la hora azul', clic, '#soles [data-v="azul"]'], ['con el mando del Sol', mando, '#r-sol', 20], ['sin ozono', clic, '#b-ozono'], ['desde un avión', clic, '#lugares [data-v="avion"]'], ['sin aire', mando, '#r-aire', 0], ['con la pestaña de la sala 1', clic, '#t-rayo'], ['con el Sol a 0°', clic, '#alturas [data-v="0"]'], ['con el aire que desvía todo por igual', clic, '#b-gris'], ['con la tecla s', tecla, 's'], ['con la tecla 2', tecla, '2'], ['con un enlace', pon, 'rayo&alt=5']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice === lee && sinVer.startsWith(lee), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), t0 = performance.now(), va = () => (performance.now() - t0) / 1000; while (voz.textContent && va() < 12) await new Promise(z => setTimeout(z, 50)); return Math.round(va() * 10) / 10; }); t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
      }),
      /* al arrastrar el Sol la lectura cambia sin parar, y solo se oye la que lleva siete décimas quieta. Se mide ese tiempo, y no cuántas pasan
         antes de oír la primera: con la máquina ocupada, el propio arrastre puede pararse más que eso a la mitad */
      t.usa(t.MESA, { hash: 'cielo' }, async p => {
        await t.quieto(p, 900, 8000); const [x, a, b] = await p.eval(() => {
          const M = window.__mira, lec = M.q('#lectura'), voz = M.q('#live'), lee = () => M.T(lec.textContent), o = window.__oido = { pasan: 0, ultima: lee(), cambia: 0, dichos: [] }, mira = (e, f) => new MutationObserver(f).observe(e, { childList: true, characterData: true, subtree: true });
          mira(lec, () => { const s = lee(); if (s !== o.ultima) { o.ultima = s; o.cambia = performance.now(); o.pasan++; } });
          mira(voz, () => { const s = M.T(voz.textContent); if (s) o.dichos.push([s, s === lee(), Math.round(performance.now() - o.cambia)]); });
          const a = M.q('.arriba').getBoundingClientRect().bottom, b = M.q('#dock').getBoundingClientRect().top; return [innerWidth * .3, a + (b - a) * .15, a + (b - a) * .7];
        });
        await p.arrastra([x, a], [x, b], { pasos: 60 }); const { pasan, ultima, dichos } = await p.eval(async () => { const o = window.__oido; for (const t0 = performance.now(); performance.now() - o.cambia < 1500 && performance.now() - t0 < 20000;) await new Promise(requestAnimationFrame); return o; });
        t.exige(pasan > 9 && dichos.length && dichos[dichos.length - 1][0] === ultima && dichos.every(([, es, ms]) => es && ms > 600), `al arrastrar el Sol pasan ${pasan} lecturas, y se oye ${dichos.map(([s, es, ms]) => `«${s.slice(0, 60)}» a los ${ms} ms del último cambio${es ? '' : ', cuando se ve otra cosa'}`).join('; ') || 'nada'}; al final se ve «${ultima.slice(0, 60)}»`, p);
      }),
    ]),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo. Lo mismo en cualquier
       pantalla: también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. En ellas el orden de las
       frases puede ser otro, y el titular de la sala 2 más corto, pero con las mismas cifras. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['rayo', 'rayo&alt=5', 'rayo&alt=0&gris=1', 'rayo&plano=1', 'cielo', 'cielo&sol=-4&ozono=0', 'cielo&sol=0&aire=everest', 'cielo&sol=90&aire=doble', 'cielo&aire=nada'];
      const lee = (m, i) => t.usa(m, { calma: true }, async p => {
        const l = [], dibujado = []; await t.quieto(p, 300);
        for (const h of van) { await ir(t, p, h); const { sinVer } = await ve(p); l.push(['#' + h, sinVer]); if (!i) dibujado.push([h, (await rotulos(p)).l.map(x => x.s).filter(s => !deEje(s)), sinVer]); }
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 11; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 10) await p.eval(clic, '#c-next'); } return { l, dibujado };
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(640, 360), dedo(480, 320)], [mesa, ...otras] = await Promise.all(tamanos.map(lee));
      const suyo = { es: { rayo: /el color del Sol: .*cada cono .*L, \d+ %; M, \d+ %; S, \d+ %/, cielo: /sale de un modelo/ }, en: { rayo: /the colour of the Sun: .*each cone .*L, \d+%; M, \d+%; S, \d+%/, cielo: /comes from a model/ } }[t.idioma];
      for (const [h, l, s] of mesa.dibujado) {      /* «0 cd/m²» se lee «negro» */
        const hay = cifras(s), faltan = l.filter(s => !/^0 /.test(s)).flatMap(cifras).filter(c => !hay.includes(c)); t.exige(l.length > 4 && !faltan.length, `en #${h}, de lo que dicen los rótulos (${l.join(' / ')}) no se encuentra ${faltan.join(', ')}: «${s}»`);
        for (const sala in suyo) t.exige(suyo[sala].test(s) === h.startsWith(sala), `en #${h} se encuentra «${s}»: en la sala 1, y solo en ella, se dice de qué color queda el Sol y qué responde cada cono; en la 2, que el cielo sale de un modelo`);
      }
      for (const [donde, s] of mesa.l) { const f = frases(s), dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(s.length > 60 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      const partes = s => { const [titular, ...resto] = frases(s); return [cifras(titular || '').join(' '), ...resto.sort()].join(' | '); };
      otras.forEach(({ l }, i) => l.forEach(([donde, s], j) => t.exige(partes(s) === partes(mesa.l[j][1]), `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s.slice(0, 300)}», y en una pantalla grande, «${mesa.l[j][1].slice(0, 300)}»`)));
    },
    /* Donde la lectura no cabe entera se acorta, pero no se queda en blanco ni se corta, ni pierde de su titular la pureza del color, que es lo que
       dice cuánto de azul tiene: en el móvil más estrecho, en uno corriente, tumbado y en la pantalla más pequeña del barrido. */
    'la lectura, nunca en blanco': t => Promise.all([t.usa(dedo(390, 664), { hash: 'rayo', calma: true }, async p => {
      /* y en un iPhone con las barras de Safari, la de la sala 1 cabe entera, con sus tres frases, a cualquier altura con marca: ocho letras más en la segunda le quitaban la última */
      await t.quieto(p, 300); const l = await p.eval(async () => { const M = window.__mira, l = []; for (const a of ALTURAS) { M.q(`#alturas [data-v="${a}"]`).click(); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); l.push([a, M.T(M.q('#lectura').textContent)]); } return l; });
      const cortas = l.filter(([, s]) => frases(s).length !== 3); t.exige(l.length > 4 && !cortas.length, `a 390 × 664 la lectura no cabe entera: ${cortas.map(([a, s]) => `con el Sol a ${a}°, «${s}»`).join('; ')}`, p);
    }), ...[dedo(320, 568), dedo(360, 640), dedo(568, 320), dedo(480, 320)].map(m => t.usa(m, { hash: 'rayo', calma: true }, async p => {
      await t.quieto(p, 300); const [n, mal] = await p.eval(async () => {
        const e = window.__mira.q('#lectura'), van = [], mal = []; for (const a of ALTURAS) for (const s of ['', '&gris=1', '&plano=1']) van.push('rayo&alt=' + a + s); for (const s of [...SOLES.map(o => o.e), SOL.min, SOL.max, 2.5]) for (const l of LUGARES) for (const o of ['', '&ozono=0']) van.push('cielo&sol=' + s + '&aire=' + l.id + o);
        for (const h of van) {
          await new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }); await new Promise(requestAnimationFrame); const s = window.__mira.q('#lec-t').textContent;
          if (!s || e.scrollHeight > e.clientHeight + 1 || /^cielo.*(everest|mar|doble)/.test(h) && !(/%/.test(s) || s.includes(T.ui['tono.casiblanco']))) mal.push('#' + h + ' «' + s + '»');
        } return [van.length, mal];
      });
      t.exige(n > 90 && !mal.length, `a ${m.ancho} × ${m.alto}, de ${n} escenas, la lectura se queda en blanco, no cabe o no dice la pureza en ${mal.length}: ${mal.slice(0, 4).join(', ')}`, p);
    }))]),
    /* La dirección dice lo que se ve: el nombre de una sala la abre; una cantidad que se sale va al extremo; lo que no existe y lo de la otra sala no
       cuentan, y lo que falta es lo de siempre, no lo que hubiera. Nada de eso cambia lo guardado, que es lo de las dos salas: al recargar, al volver
       atrás y al volver sin enlace, las dos están como se dejaron. Un enlace nuevo cierra la ventana o el recorrido, que hablarían de otra escena; uno
       que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'cielo&sol=10&aire=avion&ozono=0', van = {
        inventado: '', 'inventado&alt=999&aire=foo': '', constructor: '', '%E0%A4%A': '', '&alt=0': '', RAYO: 'rayo', 'El cielo': 'cielo', 'a-ray': 'rayo',
        'rayo&alt=999': 'rayo', 'rayo&alt=-3': 'rayo&alt=0', 'rayo&alt=7': 'rayo&m=7.731', 'rayo&m=99': 'rayo&alt=0', 'rayo&m=0.2': 'rayo', 'rayo&alt=constructor': 'rayo', 'rayo&gris=si&plano=7': 'rayo', 'rayo&plano=1&gris=1': 'rayo&gris=1&plano=1', 'rayo&alt=0&sol=-4&ozono=0': 'rayo&alt=0',
        'cielo&sol=999': 'cielo&sol=90', 'cielo&sol=-30&aire=foo': 'cielo&sol=-6', 'cielo&sol=12.3': 'cielo&sol=12.5', 'cielo&aire=9': 'cielo&aire=doble', 'cielo&aire=constructor&ozono=no': 'cielo', 'cielo&alt=0&gris=1': 'cielo',
      };
      const visto = debe => {      /* las fichas, lo que dice el mando principal y por dónde va, según una dirección */
        const [sala, ...l] = debe.split('&'), q = Object.fromEntries(l.map(x => x.split('='))); if (sala === 'rayo') return [[q.m ? '' : q.alt || '90', q.gris && 'gris', q.plano && 'plano'].filter(Boolean).join(' '), ...({ '': [/^1 vez$/, 0], 0: [/^38,1 veces$/, 100] }[q.alt || (q.m ? 'm' : '')] || [/^7,73 veces$/, 56])];
        const sol = q.sol || '60'; return [[{ 60: 'alto', 10: 'bajo', 0: 'puesta', '-4': 'azul' }[sol], q.aire || 'mar', !q.ozono && 'b-ozono'].filter(Boolean).join(' '), new RegExp('^' + sol.replace('-', '−').replace('.', ',') + '° '), Math.round((+sol + 6) / .96)];
      };
      const pide = (r, debe, donde, p) => {
        const [puesto, mandos, va] = visto(debe); t.exige(r.hash === debe && r.sala === debe.split('&')[0] && r.puesto === puesto && mandos.test(r.mandos) && +r.van.split(' ')[0] === va, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${r.puesto}, ${r.mandos}, con los mandos al ${r.van} %; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['inventado&alt=999&aire=foo', '%E0%A4%A', 'El cielo', 'rayo&alt=7', 'rayo&alt=0&sol=-4&ozono=0', 'cielo&sol=-30&aire=foo', 'cielo&alt=0&gris=1'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'rayo', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, otra, debe] of [['cielo&alt=0&gris=1', 'rayo', 'rayo'], ['rayo&alt=0&sol=-4&ozono=0', 'cielo', 'cielo']]) { await ir(t, p, hash); await t.pulsa(p, '#t-' + otra); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `tras #${hash}, al pasar a la otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p); }
        /* lo de las dos no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        await ir(t, p, habia); await t.pulsa(p, '#t-rayo'); await t.pulsa(p, '#alturas [data-v="5"]'); await t.pulsa(p, '#b-gris'); await t.quieto(p, 700); const suyo = 'rayo&alt=5&gris=1';
        const estan = async como => { for (const [sala, debe] of [['cielo', habia], ['rayo', suyo]]) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe && r.puesto === visto(debe)[0], `${como}, en #t-${sala} se ve #${r.hash}, y había #${debe}`, p); } };
        await p.recarga(); await t.quieto(p, 300); let r = await ve(p); t.exige(r.hash === suyo && r.puesto === '5 gris', `al recargar se ve #${r.hash}, con ${r.puesto}`, p); await estan('al recargar');
        await ir(t, p, 'cielo&sol=30'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.puesto === '5 gris', `al volver atrás se ve #${r.hash}, con ${r.puesto}`, p); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#inventado&alt=999&aire=foo')); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.puesto === '5 gris', `al llegar con #inventado&alt=999&aire=foo, con ${r.guardado} guardado, se ve #${r.hash}`, p);
        /* y un cambio en la otra sala que dura menos de lo que se tarda en guardar, tampoco */
        await p.eval(() => { for (const s of ['#t-cielo', '#soles [data-v="puesta"]', '#t-rayo']) window.__mira.q(s).click(); }); await t.quieto(p, 700); r = await ve(p); t.exige(r.hash === suyo && /sol=0/.test(r.guardado), `una altura del Sol elegida deprisa en la otra sala no se guarda: hay ${r.guardado}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'rayo&gris=1'); r = await ve(p); t.exige(r.hash === 'rayo&gris=1' && r.puesto === '90 gris' && !r.abierto, `con ${sel} pulsado, al ir a #rayo&gris=1 se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las dos salas, se cierre como se cierre; y mientras dura, lo guardado para otra visita
       no cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), enlace = 'cielo&sol=30', suyo = 'sol=20&aire=avion&ozono=0', todo = 'rayo&alt=10&gris=1&' + suyo, de = { rayo: 'rayo&alt=10&gris=1', cielo: 'cielo&' + suyo, '': enlace };
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'rayo'], ['con Escape', p => p.tecla('Escape'), 4, 'rayo'], ['con su botón', p => t.pulsa(p, '#b-tour'), 8, 'rayo'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 10, 'rayo'], ['con otra pestaña', p => t.pulsa(p, '#t-cielo'), 3, 'cielo', grande], ['con una tecla', p => p.tecla('2'), 7, 'cielo'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-rayo'), 2, 'rayo', grande], ['con un enlace', p => ir(t, p, enlace), 6, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.cielo, calma: true }, async p => {
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-rayo'); await t.pulsa(p, '#alturas [data-v="10"]'); await t.pulsa(p, '#b-gris'); await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de.rayo && a.guardado === todo, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'rayo' || c.sinVer === a.sinVer && c.van === a.van), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», con el mando al ${c.van} %, y tendría que ser #${de[sala]}, y el mando al ${a.van} %`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === todo, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!sala) return;
        for (const s of ['cielo', 'rayo']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 7; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.sala === 'cielo' && b.guardado === null, `en una primera visita, en la octava parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'rayo' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(() => { for (const s of ['#b-gris', '#b-tour']) window.__mira.q(s).click(); }); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'rayo&gris=1', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
        /* la parada 7 tiene la misma dirección que lo que se estaba viendo, pero no lo mismo en la otra sala: al recargar después de cerrarlo tampoco se pierde */
        await p.tecla('Escape'); await t.pulsa(p, '#t-cielo'); await t.quieto(p, 700); const a = await ve(p);
        await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const z = await ve(p); t.exige(z.abierto && z.hash === a.hash && a.hash === 'cielo', `en la séptima parada se ve #${z.hash}, y antes #${a.hash}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); await p.recarga(); await t.quieto(p, 300); await t.pulsa(p, '#t-rayo'); await t.quieto(p, 700); const y = await ve(p); t.exige(y.puesto === '90 gris' && y.hash === 'rayo&gris=1', `cerrado el recorrido y recargada, la otra sala es #${y.hash}`, p);
      });
    },
    /* Las cifras que da la lectura van también en el dibujo, junto a lo que miden, y son las mismas: en la gráfica, qué parte del azul y del rojo sigue
       recta; en el cielo, el color de sus tres puntos, donde cabe su lista (2), y el aire que se cruza, contado en los dos igual. El cielo dice que sale
       de un modelo. Y ningún rótulo pisa a otro ni se sale. */
    'las cifras de la lectura, también en el dibujo': async t => {
      const [azul, rojo, modelo] = { es: [/% del azul$/, /% del rojo$/, /^cielo calculado/], en: [/% of (the )?blue/, /% of (the )?red/, /^(sky calculated|calculated sky)/] }[t.idioma];
      await Promise.all([[t.MESA, 2], [raton(1920, 1000), 2], [raton(1024, 768), 2], [raton(761, 561), 2], [dedo(768, 1024), 2], [t.MOVIL, 2], [dedo(430, 740), 2], [dedo(360, 640), 2], [dedo(844, 390), 2], [dedo(320, 568), 1], [dedo(640, 331), 1]].map(([m, cabe]) => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); for (const hash of ['rayo', 'rayo&alt=10&plano=1', 'rayo&alt=2', 'rayo&alt=0', 'rayo&alt=5&gris=1', 'cielo', 'cielo&sol=90', 'cielo&sol=0&aire=everest', 'cielo&sol=-4', 'cielo&sol=-4&ozono=0', 'cielo&aire=globo', 'cielo&aire=nada']) {
          await ir(t, p, hash); const { sinVer } = await ve(p), r = await rotulos(p), l = r.l.map(x => x.s), mal = estorban(r), en = `a ${m.ancho} × ${m.alto}, con #${hash}, pone ${l.map(s => `«${s}»`).join(', ')}`, hay = q => l.find(s => q.test(s)) || '', leidas = ` ${cifras(sinVer).join(' ')} `;
          t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, con #${hash}, ${mal.slice(0, 3).join('; ')}`, p);
          if (hash.startsWith('rayo')) { t.exige(cifras(hay(azul))[0] === cifras(sinVer)[0] && cifras(hay(rojo))[0] === cifras(sinVer)[hash.includes('gris') ? 0 : 2], `${en}, y se lee «${sinVer.slice(0, 110)}»`, p); continue; }
          const colores = l.filter(s => / nm/.test(s)); t.exige(colores.every(s => leidas.includes(` ${cifras(s).join(' ')} `)) && colores.length === (cabe > 1 ? sinVer.match(/ nm/g) || [] : []).length, `${en}, y se lee «${sinVer}»`, p); t.exige(hay(modelo), `${en}: falta que el cielo sale de un modelo`, p);
          const aire = await p.eval(() => window.__mira.T(T.ui['cv.cenit'])), veces = l.filter(s => s.endsWith(aire)); if (m === t.MESA) t.exige(hash.includes('nada') ? !veces.length : hash.includes('sol=-4') ? veces.length === 1 : veces.length === 2 && (veces[0] === veces[1]) === hash.includes('sol=0') && (veces[0] === aire) === hash.includes('sol=90'), `${en}: el aire que cruzan la luz del Sol y la mirada al horizonte, ${veces.join(' y ')}`, p);
        }
      })));
    },
    /* La ficha elegida se distingue de un vistazo: rellena, como su pestaña. Un interruptor puesto no se rellena, que se encendería como si fuera otra
       opción de la fila: lleva su luz. Y lo que se puede pulsar se ve: letra y contorno. */
    'lo elegido y lo que se puede pulsar': t => Promise.all([t.MESA, t.MOVIL].flatMap(m => ['rayo&alt=30&gris=1', 'cielo&sol=10'].map(hash => t.usa(m, { hash, calma: true }, async p => {
      await t.quieto(p, 300); const l = await p.eval(() => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f) => [r, g, b].map((v, i) => v * a + f[i] * (1 - a)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor));
        return M.qq('.chipb').filter(e => e.getClientRects().length).map(e => { const c = getComputedStyle(e), fondo = sobre(son(c.backgroundColor), pie), foco = getComputedStyle(e, '::before'); return { s: M.T(e.textContent), on: e.getAttribute('aria-pressed') === 'true', luz: e.matches('.conmuta') && (foco.content !== 'none' ? entre(sobre(son(foco.backgroundColor), fondo), fondo) : 0), lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo), fondo), borde: entre(sobre(son(c.borderTopColor), pie), pie) }; });
      });
      const en = `a ${m.ancho} × ${m.alto}, con #${hash}`, fichas = l.filter(x => x.luz === false); t.exige(l.length > 7 && fichas.filter(x => x.on).length === (hash.startsWith('rayo') ? 1 : 2), `${en} están elegidas ${fichas.filter(x => x.on).map(x => x.s).join(', ')}`, p);
      for (const x of l) t.exige(x.letra > 4.5 && (x.luz === false && x.on ? x.lleno > 3 : x.lleno < 1.5 && x.borde > 3) && (x.luz === false || (x.on ? x.luz > 3 : x.luz < 1.1)), `${en}, «${x.s}»${x.on ? ', puesto' : ''}: relleno ${x.lleno.toFixed(2)}, letra ${x.letra.toFixed(2)}, contorno ${x.borde.toFixed(2)}${x.luz === false ? '' : ', luz ' + x.luz.toFixed(2)}`, p);
    })))),
    /* La pista es para quien llega por primera vez: ni con un enlace, ni al volver a donde se dejó, ni después de haberle hecho caso. Y no tapa las dos
       cifras de la gráfica, que son lo primero que hay que ver. */
    'la pista, solo en la escena de partida': t => {
      const hay = p => p.eval(() => { const h = document.getElementById('hint'); return h && !h.classList.contains('off') ? window.__mira.T(h.textContent) : ''; });
      const limpia = m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); t.exige(await hay(p), `a ${m.ancho} × ${m.alto}, en la primera visita no sale`, p);
        const h = await p.eval(() => { const { left: l, right: r, top: t, bottom: b } = document.getElementById('hint').getBoundingClientRect(); return { l, r, t, b, pie: document.getElementById('dock').getBoundingClientRect().top }; }), l = (await rotulos(p)).l.filter(a => /%/.test(a.s)), tapa = l.filter(a => Math.min(a.r, h.r) > Math.max(a.l, h.l) && Math.min(a.b, h.b) > Math.max(a.t, h.t));
        t.exige(l.length > 1 && !tapa.length && h.b <= h.pie && h.l >= 0 && h.r <= m.ancho, `a ${m.ancho} × ${m.alto}, la pista va de ${Math.round(h.t)} a ${Math.round(h.b)}, con el pie en ${Math.round(h.pie)}, y tapa ${tapa.map(a => `«${a.s}»`).join(' y ') || 'nada'}`, p);
      });
      const sinElla = m => Promise.all(['rayo', 'rayo&alt=0', 'cielo', 'inventado'].map(hash => t.usa(m, { hash, calma: true }, async p => { await t.quieto(p, 300); const s = await hay(p); t.exige(!s, `con #${hash} sale «${s}»`, p); })));
      const vuelta = m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#alturas [data-v="0"]'); await t.quieto(p, 900); const s = await hay(p); t.exige(!s, `después de pulsar 0° sigue «${s}»`, p);
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); const r = await ve(p), z = await hay(p); t.exige(r.puesto === '0' && !z, `al volver se ve ${r.puesto}, y sale «${z}»`, p);
      });
      return Promise.all([...[t.MESA, t.MOVIL, dedo(360, 640), dedo(320, 568), dedo(375, 553), dedo(844, 390), dedo(640, 331)].map(limpia), ...[t.MESA, t.MOVIL].flatMap(m => [sinElla(m), vuelta(m)])]);
    },
    /* La interfaz se aprieta por pasos cuando al dibujo le falta sitio, y mientras se lleva un mando no se afloja, para que no baile bajo el dedo. Pero
       se afloja al soltarlo y con cada opción que se elige: si no, la misma escena se ve más apretada por haber pasado antes por otra con la lectura más
       larga, y no como en una visita nueva. Se le pone a mano el paso más fuerte, que a este tamaño no hace falta y solo toca al pie */
    'la interfaz no se queda apretada': t => t.usa(t.MESA, { hash: 'cielo', calma: true }, async p => {
      await t.quieto(p, 300); const tiene = () => p.eval(() => document.documentElement.classList.contains('ap4')), pon = async () => { await p.eval(() => document.documentElement.classList.add('ap4')); await t.espera(250); };
      if (!t.exige(!await tiene(), 'a 1280 × 800 la interfaz sale con el paso más fuerte del apriete, y así la prueba no vale', p)) return;
      await pon(); t.exige(await tiene(), 'el apriete puesto a mano no aguanta ni sin tocar nada, y así la prueba no vale', p);
      /* el interruptor del ozono, que ese paso del apriete no esconde */
      t.exige(await t.pulsa(p, '#b-ozono'), 'no se puede pulsar el interruptor del ozono', p); await t.quieto(p, 300); t.exige(!await tiene(), 'tras quitar el ozono, la interfaz sigue apretada como la dejó la escena anterior', p);
      await pon(); const [a, b] = await p.eval(() => { const r = window.__mira.q('#r-sol').getBoundingClientRect(), y = r.top + r.height / 2; return [[r.left + r.width * .3, y], [r.left + r.width * .7, y]]; });
      const lleva = p.arrastra(a, b, { queda: 2500 }); await t.espera(1200); const cogido = await tiene(); await lleva; await t.quieto(p, 300);
      t.exige(cogido, 'la interfaz se afloja con el mando del Sol todavía cogido', p); t.exige(!await tiene(), 'tras soltar el mando del Sol, la interfaz sigue apretada', p);
    }),
  },
};
