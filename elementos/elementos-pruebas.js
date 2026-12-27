/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Dónde se forjó cada elemento». El formato, en su FICHA.
   Uso: node base/base-pruebas.js elementos */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, lo elegido (el elemento, por la lectura; lo demás, por su botón), la lectura, lo que haya abierto encima y lo
   guardado para otra visita. Y lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e && e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura'), lee = M.T(lectura.textContent), on = s => (M.q(s + ' [aria-pressed=true]') || { dataset: {} }).dataset.v || '';
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, e: (lee.match(/^[^:]*\(([A-Z][a-z]?), \d+\)/) || [])[1] || '', f: on('#fraguas'), capa: on('#s-capa'), c: on('#cosas'), m: on('#s-modo'),
    lee, sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('elementos:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
/* los rótulos del último fotograma del dibujo, con la caja de cada uno, y los que van en la barra de la balanza o encima de ella. El dibujo se pinta otra
   vez al pasar a la fragua siguiente y volver: así no se toca el tamaño de la ventana, que volvería a medirlo todo */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C; let l = [];
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); };
  C.fillText = function (s, x, y) {
    if (this.canvas.id === 'scene' && s) { const px = +/([\d.]+)px/.exec(this.font)[1], w = this.measureText(s).width, x0 = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x, y0 = this.textBaseline === 'middle' ? y - px * .47 : this.textBaseline === 'top' ? y : y - px * .74; l.push({ s: M.T(s), l: x0, r: x0 + w, t: y0, b: y0 + px * .94 }); }
    return fillText.apply(this, arguments);
  };
  for (const key of ['f', 'F']) document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); Object.assign(C, { fillText, clearRect });
  const techo = M.q('.arriba').getBoundingClientRect().bottom, suelo = M.q('#dock').getBoundingClientRect().top, alto = Math.min(34, Math.max(22, (suelo - techo - 20) * .09));
  return { l, barra: l.filter(a => a.t > suelo - 10 - alto - 22), techo, suelo, ancho: innerWidth };
});
/* las partes de la cuenta que se ve, de mayor a menor, echada otra vez con los datos: [el nombre corto de la fragua, su parte] */
const cuenta = p => p.eval(() => {
  const on = s => document.querySelector(s + ' [aria-pressed=true]').dataset.v, cosa = COSAS.find(c => c.id === on('#cosas')), D = { FRAGUAS, LIGEROS, SRP, REGLA, SOLAR, PESOS }, m = MAT.masas(cosa, D);
  const q = MAT.cuenta(on('#s-modo') === 'atomos' ? MAT.atomos(m, PESOS) : m, s => { const de = (cosa.origen || {})[s] || s; return MAT.reparto(de, SIMBOLOS.indexOf(de) + 1, D); });
  return FRAGUAS.filter(f => q[f.id] >= 5e-4).map(f => [T.fraguas[f.id].corto, q[f.id]]).sort((a, b) => b[1] - a[1]);
});
const elegida = (s, v) => `${s} [data-v="${v}"]`, COSAS = ['solar', 'tierra', 'mar', 'aire', 'cuerpo', 'anillo'], CUENTAS = COSAS.flatMap(c => ['masa', 'atomos'].map(m => `balanza&c=${c}&m=${m}`));

