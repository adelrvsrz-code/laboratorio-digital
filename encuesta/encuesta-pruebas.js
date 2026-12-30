/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Cuánto margen tiene una encuesta». El formato, en su FICHA.
   Uso: node base/base-pruebas.js encuesta */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, lo que se compara en la tercera, la lectura, lo que haya abierto encima y lo guardado para otra visita. Y
   lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura');
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, modo: document.body.dataset.modo, lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', guardado: localStorage.getItem('encuesta:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* una serie entera, con los botones de la cara y de la cruz */
const SERIE = '010110010110', escribe = p => p.eval(s => { for (const c of s) window.__mira.q(c === '0' ? '#b-cara' : '#b-cruz').click(); }, SERIE);
/* los rótulos del último fotograma del dibujo, con la caja de cada uno, y los puntos y las barras que haya en él. El dibujo se pinta otra vez al
   cerrarse una ficha: así no se toca el tamaño de la ventana, que volvería a medirlo todo y escondería lo que solo falla con la escena quieta */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect, fillRect, arc, fill } = C; let l = [], puntos = [], barras = [], punto = null;
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') { l = []; puntos = []; barras = []; } return clearRect.apply(this, a); };
  C.fillRect = function (x, y, w, h) { if (this.canvas.id === 'scene' && h > 0) barras.push([x + w, y]); return fillRect.call(this, x, y, w, h); };
  C.arc = function (x, y, r, ...a) { punto = { x, y, r }; return arc.call(this, x, y, r, ...a); };
  C.fill = function (...a) { if (this.canvas.id === 'scene' && punto && !a.length) puntos.push(punto); punto = null; return fill.apply(this, a); };
  C.fillText = function (s, x, y) {
    if (this.canvas.id === 'scene' && s) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x; l.push({ s: M.T(s), px, l: x0, r: x0 + w, t: y - px * .74, b: y + px * .2 }); }
    return fillText.apply(this, arguments);
  };
  for (let i = 0; i < 3; i++) { M.q('#d-ficha').dispatchEvent(new Event('close')); await new Promise(requestAnimationFrame); } Object.assign(C, { fillText, clearRect, fillRect, arc, fill });
  return { l, puntos, barras, techo: M.q('.arriba').getBoundingClientRect().bottom, suelo: M.q('#dock').getBoundingClientRect().top, ancho: innerWidth };
});
/* los que se pisan, los que se salen del dibujo y los que tapan alguna encuesta del montón */
const estorban = ({ l, puntos, techo, suelo, ancho }) => {
  const pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1, tapa = a => puntos.some(q => q.x + q.r > a.l && q.x - q.r < a.r && q.y + q.r > a.t + 1 && q.y - q.r < a.b - 1);
  return [...l.flatMap((a, i) => l.slice(i + 1).filter(b => pisa(a, b)).map(b => `«${a.s}» y «${b.s}» se pisan`)), ...l.filter(a => a.l < 4 || a.r > ancho - 4 || a.t < techo - 2 || a.b > suelo + 1).map(a => `«${a.s}» se sale`), ...l.filter(tapa).map(a => `«${a.s}» tapa el montón`)];
};

