/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Vacío para quién». El formato, en su FICHA.
   Uso: node base/base-pruebas.js atomo */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
/* los tamaños en que se mira el dibujo: el móvil de las pruebas, uno pequeño de pie y tumbado, el más estrecho, una tableta
   de pie y un ordenador */
const TAMANOS = t => [t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 768, alto: 1024, dedo: true }, t.MESA];
const mide = m => `${m.ancho} × ${m.alto}`;
/* Escenas de las dos salas, con cada una de las frases del titular: lo que no tiene carga, con «más de 99», con su cifra, con
   1 de cada tantos y con «0»; lo que la tiene, con las cuatro; la lámina; la mano, en plomo y en agua; y un átomo de un
   electrón, de dos y de muchos, con exclusión y sin ella */
const ESCENAS = ['muro', 'muro&c=neutrino', 'muro&g=1.6e0', 'muro&g=2e0', 'muro&m=agua&g=2e-1&c=rayosx', 'muro&g=1e-4&c=electron', 'muro&g=5e-4&c=electron', 'muro&g=1e-3&c=electron', 'muro&g=1e-2&c=electron',
  'muro&m=oro&g=4e-7&c=alfa', 'muro&c=mano', 'muro&m=agua&c=mano', 'pisos', 'pisos&z=1', 'pisos&z=2', 'pisos&z=1&sin=1', 'pisos&z=2&sin=1', 'pisos&z=26&sin=1'];
/* Apunta lo que el dibujo escribe: cada vez que el lienzo se borra, la lista empieza de nuevo, así que al leerla tiene lo
   del último fotograma. */
