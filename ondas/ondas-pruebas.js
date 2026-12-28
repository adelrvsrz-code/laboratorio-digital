/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Suma de ondas». El formato, en su FICHA.
   Uso: node base/base-pruebas.js ondas */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
module.exports = {
  salas: { curva: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { curva: 245, muestras: 240, aspas: 205 },
  enlaces: {
    'tono': 'Con 5 muestras por ciclo basta',
    'aspas&v=34.3': 'A unos 34 km/h, en el vídeo está parada',
    'muestras&f=rizada&m=12&filtro=1': 'se distinguen los armónicos hasta el 5',
  },
  sinEnlace: '#o-a,#o-b,#r-fase',
  vuelve: true,
  dibujado: '.barra',
  propias: {
    /* el aviso de volumen se ve donde se pulsa para oír */
    'aviso de volumen': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, {}, async p => {
      await t.quieto(p); const aviso = await p.eval(() => { const M = window.__mira; return M.qq('.leyenda .largo, .leyenda .corto').filter(M.seVe).map(e => M.T(e.innerText)).join(' '); });
      t.exige(aviso.length > 5, `no se ve en ${m.ancho} × ${m.alto}`, p);
    }))),

    /* Sala 3. Sus tres interruptores son casillas nativas y el paseo de las demás pruebas no las toca: cada una va al enlace
       y cambia lo que se lee del dibujo (y dos, la lectura), y al quitarla vuelve todo */
    'interruptores de las aspas': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aspas', calma: true }, async p => {
      const donde = ` en ${m.ancho} × ${m.alto}`;
      const de = async () => { await asentada(t, p); return p.eval(() => ({ hash: location.hash, lee: window.__mira.estado().lectura, escena: document.querySelector('#stage').getAttribute('aria-label') })); };
      const antes = await de(); t.exige(antes.hash === '#aspas' && antes.lee.length > 20, 'la sala no se abre en su escena de partida' + donde, p);
      for (const k of ['marca', 'larga', 'lenta']) {
        t.exige(await t.pulsa(p, '#c-' + k), `«${k}» no se puede pulsar` + donde, p); const con = await de();
        t.exige(con.hash === '#aspas&' + k + '=1', `«${k}» no va al enlace` + donde + ': ' + con.hash, p);
        t.exige(con.escena !== antes.escena && (k === 'lenta' || con.lee !== antes.lee), `con «${k}» no cambia lo que se lee` + donde, p);
        await t.pulsa(p, '#c-' + k); const sin = await de();
        t.exige(sin.hash === antes.hash && sin.lee === antes.lee && sin.escena === antes.escena, `al quitar «${k}» no vuelve lo de antes` + donde, p);
      }
    }))),

    /* el número de radios, de 1 a 12, con sus dos botones: en el tope el botón se lee, dice por qué no sigue y no hace nada */
    'radios de las aspas': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aspas', calma: true }, async p => {
      const donde = ` en ${m.ancho} × ${m.alto}`;
      const de = async () => { await asentada(t, p); return p.eval(() => { const M = window.__mira, b = s => ({ apagado: M.apagado(M.q(s)), nombre: M.q(s).getAttribute('aria-label') || '', seVe: M.seVe(M.q(s)) });
        return { hash: location.hash, lee: M.estado().lectura, palas: M.T(M.q('#o-palas').innerText), menos: b('#b-menos'), mas: b('#b-mas') }; }); };
      /* se aprieta aunque esté en el tope, que es como se ve que entonces no hace nada */
      const aprieta = async (sel, veces = 1) => { for (let i = 0; i < veces; i++) { await p.pulsa(await p.eval(sel => window.__mira.centro(window.__mira.q(sel)), sel)); await t.quieto(p); } return de(); };
      const antes = await de(), seis = await aprieta('#b-mas');
      t.exige(seis.hash === '#aspas&a=6' && /^6\b/.test(seis.palas) && seis.lee !== antes.lee && seis.mas.nombre !== antes.mas.nombre, 'un radio más no llega al enlace, al número o a la lectura' + donde + ': ' + seis.hash, p);
      const cinco = await aprieta('#b-menos');
      t.exige(cinco.hash === antes.hash && cinco.lee === antes.lee && cinco.palas === antes.palas, 'al quitar el radio añadido no vuelve lo de antes' + donde, p);
      const doce = await aprieta('#b-mas', 9);
      t.exige(doce.hash === '#aspas&a=12' && /^12\b/.test(doce.palas), 'con doce radios, apretar «más» cambia algo' + donde + ': ' + doce.hash, p);
      t.exige(doce.mas.apagado && doce.mas.seVe && /12/.test(doce.mas.nombre) && !doce.menos.apagado, 'en doce, el botón de añadir no dice que ha llegado al tope' + donde + ': «' + doce.mas.nombre + '»', p);
      const uno = await aprieta('#b-menos', 13);
      t.exige(uno.hash === '#aspas&a=1' && /^1\b/.test(uno.palas), 'con un radio, apretar «menos» cambia algo' + donde + ': ' + uno.hash, p);
      t.exige(uno.menos.apagado && uno.menos.seVe && /\b1\b/.test(uno.menos.nombre) && !uno.mas.apagado, 'en uno, el botón de quitar no dice que ha llegado al tope' + donde + ': «' + uno.menos.nombre + '»', p);
    }))),

    /* el mando de la velocidad tiene imán: al arrastrarlo, una parada tira de él desde 5 px y se cae justo en ella; con las
       flechas avanza siempre un paso, también al llegar a la parada y al salir de ella */
    'imán de la velocidad': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aspas&v=60', calma: true }, async p => {
      await asentada(t, p); const donde = ` en ${m.ancho} × ${m.alto}`, hash = async () => { await asentada(t, p); return p.eval(() => location.hash); };
      /* dónde queda el mando en una velocidad: el pulgar mide 36 px y no se sale de la guía */
      const en = v => p.eval(v => { const e = document.querySelector('#r-v'), r = e.getBoundingClientRect(); return [r.left + 18 + v / +e.max * (r.width - 36), r.top + r.height / 2]; }, v);
      /* desde lejos: con el dedo, un arrastre de menos de 8 px es un toque */
      const [x, y] = await en(34.3); await p.arrastra(await en(60), [x + 3, y]); const cae = await hash();
      t.exige(cae === '#aspas&v=34.3', 'soltado a 3 px de la parada, el mando no cae en ella' + donde + ': ' + cae, p);
      await p.eval(() => document.querySelector('#r-v').focus());
      for (const [tecla, v] of [['ArrowLeft', '34.2'], ['ArrowRight', '34.3'], ['ArrowRight', '34.4'], ['ArrowLeft', '34.3']]) {
        await p.tecla(tecla); const va = await hash();
        t.exige(va === '#aspas&v=' + v, 'con las flechas el mando no avanza un paso cada vez' + donde + ': ' + va + ' y no ' + v, p);
      }
    }))),

    /* donde menos sitio tiene la lectura, lo que se quita no es el aviso: a 120 km/h, a la marca tampoco se la sigue. En cinco
       pantallas; y en el móvil, a 99,5 km/h, que es donde la frase tiene más versiones, dándole a la caja de la lectura de
       más alto a menos y de más ancho a menos: así pasan por ella casi todas, y el aviso ha de estar en cada una */
    'aviso de la marca': t => {
      const avisa = t.idioma === 'en' ? /even the mark deceives/ : /engaña hasta la marca/;
      return Promise.all([...[t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 640, alto: 331, dedo: true }, t.MESA].map(m => t.usa(m, { hash: 'aspas&v=120&marca=1', calma: true }, async p => {
        await asentada(t, p); const lee = (await t.estado(p)).lectura;
        t.exige(avisa.test(lee), `no se lee en ${m.ancho} × ${m.alto}: «${lee}»`, p);
      })), t.usa(t.MOVIL, { hash: 'aspas&v=99.5&marca=1', calma: true }, async p => {
        await asentada(t, p); const vistas = new Set();
        for (const alto of [240, 112, 94, 75, 66, 56]) for (const ancho of [366, 320, 270, 230, 190, 150]) {
          await p.eval(([ancho, alto]) => { const L = document.querySelector('.lectura'); L.style.width = ancho + 'px'; L.style.height = alto + 'px'; dispatchEvent(new Event('resize')); }, [ancho, alto]);
          await t.quieto(p, 120, 4000); const lee = (await t.estado(p)).lectura; vistas.add(lee);
          t.exige(avisa.test(lee), `no se lee con la lectura en ${ancho} × ${alto} px: «${lee}»`, p);
        }
        t.exige(vistas.size >= 5, `al encoger la lectura solo han salido ${vistas.size} versiones de la frase`, p);
      })]);
    },

    /* en los móviles más estrechos, los mandos de la sala 3 no se salen por la derecha y los cinco ritmos de la cámara
       siguen midiendo 44 px: las pruebas de la base miran ahí la cabecera, y el panel, desde 375 px. Con la escena de
       partida y con la que más ocupa (doce aspas y todo puesto). Y a 360 px de ancho, los radios y sus dos interruptores
       van en un renglón en los dos idiomas: si «Long exposures» baja al siguiente, a las ruedas les cuesta 44 px de alto */
    'mandos en móviles estrechos': t => Promise.all([{ ancho: 320, alto: 568, dedo: true }, { ancho: 344, alto: 700, dedo: true }, { ancho: 360, alto: 640, dedo: true }].flatMap(m => ['aspas', 'aspas&o=aspas&v=17.35&c=60&a=12&marca=1&larga=1&lenta=1'].map(hash => t.usa(m, { hash, calma: true }, async p => {
      await t.quieto(p, 300, 6000);
      const mal = await p.eval(() => { const M = window.__mira, cae = e => e.getBoundingClientRect(), W = screen.width, nombre = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + e.className, mal = [];
        for (const e of M.qq('#dock button, #dock input[type=range], #dock label.chk, #dock .et, #dock output').filter(M.seVe)) { const r = cae(e); if (r.left < -.5 || r.right > W + .5) mal.push(`${nombre(e)} va de ${Math.round(r.left)} a ${Math.round(r.right)} px`); }
        for (const b of M.qq('#fps button').filter(M.seVe)) if (cae(b).width < 43.5) mal.push(`el ritmo ${M.T(b.innerText)} mide ${Math.round(cae(b).width)} px de ancho`);
        if (document.documentElement.scrollWidth > W) mal.push(`la página mide ${document.documentElement.scrollWidth} px de ancho`);
        return mal; });
      for (const dice of mal) t.exige(false, `${dice} en ${m.ancho} × ${m.alto}, con #${hash}`, p);
      if (m.ancho < 360) return;
      const filas = await p.eval(() => ['#c-palas', '#c-marca', '#c-larga'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return Math.round(r.top + r.height / 2); }));
      t.exige(Math.max(...filas) - Math.min(...filas) < 8, `los radios y sus dos interruptores no van en un renglón (a ${filas.join(', ')} px de alto) en ${m.ancho} × ${m.alto}, con #${hash}`, p);
    })))),

    /* con el móvil tumbado y el recorrido abierto, a las ruedas les quedan 100 px de alto como poco en las cinco paradas de
       la sala 3, y el mando de la velocidad sigue a la vista, que una parada pide usarlo */
    'recorrido con el móvil tumbado': t => Promise.all([false, true].map(aviso => t.usa({ ancho: 640, alto: 331, dedo: true }, { hash: 'aspas', calma: true, aviso }, async p => {
      await t.quieto(p, 300, 6000); const donde = ' a 640 × 331' + (aviso ? ', con el aviso de idioma' : '');
      t.exige(await t.pulsa(p, '#b-tour'), 'el recorrido no se abre' + donde, p);
      for (let i = 1; i <= 12; i++) await t.pulsa(p, '#c-next');
      for (let parada = 13; parada <= 17; parada++) {
        await t.quieto(p, 300, 6000);
        const m = await p.eval(() => { const M = window.__mira, cae = e => e.getBoundingClientRect(), arriba = M.q('.arriba'), c = M.q('#cartela');
          let y0 = M.seVe(arriba) ? cae(arriba).bottom : 0; const y1 = cae(M.q('#dock')).top; if (M.seVe(c) && cae(c).top < (y0 + y1) / 2) y0 = Math.max(y0, cae(c).bottom);
          return { alto: Math.round(y1 - y0), cartela: M.seVe(c), mando: M.seVe(M.q('#r-v')) }; });
        t.exige(m.cartela, `en la parada ${parada} no se ve la cartela` + donde, p);
        t.exige(m.alto >= 100, `en la parada ${parada} al dibujo le quedan ${m.alto} px de alto` + donde, p);
        t.exige(m.mando, `en la parada ${parada} no se ve el mando de la velocidad` + donde, p);
        if (parada < 17) await t.pulsa(p, '#c-next');
      }
    }))),

    /* ni las pestañas ni los conmutadores cambian con un fundido: mientras durase habría dos pintados a la vez. La base lo
       mira en la hoja de estilos por el nombre de la regla (.salas, .seg); aquí, en lo que el navegador calcula para cada
       botón, llegue por la regla que llegue */
    'sin fundidos': t => Promise.all(['curva', 'tono', 'aspas'].map(hash => t.usa(t.MESA, { hash, calma: false }, async p => {
      await t.quieto(p, 300, 6000);
      const con = await p.eval(() => { const M = window.__mira; return M.qq('.salas button, .seg button').filter(e => parseFloat(getComputedStyle(e).transitionDuration) > 0).map(e => e.id || M.T(e.innerText)); });
      t.exige(!con.length, `cambian con un fundido en #${hash}: ${con.join(', ')}`, p);
    }))),

    /* el enlace al tutorial va a la derecha de las pestañas en los móviles, y con tres le queda menos sitio: donde se ve, a
       11 px de ellas como poco (con dos se quedaba a 11,6) y sin salirse; y se ve desde 357 px de ancho. Solo lo lleva la
       página en español */
    'tutorial junto a las pestañas': t => Promise.all([344, 356, 357, 360, 374, 375, 390, 443].flatMap(ancho => [false, true].map(aviso => t.usa({ ancho, alto: 700, dedo: true }, { hash: 'aspas', calma: true, aviso }, async p => {
      await t.quieto(p, 250, 6000);
      const m = await p.eval(() => { const cae = e => e.getBoundingClientRect(), s = cae(document.querySelector('.salas')), todos = [...document.querySelectorAll('.brand .tuto a')], a = todos.find(e => e.checkVisibility() && cae(e).width > 0), r = a && cae(a);
        return { hay: todos.length > 0, ve: !!a, hueco: r && Math.min(s.bottom, r.bottom) > Math.max(s.top, r.top) ? r.left - s.right : 999, sale: r ? r.right - screen.width : 0 }; });
      if (!m.hay) return;
      const donde = ` a ${ancho} px de ancho${aviso ? ', con el aviso de idioma' : ''}`;
      t.exige(m.ve === ancho >= 357, (m.ve ? 'el tutorial se ve' : 'el tutorial no se ve') + donde, p);
      t.exige(m.hueco >= 11, `el tutorial queda a ${Math.round(m.hueco)} px de las pestañas` + donde, p);
      t.exige(m.sale <= 0, `el tutorial se sale ${Math.round(m.sale)} px` + donde, p);
    })))),

    /* Lo que va a la derecha de las pestañas sigue a su derecha donde cabía con dos: los dos pasos de la sala 2, la fila de
       «Óyelo» y, en la sala 3, «Coche» y «Aspas». Si baja a otro renglón, al dibujo le cuesta más de 40 px, y con el móvil
       tumbado el apriete quita además la fila de «Óyelo»: pasaba al llegar la tercera pestaña y ninguna prueba lo veía,
       porque nada se pisaba ni se salía. Son tamaños de móviles tumbados (640, 667, 800, 812 y 844 px de ancho; 592 es uno
       de 640 con la barra de Android al lado), de uno grande de pie, de una tableta de pie y de un portátil pequeño. Donde
       un idioma no cabía ya con dos pestañas, se mira el otro. Cada caso dice qué ha de ir al lado y si se ve «Óyelo».
       Y la banda se junta lo justo (ondas-app.js, «juntar»): cada paso puesto hace falta, porque al quitarlo la banda gana
       un renglón, y con los cuatro puestos no ocupa menos. En el ordenador no lleva ninguno, y por debajo de 444 px de
       ancho tampoco, que ahí el sitio de la derecha es del enlace al tutorial. En dos tamaños por idioma, a 10 px o más
       de donde cambia la cuenta, se mira además qué pasos lleva: basta el suave de las pestañas y no se pone otro más
       fuerte (sin él cabría igual, con los botones de «Óyelo» encogidos, y nada más lo notaría). Y donde la fila de
       «Óyelo» no cabe al lado ni junta (740 × 360, 768 × 1024), no lleva ninguno: encoger sus botones le quitaría a la
       banda de 1 a 3 px, que no son un renglón */
    'la banda, en un renglón': t => {
      const es = t.idioma === 'es', casos = [
        [640, 331, 'tono', 'pasos', true], [640, 331, 'muestras', 'pasos', true], [667, 375, 'tono', 'pasos', true], ...(es ? [[592, 312, 'tono', 'pasos'], [592, 312, 'muestras', 'pasos']] : []),
        [844, 390, 'curva', 'oyelo', true], es ? [800, 331, 'curva', 'oyelo', true] : [812, 375, 'curva', 'oyelo', true],
        [640, 331, 'aspas', 'objetos'], [568, 320, 'aspas', 'objetos'],
        [es ? 448 : 480, 800, 'tono', 'pasos', true], [834, 1112, 'curva', 'oyelo', true], [1024, 768, 'tono', 'pasos oyelo', true], [1024, 768, 'muestras', 'pasos oyelo', true],
        [1280, 800, 'curva', 'oyelo', true, ''], [1280, 800, 'tono', 'pasos oyelo', true, ''], [390, 664, 'tono', '', true, ''], [430, 800, 'tono', '', true, ''], [430, 800, 'aspas', '', false, ''],
        [es ? 810 : 838, 331, 'curva', 'oyelo', true, 'j2'], [es ? 940 : 988, 800, 'tono', 'pasos oyelo', true, 'j1 j2'], [740, 360, 'tono', 'pasos', true, ''], [768, 1024, 'tono', 'pasos', true, ''],
      ];
      const dice = { pasos: 'los dos pasos de la sala 2 no van', objetos: '«Coche» y «Aspas» no van', oyelo: 'la fila de «Óyelo» no va' };
      return Promise.all(casos.map(([ancho, alto, hash, lado, oir, pasos]) => t.usa({ ancho, alto, dedo: ancho < 900 }, { hash, calma: true }, async p => {
        await t.quieto(p, 300, 6000);
        const m = await p.eval(() => { const M = window.__mira, cae = e => e.getBoundingClientRect(), medio = e => cae(e).top + cae(e).height / 2, s = M.q('.salas'), junto = q => { const e = M.q(q); return !!e && M.seVe(e) && Math.abs(medio(e) - medio(s)) < 12; };
          const raiz = document.documentElement.classList, banda = M.q('.banda'), TODOS = ['j1', 'j2', 'j3', 'j4'], puestos = TODOS.filter(c => raiz.contains(c)), alto = banda.offsetHeight;
          const sobra = puestos.filter(c => { raiz.remove(c); const igual = banda.offsetHeight <= alto; raiz.add(c); return igual; });
          raiz.add(...TODOS); const conTodos = banda.offsetHeight; raiz.remove(...TODOS); raiz.add(...puestos);
          return { pasos: junto('#paso2'), objetos: junto('#objetos'), oyelo: junto('.leyenda'), oir: M.qq('.leyenda .oir').filter(M.seVe).length, puestos, sobra, falta: conTodos < alto - 8 }; });
        const donde = ` a ${ancho} × ${alto}, en #${hash}`;
        for (const q of lado.split(' ').filter(Boolean)) t.exige(m[q], dice[q] + ' a la derecha de las pestañas' + donde, p);
        if (oir) t.exige(m.oir === 2, `de la fila de «Óyelo» se ven ${m.oir} botones y son 2` + donde, p);
        t.exige(!m.sobra.length, `la banda lleva un paso que no ahorra ningún renglón (${m.sobra.join(', ')})` + donde, p);
        if (ancho >= 444) t.exige(!m.falta, 'la banda ocuparía un renglón menos con todos sus pasos, y no los lleva' + donde, p);
        if (pasos != null) t.exige(m.puestos.join(' ') === pasos, `la banda lleva ${m.puestos.length ? 'los pasos ' + m.puestos.join(', ') : 'todo suelto'} y aquí ${pasos ? 'toca ' + pasos.split(' ').join(', ') : 'no toca ninguno'}` + donde, p);
      })));
    },
  },
};