module.exports = {
  salas: { encuesta: { dedo: [[.1, .2], [.1, .5]], raton: [[.1, .2], [.1, .5]] }, dos: { dedo: [.64, .15], raton: 'toque' } },
  dibujo: { moneda: 375, encuesta: { es: 335, en: 350 }, dos: { es: 375, en: 330 } },
  enlaces: {
    'moneda&t=010110010110': 'Tu racha más larga es de 2',
    'encuesta&n=4000&p=60&pais=pueblo&s=5&k=100': '93 de las 100 encuestas han caído dentro del margen',
    'dos&a=2023&b=2024': 'De 2023 a 2024',
    'dos&a=2025&b=2026&s=9': 'perdió 3,7 puntos',
    'dos&modo=urnas&desde=2000&r=-2.2': 'se va 18,8 puntos hacia ellos',
  },
  vuelve: true,
  propias: {
    /* al cambiar la verdad o el país se vuelve a preguntar, y la lectura se quedaba en «Otra encuesta al mismo país…» */
    'el resultado, tras cada cambio': t => t.usa(t.MESA, { hash: 'encuesta' }, async p => {
      const dice = async que => { await t.quieto(p, 650); const { lectura } = await t.estado(p); t.exige(/^(Esta encuesta da|This poll says)/.test(lectura), `tras ${que} se lee «${lectura.slice(0, 80)}…»`, p); };
      for (const v of ['pueblo', 'pais']) { await t.pulsa(p, `[data-v="${v}"]`); await dice('elegir ' + v); }
      await p.eval(() => document.getElementById('r-p').focus()); await p.tecla('ArrowRight', 2); await dice('mover la verdad');
    }),
    /* Mientras se pregunta, la lectura lo dice, y al acabar da lo que ha salido. Si justo entonces se medía todo otra vez (el móvil gira, la ventana
       cambia de tamaño), se quedaba preguntando hasta el cambio siguiente */
    'el resultado, aunque se mida nada más preguntar': t => t.usa(t.MOVIL, { hash: 'encuesta&n=400&k=100' }, async p => {
      await t.quieto(p, 900, 8000); for (const n of [300, 355]) {
        const { pregunta, queda } = await p.eval(async n => {
          const M = window.__mira, e = M.q('#r-n'), lee = () => M.T(M.q('#lectura').textContent); e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); const pregunta = lee(); dispatchEvent(new Event('resize'));
          for (const t0 = performance.now(); lee() === pregunta && performance.now() - t0 < 5000;) await new Promise(requestAnimationFrame); return { pregunta, queda: lee() };
        }, n);
        t.exige(queda !== pregunta && /^\d/.test(queda), `con el mando de la gente en ${n}, medido en el acto, la lectura se queda en «${queda.slice(0, 120)}»`, p); await t.quieto(p, 900, 8000);
      }
    }),
    /* en los móviles de hasta 350 px «De dónde sale» iba al lado de la lectura, y a la de «Las urnas», en español, no le cabía ni la frase breve */
    'la lectura de la sala 3, en un móvil de 320 px': t => Promise.all(['dos', 'dos&modo=urnas', 'dos&modo=urnas&r=2.5', 'dos&modo=urnas&desde=10000'].map(hash => t.usa(dedo(320, 568), { hash }, async p => {
      await t.quieto(p); const { lectura } = await t.estado(p); t.exige(/\d/.test(lectura), `en #${hash} se lee «${lectura}»`, p);
    }))),
    /* la ayuda nombra las teclas ← y → en ese orden; la inglesa las tuvo al revés */
    'flechas de la moneda': t => t.usa(t.MESA, { hash: 'moneda' }, async p => {
      await t.quieto(p); await p.tecla('ArrowLeft'); await p.tecla('ArrowRight', 2); await t.quieto(p, 650);
      const { hash } = await t.estado(p); t.exige(/t=011$/.test(hash), `← → → tiene que apuntar cara, cruz y cruz, y la dirección dice ${hash}`, p);
      const [ayuda, cara, cruz] = await p.eval(() => { const M = window.__mira, f = M.qq('dialog dt').find(e => /←.*→/.test(e.textContent)); return [M.T(f.nextElementSibling.textContent), M.T(M.q('#b-cara').textContent), M.T(M.q('#b-cruz').textContent)].map(x => x.toLowerCase()); });
      t.exige(ayuda.indexOf(cara) >= 0 && ayuda.indexOf(cara) < ayuda.indexOf(cruz), `la ayuda dice «${ayuda}», y ← es «${cara}»`, p);
    }),
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Si se ha pedido una encuesta más, delante va lo que ha dado esa. Al abrir la página no se dice
       nada, que nadie ha pedido nada; mientras se pregunta, tampoco. Y los botones que solo cambian el dibujo («Tirar otra vez», «Otras mil») dicen
       lo que ha salido. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'encuesta&k=100', calma: true }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con la pestaña de la sala 3', clic, '#t-dos'], ['con otro verano', clic, '#anos [data-v="2026"]'], ['con las de verdad', clic, '#modos [data-v="urnas"]'], ['con quién contesta más', mando, '#r-r', -24], ['con la tecla 2', tecla, '2'], ['con otra verdad', mando, '#r-p', 60], ['con más gente', mando, '#r-n', 200], ['con un pueblo', clic, '#paises [data-v="pueblo"]'], ['con otras cien', clic, '#b-cien'], ['con una más', clic, '#b-una'], ['con un enlace', pon, 'moneda&ver=1'], ['al inventar una serie', clic, '#b-otra']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p), antes = dice.slice(0, -lee.length); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice.endsWith(lee) && sinVer.startsWith(lee) && (x[0] === '#b-una' ? /^(Esta encuesta da|This poll says) \d/.test(antes) : !antes), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        for (const [que, sel, ...va] of [['con la primera tirada', '#b-cara', '0', 1], ['con la segunda', '#b-cruz', '1', 2], ['al deshacer una', '#b-des', '', 1], ['al deshacer la otra', '#b-des', '', 0]]) { const { queda, dice } = await oye(p, clic, sel), toca = await p.eval((c, n) => window.__mira.T(T.f.vaz(c, n, MONEDA.n)), ...va); t.exige(!queda && dice === toca, `${que} se oye «${dice}», y tendría que ser «${toca}»; en el acto queda «${queda}»`, p); }
        await t.espera(2500); const aun = await p.eval(() => window.__mira.q('#live').textContent.length); await t.espera(3100); const queda = await p.eval(() => window.__mira.q('#live').textContent); t.exige(aun > 9 && !queda, `a los dos segundos y medio hay ${aun} letras en la voz, y a los seis, «${queda.slice(0, 90)}»`, p);
        for (const [hash, sel] of [['moneda&t=' + SERIE, '#b-tira'], ['moneda&t=' + SERIE, '#b-series'], ['dos', '#b-mil']]) {
          await ir(t, p, hash); await t.espera(900); const a = await ve(p), { queda, dice } = await oye(p, clic, sel), b = await ve(p); t.exige(!queda && /\d/.test(dice) && a.lee === b.lee && b.sinVer.includes(dice) && !a.sinVer.includes(dice), `en #${hash}, con ${sel} se oye «${dice.slice(0, 150)}», y al recorrer la página se encuentra «${b.sinVer.slice(-300)}»`, p);
        }
      }),
      t.usa(t.MESA, { hash: 'encuesta' }, async p => {
        await t.quieto(p, 900, 8000); for (const sel of ['#b-una', '#b-cien']) {
          const { pregunta, dice, lee } = await p.eval(async sel => { const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame), lee = () => M.T(M.q('#lectura').textContent); M.q(sel).click(); await cuadro(); const pregunta = lee(); for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 15000;) await cuadro(); return { pregunta, dice: M.T(voz.textContent), lee: lee() }; }, sel);
          t.exige(dice && dice.startsWith(lee) && lee !== pregunta, `con ${sel}, mientras pregunta se lee «${pregunta.slice(0, 90)}», y lo primero que se oye es «${dice.slice(0, 90)}»`, p);
        }
      }),
    ]),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo. Lo mismo en cualquier
       pantalla: también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['moneda&t=' + SERIE, 'encuesta&n=4000&p=60&k=100', 'encuesta&n=5000&pais=pueblo&k=100', 'dos', 'dos&modo=urnas&r=-2.2'];
      const delDibujo = () => { const T1 = s => window.__mira.T(s) + ': ', u = (...l) => l.map(k => T1(T.ui['cv.' + k])); return [u('tu', 'moneda', 'gente', 'cien'), [], [], u('cis', 'pares'), Object.values(T.grandes).map(T1)]; };
      const lee = m => t.usa(m, { calma: true }, async p => {
        const l = []; await t.quieto(p, 300); for (const h of van) { await ir(t, p, h); l.push(['#' + h, (await ve(p)).sinVer]); }
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 13; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 12) await p.eval(clic, '#c-next'); } return [l, await p.eval(delDibujo)];
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(360, 560), dedo(320, 480), dedo(640, 360), dedo(844, 390)], [[mesa, solo], ...otras] = await Promise.all(tamanos.map(lee));
      solo.forEach((l, i) => { const [donde, s] = mesa[i], faltan = l.filter(x => !s.includes(x)); t.exige(!faltan.length, `${donde} no se encuentra lo que solo dice el dibujo (${faltan.join('')}…): «${s.slice(-300)}»`); });
      for (const [donde, s] of mesa) { const f = s.match(/[^.]+?\.(?= |$)/g) || [], dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(s.length > 60 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      otras.forEach(([l], i) => l.forEach(([donde, s], j) => t.exige(s === mesa[j][1], `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s.slice(0, 200)}», y en una pantalla grande, «${mesa[j][1].slice(0, 200)}»`)));
    },
    /* La dirección dice lo que se ve. El nombre de una sala, o el de lo que se compara en la tercera, la abre, en cualquier idioma; una cantidad fuera
       de sus límites va al más cercano; lo que no existe no cuenta, y lo que falta es lo de siempre, no lo que hubiera. Nada de eso cambia lo
       guardado. Un enlace nuevo cierra la ventana o el recorrido, que hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'encuesta&n=4000&p=60&pais=ciudad&s=7&k=30', van = {
        inventado: '', constructor: '', '%E0%A4%A': '', '&n=10': '', MONEDA: 'moneda', 'two-polls': 'dos', urnas: 'dos&modo=urnas', 'Las urnas': 'dos&modo=urnas', 'ballot-box': 'dos&modo=urnas', 'la-tortilla': 'dos', omelette: 'dos',
        encuesta: 'encuesta', 'encuesta&n=abc&p=999': 'encuesta&p=95', 'encuesta&p=10': 'encuesta&p=50', 'encuesta&n=1234': 'encuesta&n=1200', 'encuesta&n=5': 'encuesta&n=10', 'encuesta&n=9999999': 'encuesta&n=100000', 'encuesta&k=0': 'encuesta', 'encuesta&k=999': 'encuesta&k=200', 'encuesta&n=100000&pais=pueblo': 'encuesta&n=5000&pais=pueblo', 'encuesta&pais=constructor&s=0': 'encuesta', 'encuesta&s=1e3': 'encuesta',
        'moneda&t=012': 'moneda', 'moneda&t=0101': 'moneda&t=0101', 'moneda&n=4000&s=5': 'moneda&s=5', 'dos&a=2026&b=2025': 'dos&a=2025&b=2026', 'dos&a=2024&b=2024': 'dos', 'dos&modo=constructor': 'dos', 'urnas&modo=tortilla': 'dos&modo=urnas', 'urnas&r=99': 'dos&modo=urnas&r=2.5', 'urnas&r=-99': 'dos&modo=urnas&r=-2.5', 'urnas&desde=999999&r=x': 'dos&modo=urnas&desde=20000',
      };
      const pide = (r, debe, donde, p) => { t.exige(r.hash === debe && r.sala === debe.split('&')[0] && (r.sala !== 'dos' || r.modo === (debe.includes('modo=urnas') ? 'urnas' : 'tortilla')), `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${r.modo}, y tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p); };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['inventado', '%E0%A4%A', 'Las urnas', 'encuesta&n=abc&p=999', 'encuesta&n=100000&pais=pueblo', 'moneda&t=012', 'dos&a=2026&b=2025', 'urnas&r=-99'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'moneda', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-datos', '#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'urnas'); r = await ve(p); t.exige(r.hash === 'dos&modo=urnas' && !r.abierto, `con ${sel} pulsado, al ir a #urnas se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en cada sala, se cierre como se cierre; y mientras dura, lo guardado para otra visita no
       cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. La serie que se escribe en su primera parada se
       queda si antes no había ninguna. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), de = { encuesta: 'encuesta&n=4000&p=60&pais=ciudad&s=7&k=30', dos: 'dos&a=2024&b=2026', moneda: 'moneda&t=' + SERIE, '': 'dos&modo=urnas&desde=2000' }, sigue = (p, n) => p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n);
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'moneda'], ['con Escape', p => p.tecla('Escape'), 4, 'moneda'], ['con su botón', p => t.pulsa(p, '#b-tour'), 11, 'moneda'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 12, 'moneda'], ['con otra pestaña', p => t.pulsa(p, '#t-dos'), 6, 'dos', grande], ['con una tecla', p => p.tecla('2'), 9, 'encuesta'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-encuesta'), 7, 'encuesta', grande], ['con un enlace', p => ir(t, p, de['']), 5, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.encuesta, calma: true }, async p => {
        /* lo de las otras salas, a mano: un enlace dice una escena entera y las dejaría como al principio */
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-dos'); await t.pulsa(p, '#anos [data-v="2026"]'); await t.pulsa(p, '#t-moneda'); await escribe(p); await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de.moneda && a.guardado === de.moneda, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await sigue(p, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n); t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'moneda' || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p); if (!sala) return;
        for (const s of ['encuesta', 'dos', 'moneda']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await Promise.all([false, true].map(suya => t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); if (suya) await escribe(p); else await sigue(p, 6); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && (!suya || b.hash === de.moneda), `en una primera visita, ${suya ? 'tras escribir una serie en la primera parada' : 'en la séptima parada'} se ve #${b.hash}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p), queda = suya ? de.moneda : 'moneda'; t.exige(!r.abierto && r.hash === queda && r.guardado === (suya ? queda : null), `en una primera visita, al cerrarlo ${suya ? 'tras escribir una serie ' : ''}se ve #${r.hash} y se guarda ${r.guardado}`, p);
      })));
    },
    /* El margen no va solo: con su cifra va a cuántas encuestas abarca, pregunte a cuánta gente pregunte. Si pregunta a todos es cero justo, y no
       «± 0,0», y la lectura no añade que eso es hablar con el 100 %. Lo que dicen las cifras de cada sala va entero, sin un renglón de menos. Una cuenta
       de lo que se ve dice «de estas 100»; la de todo, «de todas las series», y la de las urnas, «de cada 100», sin tocar el montón. Y ningún rótulo
       pisa a otro ni tapa el montón. En los móviles más pequeños no cabe todo: el margen va sin el 95, y las cuentas, en corto. */
    'el 95 va con la cifra del margen': async t => {
      const [abarca, estas, todas, cada] = { es: [/95 de cada 100/, /\d de estas 100$/, /de todas las series/, /^75 de cada 100$/], en: [/95 in every 100/, /\d of these 100$/, /of all the made-up series/, /^75 in every 100$/] }[t.idioma];
      const van = ['encuesta', 'encuesta&n=10&p=50', 'encuesta&n=10&p=95', 'encuesta&k=100', 'encuesta&n=100&k=100', 'encuesta&n=5000&k=100&p=50', 'encuesta&n=100000&k=100&p=50', 'encuesta&n=100&k=100&pais=pueblo', 'encuesta&n=5000&k=100&pais=pueblo', 'encuesta&n=100000&pais=ciudad'];
      await Promise.all([[t.MESA, 'columna'], [raton(1920, 1000), 'columna'], [raton(700, 620)], [raton(761, 561), 'estrecho'], [t.MOVIL], [dedo(360, 640)], [dedo(390, 844)], [dedo(375, 553)], [dedo(768, 1024)], [dedo(844, 390)], [dedo(568, 320), 'estrecho'], [dedo(320, 568), 'justo'], [dedo(320, 480), 'justo'], [dedo(332, 932), 'justo']].map(([m, como = '']) => t.usa(m, { calma: true }, async p => {
        const en = `a ${m.ancho} × ${m.alto}`, dibujo = async hash => { await ir(t, p, hash); const r = await rotulos(p); return { ...r, todo: r.l.map(x => x.s).join(' ') }; };
        await t.quieto(p, 300); const cero = await p.eval(() => ['cv.cero', 'cv.todos.c'].map(k => T.ui[k]).join(' ')); for (const hash of van) {
          const r = await dibujo(hash), mal = estorban(r), hay = r.l.filter(x => /^± \d/.test(x.s)), atodos = /n=5000.*pueblo|n=100000.*ciudad/.test(hash); t.exige(!mal.length, `${en}, con #${hash}, ${mal.slice(0, 3).join('; ')}`, p);
          t.exige(atodos ? r.todo.includes(cero) && !hay.length && !abarca.test(r.todo) : hay.length && (como === 'justo' || abarca.test(r.todo)), `${en}, con #${hash}, del margen se escribe «${hay.map(x => x.s).join('» y «')}», entre ${r.l.map(x => `«${x.s}»`).join(', ')}`, p);
          if (atodos) { const { sinVer } = await ve(p); t.exige(!/100\s?%/.test(sinVer), `${en}, con #${hash}, se lee «${sinVer}»`, p); }
        }
        const u = await dibujo('dos&modo=urnas'), c = u.l.find(x => x.px > 15 && /100$/.test(x.s)), mal = estorban(u); t.exige(c && (como === 'justo' || cada.test(c.s)), `${en}, en las urnas, la cifra es «${c && c.s}»`, p);
        if (c && u.barras.some(([x, y]) => x > c.l && x < c.r && y < c.b)) mal.push(`«${c.s}» pisa el montón`); t.exige(!mal.length, `${en}, en las urnas, ${mal.slice(0, 3).join('; ')}`, p);
        if (como === 'columna') for (const [hash, f] of [['encuesta', () => [T.ui['cv.noventa']]], ['dos&modo=urnas&r=-2.2', () => [T.ui['cv.acertaron'], T.ui['cv.serian'], T.f.cvUrnas(TABLAS.desde, TABLAS.hasta), T.f.cvTuerce('§', false).split('§').pop()]]]) {
          const { todo } = await dibujo(hash), faltan = (await p.eval(f)).map(s => s.replace(/\s+/g, ' ').trim()).filter(s => !todo.replace(/\s+/g, ' ').includes(s)); t.exige(!faltan.length, `${en}, con #${hash}, falta «${faltan.join('» y «')}» en «${todo.slice(0, 400)}»`, p);
        }
        const { l } = await dibujo('moneda&t=' + SERIE), son = l.filter(x => estas.test(x.s)), { sinVer } = await ve(p); t.exige(son.length === 2 || como && como !== 'columna' && !son.length, `${en}, las cuentas de los dos muros son ${l.filter(x => /\b100\b/.test(x.s)).map(x => `«${x.s}»`).join(' y ')}`, p); t.exige(todas.test(sinVer), `${en}, la cuenta de todas las series no dice que es de todas: «${sinVer.slice(0, 200)}»`, p);
      })));
    },
    /* Todo lo que se pulsa responde en 44 px también donde los mandos cambian de fila: en los móviles más estrechos «La verdad» se queda sola en la
       suya, y desde la tableta los dos de la sala 3 van en la misma, también en inglés, que tiene los rótulos más largos. */
    'los mandos, en los móviles estrechos y en la tableta': t => Promise.all([dedo(344, 740), dedo(360, 640), dedo(768, 954), dedo(990, 800)].map(m => t.usa(m, { calma: true }, async p => {
      const en = `a ${m.ancho} × ${m.alto}`; await t.quieto(p, 300); for (const hash of ['encuesta', 'dos&modo=urnas']) { await ir(t, p, hash); const { mal } = await p.eval(() => window.__mira.tactil(0)); t.exige(!mal.length, `${en}, con #${hash}, ${mal.map(x => x.join(' ')).join('; ')}`, p); }
      const filas = await p.eval(() => new Set(window.__mira.qq('#r-d,#r-r').map(e => Math.round(e.getBoundingClientRect().top))).size); t.exige(filas === (m.ancho > 760 ? 1 : 2), `${en}, los dos mandos de la sala 3 van en ${filas} filas`, p);
    }))),
    /* Los dos veranos elegidos se distinguen de un vistazo, y cada uno lleva el color que tiene en el dibujo. Y lo que está apagado se puede leer. */
    'los dos veranos elegidos y lo apagado': t => Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { hash: 'dos&a=2024&b=2026', calma: true }, async p => {
      await t.quieto(p, 300); const mira = (p, sel) => p.eval(sel => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f, q = 1) => [r, g, b].map((v, i) => v * a * q + f[i] * (1 - a * q)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor)); return M.qq(sel).map(e => { const c = getComputedStyle(e), q = +c.opacity, fondo = sobre(son(c.backgroundColor), pie, q); return { s: M.T(e.textContent), on: e.getAttribute('aria-pressed') === 'true', fondo: c.backgroundColor, lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo, q), fondo), borde: entre(sobre(son(c.borderTopColor), pie, q), pie) }; });
      }, sel);
      const anos = await mira(p, '#anos button'), si = anos.filter(x => x.on), en = `a ${m.ancho} × ${m.alto}`; t.exige(si.map(x => x.s).join() === '2024,2026' && si[0].fondo !== si[1].fondo, `${en} están elegidos ${si.map(x => `${x.s}, en ${x.fondo}`).join(' y ')}`, p);
      const colores = await p.eval(async () => { const C = CanvasRenderingContext2D.prototype, { fillText } = C, l = {}; C.fillText = function (s, ...a) { if (/^20\d\d$/.test(s)) l[s] = this.fillStyle; return fillText.call(this, s, ...a); }; for (let i = 0; i < 3; i++) { window.__mira.q('#d-ficha').dispatchEvent(new Event('close')); await new Promise(requestAnimationFrame); } C.fillText = fillText; const e = document.createElement('i'); document.body.append(e); for (const k in l) { e.style.color = l[k]; l[k] = getComputedStyle(e).color; } e.remove(); return l; });
      for (const x of anos) { t.exige(x.on ? x.fondo === colores[x.s] && x.lleno > 3 && x.letra > 4.5 : x.lleno < 1.5 && x.letra > 4.5 && x.borde > 3, `${en}, ${x.s}${x.on ? ', elegido,' : ''} va en ${x.fondo} (${x.lleno.toFixed(2)}), con la letra a ${x.letra.toFixed(2)} y el contorno a ${x.borde.toFixed(2)}; en el dibujo es ${colores[x.s]}`, p); }
      await ir(t, p, 'moneda'); const [des] = await mira(p, '#b-des'); t.exige(await p.eval(() => window.__mira.q('#b-des').disabled) && des.letra > 3, `${en}, «${des.s}», apagado, tiene la letra a ${des.letra.toFixed(2)} de su fondo`, p);
    }))),
  },
};
