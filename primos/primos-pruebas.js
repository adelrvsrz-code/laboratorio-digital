/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Todos somos primos». El formato, en su FICHA.
   Uso: node base/base-pruebas.js primos */
module.exports = {
  dibujo: { encuentro: { es: 325, en: 335 }, trio: { es: 260, en: 275 } },
  enlaces: {
    'encuentro&a=humano&b=champinon': 'entre 1 707 y 1 125 millones de años',
    'encuentro&a=humano&b=champinon&c=roble': 'el de los tres, hace entre 2 386 y 1 958 millones',
    'trio&a=delfin&b=tiburon&c=hipopotamo': 'Delfín, tiburón e hipopótamo',
    'trio&a=humano&b=champinon&c=roble': 'dos de ellos comparten un antepasado que el tercero no tiene',
  },
  abierto: /^#trio/,      // la respuesta no va en el enlace: quien lo recibe, juega
  sinEnlace: '#viaje',
  vuelve: true,
  propias: {
    /* Una fecha se dice en el escalón de cada idioma, y la segunda de una frase dice también el suyo: en la lectura, en la ficha, en el instante
       del viaje y en lo que oye quien mueve el mando. Con tres o más, cada una lleva detrás su nivel de certeza, y las dos van enteras donde no
       cuestan un renglón y en breve donde lo costarían. Nada de eso deja sin fechas a la lectura en un móvil pequeño: en inglés, tampoco en el
       más bajo. */
    'cada fecha, en el escalón de su idioma': async t => {
      const { lee, fichas, viaje, bajos } = {
        es: {
          lee: {
            'b=champinon': ['hace entre 1 707 y 1 125 millones de años. Estimación.'],
            'b=gallina&c=roble': ['hace entre 330 y 299 millones de años (estimación); el de los tres, hace entre 2 386 y 1 958 millones (en debate).', 'hace 330–299 millones de años (estimación); el de los tres: 2 386–1 958 millones (en debate).'],
            'b=champinon&c=roble': ['hace entre 1 707 y 1 125 millones de años (estimación); el de los tres, hace entre 2 386 y 1 958 millones (en debate).', 'hace 1 707–1 125 millones de años (estimación); el de los tres: 2 386–1 958 millones (en debate).'],
          },
          fichas: { 'a=humano&b=ecoli': ['Hace entre 4 520 y 4 320 millones de años.', 'Hace entre 4 519 y 4 477 millones de años: ', 'Hace entre 4 330 y 4 090 millones de años: '], 'a=gallina&b=cocodrilo': ['Hace entre 252,8 y 247 millones de años.', ' 248,3 millones de años.', ' 247 millones de años:'] },
          viaje: /^Hace \d \d00 millones de años$/, bajos: [],
        },
        en: {
          lee: {
            'b=champinon': ['between 1.707 and 1.125 billion years ago. Estimate.'],
            'b=gallina&c=roble': ['between 330 and 299 million years ago (estimate); all three, between 2.386 and 1.958 billion (under debate).', '330–299 million years ago (estimate); of all three: 2.386–1.958 billion (under debate).'],
            'b=champinon&c=roble': ['between 1.707 and 1.125 billion years ago (estimate); all three, between 2.386 and 1.958 billion (under debate).', '1.707–1.125 billion years ago (estimate); of all three: 2.386–1.958 billion (under debate).'],
          },
          fichas: { 'a=humano&b=ecoli': ['Between 4.52 and 4.32 billion years ago.', 'Between 4.519 and 4.477 billion years ago: ', 'Between 4.33 and 4.09 billion years ago: '], 'a=gallina&b=cocodrilo': ['Between 252.8 and 247 million years ago.', ' 248.3 million years.', ' 247 million years:'] },
          viaje: /^\d(\.\d)? billion years ago$/, bajos: [{ ancho: 375, alto: 548, dedo: true }],
        },
      }[t.idioma], llano = s => s.replace(/\s+/g, ' ');
      await Promise.all([t.MESA, t.MOVIL, { ancho: 640, alto: 331, dedo: true }, ...bajos].flatMap(m => Object.entries(lee).map(([hash, debe]) => t.usa(m, { hash: 'encuentro&a=humano&' + hash, calma: true }, async p => {
        const vale = m === t.MESA ? debe.slice(0, 1) : debe;      /* en el escritorio caben enteras */
        await t.quieto(p, 300); const { lectura } = await t.estado(p); t.exige(vale.some(x => llano(lectura).includes(x)), `a ${m.ancho} × ${m.alto}, con ${hash}, tiene que leerse «${vale.join('» o «')}» y se lee «${lectura}»`, p);
      }))));
      for (const [hash, debe] of Object.entries(fichas)) await t.usa(t.MESA, { hash: 'encuentro&' + hash, calma: true }, async p => {
        await t.quieto(p, 300); const dice = llano(await p.eval(() => { window.__mira.q('#b-ficha').click(); const d = window.__mira.q('#d-ficha'), s = d.textContent; d.close(); return s; }));
        for (const x of debe) t.exige(dice.includes(x), `con ${hash}, la ficha tiene que decir «${x.trim()}» y dice «${dice.slice(0, 400)}»`, p);
        if (!hash.includes('ecoli')) return;
        const { va, oye } = await p.eval(async () => { const M = window.__mira, m = M.q('#viaje'); m.value = 970; m.dispatchEvent(new Event('input', { bubbles: true })); await M.quieto(140, 2000); return { va: M.q('#lec-t').textContent, oye: m.getAttribute('aria-valuetext') }; });
        t.exige(viaje.test(llano(va).replace(/\.$/, '')) && va.toLowerCase() === oye.toLowerCase() + '.', `de camino se lee «${va}» y se oye «${oye}»`, p);
      });
    },
    /* La certeza acompaña a la cifra: en la lectura, cada fecha con la suya, quepan las dos, una sola (a 430 × 560) o ninguna; en la voz, siempre
       las dos; y en «El camino», en cada fila, la misma que dice su ficha. */
    'cada fecha, con su certeza': async t => {
      const sueltas = (niveles, s) => s.split(';').filter(x => /\d/.test(x) && !niveles.some(n => x.includes(`(${n})`)));
      await Promise.all([t.MESA, t.MOVIL, { ancho: 430, alto: 560, dedo: true }, { ancho: 640, alto: 331, dedo: true }].map(m => t.usa(m, { hash: 'trio&a=delfin&b=tiburon&c=hipopotamo', calma: true }, async p => {
        for (const hash of ['trio&a=delfin&b=tiburon&c=hipopotamo', 'trio&a=colmenilla&b=champinon&c=levadura', 'encuentro&a=humano&b=chimpance&c=champinon', 'encuentro&a=humano&b=champinon&c=roble&d=ecoli&e=gato&f=arana']) {
          const { niveles, lee, oye } = await p.eval(async hash => {
            const M = window.__mira, voz = M.q('#live'); location.hash = hash; await M.quieto(140, 3000); if (hash.startsWith('trio')) { M.q('#respuestas button').click(); await M.quieto(140, 3000); }
            for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await new Promise(requestAnimationFrame);
            return { niveles: Object.values(T.cert).map(c => c[0].toLowerCase()), lee: M.q('#lec-d').textContent, oye: voz.textContent };
          }, hash), donde = `a ${m.ancho} × ${m.alto}, con #${hash},`, mal = sueltas(niveles, lee);
          t.exige(!mal.length, `${donde} se lee sin su certeza «${mal[0]}»`, p); t.exige(oye.split(';').length > 1 && !sueltas(niveles, oye).length, `${donde} se oye «${oye}»`, p);
        }
      })));
      await t.usa(t.MESA, { hash: 'encuentro&a=humano&b=roble', calma: true }, async p => {
        await t.quieto(p, 300); const mal = await p.eval(() => {
          const M = window.__mira, mal = []; M.q('#b-camino').click(); const filas = M.qq('#camino li button'); if (filas.length < 15) mal.push(`solo hay ${filas.length} filas`);
          for (const b of filas) { b.click(); const z = M.q('#fi-cz b').textContent, dice = M.T(b.querySelector('small').textContent); if (!dice.toLowerCase().endsWith(' ' + z.toLowerCase())) mal.push(`«${M.T(b.textContent)}», y en su ficha, «${z}»`); M.q('#d-ficha').close(); }
          return mal;
        });
        t.exige(!mal.length, `en «El camino», ${mal.slice(0, 3).join('; ')}`, p);
      });
    },
    /* Y la certeza, que ocupa, no deja sin fechas a la lectura: donde no caben ni en breve van en la unidad de la regla, también si para eso hay
       que apretar un paso menos la interfaz (en español, a 360 × 560), y si solo cabe una, una. Donde no cabe ninguna, no se corta la frase (en
       inglés, a 740 × 360, con los botones largos). Y de una lectura a otra no se arrastra nada. */
    'la lectura no pierde las fechas por llevar su certeza': async t => {
      const trio = 'trio&a=delfin&b=tiburon&c=hipopotamo', tres = 'encuentro&a=humano&b=gallina&c=roble';
      const van = [[430, 560, trio, 1], ...{ es: [[844, 390, trio, 2], [360, 560, tres, 2]], en: [[375, 548, 'trio&a=colmenilla&b=champinon&c=levadura', 2], [360, 560, tres, 2], [740, 360, trio, 0]] }[t.idioma]];
      await Promise.all(van.map(([ancho, alto, hash, n]) => t.usa({ ancho, alto, dedo: true }, { hash, calma: true }, async p => {
        await t.quieto(p, 300); if (hash !== tres) { await t.pulsa(p, '#respuestas button'); await t.quieto(p, 300); }
        const { lectura } = await t.estado(p), hay = (lectura.match(/\d[^;]*\(/g) || []).length, cabe = await p.eval(() => { const e = window.__mira.q('#lectura'); return e.scrollHeight <= e.clientHeight + 2; });
        t.exige(hay >= n, `a ${ancho} × ${alto}, con #${hash}, faltan fechas en «${lectura}»`, p); t.exige(cabe, `a ${ancho} × ${alto}, con #${hash}, se corta «${lectura}»`, p);
        if (hash !== tres) return; await p.eval(() => { const v = window.__mira.q('#viaje'); v.value = 500; v.dispatchEvent(new Event('input', { bubbles: true })); });
        const [va, oye] = await p.eval(() => [window.__mira.estado().lectura, window.__mira.q('#viaje').getAttribute('aria-valuetext')]); t.exige(va.toLowerCase().startsWith(oye.toLowerCase()), `a ${ancho} × ${alto}, a medio viaje se lee «${va}» y se oye «${oye}»`, p);
      })));
    },
    /* El color de cada grupo diría cuáles dos van juntos: hasta que se responde, los tres van del mismo, en el dibujo y en sus botones. Se apunta
       con qué color se escribe cada nombre y se pinta cada línea. */
    'el trío no adelanta la respuesta con el color': async t => { for (const hash of ['trio&a=delfin&b=tiburon&c=hipopotamo', 'trio&a=chimpance&b=humano&c=champinon']) await t.usa(t.MESA, { hash, calma: true }, async p => {
      const mira = () => p.eval(async () => {
        const M = window.__mira, C = CanvasRenderingContext2D.prototype, G = CanvasGradient.prototype, escribe = C.fillText, para = G.addColorStop, son = M.qq('.ser .nom').map(e => e.textContent), nombres = new Map(), lineas = new Set();
        C.fillText = function (s, ...r) { if (son.includes(s)) nombres.set(s, this.fillStyle); return escribe.call(this, s, ...r); };
        G.addColorStop = function (o, c) { lineas.add(c.replace(/,[^,]*$/, '')); return para.call(this, o, c); };
        dispatchEvent(new Event('resize')); for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
        C.fillText = escribe; G.addColorStop = para; return { nombres: [...nombres.values()], lineas: [...lineas], botones: M.qq('.ser .fig').map(e => e.style.getPropertyValue('--c')) };
      }), colores = l => new Set(l).size;
      await t.quieto(p, 300); const a = await mira(); t.exige(a.nombres.length === 3 && colores(a.nombres) === 1 && a.lineas.length === 1 && colores(a.botones) === 1, `con #${hash}, sin responder, los colores son ${JSON.stringify(a)}`, p);
      await t.pulsa(p, '#respuestas button'); const d = await mira(); t.exige(d.nombres.length === 3 && colores(d.nombres) === 2 && colores(d.botones) === 2, `con #${hash}, ya respondido, los colores son ${JSON.stringify(d)}`, p);
    }); },
    /* Lo que oye quien no ve la pantalla no se queda en lo de antes ni se adelanta al final del viaje, y el dibujo se llama siempre igual en su
       sala: con la lectura en el nombre se oía dos veces. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'encuentro&a=arana&b=gato', calma: true }, async p => {
        await t.quieto(p, 900); for (const [i, [sel, v]] of [['#b-azar'], ['#viaje', 0], ['#viaje', 900], ['#t-trio'], ['#respuestas button:nth-child(2)'], ['#b-azar'], ['#t-encuentro']].entries()) {
          const r = await p.eval(async (sel, v) => {
            const M = window.__mira, voz = M.q('#live'), antes = voz.textContent, e = M.q(sel); if (v == null) e.click(); else { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
            const queda = voz.textContent; for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await new Promise(requestAnimationFrame);
            return { antes, queda, voz: M.T(voz.textContent), lee: M.estado().lectura, rotulo: M.q('#stage').getAttribute('aria-label'), debe: T.ui[document.body.dataset.vista === 'trio' ? 'escena.trio' : 'escena'] };
          }, sel, v), donde = `tras ${sel}${v == null ? '' : ' en ' + v},`;
          t.exige((r.antes || !i) && !r.queda, `${donde} queda en la voz «${r.queda.slice(0, 80)}»`, p); t.exige(r.voz === r.lee, `${donde} se lee «${r.lee.slice(0, 120)}» y se oye «${r.voz.slice(0, 120)}»`, p); t.exige(r.rotulo === r.debe, `${donde} el dibujo se llama «${r.rotulo.slice(0, 80)}»`, p);
        }
        /* dicha ya, sigue puesta unos segundos, por si el lector de pantalla va con retraso, y se vacía */
        const r = await p.eval(async () => { const M = window.__mira, voz = () => M.T(M.q('#live').textContent), pausa = () => new Promise(z => setTimeout(z, 3000)); await pausa(); const sigue = voz(); await pausa(); return { sigue, queda: voz(), lee: M.estado().lectura }; });
        t.exige(r.sigue === r.lee, `a los tres segundos se lee «${r.lee.slice(0, 80)}» y en la voz pone «${r.sigue.slice(0, 80)}»`, p); t.exige(!r.queda, `a los seis segundos queda en la voz «${r.queda.slice(0, 80)}»`, p);
      }),
      t.usa(t.MESA, { hash: 'encuentro&a=humano&b=champinon' }, async p => {
        await t.quieto(p, 900); const r = await p.eval(async () => {
          const M = window.__mira, voz = M.q('#live'), pausa = ms => new Promise(z => setTimeout(z, ms)), va = []; M.q('#b-viajar').click(); for (let i = 0; i < 12; i++) { await pausa(100); if (voz.textContent) va.push(voz.textContent); }
          M.q('#b-viajar').click(); await pausa(1000); return { va, voz: M.T(voz.textContent), lee: M.estado().lectura };
        });
        t.exige(!r.va.length, `de viaje se oye «${(r.va[0] || '').slice(0, 100)}»`, p); t.exige(r.voz === r.lee && /\d/.test(r.lee), `parado a medio camino se lee «${r.lee}» y se oye «${r.voz}»`, p);
      }),
    ]),
    /* Una dirección nueva cambia la escena: lo que hubiera abierto hablaría de otros seres vivos, y la lista cambiaría el que no es. */
    'una dirección nueva cierra lo que hubiera abierto': t => t.usa(t.MESA, { hash: 'encuentro&a=humano&b=champinon&c=roble', calma: true }, async p => {
      const abierto = () => p.eval(() => window.__mira.qq('dialog[open],#cartela.open').map(e => e.id).join()), pon = async hash => { await p.eval(h => { location.hash = h; }, hash); await t.quieto(p); };
      await t.quieto(p, 300); for (const sel of ['#b-ficha', '#b-camino', '.ser', '#b-help', '#b-tour']) {
        await t.pulsa(p, sel); t.exige(await abierto(), `${sel} no abre nada`, p); await pon('trio&a=delfin&b=tiburon&c=hipopotamo'); const queda = await abierto(); t.exige(!queda, `al cambiar la dirección con ${sel} pulsado queda abierto ${queda}`, p);
        await p.eval(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); }); await pon('encuentro&a=humano&b=champinon&c=roble');
      }
    }),
    /* A un enlace a medias le ponen lo que falta los de partida, no los que hubiera; y la dirección acaba diciendo lo que se ve, también al
       llegar con ella, sin que cambie lo guardado. */
    'un enlace a medias se completa y uno que no vale se corrige': async t => {
      const van = { 'encuentro&a=roble': 'encuentro&a=roble&b=humano', 'encuentro&b=roble': 'encuentro&a=humano&b=roble', 'encuentro&a=dragon&b=humano': 'encuentro&a=champinon&b=humano', 'encuentro&a=humano&b=humano&c=roble&d=dragon&e=gato': 'encuentro&a=humano&b=roble&c=gato', 'trio&a=roble': 'trio&a=roble&b=delfin&c=tiburon', 'trio&a=gato&b=gato&c=roble': 'trio&a=gato&b=delfin&c=roble' };
      const ve = p => p.eval(() => ({ hash: location.hash.slice(1), seres: window.__mira.qq('.ser .nom').map(e => e.textContent.toLowerCase()), son: location.hash.split('&').slice(1).map(x => T.seres[x.slice(2)].n.toLowerCase()), guardado: localStorage.getItem('primos:estado') }));
      const pide = (r, debe, donde, p) => { t.exige(r.hash === debe && r.seres.join() === r.son.join(), `${donde} la dirección es #${r.hash}, se ve ${r.seres.join(', ')} y tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p); };
      await Promise.all([
        ...[...Object.entries(van), ['nada', 'encuentro&a=humano&b=champinon']].map(([hash, debe]) => t.usa(t.MESA, { hash, calma: true }, async p => { await t.quieto(p, 650); pide(await ve(p), debe, `al llegar con #${hash}`, p); })),
        t.usa(t.MESA, { calma: true }, async p => { for (const [hash, debe] of [...Object.entries(van), ['nada', 'encuentro&a=arana&b=gato'], ['encuentro', 'encuentro&a=arana&b=gato']]) { await p.eval(() => { location.hash = 'encuentro&a=arana&b=gato'; }); await t.quieto(p); await p.eval(h => { location.hash = h; }, hash); await t.quieto(p, 650); pide(await ve(p), debe, `al pasar de araña y gato a #${hash}`, p); } }),
      ]);
    },
    /* El recorrido enseña sus seres vivos y devuelve lo que había, el encuadre, el punto del viaje y el trío ya respondido incluidos, se cierre
       como se cierre; y mientras dura no cambia lo guardado para otra visita. Si lo cierra una pestaña o un enlace, vuelven los elegidos. */
    'el recorrido devuelve lo que había': async t => {
      const mio = '#encuentro&a=arana&b=gato', suyo = '#trio&a=vaca&b=roble&c=ballena', otra = '#encuentro&a=perro&b=foca', pon = (p, h) => p.eval(h => { location.hash = h; }, h);
      const lee = async p => { await t.quieto(p, 650); return { ...await t.estado(p), ...await p.eval(() => { const M = window.__mira; return { guarda: localStorage.getItem('primos:estado'), cerca: !M.q('#b-todo').disabled, viaje: M.q('#viaje').value }; }) }; };
      /* cómo se cierra, en qué parada, y adónde tiene que llevar */
      const fines = [['al terminarlo', p => t.pulsa(p, '#c-next'), 5, mio], ['con la cruz', p => t.pulsa(p, '#c-close'), 1, mio], ['con Escape', p => p.tecla('Escape'), 2, mio], ['con su botón', p => t.pulsa(p, '#b-tour'), 4, mio], ['con la otra pestaña', p => t.pulsa(p, '#t-encuentro'), 1, mio], ['con un enlace', p => pon(p, otra), 3, otra]];
      await Promise.all(fines.map(([como, cierra, parada, debe]) => t.usa(t.MESA, { hash: suyo.slice(1), calma: true }, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#respuestas button:nth-child(2)'); const trio = await lee(p);
        await pon(p, '#encuentro&a=arana&b=perro'); await t.quieto(p); await t.pulsa(p, '.ser:nth-child(2)'); await t.pulsa(p, '#res [data-v="gato"]'); await t.pulsa(p, '#b-mas');
        await p.eval(() => { const v = window.__mira.q('#viaje'); v.value = 900; v.dispatchEvent(new Event('input', { bubbles: true })); }); const antes = await lee(p), igual = r => ['lectura', 'cerca', 'viaje'].every(k => r[k] === antes[k]) && antes.cerca;
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < parada; i++) await t.pulsa(p, '#c-next'); const va = await lee(p); t.exige(va.hash !== mio && '#' + va.guarda === mio, `en la parada ${parada + 1}, ${va.hash}, está guardado ${va.guarda}`, p);
        await cierra(p); let r = await lee(p); t.exige(r.hash === debe && (como.startsWith('con la otra') || debe !== mio || igual(r)), `al cerrarlo ${como} se ve ${r.hash}, «${r.lectura.slice(0, 100)}», ${r.cerca ? 'de cerca' : 'encuadrado'} y con el viaje en ${r.viaje}`, p);
        await t.pulsa(p, '#t-trio'); r = await lee(p); t.exige(r.hash === suyo && r.lectura === trio.lectura, `al cerrarlo ${como}, en «El trío» se ve ${r.hash}, «${r.lectura.slice(0, 100)}»`, p);
      })));
    },
    /* La pista sale sin enlace, con los dos de partida, y se va con el primer cambio o al salir de la sala; en otra escena o al volver, ni
       desvaneciéndose (por eso esas visitas van sin `calma`). */
    'la pista, solo en la escena de partida': async t => {
      const sale = p => p.eval(() => { const h = window.__mira.q('#hint'); return !!h && +getComputedStyle(h).opacity > 0; });
      await Promise.all([
        t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); t.exige(await sale(p), 'no sale al llegar', p); await t.pulsa(p, '#b-azar'); t.exige(!await sale(p), 'sigue después de cambiar los dos', p); await t.quieto(p, 650); await p.ir(await p.eval(() => location.href.split('#')[0])); t.exige(!await sale(p), 'sale al volver a donde se dejó', p); }),
        t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); await t.pulsa(p, '.ser'); t.exige(!await sale(p), 'sigue con la lista abierta', p); }),
        t.usa(t.MESA, {}, async p => { await t.quieto(p, 300); await t.pulsa(p, '#t-trio'); t.exige(!await sale(p), 'sigue en «El trío»', p); }),
        ...['encuentro', 'encuentro&a=humano&b=champinon', 'encuentro&a=arana&b=gato', 'trio'].map(hash => t.usa(t.MESA, { hash }, async p => t.exige(!await sale(p), `sale con #${hash}`, p))),
      ]);
    },
    /* En la lista, el que se va a cambiar va relleno y con su palabra, y los que ya están a la vista dicen por qué no se pueden elegir. Lo
       apagado se distingue, pero se lee: 3 a 1 con su fondo. */
    'en la lista se ve cuál es el de ahora': t => t.usa(t.MESA, { hash: 'encuentro&a=humano&b=champinon&c=roble', calma: true }, async p => {
      await t.quieto(p, 300); await t.pulsa(p, '.ser:nth-child(2)'); const r = await p.eval(() => {
        const M = window.__mira, n = c => c.match(/[\d.]+/g).map(Number), luz = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; }, razon = (a, b) => { const x = luz(a), y = luz(b); return Math.max(x, y) / Math.min(x, y); };
        const mezcla = (a, b, o) => a.slice(0, 3).map((x, i) => x * o + b[i] * (1 - o)), panel = n(getComputedStyle(document.body).backgroundColor).slice(0, 3), es = M.q('#res [aria-current]'), fondo = n(getComputedStyle(es).backgroundColor);
        const letra = (e, bajo, o = 1) => razon(mezcla(n(getComputedStyle(e).color), bajo, o), bajo), apagado = e => [e, ...e.querySelectorAll('small')].map(x => letra(x, panel, +getComputedStyle(e).opacity));
        return { es: [M.T(es.textContent), T.ui['elegir.actual'], fondo[3] === undefined ? razon(fondo, panel) : 0, Math.min(letra(es, fondo), letra(es.querySelector('small'), fondo))], ya: M.qq('#res button:disabled').map(e => [M.T(e.textContent), Math.min(...apagado(e))]), dice: T.ui['elegir.ya'], fuera: M.qq('.dock button:disabled').map(e => [e.id, Math.min(...apagado(e))]) };
      });
      t.exige(r.es[0].includes(r.es[1]) && r.es[2] >= 3 && r.es[3] >= 4.5, `el de ahora es «${r.es[0]}», con un contraste de ${r.es[2].toFixed(1)} con el panel y su letra de ${r.es[3].toFixed(1)}`, p); t.exige(r.ya.length === 2 && r.ya.every(x => x[0].includes(r.dice)), `los que ya están: ${JSON.stringify(r.ya)}`, p);
      t.exige(r.fuera.length, 'no hay ningún botón apagado', p); for (const [que, k] of [...r.ya, ...r.fuera]) t.exige(k >= 3, `«${que}», apagado, se lee con un contraste de ${k.toFixed(2)}`, p);
    }),
    /* Un solo botón relleno en el pie, el subtítulo de la sala que se ve, también en el recorrido, y en cada ser vivo lo que se puede hacer con él */
    'cada sala, con su botón y sus palabras': t => t.usa(t.MESA, { hash: 'encuentro&a=humano&b=champinon', calma: true }, async p => {
      const mira = async (cuando, debe, quitar) => {
        await t.quieto(p); const r = await p.eval(quitar => { const M = window.__mira, trio = document.body.dataset.vista === 'trio', c = document.createElement('i'); c.style.color = 'var(--tint)'; document.body.append(c); const acento = getComputedStyle(c).color; c.remove(); return { llenos: M.qq('.dock button').filter(e => e.offsetWidth && getComputedStyle(e).backgroundColor === acento).map(e => e.id).join(), sub: M.T(M.q('.sub').textContent), debe: T.ui[trio ? 'subtitulo.trio' : 'subtitulo'], seres: M.qq('.ser').map(e => [e.getAttribute('aria-label'), T.f.cambiar(M.T(e.textContent), quitar)]) }; }, quitar);
        t.exige(r.llenos === debe, `${cuando} van rellenos «${r.llenos}»`, p); t.exige(r.sub === r.debe, `${cuando} el subtítulo es «${r.sub}»`, p); const mal = r.seres.find(([a, b]) => a !== b); t.exige(!mal, `${cuando}, «${mal && mal[0]}»`, p);
      };
      await mira('con dos', 'b-viajar', false); await p.eval(() => { location.hash = 'encuentro&a=humano&b=champinon&c=roble'; }); await mira('con tres', 'b-viajar', true); await t.pulsa(p, '#t-trio'); await mira('sin responder', '', false); await t.pulsa(p, '#respuestas button'); await mira('ya respondido', 'b-ficha', false);
      await t.pulsa(p, '#b-tour'); await mira('en la primera parada', 'b-viajar', false); await t.pulsa(p, '#c-next'); await mira('en la segunda', 'b-ficha', false); await t.pulsa(p, '#c-close'); await mira('al cerrar el recorrido', 'b-ficha', false);
    }),
    /* En los móviles más estrechos, dos nombres largos no caben en los dos renglones de su botón con la figura al lado: se va la de los dos, y
       vuelve con los siguientes que quepan con ella. Con la figura siempre, a 320 px y en español a alguno le faltaba el tercer renglón en 141 de
       las 2 415 parejas. Cada nombre se mira con el más largo de los demás, que es el que menos sitio le deja: son setenta direcciones, y a
       partir de doscientas seguidas el navegador las frena. */
    'los dos elegidos, con el nombre entero': t => t.usa({ ancho: 320, alto: 568, dedo: true }, { hash: 'encuentro&a=humano&b=champinon', calma: true }, async p => {
      await t.quieto(p, 300); const r = await p.eval(async () => {
        const M = window.__mira, ids = SERES.map(s => s.id), largo = id => T.seres[id].n.length, largos = [...ids].sort((a, b) => largo(b) - largo(a)), sale = { n: 0, sin: 0, cortados: [], sueltas: [] };
        const pon = (a, b) => new Promise(ya => { addEventListener('hashchange', () => ya(), { once: true }); location.hash = `encuentro&a=${a}&b=${b}`; }), figuras = () => M.qq('.ser .fig').filter(M.seVe).length;
        for (const a of ids) {
          await pon(a, largos.find(b => b !== a)); const seres = M.qq('.ser'), dos = seres.map(e => M.T(e.textContent)).join(' y '), f = figuras(); sale.n++; if (!f) sale.sin++;
          if (seres.some(e => { const n = e.querySelector('.nom'); return n.scrollHeight > n.clientHeight + 1; })) sale.cortados.push(dos); if (f === 1) sale.sueltas.push(dos);
        }
        await pon('humano', 'champinon'); return { ...sale, son: ids.length, vuelve: figuras() };
      });
      t.exige(r.n === r.son && (t.idioma !== 'es' || r.sin), `de ${r.n} parejas, ${r.sin} van sin figura: esta prueba ya no mira lo que dice`, p);
      t.exige(!r.cortados.length, `a alguno le falta un renglón del nombre en ${r.cortados.length} parejas: ${r.cortados.slice(0, 3).join('; ')}`, p); t.exige(!r.sueltas.length, `solo uno lleva figura en ${r.sueltas.slice(0, 3).join('; ')}`, p); t.exige(r.vuelve === 2, `con el humano y el champiñón se ven ${r.vuelve} figuras`, p);
    }),
    /* La ficha que se abre desde una fila de «El camino» vuelve a él, por donde iba: Escape y la cruz cierran lo de encima, y nada más */
    'de «El camino» a una ficha y vuelta': t => t.usa(t.MOVIL, { hash: 'encuentro&a=humano&b=roble', calma: true }, async p => {
      const mira = () => p.eval(() => { const M = window.__mira, d = M.q('#d-camino'), f = document.activeElement; return { abiertos: M.qq('dialog[open]').map(e => e.id).join(), foco: f.dataset.v || f.id, sube: d.scrollTop + M.qq('#d-camino *').reduce((s, e) => s + e.scrollTop, 0) }; });
      await t.quieto(p, 300); await t.pulsa(p, '#b-camino'); for (const como of ['Escape', 'la cruz']) {
        const fila = '#camino li:nth-child(14) button'; t.exige(await t.pulsa(p, fila), 'la fila no se puede pulsar', p); const v = await p.eval(s => document.querySelector(s).dataset.v, fila), a = await mira(); t.exige(a.abiertos.split(',').includes('d-ficha'), `al pulsar una fila está abierto ${a.abiertos}`, p);
        if (como === 'Escape') await p.tecla('Escape'); else await t.pulsa(p, '#d-ficha .x'); await t.quieto(p); const b = await mira(); t.exige(b.abiertos === 'd-camino' && b.foco === v && b.sube > 0 && b.sube === a.sube, `al cerrar la ficha con ${como}: ${JSON.stringify(b)}, y la fila era ${v}, a ${a.sube} px`, p);
      }
      await p.tecla('Escape'); await t.quieto(p); const c = await mira(); t.exige(!c.abiertos && c.foco === 'b-camino', `al cerrar «El camino»: ${JSON.stringify(c)}`, p);
    }),
  },
};
