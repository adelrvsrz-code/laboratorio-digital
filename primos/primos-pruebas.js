/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Todos somos primos». El formato, en su FICHA.
   Uso: node base/base-pruebas.js primos */
module.exports = {
  dibujo: { encuentro: { es: 325, en: 335 }, trio: { es: 260, en: 275 } },
  enlaces: {
    'encuentro&a=humano&b=champinon': 'entre 1 707 y 1 125 millones de años',
    'trio&a=delfin&b=tiburon&c=hipopotamo': 'Delfín, tiburón e hipopótamo',
    'trio&a=humano&b=champinon&c=roble': 'dos de ellos comparten un antepasado que el tercero no tiene',
  },
  abierto: /^#trio/,      // la respuesta no va en el enlace: quien lo recibe, juega
  sinEnlace: '#viaje',
  vuelve: true,
  propias: {
    /* Una fecha se dice en el escalón de cada idioma, y la segunda de una frase solo dice el suyo si cambia: en la lectura, en la ficha, en el
       instante del viaje y en lo que oye quien mueve el mando. Y esa palabra de más no deja sin fechas a la lectura en un móvil pequeño: en
       inglés, tampoco en el más bajo. */
    'cada fecha, en el escalón de su idioma': async t => {
      const { lee, fichas, viaje, bajos } = {
        es: {
          lee: { 'b=champinon': 'hace entre 1 707 y 1 125 millones de años. ', 'b=gallina&c=roble': 'hace entre 330 y 299 millones de años; el de los tres, hace entre 2 386 y 1 958.', 'b=champinon&c=roble': 'hace entre 1 707 y 1 125 millones de años; el de los tres, hace entre 2 386 y 1 958.' },
          fichas: { 'a=humano&b=ecoli': ['Hace entre 4 520 y 4 320 millones de años.', 'Hace entre 4 519 y 4 477 millones de años: ', 'Hace entre 4 330 y 4 090 millones de años: '], 'a=gallina&b=cocodrilo': ['Hace entre 252,8 y 247 millones de años.', ' 248,3 millones de años.', ' 247 millones de años:'] },
          viaje: /^Hace \d \d00 millones de años$/, bajos: [],
        },
        en: {
          lee: { 'b=champinon': 'between 1.707 and 1.125 billion years ago. ', 'b=gallina&c=roble': 'between 330 and 299 million years ago; all three, between 2.386 and 1.958 billion.', 'b=champinon&c=roble': 'between 1.707 and 1.125 billion years ago; all three, between 2.386 and 1.958.' },
          fichas: { 'a=humano&b=ecoli': ['Between 4.52 and 4.32 billion years ago.', 'Between 4.519 and 4.477 billion years ago: ', 'Between 4.33 and 4.09 billion years ago: '], 'a=gallina&b=cocodrilo': ['Between 252.8 and 247 million years ago.', ' 248.3 million years.', ' 247 million years:'] },
          viaje: /^\d(\.\d)? billion years ago$/, bajos: [{ ancho: 375, alto: 548, dedo: true }],
        },
      }[t.idioma], llano = s => s.replace(/\s+/g, ' ');
      await Promise.all([t.MESA, t.MOVIL, { ancho: 640, alto: 331, dedo: true }, ...bajos].flatMap(m => Object.entries(lee).map(([hash, debe]) => t.usa(m, { hash: 'encuentro&a=humano&' + hash, calma: true }, async p => {
        await t.quieto(p, 300); const { lectura } = await t.estado(p); t.exige(llano(lectura + ' ').includes(debe), `a ${m.ancho} × ${m.alto}, con ${hash}, tiene que leerse «${debe.trim()}» y se lee «${lectura}»`, p);
      }))));
      for (const [hash, debe] of Object.entries(fichas)) await t.usa(t.MESA, { hash: 'encuentro&' + hash, calma: true }, async p => {
        await t.quieto(p, 300); const dice = llano(await p.eval(() => { window.__mira.q('#b-ficha').click(); const d = window.__mira.q('#d-ficha'), s = d.textContent; d.close(); return s; }));
        for (const x of debe) t.exige(dice.includes(x), `con ${hash}, la ficha tiene que decir «${x.trim()}» y dice «${dice.slice(0, 400)}»`, p);
        if (!hash.includes('ecoli')) return;
        const { va, oye } = await p.eval(async () => { const M = window.__mira, m = M.q('#viaje'); m.value = 970; m.dispatchEvent(new Event('input', { bubbles: true })); await M.quieto(140, 2000); return { va: M.q('#lec-t').textContent, oye: m.getAttribute('aria-valuetext') }; });
        t.exige(viaje.test(llano(va).replace(/\.$/, '')) && va.toLowerCase() === oye.toLowerCase() + '.', `de camino se lee «${va}» y se oye «${oye}»`, p);
      });
    },
  },
};