const apunta = p => p.eval(() => {
  if (window.__escrito) return; const c = CanvasRenderingContext2D.prototype, { fillText, clearRect } = c; window.__escrito = [];
  c.clearRect = function (...a) { if (this.canvas.id === 'scene') window.__escrito = []; return clearRect.apply(this, a); };
  c.fillText = function (s, ...a) { if (this.canvas.id === 'scene' && String(s).trim() && this.globalAlpha > .05) window.__escrito.push(String(s)); return fillText.call(this, s, ...a); };
});
const ir = (p, hash) => p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash);
/* otra escena con la página abierta, y lo que el dibujo escribe en ella */
const escrito = async (t, p, hash) => {
  if (hash !== null) await ir(p, hash);
  await asentada(t, p); return p.eval(() => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window.__escrito.slice())))));
};
/* un mando deslizante a un valor, como lo deja el dedo: con su aviso de cambio */
const mando = (p, sel, v) => p.eval((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
/* Lo que la página dice de la escena en que está, y lo que tendría que decir cada calle, calculado allí mismo con la física de
   la exposición (ATOMO.dice) y escrito con sus frases: así vale en los dos idiomas y aquí no se copian sus palabras */
const lee = p => p.eval(() => {
  const M = window.__mira, F = BASEFMT(T.lang), limpia = s => String(s).replace(/\s+/g, ' ').trim(), h = new URLSearchParams(location.hash.replace(/^#\w+&?/, ''));
  const mat = MATERIALES.find(m => m.id === (h.get('m') || INICIAL.m)), k = +M.q('#r-g').value, GR = ATOMO.casillas(MURO, ATOMO.hitos(VECINAS)), NU = ATOMO.neutrinos(NEUTRINO);
  const dice = COSAS.map(c => { const d = ATOMO.dice(c, mat, GR.L[k], NU), n = F.fixed(d[1], 0); return { id: c.id, tipo: d[0], n: d[1], se: d[0] === 'mas' ? T.f.cvMas(n) : d[0] === 'menos' ? T.f.cvMenos(n) : n, nivel: T.nivel[c.z[mat.id]] }; });
  return { hash: location.hash, k, z: +M.q('#r-z').value, lectura: limpia(M.q('#lectura').innerText), titular: limpia(M.q('#lec-t').innerText), mas: limpia(M.q('#lec-mas').textContent), g: limpia(M.q('#o-g').innerText), oye: limpia(M.q('#r-g').getAttribute('aria-valuetext')),
    calle: limpia(M.q('#o-c').innerText), sin: M.q('#b-sin').getAttribute('aria-pressed') === 'true', dice, niveles: Object.values(T.nivel), techo: Math.round(M.q('#dock').getBoundingClientRect().top), anchoG: Math.round(M.q('#r-g').getBoundingClientRect().width), anchoZ: Math.round(M.q('#r-z').getBoundingClientRect().width) };
});
const flecha = async (t, p, sel, k) => { if (sel) await p.eval(sel => document.querySelector(sel).focus(), sel); else await p.eval(() => { if (document.activeElement) document.activeElement.blur(); }); await p.tecla(k); await asentada(t, p); return lee(p); };

module.exports = {
  salas: { muro: { dedo: 'arrastre', raton: 'arrastre' }, pisos: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { muro: 313, pisos: 365 },
  enlaces: {
    'muro': 'Neutrones lentos: 2 de cada 100 pasan sin tocar nada (referencia)',
    'muro&c=neutrino': 'pasan todos menos 1 de cada 610 000 billones (cálculo)',
    'muro&g=1.2742e7&c=neutrino': 'pasan todos menos 1 de cada 4 800 millones (cálculo)',
    'muro&m=oro&g=4e-7&c=alfa': ['cruzan más de 99 de cada 100', '1 de cada 20 000 se desvía unos 90 grados'],
    'muro&c=mano': 'Tu mano: no pasa ni un átomo (modelo)',
    'muro&m=agua&c=mano': 'Tu mano: entra en el agua, pero no la atraviesa (modelo)',
    'muro&g=5e-4&c=electron': 'Electrones: cruzan 28 de cada 100, con menos energía (modelo)',
    'pisos': 'Sodio: 11 electrones en 3 pisos (2, 8 y 1), hasta unos 223 pm (cálculo)',
    'pisos&z=1': 'Hidrógeno: un electrón, y su nube llega hasta 152 pm (exacto)',
    'pisos&z=26&sin=1': ['la nube se queda en unos 37 pm (modelo)', 'Con exclusión llega a unos 236 pm (cálculo): es 6,4 veces más ancha y tiene 260 veces más sitio'],
  },
  vuelve: true,
  propias: {
    /* Un umbral se mira en el paso de antes y en el de después, con las flechas del mando. En plomo: los neutrones lentos
       dejan de ser «más de 99» entre 0,125 y 0,16 mm; dejan de pasar (menos de 1 entre 10^30) entre 1,6 y 2 m; y los electrones
       dejan de cruzar según el modelo entre 0,63 y 0,8 mm, pero «0» no se dice hasta el doble de su alcance, entre 1,25 y
       1,6 mm. El dibujo, la lectura y el párrafo escondido dicen lo mismo en cada paso, y el mando se lee como se oye */
    'cada umbral, en el paso de antes y en el de después': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'muro', calma: true }, async p => {
      await apunta(p); const donde = ' a ' + mide(m);
      const mira = async (hash, calle, tipo, n) => {
        const son = await escrito(t, p, hash), e = await lee(p), d = e.dice.find(x => x.id === calle), aqui = ` en #${hash || e.hash.slice(1)}` + donde;
        t.exige(d.tipo === tipo && (n === undefined || d.n === n), `la calle ${calle} debería decir ${tipo}${n === undefined ? '' : ' ' + n} y dice ${d.tipo} ${d.n}` + aqui, p);
        for (const x of e.dice) t.exige(son.includes(x.se), `el dibujo no escribe «${x.se}» en la calle ${x.id}` + aqui + ': ' + son.join(' | '), p);
        t.exige(e.g === e.oye && e.g.length > 2, 'el grosor no se lee como se oye' + aqui + `: «${e.g}» y «${e.oye}»`, p);
        return e;
      };
      await mira('muro&g=1.25e-4', 'neutron', 'mas', 99);
      let e = await flecha(t, p, '#r-g', 'ArrowRight'); t.exige(e.hash === '#muro&g=1.6e-4', 'una flecha no lleva a la casilla siguiente' + donde + ': ' + e.hash, p); await mira(null, 'neutron', 'n', 99);
      e = await flecha(t, p, '#r-g', 'ArrowLeft'); t.exige(e.hash === '#muro&g=1.25e-4', 'la flecha de vuelta no deja la casilla de antes' + donde + ': ' + e.hash, p);
      await mira('muro&g=1.6e0', 'neutron', 'menos', 1); e = await flecha(t, p, '#r-g', 'ArrowRight'); t.exige(e.hash === '#muro&g=2e0', 'una flecha no lleva de 1,6 m a 2 m' + donde + ': ' + e.hash, p); await mira(null, 'neutron', 'cero', 0);
      await mira('muro&g=6.3e-4&c=electron', 'electron', 'n', 9); await flecha(t, p, '#r-g', 'ArrowRight'); await mira(null, 'electron', 'menos', 1);
      await mira('muro&g=1.25e-3&c=electron', 'electron', 'menos', 1); await flecha(t, p, '#r-g', 'ArrowRight'); e = await mira(null, 'electron', 'cero', 0);
      t.exige(e.hash === '#muro&g=1.6e-3&c=electron', 'la dirección no lleva la casilla en que los electrones dejan de cruzar' + donde + ': ' + e.hash, p);
      /* y los dos hitos, que dan su grosor justo: se llega a ellos con las flechas, desde la casilla de antes y desde la de después */
      await ir(p, 'muro&g=1e7&c=neutrino'); e = await flecha(t, p, '#r-g', 'ArrowRight');
      t.exige(e.hash === '#muro&g=1.2742e7&c=neutrino' && /12\s?742\s?km/.test(e.g), 'un paso más allá de 10 000 km no da el diámetro de la Tierra' + donde + `: «${e.g}», ${e.hash}`, p);
      e = await flecha(t, p, '#r-g', 'ArrowRight'); t.exige(e.hash === '#muro&g=1.6e7&c=neutrino', 'la casilla de después de la Tierra no da lo que marca' + donde + ': ' + e.hash, p);
      e = await flecha(t, p, '#r-g', 'ArrowLeft'); t.exige(e.hash === '#muro&g=1.2742e7&c=neutrino', 'al volver no se pasa por la casilla de la Tierra' + donde + ': ' + e.hash, p);
    }))),

    /* Cada cifra lleva su nivel al lado, también en el dibujo y en cada tamaño: una medida, un dato de referencia, un cálculo y
       un modelo en la sala 1, y un resultado exacto, un cálculo y un modelo en la 2. Y en el párrafo escondido, el de las seis calles */
    'la certeza, junto a la cifra del dibujo': t => Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'muro&g=1e-2', calma: true }, async p => {
      await apunta(p);
      for (const [hash, calle, nivel] of [['muro', 'neutron', 'ref'], ['muro&m=agua', 'neutron', 'med'], ['muro&c=neutrino', 'neutrino', 'calc'], ['muro&g=5e-4&c=electron', 'electron', 'mod'], ['muro&m=oro&g=4e-7&c=alfa', 'alfa', 'ref'], ['muro&c=mano', 'mano', 'mod'], ['muro&m=agua&c=mano', 'mano', 'mod'], ['pisos&z=1', null, 'mat'], ['pisos', null, 'calc'], ['pisos&z=26&sin=1', null, 'mod']]) {
        const son = await escrito(t, p, hash), e = await lee(p), donde = `a ${mide(m)}, en #${hash}`, palabra = await p.eval(z => T.nivel[z], nivel);
        t.exige(son.includes(palabra), `el dibujo no escribe el nivel «${palabra}» junto a su cifra ` + donde + ': ' + son.join(' | '), p);
        if (calle) for (const x of e.dice) { t.exige(son.includes(x.se), `el dibujo no escribe «${x.se}» en la calle ${x.id} ` + donde + ': ' + son.join(' | '), p); t.exige(e.mas.includes('(' + x.nivel + ')'), `el párrafo escondido no dice el nivel de la calle ${x.id} ` + donde + ': ' + e.mas, p); }
        /* cada calle lleva el suyo, también la mano: en el dibujo hay tantos niveles escritos como calles, uno por uno */
        if (calle) for (const z of new Set(e.dice.map(x => x.nivel))) { const hay = son.filter(s => s === z).length, toca = e.dice.filter(x => x.nivel === z).length; t.exige(hay === toca, `el dibujo escribe «${z}» ${hay} veces y lo llevan ${toca} calles ` + donde + ': ' + son.join(' | '), p); }
        if (calle) t.exige(e.titular.includes('(' + palabra + ')'), `el titular no dice el nivel «${palabra}» ` + donde + ': ' + e.titular, p);
        else t.exige(son.some(s => /\d\s?pm/.test(s) && s !== son.find(x => /^100\s?pm$/.test(x))), 'el dibujo no escribe el borde de la nube ' + donde + ': ' + son.join(' | '), p);
      }
    }))),

    /* La lectura tiene el alto fijo, y lo que cambia junto a un mando ocupa siempre lo que el más largo: si no, el dibujo
       encogería, o el mando cambiaría de ancho bajo el dedo. Se mira dónde empiezan los mandos y cuánto mide cada uno, en un
       recorrido por las dos salas */
    'el dibujo y los mandos no cambian de tamaño': t => Promise.all([...TAMANOS(t), { ancho: 390, alto: 600, dedo: true }, { ancho: 1024, alto: 700, dedo: false }].map(m => t.usa(m, { hash: 'muro', calma: true }, async p => {
      const donde = ' a ' + mide(m), ahora = async () => { await t.quieto(p, 250, 4000); return lee(p); };
      await asentada(t, p); const de = await ahora();
      for (const [hash, que] of [['muro&g=1e-7', 'el muro más fino'], ['muro&g=9.4607e17', 'el más grueso'], ['muro&g=1.2742e7&c=neutrino', 'la Tierra'], ['muro&m=agua&g=6.3e14&c=mano', 'la mano en agua'], ['muro&m=oro&g=4e-7&c=alfa', 'la lámina'], ['muro&g=5e-4&c=electron', 'los electrones'], ['muro&c=neutrino', 'los neutrinos']]) {
        await ir(p, hash); const es = await ahora();
        t.exige(es.techo === de.techo, `con ${que}, los mandos empiezan en ${es.techo} px y no en ${de.techo}` + donde, p);
        t.exige(es.anchoG === de.anchoG, `con ${que}, el mando del grosor mide ${es.anchoG} px y no ${de.anchoG}` + donde, p);
      }
      for (const k of [0, 37, 141, 236, 250]) { await mando(p, '#r-g', k); const es = await ahora(); t.exige(es.techo === de.techo && es.anchoG === de.anchoG, `con el mando del grosor en la casilla ${k}, los mandos cambian de sitio o de ancho` + donde, p); }
      await ir(p, 'pisos'); await asentada(t, p); const de2 = await ahora();
      for (const [hash, que] of [['pisos&z=1', 'el hidrógeno'], ['pisos&z=26', 'el hierro'], ['pisos&z=26&sin=1', 'el hierro sin exclusión'], ['pisos&z=2&sin=1', 'el helio sin exclusión'], ['pisos&z=15', 'el fósforo'], ['pisos&z=20', 'el calcio']]) {
        await ir(p, hash); const es = await ahora();
        t.exige(es.techo === de2.techo, `con ${que}, los mandos empiezan en ${es.techo} px y no en ${de2.techo}` + donde, p);
        t.exige(es.anchoZ === de2.anchoZ, `con ${que}, el mando de los electrones mide ${es.anchoZ} px y no ${de2.anchoZ}` + donde, p);
      }
    }))),

    /* Tocar una calle la elige, y no cambia el grosor; arrastrar el muro cambia el grosor, y no la calle. Con el dedo y con el
       ratón. Las calles se reparten el alto del dibujo, bajo una cabecera de unos 40 px */
    'tocar elige la calle y arrastrar cambia el grosor': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'muro', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), c = await p.eval(() => window.__mira.campo()), calles = await p.eval(() => COSAS.map(c => c.id));
      const centro = i => [c.x + c.w * .55, c.y + 40 + (c.h - 40) * (i + .5) / calles.length];
      for (const i of [0, 3, 5, 1]) {
        await p.pulsa(centro(i)); await asentada(t, p); const e = await lee(p);
        t.exige(e.hash === '#muro' + (calles[i] === 'neutron' ? '' : '&c=' + calles[i]), `tocar la calle ${calles[i]} no la elige, o cambia otra cosa` + donde + ': ' + e.hash, p);
      }
      const antes = await lee(p), a = centro(2), b = [a[0] + c.w * .25, a[1]];
      await p.arrastra(a, b); await asentada(t, p); const e = await lee(p);
      t.exige(e.k > antes.k && e.calle === antes.calle && /&g=/.test(e.hash), 'arrastrar el muro no lo hace más grueso, o cambia la calle' + donde + `: de la casilla ${antes.k} a la ${e.k}, ${e.hash}`, p);
      await p.arrastra(b, a); await asentada(t, p); const v = await lee(p);
      t.exige(v.k < e.k, 'arrastrar el muro de vuelta no lo hace más fino' + donde + `: de la casilla ${e.k} a la ${v.k}`, p);
      /* en la sala 2, arrastrar cambia los electrones del átomo */
      await ir(p, 'pisos'); await asentada(t, p); const z0 = (await lee(p)).z;
      await p.arrastra([c.x + c.w * .4, c.y + c.h * .4], [c.x + c.w * .7, c.y + c.h * .4]); await asentada(t, p); const z1 = await lee(p);
      t.exige(z1.z > z0 && z1.hash === '#pisos&z=' + z1.z, 'arrastrar la nube no cambia los electrones del átomo' + donde + `: de ${z0} a ${z1.z}, ${z1.hash}`, p);
    }))),

    /* Las flechas de la página, con el foco fuera de los mandos: de lado, el grosor o los electrones; hacia abajo y hacia
       arriba, la calle; «m», el material, y «x», la exclusión */
    'las teclas, con el foco fuera de los mandos': t => t.usa(t.MESA, { hash: 'muro', calma: true }, async p => {
      await asentada(t, p); let e = await flecha(t, p, null, 'ArrowRight');
      t.exige(e.hash === '#muro&g=1.25e-1', 'la flecha no hace más grueso el muro: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowLeft'); t.exige(e.hash === '#muro', 'la flecha de vuelta no deja el muro como estaba: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowDown'); t.exige(e.hash === '#muro&c=rayosx', 'la flecha hacia abajo no pasa a la calle siguiente: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowUp'); e = await flecha(t, p, null, 'ArrowUp'); t.exige(e.hash === '#muro&c=neutrino', 'la flecha hacia arriba no pasa a la calle anterior: ' + e.hash, p);
      e = await flecha(t, p, null, 'm'); t.exige(e.hash === '#muro&m=oro&c=neutrino', 'la tecla «m» no cambia el material: ' + e.hash, p);
      e = await flecha(t, p, null, '2'); t.exige(e.hash === '#pisos', 'la tecla «2» no abre la sala 2: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.hash === '#pisos&z=12', 'la flecha no añade un electrón: ' + e.hash, p);
      e = await flecha(t, p, null, 'x'); t.exige(e.hash === '#pisos&z=12&sin=1' && e.sin, 'la tecla «x» no quita la exclusión: ' + e.hash, p);
      e = await flecha(t, p, null, '1'); t.exige(e.hash === '#muro&m=oro&c=neutrino', 'al volver a la sala 1 no está como se dejó: ' + e.hash, p);
    }),

    /* La pista de la primera visita no tapa el muro, que es lo que dice que se arrastre: la página le dice a la base dónde
       está (data-evita). En un ordenador cabe y tiene que verse */
    'la pista no tapa el muro': t => Promise.all([t.MESA, { ancho: 1024, alto: 700, dedo: false }, { ancho: 768, alto: 1024, dedo: true }, t.MOVIL].map(m => t.usa(m, {}, async p => {
      await t.quieto(p, 400, 5000);
      const r = await p.eval(() => { const M = window.__mira, h = M.q('#hint'), c = h.getBoundingClientRect(), d = M.campo(); return { seVe: M.seVe(h) && c.width > 0, pista: [c.left, c.top, c.right, c.bottom], zonas: (h.dataset.evita || '').split(';').map(z => z.split(',').map(Number)), campo: [d.x, d.y, d.x + d.w, d.y + d.h] }; });
      const z = r.zonas[0] || [];
      t.exige(r.zonas.length === 1 && z.length === 4 && z.every(isFinite) && z[2] - z[0] >= 20 && z[3] - z[1] >= 100 && z[0] >= r.campo[0] && z[2] <= r.campo[2] && z[1] >= r.campo[1] - 1 && z[3] <= r.campo[3] + 1, 'la página no dice dónde está el muro a ' + mide(m) + ': ' + JSON.stringify(r.zonas) + ' en ' + r.campo.map(Math.round), p);
      if (m === t.MESA) t.exige(r.seVe, 'en un ordenador no se ve la pista de la primera visita', p);
      if (r.seVe) t.exige(r.pista[2] <= z[0] || r.pista[0] >= z[2] || r.pista[3] <= z[1] || r.pista[1] >= z[3], 'la pista tapa el muro a ' + mide(m) + ': la pista, ' + r.pista.map(Math.round) + '; el muro, ' + z.map(Math.round), p);
    }))),

    /* Los granos vuelan. A quien pide menos movimiento se le quedan quietos: el dibujo no cambia mientras no se toque nada.
       Y sin esa petición sí cambia, que es lo que dice que la prueba mira algo */
    'con movimiento reducido, los granos se quedan quietos': t => Promise.all([true, false].map(calma => t.usa(t.MESA, { hash: 'muro&g=1e-2', calma }, async p => {
      await asentada(t, p);
      const igual = await p.eval(() => new Promise(ya => { const c = document.querySelector('#scene'), a = c.toDataURL(); setTimeout(() => ya(a === c.toDataURL()), 500); }));
      t.exige(igual === calma, calma ? 'con movimiento reducido, el dibujo sigue moviéndose' : 'sin movimiento reducido, los granos no se mueven', p);
    }))),

    /* En un móvil pequeño y tumbado la lectura se queda en un renglón y su titular puede no caber: ahí va la versión breve, con
       la misma cifra y su nivel. Si tampoco cupiera, la lectura se quedaría en blanco. Se mira escena a escena; la mano no lleva
       otra cifra que su 0, que va en el dibujo, pero sí su nivel */
    'tumbado y estrecho, la lectura dice la cifra con su nivel': t => Promise.all([{ ancho: 568, alto: 320, dedo: true }, { ancho: 480, alto: 320, dedo: true }].map(m => t.usa(m, { hash: 'muro&g=1e-2', calma: true }, async p => {
      await asentada(t, p);
      for (const hash of ESCENAS) {
        await ir(p, hash); await t.quieto(p, 200, 4000); const e = await lee(p);
        t.exige(e.titular.length > 8 && e.niveles.some(z => e.titular.includes('(' + z + ')')), `en #${hash}, a ${mide(m)}, la lectura no dice la cifra con su nivel: «${e.titular}»`, p);
      }
    }))),
  },
};
