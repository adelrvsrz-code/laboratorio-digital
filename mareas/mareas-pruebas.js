/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Dos mareas al día». El formato, en su FICHA.
   Uso: node base/base-pruebas.js mareas */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, su manera de mirar, el pie, la pista, lo que haya abierto encima y lo guardado para otra visita */
const ve = p => p.eval(() => {
  const M = window.__mira, h = M.q('#hint'), d = M.q('dialog[open],#cartela.open'), m = M.qq('.seg [aria-pressed=true]').find(M.seVe);
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, modo: m ? m.dataset.v : '', lee: M.T(M.q('#lectura').textContent), pista: h && +getComputedStyle(h).opacity > 0 && M.seVe(h) ? M.T(h.textContent) : '', abierto: d ? d.id : '', guardado: localStorage.getItem('mareas:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event(e.matches('select') ? 'change' : 'input', { bubbles: true })); };
const anda = () => window.__mira.q('#b-anda').classList.contains('va');
/* los rótulos del último fotograma del dibujo, con la caja de cada uno, el disco de la Luna de la sala 1, que se conoce por su color, y la caja de
   la pista si está a la vista. El dibujo se pinta otra vez al cerrarse una ficha: así no se toca el tamaño de la ventana, que volvería a medirlo
   todo y escondería lo que solo falla con la escena quieta */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect, arc, fill } = C; let l = [], disco, luna;
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); };
  C.arc = function (x, y, r, ...a) { disco = { x, y, r }; return arc.call(this, x, y, r, ...a); };
  C.fill = function (...a) { if (this.canvas.id === 'scene' && this.fillStyle === '#d5d9e6') luna = disco; return fill.apply(this, a); };
  C.fillText = function (s, x, y) {
    if (this.canvas.id === 'scene' && s && this.globalAlpha > .05) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x; l.push({ s: M.T(s), px, l: x0, r: x0 + w, t: y - px * .74, b: y + px * .2 }); }
    return fillText.apply(this, arguments);
  };
  for (let i = 0; i < 3; i++) { M.q('#d-ficha').dispatchEvent(new Event('close')); await new Promise(requestAnimationFrame); } Object.assign(C, { fillText, clearRect, arc, fill });
  const h = M.q('#hint'), caja = (e, s) => { const r = e.getBoundingClientRect(); return { s, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  return { l, luna, pista: h && M.seVe(h) ? caja(h, 'la pista') : null, mandos: M.qq('.salas,.tools button,#dock button,#dock output').filter(M.seVe).map(e => caja(e, M.T(e.textContent).slice(0, 30))), techo: caja(M.q('.arriba')).b, suelo: caja(M.q('#dock')).t, ancho: innerWidth };
});
/* sus parejas que se pisan o que casi se tocan, los que tapan la Luna, los que se salen del dibujo y lo que tapa la pista */
const estorban = ({ l, luna, pista, mandos, techo, suelo, ancho }) => {
  const pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -1.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -1.5;
  return [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...luna ? l.filter(a => Math.hypot(Math.max(a.l - luna.x, 0, luna.x - a.r), Math.max(a.t - luna.y, 0, luna.y - a.b)) < luna.r + 2).map(a => `«${a.s}» tapa la Luna`) : ['no se ve la Luna'], ...l.filter(a => a.l < 6 || a.r > ancho - 6 || a.t < techo - 2 || a.b > suelo + 2).map(a => `«${a.s}» se sale`), ...pista ? [...l, ...mandos].filter(a => pisa(a, pista)).map(a => `la pista tapa «${a.s}»`) : [], ...pista && (pista.l < 4 || pista.r > ancho - 4) ? ['la pista se sale'] : []];
};