module.exports = {
  salas: { tabla: { dedo: 'toque', raton: 'arrastre' }, balanza: { dedo: 'toque', raton: 'arrastre' } },
  dibujo: { tabla: { es: 350, en: 330 }, balanza: { es: 330, en: 310 } },
  enlaces: {
    'tabla&e=Au&f=rap': 'Oro (Au, 79): 95 %',
    'tabla&e=C&capa=certeza': ['Carbono (C, 6): 50 %', 'Estimación: otro estudio da el 35 %'],
    'balanza&c=anillo&m=atomos': 'Un anillo de oro, por átomos: 66 %',
    'balanza&c=aire': 'con los otros estudios, el 34 %',
  },
  vuelve: true,
  propias: {
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada. */
    'la voz es la de lo que se ve': t => t.usa(t.MESA, { hash: 'tabla&e=O', calma: true }, async p => {
      const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
      t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
      for (const [que, f, ...x] of [['con otro elemento', tecla, 'ArrowRight'], ['sin nada elegido', tecla, '0'], ['con una fragua', clic, elegida('#fraguas', 'rap')], ['con la certeza', clic, elegida('#s-capa', 'certeza')], ['con el origen', tecla, ' '], ['con la tecla F', tecla, 'F'], ['con la pestaña de la sala 2', clic, '#t-balanza'], ['con la Tierra', clic, elegida('#cosas', 'tierra')], ['contando átomos', clic, elegida('#s-modo', 'atomos')], ['con la tecla 1', tecla, '1'], ['con un enlace', pon, 'balanza&e=Au&c=anillo']]) {
        const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
        t.exige(/\d/.test(lee) && dice === lee && sinVer.startsWith(lee), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
      }
      const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), t0 = performance.now(), va = () => (performance.now() - t0) / 1000; while (voz.textContent && va() < 12) await new Promise(z => setTimeout(z, 50)); return Math.round(va() * 10) / 10; }); t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
    }),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo: qué elementos hay en los dos
       niveles de los extremos y de qué está hecho lo que se pesa. Lo mismo en cualquier pantalla: también en las que solo dejan sitio a un titular
       corto, que dice las mismas cifras (menos el número atómico, que está en la ficha), y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = ['tabla', 'tabla&e=Fe', 'tabla&f=rap', 'tabla&e=Tc', 'tabla&capa=certeza', 'balanza', 'balanza&c=anillo&m=atomos', 'balanza&e=Au&c=anillo', 'balanza&f=peq&c=aire'];
      const lee = (m, i) => t.usa(m, { calma: true }, async p => {
        const l = [], dibujado = []; await t.quieto(p, 300);
        for (const h of van) { await ir(t, p, h); const { sinVer } = await ve(p); l.push(['#' + h, sinVer]); if (!i && h.startsWith('balanza')) dibujado.push([h, (await rotulos(p)).l.map(x => x.s), sinVer]); }
        const niveles = i ? [] : await p.eval(() => [...NIVEL.ref, ...NIVEL.deb].map(s => T.elementos[s]));
        await t.pulsa(p, '#b-tour'); for (let k = 0; k < 13; k++) { await t.quieto(p, 100); l.push(['en la parada ' + (k + 1), (await ve(p)).sinVer]); if (k < 12) await p.eval(clic, '#c-next'); } return { l, dibujado, niveles };
      });
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(640, 360)], [mesa, ...otras] = await Promise.all(tamanos.map(lee)), trozos = s => s.match(/[^.]+?\.(?= |$)/g) || [], cifras = s => s.match(/\d+(?:[.,]\d+)?/g) || [];
      for (const [h, l, s] of mesa.dibujado) { const hay = cifras(s), van = [...new Set(l.flatMap(cifras))], faltan = van.filter(c => !hay.includes(c)); t.exige(van.length > 2 && !faltan.length, `en #${h}, de lo que dicen los rótulos no se encuentra ${faltan.join(', ')}: «${s}»`); }
      const extremos = mesa.l.find(x => x[0] === '#tabla&capa=certeza')[1], faltan = mesa.niveles.filter(x => !extremos.includes(x)); t.exige(mesa.niveles.length > 9 && !faltan.length, `con la certeza no se encuentra que ${faltan.join(', ')} están en uno de los dos extremos: «${extremos.slice(-300)}»`);
      [mesa, ...otras].forEach(({ l }, i) => l.forEach(([donde, s], j) => {
        const f = trozos(s), dos = f.find((x, k) => f.indexOf(x) !== k), [titular, ...detras] = trozos(mesa.l[j][1]), no = detras.find(x => !s.includes(x)) || cifras(titular.replace(/ \(\p{L}+, \d+\)/u, '')).find(x => !cifras(f[0]).includes(x)), en = `${donde}, a ${tamanos[i].ancho} × ${tamanos[i].alto}`;
        t.exige(s.length > 45 && !dos, `${en} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); t.exige(!no, `${en} no se encuentra «${no}», y sí en una pantalla grande: «${s.slice(0, 300)}»`);
      }));
    },
    /* Cada reparto dice cuánto se sabe de él y, si no está establecido, lo que da otro estudio para la fragua que más pone: en las dos capas de la
       tabla, en la lectura y en el dibujo, que no pierde el reparto al pasar a la certeza; y en la balanza, la cuenta rehecha con esas cifras. Donde no
       cabe todo, esa cifra va antes que el nombre largo de la fragua y que las demás; si tampoco cabe, lo que queda es el nivel, y nada se corta a media
       frase, tampoco los nombres del dibujo. En un móvil de pie, además, con un elemento en la balanza se lee siempre de dónde viene, y la
       lectura tiene todos los renglones que no le hacen falta al dibujo. Con cada tamaño, en cuántas escenas se lee la cifra, medido y redondeado hacia
       abajo: con menos, falla. */
    'la certeza, con su cifra y sin perder el reparto': async t => {
      const [otro, igual, entre, solo, otros] = { es: [v => `otro estudio da el ${v} %`, 'otro estudio da lo mismo', 'del 33 al 70 %', 'de un solo estudio', 'con los otros estudios'], en: [v => `another study gives ${v}%`, 'another study gives the same', '33 to 70%', 'from a single study', 'the other studies'] }[t.idioma];
      const dice = { Cu: otro(60), C: otro(35), N: otro(45), P: otro(40), Sr: igual, Fe: entre, Cl: solo };
      await Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { calma: true }, async p => {
        const en = `a ${m.ancho} × ${m.alto}`; await t.quieto(p, 300); for (const e in dice) {
          const l = []; for (const capa of ['', '&capa=certeza']) { await ir(t, p, `tabla&e=${e}${capa}`); l.push([(await ve(p)).lee, (await rotulos(p)).l.map(x => x.s).join(' / ')]); }
          const [[lee, dibuja], [lee2, dibuja2]] = l, [suya] = lee.match(/\d+\s?%/) || [], de = await p.eval(e => [...NIVEL.deb].includes(e) ? T.niveles.deb[0] : T.niveles.est[0], e);
          t.exige(lee.includes(dice[e]) && lee === lee2, `${en}, de ${e} se lee «${lee}» y, con la certeza, «${lee2}»; tendría que decir «${dice[e]}»`, p);
          for (const [que, s] of [['', dibuja], [' con la certeza', dibuja2]]) t.exige(s.includes(suya) && s.toLowerCase().includes(de.toLowerCase()), `${en}, de ${e} el dibujo dice${que} «${s.slice(-160)}», sin «${suya}» o sin «${de}»`, p);
        }
      })));
      /* todas las escenas, en dos visitas: un navegador no deja que una página cambie de dirección más de doscientas veces en diez segundos */
      const leidas = await Promise.all([[dedo(320, 480), 10], [dedo(320, 568), 110], [dedo(360, 640), 110], [dedo(568, 320), 40], [dedo(844, 390), 105]].flatMap(([m, minimo]) => [0, 1].map(k => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 300); const [n, mal, con, cortados] = await p.eval(async (k, frases, enColumna) => {
          const cortados = [], origen = T.f.lecOrigen('').replace(/\W+$/, ''), C = CanvasRenderingContext2D.prototype, { fillText } = C; C.fillText = function (s) { if (this.canvas.id === 'scene' && s.endsWith('…')) cortados.push(`${location.hash} («${s}»)`); return fillText.apply(this, arguments); };
          const e = window.__mira.q('#lectura'), sin = [...SIN.lab, ...SIN.cadena], van = SIMBOLOS.map((s, i) => ['tabla&e=' + s, sin.includes(i + 1) ? '' : NIVEL.ref.includes(s) ? 'ref' : NIVEL.deb.includes(s) ? 'deb' : 'est']).concat([['tabla', ''], ['tabla&capa=certeza', '']], ['C', 'N&c=aire', 'Fe&c=tierra', 'Cu&c=anillo', 'Au&c=anillo', 'Ca', 'Na&c=mar', 'P', 'He&c=solar', 'Si&c=tierra', 'Au&c=solar', 'Ru&c=solar', 'In&c=solar&m=atomos', 'Br&c=mar&m=atomos', ...(enColumna ? ['Pr&c=solar&m=atomos'] : [])].map(x => ['balanza&e=' + x, ''])), mal = [];
          for (const f of [null, ...FRAGUAS]) { const con = f ? '&f=' + f.id : ''; if (f) van.push(['tabla' + con, '']); for (const c of COSAS) for (const m of MODOS) van.push(['balanza' + con + (c.id === INICIO.cosa ? '' : '&c=' + c.id) + (m === INICIO.modo ? '' : '&m=' + m), f ? '' : 'est']); }
          let con = 0; for (const [h, nivel] of van.filter((_, i) => i % 2 === k)) {
            await new Promise(ya => { addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }); await new Promise(requestAnimationFrame); const lee = window.__mira.T(e.textContent); if (frases.some(s => lee.includes(s))) con++;
            if (!lee || e.scrollHeight > e.clientHeight + 1 || nivel && !lee.toLowerCase().includes(T.niveles[nivel][0].toLowerCase()) || enColumna && h.startsWith('balanza&e=') && !lee.includes(origen)) mal.push(['#' + h, lee.slice(0, 120)]);
            const caja = s => window.__mira.q(s).getBoundingClientRect(), tope = parseFloat(getComputedStyle(e).maxHeight), libre = caja('#dock').top - caja('.arriba').bottom + caja('#lectura').height - tope;      /* lo que le queda al dibujo con la lectura llena */
            if (enColumna && (libre >= 238 || libre < 220 && tope > 72)) mal.push(['#' + h, `con ${tope} px para la lectura, al dibujo le quedan ${Math.round(libre)}`]);
          } return [van.length, mal, con, cortados];
        }, k, [otro(''), igual, entre, solo, otros].map(s => s.trim().replace(/ ?%$/, '')), m.alto > 500);
        t.exige(n > 200 && !mal.length, `a ${m.ancho} × ${m.alto}, de ${n} escenas, la lectura se corta, se queda en blanco o no dice cuánto se sabe o de dónde viene en ${mal.length}: ${mal.slice(0, 3).map(([h, s]) => `${h} («${s}»)`).join(', ')}`, p); t.exige(!cortados.length, `a ${m.ancho} × ${m.alto} el dibujo corta nombres en ${cortados.length} escenas: ${cortados.slice(0, 3).join(', ')}`, p); return [m, minimo, con];
      }))));
      leidas.forEach(([m, minimo, con], i) => { if (i % 2) return; const n = con + leidas[i + 1][2]; t.exige(n >= minimo, `a ${m.ancho} × ${m.alto}, la cifra de la certeza se lee en ${n} escenas, y se leía al menos en ${minimo}`); });
      await t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); for (const h of CUENTAS) { await ir(t, p, h); const { lee } = await ve(p); t.exige(lee.includes(otros), `con #${h} se lee «${lee}», sin la cuenta de los otros estudios`, p); } });
    },
    /* La barra de la balanza dice de quién es cada parte: dentro, si cabe, y si no, encima; al pulsar un nombre se elige esa fragua, como al pulsar la
       parte. Ningún rótulo pisa a otro ni se sale. En los móviles, si no caben todos faltan los de las partes más pequeñas. */
    'la barra dice de quién es cada parte': t => Promise.all([[t.MESA, 1], [raton(1920, 1000), 1], [raton(1024, 768), 1], [t.MOVIL], [dedo(360, 640)], [dedo(844, 390), 1]].map(([m, todas]) => t.usa(m, { calma: true }, async p => {
      await t.quieto(p, 300); for (const h of CUENTAS) {
        await ir(t, p, h); const { barra, techo, suelo, ancho } = await rotulos(p), pone = barra.map(x => x.s), en = `a ${m.ancho} × ${m.alto}, con #${h}, en la barra pone ${pone.map(s => `«${s}»`).join(', ')}`;
        const partes = await cuenta(p), hay = partes.map(([s]) => pone.some(x => x.includes(s))), falta = hay.indexOf(false); t.exige(hay[0] && (falta < 0 || !todas && !hay.slice(falta).includes(true)), `${en}: falta ${partes.filter((_, i) => !hay[i]).map(x => x[0]).join(', ')}`, p);
        const pisa = barra.some((a, i) => barra.slice(i + 1).some(b => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1)); t.exige(!pisa && barra.every(a => a.l > 4 && a.r < ancho - 4 && a.t > techo && a.b < suelo + 1), `${en}: se pisan o se salen`, p);
      }
      await ir(t, p, 'balanza&c=tierra&m=atomos'); const { barra } = await rotulos(p), x = barra.slice().sort((a, b) => a.t - b.t)[0], quien = await p.eval(s => FRAGUAS.find(f => s.includes(T.fraguas[f.id].corto)).id, x.s);
      await p.pulsa([(x.l + x.r) / 2, (x.t + x.b) / 2]); await t.quieto(p, 200); const { f } = await ve(p); t.exige(f === quien, `a ${m.ancho} × ${m.alto}, al pulsar «${x.s}» se elige «${f}»`, p);
    }))),
    /* La dirección dice lo que se ve: el nombre de una sala la abre; lo que no existe y lo de la otra sala no cuentan, y lo que falta es lo de siempre,
       no lo que hubiera. Nada de eso cambia lo guardado, que es lo de las dos salas: al recargar, al volver atrás y al volver sin enlace, las dos están
       como se dejaron. Un enlace nuevo cierra la ventana o el recorrido, que hablarían de otra escena; uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'balanza&e=Au&f=rap&c=anillo&m=atomos', van = {
        inventada: '', constructor: '', '%E0%A4%A': '', '&e=Au': '', Au: '', TABLA: 'tabla', 'La balanza': 'balanza', 'the-table': 'tabla',
        'tabla&e=Xx': 'tabla', 'tabla&e=constructor&f=constructor&capa=constructor': 'tabla', 'tabla&e=au': 'tabla', 'tabla&capa=certeza&f=ena&e=Fe': 'tabla&e=Fe&f=ena&capa=certeza', 'tabla&e=Fe&c=aire&m=atomos': 'tabla&e=Fe', 'tabla&capa=origen': 'tabla',
        'balanza&capa=certeza&e=O': 'balanza&e=O', 'balanza&c=inventada&m=otro&f=nada': 'balanza', 'balanza&c=cuerpo&m=masa': 'balanza', 'balanza&m=atomos&c=mar': 'balanza&c=mar&m=atomos',
      };
      const pide = (r, debe, donde, p) => {
        const q = Object.fromEntries(debe.split('&').slice(1).map(x => x.split('='))), sala = debe.split('&')[0], bien = r.sala === sala && r.e === (q.e || '') && r.f === (q.f || '') && (sala === 'tabla' ? r.capa === (q.capa || 'origen') : r.c === (q.c || 'cuerpo') && r.m === (q.m || 'masa'));
        t.exige(r.hash === debe && bien, `${donde} la dirección es #${r.hash} y se ve ${[r.sala, r.e, r.f, r.capa, r.c, r.m].join(', ')}; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['inventada', '%E0%A4%A', 'La balanza', 'tabla&e=Xx', 'tabla&e=Fe&c=aire&m=atomos', 'balanza&c=inventada&m=otro&f=nada'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'tabla', `al llegar con #${hash}`, p); })), ...[0, 1, 2].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 3 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, otra, debe] of [['tabla&e=Fe&c=aire&m=atomos', 'balanza', 'balanza&e=Fe'], ['balanza&capa=certeza&e=O', 'tabla', 'tabla&e=O']]) { await ir(t, p, hash); await t.pulsa(p, '#t-' + otra); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `tras #${hash}, al pasar a la otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p); }
        /* lo de las dos no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        await ir(t, p, habia); await t.pulsa(p, '#t-tabla'); await t.pulsa(p, elegida('#s-capa', 'certeza')); await t.quieto(p, 700); const suyo = 'tabla&e=Au&f=rap&capa=certeza';
        const estan = async como => { for (const [sala, debe] of [['balanza', habia], ['tabla', suyo]]) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `${como}, en #t-${sala} se ve #${r.hash}, y había #${debe}`, p); } };
        await p.recarga(); await t.quieto(p, 300); let r = await ve(p); t.exige(r.hash === suyo && r.capa === 'certeza', `al recargar se ve #${r.hash}`, p); await estan('al recargar');
        await ir(t, p, 'balanza&c=mar'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.capa === 'certeza', `al volver atrás se ve #${r.hash}`, p); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#inventada')); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.capa === 'certeza', `al llegar con #inventada, con ${r.guardado} guardado, se ve #${r.hash}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-ficha', '#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'tabla&e=Fe'); r = await ve(p); t.exige(r.hash === 'tabla&e=Fe' && r.e === 'Fe' && !r.abierto, `con ${sel} pulsado, al ir a #tabla&e=Fe se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las dos salas, se cierre como se cierre; y mientras dura, lo guardado para otra visita no
       cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), todo = 'tabla&e=Fe&f=ena&capa=certeza&c=anillo&m=atomos', de = { tabla: 'tabla&e=Fe&f=ena&capa=certeza', balanza: 'balanza&e=Fe&f=ena&c=anillo&m=atomos', '': 'balanza&c=mar' };
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'tabla'], ['con Escape', p => p.tecla('Escape'), 4, 'tabla'], ['con su botón', p => t.pulsa(p, '#b-tour'), 9, 'tabla'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 12, 'tabla'], ['con otra pestaña', p => t.pulsa(p, '#t-balanza'), 5, 'balanza', grande], ['con una tecla', p => p.tecla('2'), 7, 'balanza'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-tabla'), 3, 'tabla', grande], ['con un enlace', p => ir(t, p, de['']), 6, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.balanza, calma: true }, async p => {
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-tabla'); await t.pulsa(p, elegida('#s-capa', 'certeza')); await t.quieto(p, 700); const a = await ve(p); t.exige(a.hash === de.tabla && a.guardado === todo, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p); t.exige(n || b.foco === 'c-next', `al abrirlo el foco queda en «${b.foco}»`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'tabla' || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === todo, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!sala) return;
        for (const s of ['balanza', 'tabla']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s], `cerrado ${como}, en #t-${s} se ve #${r.hash} y había #${de[s]}`, p); }
      })));
      await t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.e === 'Be' && b.guardado === null, `en una primera visita, en la séptima parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'tabla' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(s => { for (const x of [s, '#b-tour']) window.__mira.q(x).click(); }, elegida('#fraguas', 'gra')); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'tabla&f=gra', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
      });
    },
    /* En un móvil pequeño, con el recorrido abierto, es donde menos sitio queda, y aun así las filas de abajo no se juntan: una le quitaría a la otra parte
       de los 44 px en que responde. 320 × 454 es lo que deja Safari en un iPhone de 320 × 568. */
    'el recorrido, en 44 px también en un móvil pequeño': t => Promise.all([dedo(320, 454), dedo(320, 568), dedo(375, 553)].map(m => t.usa(m, { calma: true }, async p => {
      await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); let n = 0; for (let k = 1; k <= 13; k++) { await t.quieto(p, 120); const r = await p.eval(() => window.__mira.tactil(0)); n += r.n; t.exige(!r.mal.length, `a ${m.ancho} × ${m.alto}, en la parada ${k}, ${r.mal.slice(0, 3).map(x => x.join(': ')).join('; ')}`, p); if (k < 13) await p.eval(clic, '#c-next'); }
      t.exige(n > 70, `a ${m.ancho} × ${m.alto} solo se miden ${n} controles en las trece paradas`, p);
    }))),
    /* Lo elegido se ve igual en todas partes, relleno y siempre del mismo color, que no es el de ninguna fragua: antes cambiaba con la elegida y teñía la
       sala y el modo. Y la leyenda de las fraguas se dibuja solo donde sus fichas no se ven enteras. */
    'lo elegido, siempre igual': t => Promise.all([t.MESA, t.MOVIL].map(m => t.usa(m, { calma: true }, async p => {
      const en = `a ${m.ancho} × ${m.alto}`, mira = () => p.eval(() => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f) => [r, g, b].map((v, i) => v * a + f[i] * (1 - a)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor)); return M.qq('.salas [role=tab],#dock button[aria-pressed]').filter(e => e.getClientRects().length).map(e => { const c = getComputedStyle(e), fondo = sobre(son(c.backgroundColor), pie); return { s: M.T(e.textContent), on: ['aria-pressed', 'aria-selected'].some(a => e.getAttribute(a) === 'true'), color: c.backgroundColor, lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo), fondo) }; });
      });
      await t.quieto(p, 300); const colores = new Set(), fraguas = await p.eval(() => FRAGUAS.map(f => f.id)); for (const h of [...fraguas.map(f => 'tabla&f=' + f), ...fraguas.map(f => 'balanza&f=' + f)]) {
        await ir(t, p, h); const l = await mira(); for (const x of l) { if (x.on) colores.add(x.color); t.exige(x.on ? x.lleno > 3 && x.letra > 4.5 : x.lleno < 1.6 && x.letra > 4.5, `${en}, con #${h}, «${x.s}»${x.on ? ', lo elegido,' : ''} tiene el relleno a ${x.lleno.toFixed(2)} del pie y la letra a ${x.letra.toFixed(2)}`, p); } t.exige(l.filter(x => x.on).length === 3, `${en}, con #${h} hay ${l.filter(x => x.on).length} cosas elegidas`, p);
      }
      t.exige(colores.size === 1, `${en}, lo elegido va de ${colores.size} colores: ${[...colores].join('; ')}`, p);
      await ir(t, p, 'tabla'); const { l } = await rotulos(p), [enteras, nombres] = await p.eval(() => { const c = document.querySelector('#fraguas'); return [c.scrollWidth <= c.clientWidth + 1, FRAGUAS.map(f => T.fraguas[f.id].corto)]; }), dibuja = l.map(x => x.s).join(' '), hay = nombres.filter(n => dibuja.includes(n)).length; t.exige(enteras === !m.dedo && hay === (enteras ? 0 : 6), `${en}, las fichas ${enteras ? 'se ven enteras' : 'no se ven enteras'} y en el dibujo están los nombres de ${hay} fraguas`, p);
    }))),
  },
};
