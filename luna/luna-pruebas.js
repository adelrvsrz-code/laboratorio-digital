/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «La misma Luna». El formato, en su FICHA.
   Uso: node base/base-pruebas.js luna */
const PEQUENOS = [{ ancho: 390, alto: 664, dedo: true }, { ancho: 375, alto: 548, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 320, alto: 454, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 844, alto: 390, dedo: true }, { ancho: 800, alto: 600 }];
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 650, 8000); };
/* lo que se ve: la dirección, los rótulos de los cielos, lo que hay puesto y abierto, y lo guardado para otra visita */
const ve = p => p.eval(() => {
  const M = window.__mira, di = s => { const e = M.q(s); return e && M.seVe(e) ? M.T(e.innerText) : ''; }, d = M.q('dialog[open]');
  return { hash: location.hash.slice(1), a: di('#cap-a b'), b: di('#cap-b b'), giro: di('#cap-cmp'), reloj: di('#ck-big'), luz: di('#ph-sub'), pista: di('#hint'), titulo: di('#s-t'), panel: M.q('#panel.open') ? M.q('#p-tour').hidden ? 'datos' : 'recorrido' : '',
    dialogo: d ? d.id : '', lunas: M.q('#b-field').getAttribute('aria-pressed') === 'true', dos: M.q('#b-compare').getAttribute('aria-pressed') === 'true', guardado: localStorage.getItem('lml:v1') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click();
/* se vuelve otro día, sin enlace */
const otraVez = async p => { const sola = await p.eval(() => location.href.split('#')[0]); await p.ir('about:blank'); await p.ir(sola); };
/* Lo que se corta, se pisa, se sale o queda tapado. Es lo que mira la base en la página y, además, lo que solo está en el lienzo: los
   nombres escritos sobre el globo, que no pueden salirse de la pantalla ni caer en un cielo, en un rótulo o en otro nombre, y los discos,
   que no pueden quedar debajo de la cabecera, del pie ni del panel. Tumbado, el panel tampoco tapa el pie. De cada fotograma, que empieza
   borrando el lienzo, solo cuenta el último: el primer círculo es el globo, y los que recortan son los cielos, que van después. Y cada cielo
   sin Luna tiene su botón, que se queda en él, en dos renglones como mucho, y no tapa ningún rótulo; se mira antes de volver a medir, que lo esconde hasta que todo para */
const apuros = p => p.eval(async () => {
  const M = window.__mira, caja = (e, s = M.como(e)) => { const r = e.getBoundingClientRect(); return { s, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  const botones = M.qq('.go').filter(M.seVe).map(e => Object.assign(caja(e, `el botón «${e.innerText}»`), { suyo: e.id === 'go-b' ? 2 : 1 })), salen = M.qq('.cap.sky:not([hidden]) .where').filter(e => T.f.capSale('').some(v => e.textContent.includes(v.trim()))).length;
  const L = CanvasRenderingContext2D.prototype, { fillText, arc, clip, clearRect } = L, es = c => c.canvas.id === 'scene'; let nombres = [], discos = [], ultimo = null;
  L.clearRect = function (...a) { if (es(this)) nombres = [], discos = []; return clearRect.apply(this, a); }; L.arc = function (...a) { if (es(this)) { ultimo = a; if (!discos.length) discos.push(a); } return arc.apply(this, a); }; L.clip = function (...a) { if (es(this)) discos.push(ultimo); return clip.apply(this, a); };
  L.fillText = function (s, x, y) { const w = this.measureText(s).width, l = x - w * ({ center: .5, right: 1 }[this.textAlign] || 0); if (es(this) && discos.length < 2 && parseFloat(this.font.split(' ')[1]) >= 11) nombres.push({ s, l, r: l + w, t: y - 6, b: y + 6 }); return fillText.apply(this, arguments); };
  const cuadro = () => new Promise(requestAnimationFrame); dispatchEvent(new Event('resize')); await cuadro(); await cuadro(); Object.assign(L, { fillText, arc, clip, clearRect }); if (!nombres.length || discos.length < 2) return ['no se ha visto ningún nombre en el globo, o ningún cielo'];
  const letra = e => { const g = document.createRange(); g.selectNodeContents(e); const c = caja(g, M.como(e)); c.t += 2; c.b -= 2; return c; };
  const mal = M.cabe(0).mal.map(x => x.join(': ')), pisa = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1, toca = ([x, y, r], a) => Math.hypot(Math.max(a.l, Math.min(x, a.r)) - x, Math.max(a.t, Math.min(y, a.b)) - y) < r - 1;
  const rotulos = M.qq('.cap b,.cap span:not(.sr),#cap-cmp').filter(e => M.seVe(e) && e.innerText).map(letra), pie = caja(M.q('.bottom'), 'el pie'), tapan = [caja(M.q('.top'), 'la cabecera'), pie, ...M.qq('#panel.open').map(e => caja(e, 'el panel'))], [, , panel] = tapan;
  nombres.forEach((a, i) => { if (a.l < 0 || a.r > innerWidth) mal.push(`«${a.s}» se sale`); for (const b of [...rotulos, ...nombres.slice(i + 1)]) if (pisa(a, b)) mal.push(`«${a.s}» se pisa con ${b.s}`); if (discos.slice(1).some(d => toca(d, a))) mal.push(`«${a.s}» cae en un cielo`); });
  if (botones.length !== salen) mal.push(`de ${salen} cielos sin Luna, ${botones.length} tienen su botón`);
  botones.forEach((a, i) => { for (const b of [...rotulos, ...botones.slice(i + 1)]) if (pisa(a, b)) mal.push(`${a.s} se pisa con ${b.s}`); if (discos.some((d, j) => j !== a.suyo && toca(d, a))) mal.push(`${a.s} cae en otro disco`); if (a.b - a.t > 60) mal.push(`${a.s} pasa de dos renglones`); });
  for (const d of discos) for (const a of tapan) if (toca(d, a)) mal.push(`${d === discos[0] ? 'el globo' : 'un cielo'} queda debajo de ${a.s}`);
  if (panel && innerWidth > innerHeight && pisa(panel, pie)) mal.push('el panel tapa el pie'); return [...new Set(mal)];
});

module.exports = {
  dibujo: { inicio: 425 },
  enlaces: {
    'madrid': ['Madrid', 'Luna llena'],
    'sidney-t202611130930': ['Sídney', '15,1 ± 0,6 % iluminada'],
    'madrid-vs-elcabo-t202611141456': ['A · Madrid · B · Ciudad del Cabo', '24,1 ± 0,7 % iluminada'],
    'madrid-vs-quito-t202701152200': ['A · Madrid · B · Quito', '50,8 ± 0,9 % iluminada'],      // el del reel del 15 de enero de 2027
  },
  abierto: /-paso4$|[ns]\d{4}[ew]\d{5}/,      // la parada de la noche entera vuelve a pasarla; y un punto del mapa va en el enlace con sus coordenadas redondeadas
  sinEnlace: '#t-play',
  marcha: ['#t-play', '[aria-pressed="true"]'],      // con movimiento reducido el reloj da un salto cada 0,8 s, y entre dos parece parado
  rotulos: '.cap',      // de quién es cada cielo, dónde está la Luna y desde dónde se ve la Tierra
  escena: '.cap.sky b',      // la fase es la misma en todas partes: el lugar se lee en el rótulo de cada cielo
  hoy: true,
  recorrido: { siguiente: '#s-next', posa: 1500 },      // dos paradas van a saltos de más de un segundo
  encima: '#panel',
  propias: {
    /* La pista es de la escena de partida: en la primera visita, y mientras dure. Dice lo que es verdad (si la Luna se ve o no desde allí) y se va
       con el primer cambio, también si la Luna sale o se pone. Con un enlace no llega a asomar. */
    'la pista, solo en la partida y sin mentir': async t => {
      const mira = p => p.eval(() => { const M = window.__mira, h = M.q('#hint'); return { pista: h && !h.classList.contains('off') ? M.T(h.textContent) : '', bajo: !M.q('#go-a').hidden, no: T.f.pistaOculta(T.lugares.madrid), si: T.ui.pista }; });
      await Promise.all([['2026-12-24T09:00:00Z', true], ['2026-12-27T03:00:00Z', false]].flatMap(([dia, bajo]) => [t.MESA, t.MOVIL].map(m => t.usa(m, { calma: true, dia }, async p => {
        await t.quieto(p, 650); const a = await mira(p); t.exige(a.bajo === bajo && a.pista === (bajo ? a.no : a.si), `el ${dia}, con la Luna ${bajo ? 'bajo el horizonte' : 'a la vista'}, dice «${a.pista}»`, p);
        await t.pulsa(p, '#t-hp'); const d = await mira(p); t.exige(!d.pista, `tras «+1 h» sigue «${d.pista}»`, p);
      }))));
      for (const hash of ['madrid', 'honolulu', 'madrid-t202612270300']) await t.usa(t.MESA, { hash, calma: true }, async p => { const { pista } = await mira(p); t.exige(!pista, `al llegar con #${hash} sale «${pista}»`, p); });
      await t.usa(t.MESA, { calma: true }, async p => { await t.pulsa(p, '#b-places'); await t.pulsa(p, '#pl-list [data-id=lima]'); await t.quieto(p, 650); await otraVez(p); await t.quieto(p, 200); const { pista } = await mira(p); t.exige(!pista && !p.errores.length, `a quien vuelve a Lima le sale «${pista || p.errores[0]}»`, p); });
    },
    /* Un enlace dice una escena entera: no hereda nada de la que hubiera, y lo que no existe no cuenta. La dirección acaba diciendo lo que se
       ve, y nada de eso se guarda. Las palabras de los botones hacen lo que el botón, sobre lo que haya. */
    'un enlace dice una escena entera y la dirección, lo que se ve': async t => {
      const de = 'tokio-vs-lima-t202612270800-sinlunas', van = {
        'honolulu': 'honolulu', 'honolulu-t202613450000': 'honolulu', 'madrid-t202602300000': 'madrid', 'madrid-t202612262561': 'madrid', 'honolulu-paso9': 'honolulu', 'honolulu-paso0': 'honolulu', 'n9000e00000': 'n8950e00000', 't202612270300': 'madrid-t202612270300',
        'lima-t202612270300-sinlunas': 'lima-t202612270300-sinlunas', 'lima-t202612270300-datos': 'lima-t202612270300-datos', 'madrid-vs-quito-t202701152200': 'madrid-vs-quito-t202701152200', 'dakar-t202612270300-paso2': 'dakar-t202612270300-paso2', 'sidney-t202612270300-paso2': 'dakar-t202612270300-paso2',
      }, con = de + '-datos', solas = { datos: [de, con], data: [de, con], comparar: [con, de], compare: [con, de], nada: [con, con], constructor: [con, con], '%E0%A4%A': [con, con] };
      const pide = (r, debe, donde, p) => { const paso = /-paso\d$/.test(debe), hay = paso ? 'recorrido' : /-datos$/.test(debe) ? 'datos' : ''; t.exige(r.hash === debe && r.panel === hay && !!r.titulo === paso, `${donde} la dirección es #${r.hash}, el panel «${r.panel}» con el título «${r.titulo}», y tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p); };
      if (t.idioma !== 'es') return;
      await Promise.all([
        ...Object.entries(van).map(([hash, debe]) => t.usa(t.MESA, { hash, calma: true }, async p => { await t.quieto(p, 650); pide(await ve(p), debe, `al llegar con #${hash}`, p); })),
        t.usa(t.MESA, { hash: de, calma: true }, async p => { await t.quieto(p, 650); for (const [hash, debe] of Object.entries(van)) { await ir(t, p, hash); const r = await ve(p); pide(r, debe, `al pasar de #${de} a #${hash}`, p); t.exige(r.lunas === !/sinlunas/.test(debe) && r.dos === /-vs-/.test(debe), `#${hash} hereda algo de #${de}`, p); await ir(t, p, de); } }),
        t.usa(t.MESA, { hash: de, calma: true }, async p => { await t.quieto(p, 650); for (const [w, [en, fin]] of Object.entries(solas)) { await ir(t, p, en); await ir(t, p, w); pide(await ve(p), fin, `con #${w} en #${en}`, p); } }),
        t.usa(t.MESA, { hash: 'comparar', calma: true }, async p => { await t.quieto(p, 650); const r = await ve(p); t.exige(r.dos && /^madrid-vs-[ns]\d{4}[ew]\d{5}$/.test(r.hash), `con #comparar la dirección es #${r.hash}`, p); await ir(t, p, 'madrid'); await ir(t, p, 'recorrido'); const d = await ve(p); t.exige(/-paso1$/.test(d.hash) && d.titulo, `con #recorrido, #${d.hash} y «${d.titulo}»`, p); }),
        /* con una ventana abierta o el recorrido puesto, la dirección nueva manda, y al cerrar no vuelve nada de antes */
        t.usa(t.MESA, { hash: 'madrid', calma: true }, async p => { await t.quieto(p, 650); for (const sel of ['#b-help', '#b-places', '#b-tour', '#b-data']) { await t.pulsa(p, sel); await ir(t, p, 'lima-t202612270300'); const r = await ve(p); t.exige(r.hash === 'lima-t202612270300' && !r.dialogo && !r.panel, `con ${sel} pulsado, al ir a Lima se ve #${r.hash} y queda abierto «${r.dialogo || r.panel}»`, p); await ir(t, p, 'madrid'); } }),
      ]);
    },
    /* El recorrido enseña sus escenas y devuelve la que había, se cierre como se cierre: los dos lugares, el instante, las lunas apagadas y el B
       elegido. Mientras dura no cambia lo guardado, y al abrir «Datos» se cierra. */
    'el recorrido devuelve lo que había': async t => {
      if (t.idioma !== 'es') return; const mio = 'honolulu-vs-lima-t202612270800-sinlunas';
      const fines = [['al terminarlo', p => t.pulsa(p, '#s-next'), 5, mio], ['con la cruz', p => t.pulsa(p, '#p-close'), 1, mio], ['con Escape', p => p.tecla('Escape'), 2, mio], ['con su botón', p => t.pulsa(p, '#b-tour'), 4, mio], ['al abrir «Datos»', p => t.pulsa(p, '#b-data'), 3, mio + '-datos']];
      await Promise.all([t.MESA, t.MOVIL].flatMap((m, i) => fines.filter((_, k) => !i || k < 2).map(([como, cierra, n, debe]) => t.usa(m, { hash: mio, calma: true }, async p => {
        await t.quieto(p, 650); const a = await ve(p); await t.pulsa(p, '#b-tour'); for (let k = 1; k < n; k++) await t.pulsa(p, '#s-next'); await t.quieto(p, 650, 2500); const en = await ve(p);      // la 3 y la 4 se mueven solas unos segundos: se cierran a medias
        t.exige(en.panel === 'recorrido' && en.titulo && en.hash.endsWith('-paso' + n), `en la parada ${n} se ve #${en.hash} y «${en.titulo}»`, p); t.exige(en.guardado === null, `en la parada ${n} se guarda ${en.guardado}`, p);
        await cierra(p); await t.quieto(p, 650, 8000); const d = await ve(p); t.exige(d.hash === debe && d.a === a.a && d.b === a.b && !d.lunas && d.reloj === a.reloj, `${como} se ve #${d.hash}, ${d.a} y ${d.b}, y había #${a.hash}, ${a.a} y ${a.b}`, p);
      }))));
      await t.usa(t.MESA, { hash: 'madrid-t202612270300', calma: true }, async p => { await t.quieto(p, 650); await t.pulsa(p, '#b-tour'); for (const k of ['next', 'next', 'next', 'next', 'prev']) await t.pulsa(p, '#s-' + k); await t.pulsa(p, '#p-close'); await t.quieto(p, 650); const r = await ve(p); t.exige(r.hash === 'madrid-t202612270300' && !r.dos, `con un solo cielo se vuelve a #${r.hash}`, p);
        await t.pulsa(p, '#b-compare'); await t.quieto(p, 650); const b = await ve(p); t.exige(/-vs-[ns]\d/.test(b.hash), `el B de la última parada se queda como elegido: #${b.hash}`, p);
        await ir(t, p, mio); await t.pulsa(p, '#b-tour'); await ir(t, p, 'datos'); const d = await ve(p); t.exige(d.hash === mio + '-datos', `con el recorrido abierto, #datos lleva a #${d.hash}`, p); });
      await t.usa(t.MESA, { hash: 'madrid-t202612270300' }, async p => {      // con movimiento: lo que se apunta es adonde se iba, no por donde se pasaba
        await t.quieto(p, 650); await p.eval(l => l.forEach(s => window.__mira.q(s).click()), ['#t-hp', '#b-tour', '#p-close', '#b-places', '#pl-list [data-id=lima]', '#b-tour', '#p-close']); await t.quieto(p, 650); const { hash } = await ve(p); t.exige(hash === 'lima-t202612270400', `con una hora más y Lima a medio camino, vuelve a #${hash}`, p);
      });
    },
    /* La parte iluminada cambia un poco de un lugar a otro: va siempre con su margen, también donde el pie se queda con la frase corta. Y cuánto,
       lo dice con palabras lo que se oye. */
    'el porcentaje, con su margen': async t => {
      const con = /\d[.,]\d\s±\s0[.,]\d\s?%/, suelto = /\d[.,]\d\s?%/;
      await Promise.all([t.MESA, ...PEQUENOS].map(m => t.usa(m, { hash: 'madrid-t209912312300', calma: true }, async p => {
        await t.quieto(p, 650); await t.pulsa(p, '#b-data'); const datos = await p.eval(() => window.__mira.q('#d-frac').innerText); await t.pulsa(p, '#p-close'); await t.pulsa(p, '#b-places'); const lista = await p.eval(() => { const s = window.__mira.q('#pl-sub').innerText; window.__mira.q('#d-places').close(); return s; }), { luz } = await ve(p);
        for (const [donde, s] of [['el pie', luz], ['«Datos»', datos], ['la lista de lugares', lista]]) t.exige(con.test(s) && !suelto.test(s.replace(con, '')), `a ${m.ancho} × ${m.alto}, ${donde} dice «${s}»`, p);
      })));
      await t.usa(t.MESA, { hash: 'madrid', calma: true }, async p => { await t.quieto(p, 900); const { dice } = await oye(p, pon, 'madrid-t202612270300'), { luz } = await ve(p), [, mas] = /±\s(\d[.,]\d)/.exec(luz); t.exige(dice.includes(mas + ' ' + (t.idioma === 'es' ? 'puntos' : 'points')), `se lee «${luz}» y se oye «${dice}»`, p); });
    },
    /* Al comparar, los dos cielos y el giro, que es de lo que va la exposición, en lo que se oye y en «Datos»: cada dato, el de A y el de B. */
    'al comparar se dicen los dos cielos y el giro': async t => {
      for (const [hash, hay] of [['madrid-vs-elcabo-t202611141456', true], ['madrid-vs-sidney-t202612270300', false]]) await t.usa(t.MESA, { hash: 'madrid', calma: true }, async p => {
        await t.quieto(p, 900); const { dice } = await oye(p, pon, hash); await t.quieto(p, 650); const r = await ve(p), nombres = await p.eval(h => h.split('-t')[0].split('-vs-').map(id => T.lugares[id]), hash);
        t.exige(nombres.every((n, i) => dice.includes('AB'[i] + ', ' + n)) && dice.includes(r.giro) && /\d°$/.test(r.giro) === hay, `con #${hash} se lee «${r.giro}» y se oye «${dice}»`, p);
        await t.pulsa(p, '#b-data'); await t.quieto(p, 650); const d = await p.eval(() => { const M = window.__mira, f = M.qq('#d-obs > div'); return { giro: M.T(M.q('#d-giro').innerText), ve: M.seVe(M.q('#d-giro')), filas: f.length, dobles: f.filter(x => x.querySelectorAll('dd').length === 2 && [...x.querySelectorAll('dd')].every(y => M.T(y.innerText).length > 1)).length, distintas: f.filter(x => new Set([...x.querySelectorAll('dd')].map(y => M.T(y.innerText).slice(3))).size === 2).length, lugares: M.T(f[0].innerText), regla: M.T(M.q('#d-rule').innerText) }; });
        t.exige(d.ve && d.giro === r.giro && d.filas > 9 && d.dobles === d.filas && d.distintas > 6 && nombres.every(n => d.lugares.includes(n)), `en «Datos», con #${hash}, ${JSON.stringify(d)}`, p); t.exige(/\bA\b.*\bB\b/.test(d.regla), `la regla del punto sublunar dice «${d.regla}»`, p);
        await t.pulsa(p, '#b-compare'); await t.quieto(p, 650); const uno = await p.eval(() => ({ dobles: window.__mira.qq('#p-data .dos').length, giro: window.__mira.seVe(window.__mira.q('#d-giro')) })); t.exige(!uno.dobles && !uno.giro, `con un solo cielo «Datos» sigue con ${uno.dobles} filas de dos`, p);
      });
    },
    /* Lo que se oye no se queda en lo de antes: se borra con el primer cambio, se dice al asentarse y a los pocos segundos se vacía. Lo que solo se
       decía allí, hacia dónde queda el lado iluminado, sigue en el rótulo del cielo. Lo que está oculto a la vista va en un renglón: partido, quien recorre la página con un lector de pantalla lo oye
       palabra a palabra. Y en el cénit no hay rumbo ni lado. */
    'la voz es la de lo que se ve': async t => {
      await t.usa(t.MESA, { hash: 'madrid-t202612270300', calma: true }, async p => {
        await t.quieto(p, 900); for (const [que, f, x] of [['con un enlace', pon, 'tokio-t202612261500'], ['tras «+1 h»', clic, '#t-hp'], ['al comparar', clic, '#b-compare'], ['con un solo cielo', clic, '#b-compare'], ['en otro lugar', clic, '#pl-list [data-id=sidney]']]) {
          if (x.startsWith('#pl')) await t.pulsa(p, '#b-places'); const { queda, dice } = await oye(p, f, x), [ahora, lugar] = await p.eval(() => { const M = window.__mira; return [M.T(M.q('#cap-a .when').textContent).split(' · ')[0], M.T(M.q('#cap-a b').textContent).replace('A · ', '')]; });
          t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 80)}»`, p); t.exige(dice.includes(lugar + ', ' + ahora), `${que} se ve ${lugar}, ${ahora} y se oye «${dice.slice(0, 200)}»`, p);
        }
        await t.espera(2500); const { aun, partido } = await p.eval(() => { const M = window.__mira, renglones = e => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].map(r => Math.round(r.top))).size; }; return { aun: M.q('#live').textContent, partido: M.qq('.sr').filter(e => renglones(e) > 1).map(e => M.T(e.textContent)) }; });
        t.exige(aun.length > 30, `a los dos segundos y medio ya no está: «${aun}»`, p); t.exige(!partido.length, `oculto a la vista y partido en renglones: «${partido.join('», «').slice(0, 200)}»`, p); await t.espera(3100); const r = await p.eval(() => { const M = window.__mira; return { voz: M.q('#live').textContent, lado: M.T(M.q('#cap-a .lado').textContent) }; }); t.exige(!r.voz, `a los seis segundos queda en la voz «${r.voz.slice(0, 80)}»`, p); t.exige(/\d/.test(r.lado), `en el rótulo del cielo no está hacia dónde queda el lado iluminado: «${r.lado}»`, p);
        const { dice } = await oye(p, pon, 'n1556e00034-t202612270300'), cenit = await p.eval(() => T.ui['cap.cenit']); t.exige(dice.endsWith('. ' + cenit + '.'), `en el cénit se oye «${dice}»`, p);
      });
    },
    /* La lista dice cuál es el lugar puesto, el primero, y al comparar cuál de los dos se va a cambiar: se puede elegir allí mismo, y el del otro
       cielo no se puede repetir. */
    'la lista de lugares marca el que se cambia': async t => {
      const lee = p => p.eval(() => { const M = window.__mira, f = M.qq('#pl-list .res'), a = f.filter(e => e.getAttribute('aria-current') === 'true'); return { son: a.map(e => e.dataset.id).join(), primero: f[0].dataset.id, dice: a.map(e => M.T(e.querySelector('.rn b').textContent)).join() === T.ui['lugares.actual'], no: f.filter(e => e.disabled).map(e => e.dataset.id).join(), cual: M.seVe(M.q('#pl-que')) ? M.qq('#pl-que [aria-pressed=true]').map(e => e.id).join() : '' }; });
      const pide = (r, son, no, cual, donde, p) => t.exige(r.son === son && r.primero === (son || r.primero) && r.no === no && r.cual === cual && (r.dice || !son), `${donde}, la lista marca «${r.son}», empieza por «${r.primero}», no deja elegir «${r.no}» y cambia «${r.cual}»`, p);
      await Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { hash: 'madrid-t202612270300', calma: true }, async p => {
        await t.quieto(p, 650); await t.pulsa(p, '#b-places'); pide(await lee(p), 'madrid', '', '', 'con un cielo', p); await p.tecla('Escape');
        await ir(t, p, 'madrid-vs-quito-t202612270300'); await t.pulsa(p, '#b-places'); pide(await lee(p), 'quito', 'madrid', 'pl-b', 'con dos', p); await t.pulsa(p, '#pl-list [data-id=lima]'); await t.quieto(p, 650); const b = await ve(p); t.exige(b.hash === 'madrid-vs-lima-t202612270300', `al elegir Lima para B se ve #${b.hash}`, p);
        await t.pulsa(p, '#b-places'); await t.pulsa(p, '#pl-a'); pide(await lee(p), 'madrid', 'lima', 'pl-a', 'con A elegido', p); await t.pulsa(p, '#pl-list [data-id=quito]'); await t.quieto(p, 650); const a = await ve(p); t.exige(a.hash === 'quito-vs-lima-t202612270300', `al elegir Quito para A se ve #${a.hash}`, p);
      })));
    },
    /* De cada rótulo hay versiones, hasta la letra sola, y se pone la más larga que cabe: ninguno se corta ni pisa a otro, tampoco en las
       pantallas más pequeñas, con un panel abierto y con un lugar al otro lado. */
    'los rótulos, enteros y sin pisarse': t => Promise.all(PEQUENOS.map(m => t.usa(m, { hash: 'madrid', calma: true }, async p => {
      for (const hash of ['laspalmas-vs-mexico-t202612270300', 'laspalmas-vs-mexico-t202612270300-datos', 's3348e15112-vs-n1234w12345-t202705222215', 'santiago-vs-mcmurdo-t202612221500', 'madrid-vs-laspalmas-t202612261448-datos', 'santiago-t202612261400-datos', 'madrid-t202612270300-paso2', 'madrid-paso5']) {
        await ir(t, p, hash); const mal = await apuros(p); t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, con #${hash}, ${mal.slice(0, 3).join('; ')}`, p);
      }
    }))),
    /* Las lunas pequeñas y comparar se ponen y se quitan: llevan una luz. Relleno va, como mucho, un botón de la cabecera: el del panel abierto. */
    'un interruptor no parece una pestaña': t => t.usa(t.MESA, { hash: 'madrid-vs-quito-t202612270300', calma: true }, async p => {
      const mira = () => p.eval(() => { const M = window.__mira, tinta = getComputedStyle(M.q('#t-now')), l = M.qq('.tools .ib'), color = c => { const e = document.createElement('i'); e.style.color = c; document.body.append(e); const x = getComputedStyle(e).color; e.remove(); return x; }, tint = color(getComputedStyle(document.documentElement).getPropertyValue('--tint'));
        return { llenos: l.filter(e => getComputedStyle(e.querySelector('svg')).backgroundColor === tint).map(e => e.id).join(), luces: l.filter(e => { const c = getComputedStyle(e, '::before'); return c.content !== 'none' && parseFloat(c.width) >= 8 && c.backgroundColor === tint; }).map(e => e.id).join() }; });
      await t.quieto(p, 650); const a = await mira(); t.exige(!a.llenos && a.luces === 'b-field,b-compare', `con las dos cosas puestas, ${JSON.stringify(a)}`, p);
      for (const sel of ['#b-data', '#b-tour']) { await t.pulsa(p, sel); await t.quieto(p, 300); const r = await mira(); t.exige(r.llenos === sel.slice(1), `con ${sel} abierto, ${JSON.stringify(r)}`, p); }
      await t.pulsa(p, '#p-close'); await t.pulsa(p, '#b-field'); const d = await mira(); t.exige(d.luces === 'b-compare', `con las lunas quitadas, ${JSON.stringify(d)}`, p);
    }),
    /* Volver a comparar trae el B que se eligió; el que pone la página, en cambio, se vuelve a calcular. Y se guarda lo que cambia quien visita,
       las lunas quitadas incluidas, para la próxima vez que venga sin enlace. */
    'se vuelve a lo que se eligió': async t => {
      if (t.idioma !== 'es') return;
      await t.usa(t.MESA, { hash: 'madrid-t202612270300', calma: true }, async p => {
        const B = async () => { await t.pulsa(p, '#b-compare'); await t.quieto(p, 650); return (await ve(p)).hash.split('-')[2]; }; await t.quieto(p, 650);
        const auto = await B(); await B(); await t.pulsa(p, '#t-hp'); await t.quieto(p, 650); const otro = await B(); t.exige(/^[ns]\d/.test(auto) && otro !== auto, `sin elegir B sale ${auto} y, una hora después, ${otro}`, p);
        await t.pulsa(p, '#b-places'); await t.pulsa(p, '#pl-list [data-id=quito]'); await t.quieto(p, 650); await B(); const vuelve = await B(); t.exige(vuelve === 'quito', `con Quito elegido, al volver a comparar sale ${vuelve}`, p);
      });
      await t.usa(t.MESA, { hash: 'honolulu', calma: true }, async p => {
        await t.quieto(p, 650); await t.pulsa(p, '#b-data'); await t.pulsa(p, '#p-close'); await t.quieto(p, 650); const a = await ve(p); t.exige(a.guardado === null, `un enlace que solo se mira guarda ${a.guardado}`, p);
        await t.pulsa(p, '#b-places'); await t.pulsa(p, '#pl-list [data-id=tokio]'); await t.pulsa(p, '#b-field'); await t.quieto(p, 650); await otraVez(p); await t.quieto(p, 650); const r = await ve(p); t.exige(r.hash === 'tokio-sinlunas' && !r.lunas, `sin enlace se vuelve a #${r.hash}`, p);
      });
    },
    /* La dirección dice la parada del recorrido mientras el instante es el que ella puso. Si quien visita pulsa «Ahora» o mueve el tiempo, deja de decirla:
       abierta de nuevo, la parada pondría otra vez su instante y no se vería lo que se veía. Al pasar a otra parada, la dice otra vez */
    'la dirección dice la parada mientras el instante es el suyo': t => t.usa(t.MESA, { hash: 'madrid-vs-elcabo-paso5', calma: true }, async p => {
      const va = async () => { await t.quieto(p, 900, 12000); return p.eval(() => location.hash.slice(1)); }, pulsa = async sel => { await t.pulsa(p, sel); return va(); };
      const a = await va(); t.exige(/^madrid-vs-elcabo-t\d{12}-paso5$/.test(a), `la parada 5 se abre con #${a}`, p);
      const b = await pulsa('#t-now'); t.exige(b === 'madrid-vs-elcabo', `tras «Ahora» en la parada 5 queda #${b}`, p);
      const c = await pulsa('#s-prev'); t.exige(/^madrid-t\d{12}-paso4$/.test(c), `al pasar a la parada 4 queda #${c}`, p);
      const d = await pulsa('#t-hp'); t.exige(/^madrid-t\d{12}$/.test(d), `tras «+1 h» en la parada 4 queda #${d}`, p);
      await pulsa('#s-prev'); await pulsa('#s-prev'); const e = await pulsa('#s-prev'); t.exige(/-paso1$/.test(e) && !/-t\d{12}/.test(e), `en la parada 1 queda #${e}`, p);
      const f = await pulsa('#t-hp'); t.exige(/-t\d{12}$/.test(f), `tras «+1 h» en la parada 1 queda #${f}`, p);
      const g = await pulsa('#t-now'); t.exige(/-paso1$/.test(g) && !/-t\d{12}/.test(g), `tras «Ahora» en la parada 1 queda #${g}`, p);
    }),
  },
};