module.exports = {
  salas: { 'luna-y-sol': { dedo: 'arrastre', raton: [[.55, .4], [.55, .7]] }, mar: { dedo: 'arrastre', raton: [[.8, .5], [.6, .5]] } },
  dibujo: { caer: { es: 305, en: 290 }, 'luna-y-sol': 395, mar: 380 },
  enlaces: {
    'caer&v=tierra&h=60&d=356400': 'Según la cuenta, en 1 h las gotas de delante le sacan 9,2 m a la Tierra',
    'luna-y-sol&p=cadiz&t=2026-12-24T01:30': 'En Cádiz, según la cuenta, la marea de ese día es de 3,16 m',
    'luna-y-sol&p=alicante&t=2026-12-24T01:30': 'En Alicante, según los satélites, la marea de ese día es de 0,20 m',
    'luna-y-sol&p=port-adelaide&t=2027-05-14': 'En Port Adelaide, según la cuenta, la marea de ese día es de 1,03 m',
    'mar&p=cadiz&t=2026-12-24T05:00&v=dibujo': 'el mar en Cádiz estaría 0,04 m bajo su nivel medio',
  },
  marcha: ['#b-anda', '.va'],
  vuelve: true,
  propias: {
    /* la dirección espera a que la escena se pare, y con el mar en marcha no se para: se quedaba la de la sala anterior */
    'la dirección, con el mar en marcha': t => t.usa(t.MESA, {}, async p => {
      await t.quieto(p); await t.pulsa(p, '#t-mar'); await t.pulsa(p, '#b-anda');
      const { hash } = await t.estado(p); t.exige(hash.startsWith('#mar'), `es la de otra sala: «${hash}»`, p);
    }),
    /* lo que la página hace sola no es un cambio de quien la visita: al arrancar despliega el atlas y vuelve a medir, y medio
       segundo después escribía «#caer»; y la hora de ahora mismo corre (se mira cada cinco segundos), y al pasar a la siguiente
       también la escribía. Dos primeras visitas acababan con direcciones distintas según lo deprisa que fuera la máquina */
    'la dirección, en una primera visita': t => t.usa(t.MOVIL, { calma: true }, async p => {
      await t.quieto(p); await t.espera(1500);
      let { hash } = await t.estado(p); t.exige(!hash, `se escribe sola, sin que nadie toque nada: «${hash}»`, p);
      await p.eval(() => { const ahora = Date.now; Date.now = () => ahora() + 600000; }); await t.espera(6500);
      ({ hash } = await t.estado(p)); t.exige(!hash, `se escribe sola al correr la hora: «${hash}»`, p);
    }),
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el
       cambio se asienta y a los pocos segundos no queda. Lo que nadie ha pedido no se anuncia: la escena con que se abre, el atlas que llega, la
       hora que corre; ni lo que está en marcha, que cambia sin parar. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'mar&p=brest&t=2026-12-24T05:00', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando y, mientras algo se mueve, sin parar */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con la pestaña de la sala 2', clic, '#t-luna-y-sol'], ['con el mes anterior', clic, '#b-antes'], ['con otro puerto', mando, '#s-p', 'cadiz'], ['con la tecla 3', tecla, '3'], ['con el dibujo', clic, '#v-mar [data-v="dibujo"]'], ['con la hora', mando, '#r-t', 40], ['con un enlace', pon, 'caer'], ['al soltar la Tierra', clic, '#b-suelta'], ['con la Luna más cerca', mando, '#r-d', 360000]]) {
          const { queda, dice } = await oye(p, f, ...x), { lee } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p); t.exige(/\d/.test(lee) && dice === lee, `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        await t.espera(2500); const aun = await p.eval(() => window.__mira.q('#live').textContent.length); await t.espera(3100); const queda = await p.eval(() => window.__mira.q('#live').textContent); t.exige(aun > 30 && !queda, `a los dos segundos y medio hay ${aun} letras en la voz, y a los seis, «${queda.slice(0, 90)}»`, p);
      }),
      t.usa(t.MESA, { hash: 'mar' }, async p => {
        await t.quieto(p, 900, 8000); const oido = f => p.eval(async f => { const M = window.__mira, voz = M.q('#live'), va = []; (0, eval)('(' + f + ')')(); for (let i = 0; i < 14; i++) { await new Promise(z => setTimeout(z, 100)); if (voz.textContent) va.push(voz.textContent); } return { va: va[0] || '', anda: M.q('#b-anda').classList.contains('va') }; }, String(f));
        let r = await oido(() => window.__mira.q('#b-anda').click()); t.exige(r.anda && !r.va, `con el mar en marcha se oye «${r.va.slice(0, 90)}»`, p); await t.pulsa(p, '#b-anda'); await t.pulsa(p, '#t-caer'); await t.quieto(p, 900);
        r = await oido(() => window.__mira.q('#b-suelta').click()); t.exige(!r.va, `mientras cae se oye «${r.va.slice(0, 90)}»`, p);
        for (let i = 0; i < 80 && (await p.eval(anda) || !await p.eval(() => window.__mira.q('#live').textContent)); i++) await t.espera(100); const [dice, { lee }] = [await p.eval(() => window.__mira.T(window.__mira.q('#live').textContent)), await ve(p)]; t.exige(dice === lee && /3 h/.test(lee), `al acabar de caer se lee «${lee.slice(0, 90)}» y se oye «${dice.slice(0, 90)}»`, p);
      }),
      t.usa(t.MESA, { hash: 'mar', calma: true }, async p => {
        await t.quieto(p, 900, 8000); const a = await ve(p); await p.eval(() => { const ahora = Date.now; Date.now = () => ahora() + 3600000; }); let va = ''; for (let i = 0; i < 70 && !va; i++) { await t.espera(100); va = await p.eval(() => window.__mira.q('#live').textContent); }
        const b = await ve(p); t.exige(a.lee !== b.lee && !va, `al correr la hora se lee «${b.lee.slice(0, 80)}», había «${a.lee.slice(0, 80)}», y se oye «${va.slice(0, 80)}»`, p);
      }),
    ]),
    /* La dirección dice lo que se ve. El nombre de una sala, o el de una de sus maneras de mirar, la abre, en cualquier idioma; lo que no existe no
       cuenta, y lo que falta es lo de siempre, no lo que hubiera. Nada de eso cambia lo guardado. Un enlace nuevo cierra la ventana o el recorrido,
       que hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const van = {
        xyz: '', constructor: '', '%E0%A4%A': '', '&suelta': '', CAER: 'caer', 'La Luna y el Sol': 'luna-y-sol', sea: 'mar', clavada: 'caer', Suelta: 'caer&v=suelta', released: 'caer&v=suelta', 'desde-la-tierra': 'caer&v=tierra', 'el-dibujo': 'mar&v=dibujo', 'the-real-sea': 'mar', 'donde-coinciden': 'mar&v=acierto',
        'suelta&h=60': 'caer&v=suelta&h=60', 'dibujo&p=cadiz': 'mar&v=dibujo', 'dibujo&p=vigo&v=acierto': 'mar&p=vigo&v=dibujo', 'caer&v=dibujo': 'caer', 'caer&p=vigo': 'caer', 'caer&v=suelta&h=999': 'caer&v=suelta', 'mar&p=constructor': 'mar', 'luna-y-sol&p=vigo&v=suelta': 'luna-y-sol&p=vigo', 'mar&p=vigo&t=ayer': 'mar&p=vigo',
      };
      const pide = (r, debe, donde, p) => { const [sala, ...x] = debe.split('&'), v = (x.find(s => s.startsWith('v=')) || '').slice(2) || { caer: 'clavada', mar: 'real' }[sala] || ''; t.exige(r.hash === debe && r.sala === sala && r.modo === v, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${r.modo}, y tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p); };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A');
      const todos = Object.entries(van), pocos = ['xyz', '%E0%A4%A', 'Suelta', 'the-real-sea', 'dibujo&p=vigo&v=acierto', 'caer&v=suelta&h=999', 'mar&p=constructor', 'luna-y-sol&p=vigo&v=suelta'];
      await Promise.all([...pocos.map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'caer', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: 'mar&p=brest&v=dibujo', calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || 'mar&p=brest&v=dibujo', `al pasar de #mar&p=brest&v=dibujo a #${hash}`, p); await ir(t, p, 'mar&p=brest&v=dibujo'); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: 'mar&p=brest', calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-datos', '#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, 'mar&p=brest'); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'luna-y-sol&p=vigo'); r = await ve(p); t.exige(r.hash === 'luna-y-sol&p=vigo' && !r.abierto, `con ${sel} pulsado, al ir a #luna-y-sol&p=vigo se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en cada sala, se cierre como se cierre; y mientras dura, lo guardado para otra visita no
       cambia. Una pestaña o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const una = 'caer&v=suelta&h=60&d=356400', otra = 'mar&p=vigo&v=acierto', sigue = (p, n) => p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n);
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 1, 'mar'], ['con Escape', p => p.tecla('Escape'), 4, 'mar'], ['con su botón', p => t.pulsa(p, '#b-tour'), 6, 'mar'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 10, 'mar'], ['con otra pestaña', p => t.pulsa(p, '#t-luna-y-sol'), 2, 'luna-y-sol'], ['con una tecla', p => p.tecla('2'), 8, 'luna-y-sol'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-caer'), 1, 'caer'], ['con un enlace', p => ir(t, p, otra), 5, '']];
      await Promise.all(fines.map(([como, cierra, n, sala], i) => t.usa(i % 2 ? t.MOVIL : t.MESA, { hash: una, calma: true }, async p => {
        /* lo de las otras salas, a mano: un enlace dice una escena entera y las dejaría como al principio */
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-mar'); await p.eval(mando, '#s-p', 'brest'); await p.eval(mando, '#r-t', 78); await t.pulsa(p, '#v-mar [data-v="dibujo"]'); await t.quieto(p, 700); const a = await ve(p), mar = a.hash, de = { caer: una, mar, 'luna-y-sol': mar.replace('mar', 'luna-y-sol').replace('&v=dibujo', ''), '': otra };
        t.exige(/^mar&p=brest&t=[^&]+&v=dibujo$/.test(mar) && a.guardado, `antes de empezar se ve #${mar}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await sigue(p, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n); t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== mar && b.hash.startsWith(debia), `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'mar' || c.lee === a.lee), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p); if (!sala) return;
        for (const s of ['caer', 'mar']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await sigue(p, 6); await t.quieto(p, 700); await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(r.sala === 'caer' && r.modo === 'clavada' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p); });
    },
    /* La pista es de la escena de partida: sale en la primera visita, sin tapar nada, y con el primer cambio se va de la página. */
    'la pista, solo en la partida': async t => {
      const cambios = [['al soltar la Tierra', p => t.pulsa(p, '#b-suelta')], ['con una pestaña', p => t.pulsa(p, '#t-luna-y-sol')], ['con una tecla', p => p.tecla('3')], ['al acercar la Luna', p => p.eval(mando, '#r-d', 360000)], ['al abrir la ayuda', p => t.pulsa(p, '#b-help')], ['con el recorrido', p => t.pulsa(p, '#b-tour')], ['con un enlace', p => ir(t, p, 'mar')]];
      await Promise.all(cambios.map(([como, cambia], i) => t.usa(i % 2 ? t.MOVIL : t.MESA, {}, async p => {
        await t.quieto(p, 200); const a = await ve(p); t.exige(a.pista && !a.hash, `en la primera visita no sale la pista, o la dirección es #${a.hash}`, p); await cambia(p); await t.espera(1000); const queda = await p.eval(() => !!window.__mira.q('#hint')); t.exige(!queda && !p.errores.length, `${como}, la pista sigue en la página ${p.errores[0] || ''}`, p);
        if (como === 'al abrir la ayuda') return; await t.quieto(p, 650, 8000); await p.ir(await p.eval(() => location.href.split('#')[0])); const asoma = (await ve(p)).pista; if (i < 5 && i !== 2) t.exige(!asoma, `${como}, a quien vuelve le sale «${asoma}»`, p);
      })));
      await Promise.all(['caer', 'suelta', 'luna-y-sol', 'xyz'].map(hash => t.usa(t.MESA, { hash }, async p => { const asoma = (await ve(p)).pista; t.exige(!asoma, `al llegar con #${hash} sale «${asoma}»`, p); })));
    },
    /* Quien pulsa «Soltar la Tierra» dos veces seguidas la suelta: lo que aparece debajo del dedo no cuenta con la segunda. Lo que aparece depende
       de la pantalla (parar, la caída, la Luna, «Clavada»), así que se pulsa en el mismo punto y, además, en cada uno de esos mandos. El pie no sube
       ni baja al soltarla. Y pasado ese momento, los mandos responden. Las dos pulsaciones son de verdad, y la página apunta cuándo le llega cada
       una: con el ordenador muy cargado la segunda puede llegar tarde, y entonces no cuenta y se prueba otra vez. */
    'una segunda pulsación no deshace la primera': async t => {
      const dos = (m, k) => t.usa(m, {}, async p => {
        await t.quieto(p, 300); const otro = typeof k === 'string', donde = `a ${m.ancho} × ${m.alto}, ${otro ? 'en ' + k : `al ${Math.round(100 * k)} % del botón`},`, en = await p.eval(k => {
          const M = window.__mira, r = M.q('#b-suelta').getBoundingClientRect(), d = window.__dos = { una: 0, otra: 0, pie: new Set() };
          for (const que of ['click', 'pointerup', 'input']) addEventListener(que, () => { if (d.una) d.otra = performance.now(); else if (que === 'click') d.una = performance.now(); }, true);
          const mira = () => { if (d.una) d.pie.add(Math.round(M.q('#dock').getBoundingClientRect().top)); requestAnimationFrame(mira); }; mira(); return [r.left + k * r.width, r.top + r.height / 2];
        }, otro ? .5 : k);
        await p.pulsa(en); if (!otro) await t.espera(80); await p.pulsa(otro ? await p.eval(s => { const r = window.__mira.q(s).getBoundingClientRect(); return [r.left + .2 * r.width, r.top + r.height / 2]; }, k) : en); await t.espera(300);
        const { modo: queda } = await ve(p), r = await p.eval(() => { const M = window.__mira, d = window.__dos, h = +M.q('#r-h').value; return { tras: d.otra - d.una, d: +M.q('#r-d').value === INICIAL.d, va: M.q('#b-anda').classList.contains('va') || h === CAIDA.max, h, pie: [...d.pie] }; });
        if (r.tras < 0 || r.tras > 590) return false;
        t.exige(queda === 'suelta' && r.d && r.va, `${donde} la segunda la deja ${queda}, ${r.va ? 'cayendo' : `parada a los ${r.h} minutos`}${r.d ? '' : ' y con la Luna en otro sitio'}`, p); t.exige(r.pie.length === 1, `${donde} el pie va de ${r.pie.join(' a ')}`, p);
        await t.espera(500); await t.pulsa(p, '#v-caer [data-v="clavada"]'); const { modo } = await ve(p); t.exige(modo === 'clavada', `${donde} un segundo después «Clavada» no responde`, p); return true;
      });
      for (const [m, ...l] of [[t.MESA], [t.MOVIL], [dedo(344, 664), '#b-anda', '#r-h', '#r-d', '#v-caer [data-v="clavada"]'], [dedo(844, 390)]]) await Promise.all((l.length ? l : [.12, .5, .88]).map(async k => { let vale = false; for (let i = 0; i < 6 && !vale; i++) vale = await dos(m, k); t.exige(vale, `a ${m.ancho} × ${m.alto} la segunda pulsación llega siempre tarde: no se puede probar`); }));
    },
    /* Mientras la Tierra cae, la lectura cambia sin parar, y en algunos anchos le hacía falta un renglón más hacia la mitad: el pie crecía y el dibujo
       daba un salto. Se suelta una vez y se mira hasta el final, desde el primer fotograma. */
    'el pie no se mueve mientras la Tierra cae': t => Promise.all([dedo(375, 664), dedo(344, 664), dedo(400, 740), raton(1180, 800)].map(m => t.usa(m, {}, async p => {
      await t.quieto(p, 300); await p.eval(() => { const M = window.__mira, d = window.__cae = { pie: new Set(), n: 0 }; addEventListener('click', () => { const mira = () => { d.pie.add(Math.round(M.q('#dock').getBoundingClientRect().top)); if (M.q('#b-anda').classList.contains('va')) d.n++; requestAnimationFrame(mira); }; requestAnimationFrame(mira); }, { capture: true, once: true }); });
      await t.pulsa(p, '#b-suelta'); let r = {}; for (let i = 0; i < 100 && !(r.n > 20 && r.fin); i++) { await t.espera(200); r = await p.eval(() => ({ n: window.__cae.n, pie: [...window.__cae.pie], fin: +window.__mira.q('#r-h').value === CAIDA.max && !window.__mira.q('#b-anda').classList.contains('va') })); }
      t.exige(r.fin && r.n > 20, `a ${m.ancho} × ${m.alto} no llega al final de la caída (${r.n} fotogramas)`, p); t.exige(Math.max(...r.pie) - Math.min(...r.pie) < 2, `a ${m.ancho} × ${m.alto}, mientras cae, el pie va de ${r.pie.join(' a ')}`, p);
    }))),
    /* Lo que anda cambia de cifras sin parar. Las del dibujo iban con cada fotograma y las del pie, a pasos: a la vez se leía «27 m» en un sitio y
       «37 m» en el otro, y con el mes en marcha pasaba lo mismo. Se mira, fotograma a fotograma, que las cifras del pie y las de la ficha del dibujo
       estén también en él. Y que el pie tampoco crezca a mitad de un mes, ni al seguir una caída que se abrió parada: lo hacía en cuanto un paso
       pedía otro renglón. Al empezar el mes sí puede, y por eso se cuenta mes a mes. */
    'lo que anda dice lo mismo en el dibujo y en el pie': t => Promise.all([
      [t.MESA, 'caer&v=suelta&h=0'], [t.MOVIL, 'caer&v=tierra&h=5'], [dedo(600, 960), 'caer&v=suelta&h=5'], [dedo(375, 664), 'caer&v=suelta&h=0', 30],
      [t.MESA, 'luna-y-sol&p=cadiz&t=2026-12-10T00:00'], [t.MOVIL, 'luna-y-sol&p=cadiz&t=2026-12-01T01:00'], [dedo(412, 915), 'luna-y-sol&p=tasiujaq&t=2026-12-14T12:00'], [dedo(400, 740), 'luna-y-sol&p=cadiz&t=2026-12-30T12:00', 20],
    ].map(([m, hash, pasos = 14]) => t.usa(m, { hash }, async p => {
      await t.quieto(p, 400, 8000);
      const r = await p.eval(async (mes, ficha, pasos) => {
        const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C, cifras = x => M.T(x).match(mes ? /\d+(?= cm\b)/g : /\d[\d.,]*(?: \d{3})*(?= m\b)/g) || [], r = { n: 0, mal: [], pie: [], dado: [] }; let l = [], cual, van;
        C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); }; C.fillText = function (s, ...a) { if (this.canvas.id === 'scene') l.push(s); return fillText.call(this, s, ...a); };
        const mira = (v, x) => { if (!v.includes(x)) v.push(x); }; if (ficha) { M.q('#b-datos').click(); M.q('#fi-prev').click(); } for (let i = 0; i < 3; i++) M.q('#b-anda').click();          /* se echa a andar, se para y se sigue */
        for (let i = 0; i < 1500 && r.dado.length < pasos; i++) {
          await new Promise(requestAnimationFrame); if (!l.length) continue; mira(r.dado, M.q(mes ? '#r-t' : '#r-h').value);
          if (cual !== M.q('#n-t').textContent) { cual = M.q('#n-t').textContent; van = 0; r.pie.push([]); } if (++van > 5) mira(r.pie[r.pie.length - 1], Math.round(M.q('#dock').getBoundingClientRect().top));
          const dib = l.flatMap(cifras), pie = cifras(M.q('#lectura').textContent), dl = ficha ? M.qq('#fi-dl dd').flatMap(e => cifras(e.textContent)) : []; if (pie.length && (!ficha || dl.length)) r.n++;
          if ([...pie, ...dl].some(x => !dib.includes(x)) || mes && new Set(dib).size > 3) mira(r.mal, `${pie.join(', ')} en el pie${ficha ? `, ${dl.join(', ')} en la ficha` : ''} y ${dib.join(', ')} en el dibujo`);          /* las del mes son tres: la Luna, el Sol y los dos juntos */
        }
        Object.assign(C, { fillText, clearRect }); return r;
      }, hash.startsWith('luna'), hash.startsWith('luna') && m === t.MESA, pasos), donde = `a ${m.ancho} × ${m.alto}, con #${hash} en marcha,`;
      t.exige(r.dado.length === pasos && r.n > 20, `${donde} da ${r.dado.length} pasos de ${pasos}, y solo hay cifras en ${r.n} fotogramas`, p); t.exige(!r.mal.length, `${donde} se lee ${r.mal.slice(0, 2).join('; ')} (y ${r.mal.length} veces en total)`, p); for (const v of r.pie) t.exige(Math.max(...v) - Math.min(...v) < 2, `${donde} el pie va de ${v.join(' a ')}`, p);
    }))),
    /* Lo que hay que llevarse de la sala 1 va escrito en grande en el dibujo, una marea clavada y dos suelta, con su certeza donde cabe. Va también
       en la lectura, que donde el dibujo no tiene sitio, en los móviles más pequeños, es quien lo dice. Y ni eso ni la pista pisan otro rótulo, con
       la Luna cerca y lejos y en cualquier momento de la caída. */
    'una marea o dos, en grande y sin pisar nada': async t => {
      const [una, dos, cuenta] = { es: [/una sola marea/i, /dos mareas/i, /según la cuenta/], en: [/a single tide/i, /two tides/i, /by calculation/] }[t.idioma];
      const van = { '': una, 'caer&d=356400': una, 'caer&v=suelta&h=0': null, 'caer&v=suelta&h=30': dos, 'caer&v=suelta&h=90&d=406700': dos, 'caer&v=suelta&d=356400': dos, 'caer&v=tierra&d=356400': dos };
      await Promise.all([[t.MESA, 1], [raton(700, 620)], [raton(1920, 1000), 1], [t.MOVIL], [dedo(360, 640)], [dedo(390, 844), 1], [dedo(844, 390)], [raton(761, 561)], [dedo(761, 1024)], [dedo(520, 540)], [dedo(375, 553)], [dedo(320, 480), 0, 1]].map(([m, entera, justo]) => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); for (const [hash, debe] of Object.entries(van)) {
          if (hash) await ir(t, p, hash); const r = await rotulos(p), donde = `a ${m.ancho} × ${m.alto}, con #${hash},`, mal = estorban(r), hay = r.l.filter(x => una.test(x.s) || dos.test(x.s)); t.exige(!mal.length, `${donde} ${mal.slice(0, 3).join('; ')}`, p);
          t.exige(debe ? justo && !hay.length || hay.length === 1 && debe.test(hay[0].s) && hay[0].px >= 17 : !hay.length, `${donde} el titular es «${hay.map(x => x.s).join('» y «')}», entre ${r.l.map(x => `«${x.s}» (${x.px})`).join(', ')}`, p); if (debe === una && entera) t.exige(r.l.some(x => /\d m/.test(x.s) && cuenta.test(x.s)), `${donde} el titular va sin su certeza`, p);
          if (debe) { const { lee } = await ve(p); t.exige(debe.test(lee), `${donde} la lectura es «${lee}»`, p); }
        }
      })));
    },
    /* Con el mar en marcha se pinta en cada fotograma: una ficha abierta solo se escribe otra vez si cambia lo que dice, o no se podría leer */
    'la ficha abierta no se reescribe sin parar': t => t.usa(t.MESA, { hash: 'mar&p=brest&t=2026-12-24T02:00' }, async p => {
      await t.quieto(p, 600, 8000); await t.pulsa(p, '#b-anda'); await p.eval(() => window.__mira.q('#b-datos').click()); const r = await p.eval(async () => { const M = window.__mira, t0 = M.q('#r-t').value; let n = 0; const o = new MutationObserver(l => { n += l.length; }); o.observe(M.q('#d-ficha'), { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1000)); o.disconnect(); return { n, va: M.q('#r-t').value !== t0, abierta: M.q('#d-ficha').open }; });
      t.exige(r.abierta && r.va && r.n < 12, `en un segundo se escribe ${r.n} veces, con la ficha ${r.abierta ? 'abierta' : 'cerrada'} y el mar ${r.va ? 'en marcha' : 'parado'}`, p);
    }),
  },
};
