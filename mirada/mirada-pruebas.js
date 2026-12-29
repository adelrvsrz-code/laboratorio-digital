/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Qué verían hoy de nosotros». El formato, en
   su FICHA.
   Uso: node base/base-pruebas.js mirada */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
/* los tamaños en que se mira el dibujo: el móvil de las pruebas, uno pequeño de pie y tumbado, el más estrecho, una tableta
   de pie y un ordenador */
const TAMANOS = t => [t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 768, alto: 1024, dedo: true }, t.MESA];
const mide = m => `${m.ancho} × ${m.alto}`;
/* Escenas de las tres salas, con cada una de las frases de la lectura: un lugar que cambia con el día, uno fechado, uno con
   su margen, el de las dos cifras, los del modelo, el final de la regla y casillas sueltas; el espejo justo y uno elegido, con
   la Tierra y con algo de 12 m, el que no llega a separar nada y el que es más ancho que la distancia; y las señales donde se
   notarían todas, algunas y ninguna */
const ESCENAS = ['luz', 'luz&lugar=luna', 'luz&lugar=sol', 'luz&lugar=voyager', 'luz&lugar=proxima', 'luz&lugar=sirio', 'luz&lugar=pleyades', 'luz&lugar=betelgeuse', 'luz&lugar=centro', 'luz&lugar=coma', 'luz&lugar=c273',
  'luz&lugar=jades', 'luz&lugar=borde', 'luz&x=-7.70', 'luz&x=0.50', 'luz&x=3.30', 'luz&x=5.00', 'luz&x=9.80', 'luz&x=10.40',
  'espejo', 'espejo&cosa=tierra', 'espejo&lugar=proxima&cosa=tierra', 'espejo&lugar=proxima&cosa=tierra&d=0.38', 'espejo&lugar=proxima&cosa=tierra&d=1.60', 'espejo&d=16.60', 'espejo&d=19.00', 'espejo&d=-2.00',
  'espejo&lugar=luna&d=10.00', 'espejo&lugar=luna&cosa=tierra', 'espejo&lugar=borde', 'espejo&lugar=borde&d=3.00', 'espejo&x=2.00&cosa=tierra&d=5.00',
  'espejo&lugar=marte', 'espejo&lugar=marte&cosa=tierra&d=0.38', 'espejo&lugar=betelgeuse', 'espejo&lugar=coma&cosa=tierra', 'espejo&lugar=c273', 'espejo&lugar=a370&cosa=tierra&d=0.38', 'espejo&cosa=tierra&d=0.38', 'espejo&d=18.98', 'espejo&x=9.50',
  'punto', 'punto&lugar=luna', 'punto&lugar=proxima', 'punto&lugar=sirio', 'punto&lugar=trappist', 'punto&lugar=pleyades', 'punto&lugar=borde', 'punto&x=1.76', 'punto&x=-2.00'];
/* El nivel de certeza de la cifra principal de cada escena, como lo dicen los textos de cada idioma: el margen de una medida,
   lo que cambia con el día, la fecha de una distancia que no para de crecer, las dos cifras que no coinciden, el modelo, el
   cálculo y los cálculos publicados. De cada escena, cuál le toca */
const NIVELES = {
  med: { es: /±/, en: /±/ }, dia: { es: /según el día/, en: /depending on the day/ }, fecha: { es: /con la distancia del|o algo más|sigue alejándose/, en: /with its distance on|or a little more|keeps moving away/ },
  deb: { es: /no coinciden|en debate/, en: /disagree|under debate/ }, mod: { es: /modelo/, en: /model/ }, calc: { es: /cálculo/, en: /calculat/ }, pub: { es: /cálculos publicados|órdenes de magnitud/, en: /published calculations|orders of magnitude/ },
  /* en la sala 2, lo que la cifra del espejo hereda de una distancia que cambia con el día: sus dos extremos, que en el
     dibujo pueden ir sin decir por qué; la lectura lo dice siempre (lo mira mirada-check.js en sus frases) */
  entre: { es: /según el día|\bentre\s.+\sy\s/, en: /depending on the day|\bbetween\s.+\sand\s/ },
};
const CON_NIVEL = { 'luz': 'med', 'luz&lugar=sol': 'dia', 'luz&lugar=luna': 'dia', 'luz&lugar=voyager': 'fecha', 'luz&lugar=proxima': 'med', 'luz&lugar=centro': 'med', 'luz&lugar=betelgeuse': 'deb', 'luz&lugar=coma': 'deb',
  'luz&lugar=c273': 'mod', 'luz&lugar=jades': 'mod', 'luz&lugar=borde': 'mod', 'luz&x=9.00': 'mod', 'luz&x=10.40': 'mod', 'espejo': ['calc', 'med'], 'espejo&cosa=tierra': ['calc', 'med'], 'espejo&lugar=proxima&cosa=tierra&d=0.38': 'calc', 'espejo&d=19.00': 'calc',
  'espejo&lugar=borde': 'mod', 'espejo&lugar=borde&d=3.00': 'mod', 'espejo&lugar=marte': ['calc', 'entre'], 'espejo&lugar=marte&cosa=tierra&d=0.38': ['calc', 'entre'], 'espejo&lugar=betelgeuse': ['calc', 'deb'], 'espejo&lugar=coma&cosa=tierra': ['calc', 'deb'],
  'espejo&lugar=c273': ['calc', 'mod'], 'espejo&lugar=a370&cosa=tierra&d=0.38': ['calc', 'mod'], 'espejo&cosa=tierra&d=0.38': ['calc', 'med'], 'espejo&d=18.98': ['calc', 'med'], 'espejo&x=9.50': ['calc', 'mod'], 'punto': 'pub', 'punto&lugar=luna': 'pub', 'punto&lugar=trappist': 'pub', 'punto&x=-0.28': 'pub', 'punto&lugar=borde': 'pub' };
/* Apunta lo que el dibujo escribe: cada vez que el lienzo se borra, la lista empieza de nuevo, así que al leerla tiene lo
   del último fotograma. Y, en otra lista, dónde y con qué letra: [texto, izquierda, línea de base, ancho, tipografía], en px
   de la página. */
const apunta = p => p.eval(() => {
  if (window.__escrito) return; const c = CanvasRenderingContext2D.prototype, { fillText, clearRect } = c; window.__escrito = []; window.__sitios = []; window.__borrados = 0;
  c.clearRect = function (...a) { if (this.canvas.id === 'scene') { window.__escrito = []; window.__sitios = []; window.__borrados++; } return clearRect.apply(this, a); };
  c.fillText = function (s, ...a) { if (this.canvas.id === 'scene' && String(s).trim() && this.globalAlpha > .05) { window.__escrito.push(String(s)); window.__sitios.push([String(s), a[0], a[1], this.measureText(s).width, this.font]); } return fillText.call(this, s, ...a); };
});
/* lo que el dibujo lleva escrito dos fotogramas después: con el movimiento reducido solo se pinta cuando algo cambia */
const pintado = (p, que = '__escrito') => p.eval(que => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window[que].slice())))), que);
/* el dibujo, pintado otra vez sin cambiar nada: para apuntar lo que escribe la escena con que se abre la página */
const repinta = p => p.eval(() => { dispatchEvent(new Event('resize')); });
/* otra escena con la página abierta, y lo que el dibujo escribe en ella */
const va = async (t, p, hash) => {
  await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash);
  await asentada(t, p);
};
const escrito = async (t, p, hash) => { await va(t, p, hash); return pintado(p); };
/* un mando deslizante a un valor, como lo deja el dedo: con su aviso de cambio */
const mando = (p, sel, v) => p.eval((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
/* las casillas de la regla que son de un lugar, calculadas como las calcula la página, que no deja a la vista las suyas */
const casillas = p => p.eval(() => LUGARES.map(g => ({ id: g.id, i: MIRADA.casilla(Math.log10(MIRADA.lugar(g, MIRADA.anoDecimal(Date.now()), COSMOS).d), REGLA) })));
const lee = p => p.eval(() => { const M = window.__mira, de = s => M.T(M.q(s).innerText);
  return { hash: location.hash, lectura: M.estado().lectura, titular: de('#lec-t'), x: de('#o-x'), d: de('#o-d'), diceX: M.T(M.q('#r-x').getAttribute('aria-valuetext')), diceD: M.T(M.q('#r-d').getAttribute('aria-valuetext')), justo: M.q('#b-justo').getAttribute('aria-pressed') }; });

/* Seguir la luz de un suceso (#luz&suceso=luna69). El día de las pruebas, para que la casilla de cada luz no dependa del día
   en que se pasan */
const DIA = '2026-12-29T12:00:00Z';
/* Las frases con que la lectura nombra el suceso seguido, la larga y la corta de cada caso: cae en el margen del lugar, pasa
   por la casilla, ya ha pasado, no ha llegado (con lo que falta o sin ello). De cada una se hace una expresión: el nombre del
   suceso, tal cual, y en los demás huecos lo que sea que no salga de su paréntesis ni de su frase */
const SUYAS = { dentro: 'luzDentro', pasa: 'luzPasa', ya: 'sucYa', aun: 'sucAun', aunNo: 'sucAunNo' };
const junto = s => String(s).replace(/\s+/g, ' ').trim(), literal = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const moldes = p => p.eval(S => ({ suyas: Object.fromEntries(Object.entries(S).map(([k, f]) => [k, [T.f[f]('§0', '§1', '§2'), T.f[f + 'B']('§0', '§1', '§2')]])), sol: T.f.luzSol('§0') }), SUYAS);
const expresion = (molde, n) => new RegExp(junto(molde).split(/§\d/).map(literal).reduce((a, s, i) => a + (i === 1 && n != null ? literal(junto(n)) : '[^();]+?') + s));
/* de qué maneras nombra a un suceso un texto: [caso, 0 si es con la frase larga y 1 si es con la corta] */
const nombrado = (M, n, texto) => Object.entries(M.suyas).flatMap(([k, par]) => par.map((m, i) => expresion(m, n).test(texto) ? [k, i] : null)).filter(Boolean);
/* lo que se lee a la vista y lo que queda para quien no ve el dibujo, la dirección y la casilla de la regla */
const suyo = p => p.eval(() => { const M = window.__mira, mas = M.q('#lec-mas'); return { hash: location.hash, vista: M.q('#lec-t').innerText + ' ' + M.q('#lec-d').innerText, oculto: mas.hidden ? '' : mas.textContent, casilla: +M.q('#r-x').value, lugar: M.q('#o-x').innerText }; });
/* Con la versión corta de la frase a la vista (la de «pasa por allí» o la de «cae en ese margen», que solo llevan el nombre),
   ¿habría cabido la larga en su sitio? Se pone un momento donde la página la habría probado, detrás de lo que va delante
   y sin lo que va después, y se mira si la lectura se sale de su caja, que es la cuenta que hace la página. */
const cabria = (p, n, caso) => p.eval((n, caso) => {
  const pr = BASEFMT(T.lang).prose, f = caso === 'dentro' ? 'luzDentro' : 'luzPasa', larga = pr(T.f[f](n)), corta = pr(T.f[f + 'B'](n));
  const d = document.querySelector('#lec-d'), caja = document.querySelector('#lectura'), antes = d.textContent, i = antes.indexOf(corta);
  if (i < 0) return 'no está';
  d.textContent = antes.slice(0, i) + larga; const cabe = caja.scrollHeight <= caja.clientHeight + 1; d.textContent = antes;
  return cabe ? 'cabe' : 'no cabe';
}, n, caso);
/* el nombre de un suceso en el dibujo: cuántas veces lo escribe y cuántas en negrita, que es como va el que se sigue */
const rotulo = async (p, n) => { await repinta(p); const son = (await pintado(p, '__sitios')).filter(q => junto(q[0]) === junto(n)); return { veces: son.length, negrita: son.filter(q => /(^|\s)(700|bold)\s/.test(q[4])).length }; };
/* Los sucesos que se siguen en las pruebas: el nacimiento del sistema solar, que es el borde; los más antiguos, de nombre y de
   fecha largos, cuya frase no cabe entera en un móvil estrecho; el fin de los dinosaurios, que cae en la casilla de Fornax,
   la de partida; y los recientes, que caben en todas partes */
const SEGUIDOS = ['sol', 'luna', 'vida', 'ediacara', 'dinosaurios', 'kpg', 'sapiens', 'imprenta', 'luna69', 'agujero'];

module.exports = {
  /* en las tres salas el dibujo se arrastra: la regla de distancias va con el dedo */
  salas: { luz: { dedo: 'arrastre', raton: 'arrastre' }, espejo: { dedo: 'arrastre', raton: 'arrastre' }, punto: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { luz: 402, espejo: 306, punto: 402 },
  enlaces: {
    'luz': 'Al cúmulo de Fornax llega hoy la Tierra de hace 65,2 ± 4,7 millones de años',
    'luz&lugar=sol': 'de hace 8,32 minutos; según el día, entre 8,18 y 8,46 minutos',
    'luz&lugar=betelgeuse': 'hay dos cifras de su distancia que no coinciden',
    'luz&lugar=centro': 'Al centro de la Galaxia llega hoy la Tierra de hace 26 673 ± 83 años',
    'luz&lugar=c273': 'de hace 2 050 millones de años, según el modelo del universo',
    'luz&lugar=borde': 'no ha llegado nada de la Tierra, según el modelo del universo',
    'luz&x=3.30': 'A 2 000 años luz llega hoy la Tierra de hacia el año 30',
    /* el enlace de la ficha de un suceso de «Hace cuánto»: se sigue su luz, vaya por donde vaya el día de la visita */
    'luz&suceso=luna69': 'Por allí pasa hoy la luz de un suceso: Llegada a la Luna',
    'espejo': 'separar dos puntos a 10 m pide un espejo de 4,4 ± 0,3 años luz: es un cálculo, con luz verde',
    'espejo&lugar=marte': 'pide un espejo de entre 3,7 y 27 km, según el día: es un cálculo',
    'espejo&lugar=betelgeuse': 'pide un espejo de 2,3 o 3,1 UA, porque su distancia está en debate',
    /* donde la distancia sale del modelo, el espejo descuenta lo que el universo se ha estirado: 130 años luz, y no 150 */
    'espejo&lugar=c273': 'pide un espejo de 130 años luz: es un cálculo con luz verde y con el modelo del universo',
    'espejo&lugar=borde': 'aún no hay Tierra que mirar, según el modelo del universo',
    /* la casilla del espejo del Hubble da su diámetro justo */
    'espejo&lugar=proxima&cosa=tierra&d=0.38': ['un espejo de 2,4 m separa puntos a 11 millones de km', '880 veces menor que lo que ese espejo separa'],
    'espejo&lugar=luna&d=10.00': 'es más ancho que la distancia a lo que mira: la cuenta del espejo ya no vale',
    'punto': 'no se notaría nada nuestro, según los cálculos publicados',
    'punto&lugar=trappist': ['se notarían el radar planetario, las antenas de espacio profundo y el oxígeno del aire, según los cálculos publicados', 'La telefonía móvil aún no ha llegado'],
  },
  vuelve: true,
  propias: {
    /* Un lugar es dueño de su casilla de la regla: en ella la distancia es la suya, justa, y no la que marca la casilla. Se
       llega con las flechas, que avanzan siempre un paso; el mando lo dice (lo que se lee a su lado y lo que oye quien no lo
       ve) y la dirección lleva el nombre del lugar. Lo mismo, en la regla de espejos, con el del ELT */
    'la casilla justa, con las flechas': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'luz&x=7.80', calma: true }, async p => {
      const donde = ' en ' + mide(m), flecha = async (sel, k) => { await p.eval(sel => document.querySelector(sel).focus(), sel); await p.tecla(k); await asentada(t, p); return lee(p); };
      await asentada(t, p); const antes = await lee(p);
      t.exige(antes.hash === '#luz&x=7.80' && /^63[,.]1\b/.test(antes.x), 'la regla no se abre en la casilla de antes de Fornax' + donde + ': ' + antes.x + ', ' + antes.hash, p);
      const justo = await flecha('#r-x', 'ArrowRight');
      t.exige(justo.hash === '#luz' && /^65[,.]2\b/.test(justo.x) && /65[,.]2 ± 4[,.]7/.test(justo.diceX), 'un paso más no da la distancia justa de Fornax' + donde + ': se lee «' + justo.x + '», se oye «' + justo.diceX + '» y la dirección es ' + justo.hash, p);
      t.exige(/65[,.]2 ± 4[,.]7/.test(justo.lectura), 'en la casilla de Fornax la lectura no da su distancia con su margen' + donde + ': ' + justo.lectura, p);
      const mas = await flecha('#r-x', 'ArrowRight');
      t.exige(mas.hash === '#luz&x=7.84' && /^69[,.]2\b/.test(mas.x) && !/±/.test(mas.titular), 'la casilla de después no da lo que marca' + donde + ': «' + mas.x + '», ' + mas.hash + ', ' + mas.titular, p);
      await flecha('#r-x', 'ArrowLeft'); const vuelta = await flecha('#r-x', 'ArrowLeft');
      t.exige(vuelta.hash === antes.hash && vuelta.x === antes.x && vuelta.lectura === antes.lectura, 'al volver con las flechas no se pasa por la casilla justa o no se vuelve a lo de antes' + donde + ': ' + vuelta.hash, p);
      /* y en la sala 2: el espejo del ELT mide 39 m, y la casilla de su regla marcaría 40 */
      await va(t, p, 'espejo&d=1.58'); const elt = await flecha('#r-d', 'ArrowRight');
      t.exige(elt.hash === '#espejo&d=1.60' && /^39\sm$/.test(elt.d) && elt.diceD.includes(elt.d) && elt.justo === 'false', 'un paso más no da el espejo justo del ELT' + donde + ': se lee «' + elt.d + '», se oye «' + elt.diceD + '» y la dirección es ' + elt.hash, p);
      const otro = await flecha('#r-d', 'ArrowRight');
      t.exige(otro.hash === '#espejo&d=1.62' && /^42\sm$/.test(otro.d), 'la casilla de después del espejo del ELT no da lo que marca' + donde + ': «' + otro.d + '», ' + otro.hash, p);
      /* Y con el foco fuera de los mandos, que es otro camino: las flechas las atiende la página, y tampoco llevan imán (un
         sabotaje que se lo ponía solo lo veía la comprobación sin navegador, leyendo el código). Con imán, de la casilla de
         Fornax no se saldría */
      const suelta = async k => { await p.eval(() => { if (document.activeElement) document.activeElement.blur(); }); await p.tecla(k); await asentada(t, p); return lee(p); };
      await va(t, p, 'luz&x=7.80'); const f1 = await suelta('ArrowRight'), f2 = await suelta('ArrowRight'); await suelta('ArrowLeft'); const f0 = await suelta('ArrowLeft');
      t.exige(f1.hash === '#luz' && f2.hash === '#luz&x=7.84' && f0.hash === '#luz&x=7.80', 'con el foco fuera de los mandos, las flechas no avanzan un paso cada vez por delante de Fornax' + donde + ': ' + [f1.hash, f2.hash, f0.hash].join(', '), p);
      await va(t, p, 'espejo&d=1.58'); const e1 = await suelta('ArrowUp'), e2 = await suelta('ArrowUp'); await suelta('ArrowDown'); const e0 = await suelta('ArrowDown');
      t.exige(e1.hash === '#espejo&d=1.60' && /^39\sm$/.test(e1.d) && e2.hash === '#espejo&d=1.62' && e0.hash === '#espejo&d=1.58', 'con el foco fuera de los mandos, las flechas no llevan el espejo un paso cada vez por delante del ELT' + donde + ': ' + [e1.hash, e1.d, e2.hash, e0.hash].join(', '), p);
    }))),

    /* Los lugares atraen a la regla cuando se arrastra, desde dos casillas, para que el dedo pueda parar en ellos; y solo
       entonces: con el mando deslizante se para en cualquier casilla. Se arrastra despacio por delante de varios lugares
       apuntando cada casilla por la que pasa: tienen que estar las de los lugares y faltar las dos de cada lado */
    'el imán de los lugares, solo al arrastrar': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'luz&x=7.56', calma: true }, async p => {
      const donde = ' en ' + mide(m); await asentada(t, p);
      await p.eval(() => { const r = document.querySelector('#r-x'); window.__vistas = new Set(); (function f() { window.__vistas.add(+r.value); requestAnimationFrame(f); })(); });
      const c = await p.eval(() => window.__mira.campo()), en = (x, y) => [c.x + c.w * x, c.y + c.h * y];
      await p.arrastra(en(.8, .5), en(.25, .5), { pasos: 260 }); await asentada(t, p);
      const v = await p.eval(() => [...window.__vistas].sort((a, b) => a - b)), de = (await casillas(p)).filter(q => q.i > v[0] + 2 && q.i < v[v.length - 1] - 2), r = { v, lugares: de.map(q => q.i), ids: de.map(q => q.id) };
      t.exige(r.lugares.length >= 2, 'el arrastre no pasa por delante de dos lugares' + donde + ': va de la casilla ' + r.v[0] + ' a la ' + r.v[r.v.length - 1], p);
      for (const [k, i] of r.lugares.entries()) {
        t.exige(r.v.includes(i), 'al arrastrar, la regla no para en el lugar «' + r.ids[k] + '»' + donde, p);
        const pegadas = [i - 2, i - 1, i + 1, i + 2].filter(j => r.v.includes(j));
        t.exige(!pegadas.length, 'al arrastrar, «' + r.ids[k] + '» no atrae a la regla desde dos casillas' + donde + ': pasa por la ' + pegadas.join(' y la '), p);
      }
      /* con el mando, la casilla de al lado de un lugar se queda donde se pone */
      const i = r.lugares[0]; await mando(p, '#r-x', i + 1); await asentada(t, p); const al = await lee(p);
      t.exige(/^#luz&x=-?\d+\.\d\d$/.test(al.hash) && await p.eval(() => +document.querySelector('#r-x').value) === i + 1, 'con el mando deslizante, la casilla de al lado de un lugar se va al lugar' + donde + ': ' + al.hash, p);
    }))),

    /* La cifra principal lleva su nivel al lado también en el dibujo, en cada tamaño: el margen de una distancia medida, lo
       que cambia con el día, las dos cifras que no coinciden, el modelo, el cálculo del espejo y los cálculos publicados */
    'la certeza, junto a la cifra del dibujo': t => Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'luz&x=1.00', calma: true }, async p => {
      await apunta(p);
      for (const [hash, nivel] of Object.entries(CON_NIVEL)) {
        const son = await escrito(t, p, hash), donde = `a ${mide(m)}, en #${hash}`;
        for (const n of [].concat(nivel)) t.exige(son.some(s => NIVELES[n][t.idioma].test(s)), `el dibujo da su cifra sin el nivel que le toca (${n}) ` + donde + ': ' + son.join(' | '), p);
        /* y una cifra de fotones no va sin el suyo, ni el suyo sin ella */
        const fot = { es: /fot[oó]n/, en: /photon/ }[t.idioma], orden = { es: /orden de magnitud/, en: /order of magnitude/ }[t.idioma];
        if (/^espejo/.test(hash)) t.exige(son.some(s => fot.test(s)) === son.some(s => orden.test(s)), 'el dibujo da los fotones sin decir que son un orden de magnitud, o lo dice sin darlos, ' + donde + ': ' + son.join(' | '), p);
      }
    }))),

    /* Y la lectura: su titular, o su versión breve donde no cabe, dice la cifra con su nivel en todas las escenas y nunca se
       queda en blanco, tampoco en un móvil pequeño tumbado, que es donde menos sitio tiene */
    'la lectura dice la cifra con su nivel, también tumbado y estrecho': t => Promise.all([t.MOVIL, { ancho: 640, alto: 331, dedo: true }, { ancho: 568, alto: 320, dedo: true }, { ancho: 480, alto: 320, dedo: true }].map(m => t.usa(m, { hash: 'luz&x=1.00', calma: true }, async p => {
      await asentada(t, p);
      for (const e of ESCENAS) {
        await p.eval(e => { location.hash = e; }, e); await t.quieto(p, 200, 4000);
        const l = await p.eval(() => window.__mira.T(document.querySelector('#lec-t').innerText)), nivel = CON_NIVEL[e];
        t.exige(l.length > 8, `en #${e}, a ${mide(m)}, la lectura se queda en blanco`, p);
        for (const n of [].concat(nivel || [])) t.exige(NIVELES[n][t.idioma].test(l), `en #${e}, a ${mide(m)}, la lectura no dice el nivel de su cifra (${n}): «${l}»`, p);
      }
    }))),

    /* La lectura tiene el alto fijo: si creciera con una frase más larga, el dibujo encogería al mover un mando. Se mira
       dónde empiezan los mandos, que es donde acaba el dibujo, en un paseo por las tres salas */
    'el dibujo no cambia de tamaño al mover los mandos': t => Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'luz', calma: true }, async p => {
      const donde = ' a ' + mide(m), techo = async () => { await t.quieto(p, 250, 4000); return p.eval(() => Math.round(document.querySelector('#dock').getBoundingClientRect().top)); };
      const tope = await p.eval(() => +document.querySelector('#r-x').max), lugares = (await casillas(p)).map(q => q.i);
      await asentada(t, p); const de = await techo();
      for (const v of [0, ...lugares, 300, 640, 890, tope]) { await mando(p, '#r-x', v); const es = await techo(); t.exige(es === de, `con la distancia en la casilla ${v}, los mandos de la sala 1 empiezan en ${es} px y no en ${de}` + donde, p); }
      await t.pulsa(p, '#t-espejo'); await asentada(t, p); const de2 = await techo(), topeD = await p.eval(() => +document.querySelector('#r-d').max);
      for (const [sel, v] of [['#r-d', 0], ['#r-d', 119], ['#r-d', 180], ['#r-d', 600], ['#r-d', 930], ['#r-d', topeD], ['#r-x', 15], ['#r-d', 600], ['#r-x', 416], ['#r-d', 119], ['#r-x', 522], ['#r-x', tope], ['#r-x', 0]]) {
        await mando(p, sel, v); const es = await techo(); t.exige(es === de2, `con ${sel} en la casilla ${v}, los mandos de la sala 2 empiezan en ${es} px y no en ${de2}` + donde, p);
      }
      for (const b of ['#b-justo', '#cosa button[aria-pressed="false"]', '#b-justo', '#b-justo', '#tels button']) { await p.eval(b => document.querySelector(b).click(), b); const es = await techo(); t.exige(es === de2, `al pulsar ${b}, los mandos de la sala 2 cambian de sitio` + donde, p); }
      await t.pulsa(p, '#t-punto'); await asentada(t, p); const de3 = await techo();
      for (const v of [0, ...lugares, 300, 371, 471, 640, tope]) { await mando(p, '#r-x', v); const es = await techo(); t.exige(es === de3, `con la distancia en la casilla ${v}, los mandos de la sala 3 empiezan en ${es} px y no en ${de3}` + donde, p); }
    }))),

    /* Los dos finales de la regla caen entre dos casillas, y ningún lugar los pisa: más allá de donde va hoy la luz del
       nacimiento del sistema solar (5 430 millones de años luz) no hay Tierra que llegue, que mirar ni que delate nada; y más
       allá de 16 700 millones, la luz que sale hoy de aquí no llegará nunca. Se miran la casilla de antes y la de después de
       cada uno, tecleadas, en las tres salas: lo que dice la lectura y lo que escribe el dibujo (dos sabotajes, uno que
       llevaba el primer final al doble de lejos y otro que quitaba el segundo, pasaron limpios antes de esta prueba) */
    'los dos finales de la regla, cada uno en su casilla': t => t.usa(t.MESA, { hash: 'luz&x=9.00', calma: true }, async p => {
      await apunta(p); const junto = s => String(s).replace(/\s+/g, ' ').trim();
      for (const [x, mly, sin, nunca] of [['9.72', 5250, false, false], ['9.74', 5500, true, false], ['10.22', 16600, true, false], ['10.24', 17400, true, true]]) {
        /* las frases, de los textos de la página y con un hueco donde va la distancia, que escribe la lógica */
        const f = await p.eval(() => ({ sol: T.f.luzSol('§'), sinTierra: T.f.sinTierra('§'), sinMirar: T.f.sinMirar('§'), nunca: T.ui['lec.nunca'], antes: T.ui['cv.antes'], cvSin: T.ui['cv.sintierra'], cvNunca: T.ui['cv.nunca'] }));
        const mira = async sala => { const son = await escrito(t, p, sala + '&x=' + x); return { son, l: junto((await lee(p)).lectura) }; }, trozos = s => s.split('§').map(junto).filter(q => q.length > 3);
        const dice = (a, s) => trozos(s).every(q => a.l.includes(q)), pinta = (a, s) => a.son.some(q => junto(q).includes(junto(s)));
        const donde = sala => `a ${mly} millones de años luz (#${sala}&x=${x})`, luz = await mira('luz');
        t.exige(dice(luz, f.sinTierra) === sin && dice(luz, f.sol) === sin && pinta(luz, f.antes) === sin, (sin ? 'no se dice que no ha llegado nada de la Tierra ' : 'se dice que no ha llegado nada de la Tierra ') + donde('luz') + ': «' + luz.l + '»; el dibujo: ' + luz.son.join(' | '), p);
        t.exige(dice(luz, f.nunca) === nunca && pinta(luz, f.cvNunca) === nunca, (nunca ? 'no se dice que la luz de hoy no llegará nunca ' : 'se dice que la luz de hoy no llegará nunca ') + donde('luz') + ': «' + luz.l + '»; el dibujo: ' + luz.son.join(' | '), p);
        const espejo = await mira('espejo');
        t.exige(dice(espejo, f.sinMirar) === sin && pinta(espejo, f.cvSin) === sin, (sin ? 'la sala 2 no dice que aún no hay Tierra que mirar ' : 'la sala 2 dice que aún no hay Tierra que mirar ') + donde('espejo') + ': «' + espejo.l + '»; el dibujo: ' + espejo.son.join(' | '), p);
        const punto = await mira('punto');
        t.exige(dice(punto, f.sinTierra) === sin, (sin ? 'la sala 3 no dice que no ha llegado nada de la Tierra ' : 'la sala 3 dice que no ha llegado nada de la Tierra ') + donde('punto') + ': «' + punto.l + '»', p);
      }
    }),

    /* Las cifras que se leen juntas suman tal como están escritas (NOTAS, decisión 27). Se leen de la página, con las frases
       de sus textos para saber dónde va cada una. En los dos lugares que dan el año con su margen y los dos años entre los
       que cae, también al otro lado de un fin de año y un día, el 30 de junio de 2027, en que la cuenta exacta daría para
       la nebulosa de Orión otros dos años (745 y 778, y no 761 − 16 y 761 + 16): el año escrito menos y más el margen
       escrito, que va en años enteros, son esos dos años, y el dibujo escribe el mismo margen. Y, el día de la
       comprobación, en casillas donde la cuenta exacta decía otra cosa: lo que falta para que llegue la luz del suceso
       siguiente es la resta de las dos fechas que se leen con ello, con dos cifras (si cae justo en medio vale cualquiera
       de las dos). No se dice cuánto falta de un suceso del que solo se sabe una fecha mínima, ni donde esa resta se
       aparta de la cuenta más de un 10 %; y si falta menos de un año, va en días. mirada-check.js lo mira en todas las
       casillas. Se abre en otra escena que la primera que se mira: con el movimiento reducido el dibujo solo se pinta
       cuando algo cambia. */
    'las cifras que se leen juntas suman': t => Promise.all([['2026-12-28T12:00:00Z', true], ['2027-01-01T02:00:00Z', false], ['2027-06-30T12:00:00Z', false]].map(([dia, esperas]) => t.usa(t.MESA, { hash: 'luz', calma: true, dia }, async p => {
      await apunta(p); const junto = s => String(s).replace(/\s+/g, ' ').trim(), trozos = s => s.split('§').map(junto), entero = s => Number(junto(s).replace(/\D/g, ''));
      const f = await p.eval(() => ({ med: T.f.luzMed('§', '§', '§'), libre: T.f.luzLibre('§', '§'), aun: T.f.luzAun('§', '§', '§'), no: T.f.luzAunNo('§', '§'), ac: T.f.ac('§'), min: T.f.cuandoMin('§') }));
      /* un año escrito: sus cifras y, si es de antes de nuestra era, contado con el 0 (que es el 1 a. C.). Si la frase acaba en él, el punto
         de «a. C.» es también el de la frase (no se escribe dos veces), y al quitarle a la frase su final se lo lleva: se le devuelve */
      const [ac0, ac1] = trozos(f.ac), ano = s => { const q0 = junto(s), q = ac1 && ac1.endsWith('.') && (q0 + '.').endsWith(ac1) ? q0 + '.' : q0, n = entero(q); return (ac1 && q.endsWith(ac1)) || (ac0 && q.startsWith(ac0)) ? 1 - n : n; };
      const tras = (s, antes, fin) => { const i = s.indexOf(antes); return i < 0 || !s.endsWith(fin) ? null : s.slice(i + antes.length, s.length - fin.length).trim(); };
      for (const lugar of ['orion', 'pleyades']) {
        const son = await escrito(t, p, 'luz&lugar=' + lugar), l = await lee(p), tit = junto(l.titular), lec = junto(l.lectura), [, m1, m2, m3] = trozos(f.med);
        const cola = tras(tit, m1, m3), k = cola == null ? -1 : cola.lastIndexOf(m2), epoca = k < 0 ? '' : cola.slice(0, k), margen = k < 0 ? '' : cola.slice(k + m2.length).trim();
        if (!t.exige(k > 0 && /^\d+ \D+$/.test(margen), `${lugar}, abierta el ${dia.slice(0, 10)}: el titular no da el año con su margen en años enteros: «${tit}»`, p)) continue;
        const y = ano(epoca), m = entero(margen), debe = junto(await p.eval((a, b) => T.f.luzMargen(a, b), String(y - m), String(y + m)));
        t.exige(y - m > 0 && lec.includes(debe), `${lugar}, abierta el ${dia.slice(0, 10)}: «${epoca}, ± ${margen}» y los dos años entre los que cae no suman; debería leerse «${debe}» y se lee «${lec}»`, p);
        t.exige(son.some(q => junto(q).includes('± ' + margen)) && son.some(q => junto(q).includes(String(y))), `${lugar}, abierta el ${dia.slice(0, 10)}: el dibujo no escribe ${y} y «± ${margen}»: ${son.join(' | ')}`, p);
      }
      if (!esperas) return;
      const X = i => p.eval(i => (REGLA.min + i * REGLA.paso).toFixed(2), i), [, a1, a2, a3] = trozos(f.aun), [, l1, l2] = trozos(f.libre);
      const redondas = v => { if (v < 100) return [v]; const q = 10 ** (Math.floor(Math.log10(v) + 1e-9) - 1), k = v / q, ab = Math.floor(k + 1e-9); return Math.abs(k - ab - .5) < 1e-6 ? [ab * q, (ab + 1) * q] : [Math.round(k) * q]; };
      /* lo que hace menos lo que hace (593, 599 y 600), y un año menos otro, de antes de nuestra era y de después (559, 561
         y 537) y entre dos tan cercanos como 2016 y 2019 (436: dan 3 años y la cuenta, 2,75, un 9 % menos) */
      for (const [i, anos] of [[593, false], [599, false], [600, false], [559, true], [561, true], [537, true], [436, true]]) {
        const x = await X(i); await va(t, p, 'luz&x=' + x); const l = await lee(p), tit = junto(l.titular), lec = junto(l.lectura), epoca = tras(tit, l1, l2), k = lec.lastIndexOf(a2), aqui = `en #luz&x=${x}`;
        if (!t.exige(epoca && k > 0 && lec.endsWith(a3) && lec.lastIndexOf(a1, k) > 0, `${aqui} no se lee la fecha de la luz que llega, la del suceso siguiente y lo que le falta: «${lec}»`, p)) continue;
        const suceso = lec.slice(lec.lastIndexOf(a1, k) + a1.length, k), falta = lec.slice(k + a2.length, lec.length - a3.length).trim(), d = anos ? ano(suceso) - ano(epoca) : entero(epoca) - entero(suceso);
        t.exige(d > 0 && redondas(d).includes(entero(falta)), `${aqui}: «${epoca}» y «${suceso}» dan ${d}, y la página dice que faltan «${falta}»`, p);
      }
      /* y donde lo siguiente es la escena pintada más antigua, fechada con un mínimo, no se dice cuánto falta */
      { const x = await X(636); await va(t, p, 'luz&x=' + x); const lec = junto((await lee(p)).lectura), [n0] = trozos(f.no), [min0, min1] = trozos(f.min);
        t.exige(lec.includes(n0) && (min0 ? lec.includes(min0) : lec.includes(min1)) && !lec.includes(a2), `en #luz&x=${x}, de un suceso con fecha mínima no se debe decir cuánto falta para que llegue su luz: «${lec}»`, p); }
      /* ni donde restar los dos años que se leen se aparta de la cuenta más de un 10 %: en la 445 se leen 2011 y 2015, que
         dan 4 años, y faltan 4,56, un 12 % más */
      { const x = await X(445); await va(t, p, 'luz&x=' + x); const lec = junto((await lee(p)).lectura), [n0] = trozos(f.no);
        t.exige(lec.includes(n0) && !lec.includes(a2), `en #luz&x=${x} la resta de los dos años que se leen se aparta de la cuenta más de un 10 %, y no se debe decir cuánto falta: «${lec}»`, p); }
      /* y si falta menos de un año entre dos años iguales o seguidos, se dice en días (cuántos, lo mira mirada-check.js) */
      { const x = await X(430); await va(t, p, 'luz&x=' + x); const l = await lee(p), tit = junto(l.titular), lec = junto(l.lectura), epoca = tras(tit, l1, l2), k = lec.lastIndexOf(a2);
        const suceso = k > 0 ? lec.slice(lec.lastIndexOf(a1, k) + a1.length, k) : '', falta = k > 0 ? lec.slice(k + a2.length, lec.length - a3.length).trim() : '', n = entero(falta);
        const dias = junto(await p.eval(n => BASEFMT(T.lang).withWord(n, 'd'), n));
        t.exige(epoca && k > 0 && [0, 1].includes(ano(suceso) - ano(epoca)) && n > 0 && n < 330 && falta === dias, `en #luz&x=${x}, entre «${epoca}» y «${suceso}» falta menos de un año y debería decirse en días: «${lec}»`, p); }
    }))),

    /* Lo que abarca la ventana de la sala 2 lo dicen el dibujo («ventana de 50 m») y el texto de quien no lo ve («La ventana
       abarca 50 m.»), y tienen que decir lo mismo. El texto se escribe antes de pintar y tomaba la cifra del dibujo: al
       abrir por un enlace decía «1 m», y tras cada cambio, la ventana de la escena anterior (revisión de Muse del
       29-12-2026). Se mira al abrir, con el dibujo vuelto a pintar sin cambiar nada, y tras cada cambio: lo que se mira,
       el espejo, «El justo», el lugar y un enlace. Las dos frases, de los textos de la página, hacen de molde; y cada paso
       tiene que cambiar la cifra, para que no se comparen dos que se han quedado atrás. Que digan lo mismo no dice que
       sea lo que es: desde Próxima, mirando algo de 12 m con «El justo», que separa 10 m, la ventana abarca cinco veces
       eso, 50 m (tecleado: con cuatro veces, las dos dirían «40 m» y nada lo vería). En un ordenador, que es donde el
       rótulo del dibujo cabe siempre */
    'la ventana del espejo, la misma en el dibujo y para quien no lo ve': t => Promise.all([['espejo&lugar=proxima', '50 m'], ['espejo&lugar=sirio&cosa=tierra', null]].map(([abre, tecleado]) => t.usa(t.MESA, { hash: abre, calma: true }, async p => {
      await asentada(t, p);
      const junto = s => String(s).replace(/\s+/g, ' ').trim(), f = await p.eval(() => ({ cv: T.f.cvVentana('§'), mas: T.f.masVentana('§') }));
      const hueco = (s, molde) => { const [a, b] = molde.split('§').map(junto), i = s.indexOf(a); if (i < 0) return null; const r = s.slice(i + a.length), j = b ? r.indexOf(b) : r.length; return j < 0 ? null : r.slice(0, j).trim(); };
      const oculto = async () => hueco(junto(await p.eval(() => document.querySelector('#lec-mas').textContent)), f.mas);
      const dibujo = async () => { const [a, b] = f.cv.split('§').map(junto), v = (await pintado(p)).map(junto).filter(q => q.startsWith(a) && q.endsWith(b)); return v.length === 1 ? hueco(v[0], f.cv) : null; };
      const alAbrir = await oculto(); await apunta(p); await repinta(p); let antes = await dibujo();
      t.exige(alAbrir && alAbrir === antes, `al abrir #${abre}, el dibujo dice que la ventana abarca «${antes}» y el texto de quien no lo ve, «${alAbrir}»`, p);
      if (tecleado) t.exige(antes === tecleado, `al abrir #${abre}, la ventana debería abarcar «${tecleado}», cinco veces los 10 m que separa «El justo», y abarca «${antes}»`, p);
      const otro = (await casillas(p)).find(q => q.id === 'trappist').i, pulsa = sel => p.eval(sel => document.querySelector(sel).click(), sel);
      for (const [como, haz] of [['al cambiar lo que se mira', () => pulsa('#cosa button[aria-pressed="false"]')], ['al volver a lo de antes', () => pulsa('#cosa button[aria-pressed="false"]')],
        ['con un espejo pequeño', () => mando(p, '#r-d', 119)], ['con uno mayor', () => mando(p, '#r-d', 300)], ['al volver a «El justo»', () => pulsa('#b-justo')], ['al cambiar lo que se mira con «El justo»', () => pulsa('#cosa button[aria-pressed="false"]')],
        ['con otro espejo y en otro lugar', async () => { await mando(p, '#r-d', 200); await mando(p, '#r-x', otro); }], ['con un enlace', () => va(t, p, 'espejo&lugar=centro&d=4.00')]]) {
        await haz(); await asentada(t, p); const o = await oculto(), d = await dibujo();
        t.exige(o && d && o === d, `${como} (abierta en #${abre}), el dibujo dice que la ventana abarca «${d}» y el texto de quien no lo ve, «${o}»`, p);
        t.exige(o !== antes, `${como} (abierta en #${abre}), la ventana sigue abarcando «${o}»: este paso de la prueba no cambia nada`, p); antes = o;
      }
    }))),

    /* La leyenda de la sala 3 dice qué es cada trazo de una barra con las palabras de los veredictos: lleno, «se notaría»;
       tenue, «llega, demasiado débil»; un contorno de trazos, «aún no ha llegado» (revisión de Muse del 29-12-2026: las
       barras seguían, tenues o de trazos, más allá de su alcance y nada decía qué eran). Va entera o no va: los tres
       textos de una misma versión, la larga o la breve, en un renglón, en su orden, sin pisarse y por debajo de todo lo
       demás; cada uno, con su muestra delante, pintada como su trazo (se miran los píxeles: llena, a medias y hueca con
       borde). En el móvil de las pruebas, en una tableta y en un ordenador tiene que estar. Y no le quita nada a las
       filas: las seis señales llevan su nombre en todos los tamaños y, donde sin la leyenda caben sus veredictos (en una
       pantalla ancha, filas de 28 px o más; se calcula con el hueco del dibujo, medido), siguen escritos: por eso en un
       móvil tumbado de 844 × 390 la leyenda no sale.
       Y el umbral de un móvil, en el paso de antes y en el de después. Allí el nombre va encima de cada barra mientras
       las filas midan 27 px, y la leyenda les quita 16 px entre las seis: sale si el hueco mide 258 px o más (27 × 6, más
       50 de la cabecera, 30 de la escala y 16 suyos). Con un píxel menos las dejaría en menos de 27, con el nombre al lado
       y sin veredicto: no sale, y las filas siguen como estaban. Los dos altos de ventana se calculan con el hueco medido
       a 375 × 548, y la prueba exige que caigan uno a cada lado: si no, es que ya no mira el umbral */
    'la leyenda de los trazos de la sala 3, entera y sin quitar rótulos': async t => {
     const UMBRAL = 258, MOVIL2 = { ancho: 375, alto: 548, dedo: true }, mira = (m, umbral) => t.usa(m, { hash: 'luz', calma: true }, async p => {
      await apunta(p); await va(t, p, 'punto&lugar=trappist'); const son = await pintado(p, '__sitios'), donde = ` a ${mide(m)}`, junto = s => String(s).replace(/\s+/g, ' ').trim();
      const x = await p.eval(() => ({ ley: ['si', 'debil', 'aun'].map(v => [T.ui['cv.' + v], T.ui['cv.' + v + '.c']]), todos: ['si', 'debil', 'aun', 'lejos'].flatMap(v => [T.ui['cv.' + v], T.ui['cv.' + v + '.c']]), nombres: SENALES.map(s => [T.senales[s.id].n, T.senales[s.id].c]),
        hueco: Math.max(60, document.querySelector('#dock').getBoundingClientRect().top - document.querySelector('.arriba').getBoundingClientRect().bottom - 16) }));
      /* el renglón de más abajo: el de la leyenda, si la hay */
      const fondo = Math.max(...son.map(q => q[2])), abajo = son.filter(q => q[2] === fondo), resto = son.filter(q => q[2] !== fondo);
      const version = [0, 1].find(k => abajo.length === 3 && x.ley.every((l, i) => junto(abajo[i][0]) === junto(l[k]))), hay = version != null;
      /* sin leyenda, el último renglón es el de la escala o, en una pantalla muy baja, el nombre de la última fila: ningún veredicto */
      t.exige(hay || !abajo.some(q => x.ley.flat().some(l => junto(l) === junto(q[0]))), `la leyenda de la sala 3 no va entera, o mezcla la versión larga con la breve,${donde}: ${abajo.map(q => q[0]).join(' | ')}`, p);
      if ([t.MOVIL, t.MESA].includes(m) || m.ancho === 768) t.exige(hay, `la leyenda de la sala 3 no sale${donde}: en el último renglón, ${abajo.map(q => q[0]).join(' | ')}`, p);
      for (const [n, c] of x.nombres) t.exige((hay ? resto : son).some(q => [n, c].map(junto).includes(junto(q[0]))), `en la sala 3,${donde}, la fila de «${n}» no lleva su nombre`, p);
      /* los veredictos de las filas: los de la leyenda no cuentan */
      const veredictos = (hay ? resto : son).filter(q => x.todos.some(l => junto(l) === junto(q[0]))).length, caben = m.ancho >= 760 && (x.hueco - 80) / x.nombres.length >= 28;
      if (caben) t.exige(veredictos === x.nombres.length, `en la sala 3,${donde}, las filas darían para escribir su veredicto (${((x.hueco - 80) / x.nombres.length).toFixed(1)} px sin la leyenda) y solo lo llevan ${veredictos} de ${x.nombres.length}${hay ? ': se lo ha quitado la leyenda' : ''}`, p);
      if (umbral) {
        const sale = umbral === 'con';
        t.exige(sale ? x.hueco >= UMBRAL && x.hueco < UMBRAL + 1 : x.hueco >= UMBRAL - 1 && x.hueco < UMBRAL, `en la sala 3,${donde}, el hueco del dibujo debería medir ${sale ? `de ${UMBRAL} a ${UMBRAL + 1}` : `de ${UMBRAL - 1} a ${UMBRAL}`} px y mide ${x.hueco.toFixed(2)}: la prueba ya no mira el umbral de la leyenda en un móvil`, p);
        t.exige(hay === sale, sale ? `en la sala 3,${donde}, la leyenda cabe sin mover el nombre de las filas (hueco de ${x.hueco.toFixed(2)} px) y no sale` : `en la sala 3,${donde}, la leyenda sale y deja las filas en menos de 27 px (hueco de ${x.hueco.toFixed(2)} px): el nombre pasa al lado de la barra`, p);
        t.exige(veredictos === x.nombres.length, `en la sala 3,${donde}, junto al umbral de la leyenda, las filas llevan ${veredictos} veredictos de ${x.nombres.length}: el nombre ya no va encima de la barra`, p);
      }
      if (!hay) return x.hueco;
      t.exige(abajo.every((q, i) => !i || q[1] > abajo[i - 1][1] + abajo[i - 1][3] + 19) && abajo[0][1] >= 19 && resto.every(q => q[2] < fondo - 11), `la leyenda de la sala 3 se pisa, o pisa lo de encima,${donde}: ${abajo.map(q => `${q[0]} en ${Math.round(q[1])}`).join(' | ')}`, p);
      /* las muestras: 14 px de ancho y 8 de alto, 5 px antes de cada texto y centradas 3,5 px sobre su línea de base. El
         lienzo es transparente donde no hay nada pintado: se mira cuánto tapa cada píxel (de 0 a 255) */
      const px = await p.eval((abajo, fondo) => { const c = document.querySelector('#scene'), g = c.getContext('2d'), k = c.width / c.clientWidth, tapa = (x, y) => g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data[3];
        return abajo.map(q => { const x0 = q[1] - 19, yc = fondo - 3.5; let borde = 0; for (let x = x0; x <= x0 + 14; x += .5) borde = Math.max(borde, tapa(x, yc - 3.5)); return { centro: tapa(x0 + 7, yc), borde, fuera: tapa(x0 - 3, yc) }; }); }, abajo, fondo);
      t.exige(px[0].centro > 200 && px[1].centro > 40 && px[1].centro < 130 && px[2].centro < 10 && px[2].borde > 100 && px.every(q => q.fuera < 10), `las muestras de la leyenda de la sala 3 no son un trazo lleno, uno tenue y un contorno de trazos,${donde}: ${JSON.stringify(px)}`, p);
      return x.hueco;
     });
     const tam = [...TAMANOS(t), { ancho: 844, alto: 390, dedo: true }, { ancho: 1280, alto: 600, dedo: false }], huecos = await Promise.all(tam.map(m => mira(m)));
     const con = MOVIL2.alto - Math.floor(huecos[tam.findIndex(m => m.ancho === MOVIL2.ancho && m.alto === MOVIL2.alto)] - UMBRAL);
     await Promise.all([[con, 'con'], [con - 1, 'sin']].map(([alto, umbral]) => mira({ ancho: MOVIL2.ancho, alto, dedo: true }, umbral)));
    },

    /* «Hoy» es el día en que se abre la página, y solo se nota donde la luz tarda poco: a Próxima llega la Tierra de un día
       concreto, que cambia con el día de la visita. La primera escena, en cambio, no depende del día (lo mira `entrada`) */
    'la fecha de Próxima es de un día y cambia con el día de la visita': t => Promise.all([['2026-12-24T09:00:00Z', 2022, 8], ['2027-01-30T14:47:00Z', 2022, 10]].map(([dia, ano, mes]) => t.usa(t.MESA, { hash: 'luz&lugar=proxima', calma: true, dia }, async p => {
      await asentada(t, p); const l = await lee(p), nombre = await p.eval(m => T.meses[m], mes);
      t.exige(l.titular.includes(nombre) && l.titular.includes(String(ano)) && /±/.test(l.titular), `abierta el ${dia.slice(0, 10)}, a Próxima no llega la Tierra de ${nombre} de ${ano} con su margen: «${l.titular}»`, p);
    }))),

    /* Seguir la luz de un suceso, que es a lo que lleva su ficha de «Hace cuánto»: la regla va a la casilla de por dónde va hoy
       esa luz y la dirección lo sigue diciendo. El dibujo escribe su nombre en negrita, una vez, aunque solo le quede una fila
       de rótulos. La lectura lo nombra con su frase entera o, donde no cabe, con la corta: con una de las dos, nunca con las
       dos ni a medias; si no cabe ninguna, la larga queda entera para quien no ve el dibujo, y si la corta está a la vista,
       allí no se repite. La corta solo va donde la larga no cabe: se prueba poniendo la larga en su sitio. El nacimiento del
       sistema solar es el borde: en su casilla no ha llegado nada, y por dónde va esa
       luz lo dice la frase de siempre. Entre todos los tamaños tiene que salir alguna vez la larga y alguna la corta: si no,
       esta prueba ya no mira lo que dice. */
    'seguir la luz de un suceso: su nombre, a la vista': async t => {
      const cuenta = { larga: 0, corta: 0, oculta: 0 };
      await Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'luz&suceso=luna69', calma: true, dia: DIA }, async p => {
        const donde = ' a ' + mide(m); await apunta(p); await asentada(t, p);
        const M = await moldes(p), sucesos = await p.eval(ids => ids.map(id => HITOS.lista.find(e => e.id === id)).filter(Boolean).map(e => [e.id, e.n]), SEGUIDOS);
        t.exige(sucesos.length === SEGUIDOS.length, 'la exposición ya no enseña alguno de los sucesos de esta prueba: ' + SEGUIDOS.filter(id => !sucesos.some(q => q[0] === id)).join(', '), p);
        for (const [id, n] of sucesos) {
          await va(t, p, 'luz&suceso=' + id); const r = await suyo(p), rot = await rotulo(p, n), V = junto(r.vista), O = junto(r.oculto), que = `siguiendo «${n}»${donde}, `;
          t.exige(r.hash === '#luz&suceso=' + id, que + 'la dirección queda en ' + r.hash, p);
          t.exige(rot.veces === 1 && rot.negrita === 1, que + `el dibujo escribe su nombre ${rot.veces} veces, ${rot.negrita} en negrita`, p);
          const ve = nombrado(M, n, V), oculto = nombrado(M, n, O);
          if (id === 'sol') { t.exige(!ve.length && !oculto.length && expresion(M.sol).test(V + ' ' + O), que + 'que es el borde, no se lee por dónde va esa luz con la frase de siempre: «' + V.slice(0, 200) + '»', p); continue; }
          t.exige(ve.length <= 1, que + 'la lectura lo nombra con más de una frase: «' + V.slice(0, 260) + '»', p);
          if (ve.length) {
            cuenta[ve[0][1] ? 'corta' : 'larga']++; t.exige(!oculto.length, que + 'lo que ya se lee se repite para quien no ve el dibujo: «' + O.slice(0, 200) + '»', p);
            if (ve[0][1] && (ve[0][0] === 'pasa' || ve[0][0] === 'dentro')) { const c = await cabria(p, n, ve[0][0]); t.exige(c === 'no cabe', que + (c === 'cabe' ? 'se lee la versión corta de su frase y la larga cabía entera en su sitio' : 'no se encuentra en la lectura la versión corta que se lee') + ': «' + V.slice(0, 260) + '»', p); }
          }
          else { cuenta.oculta++; t.exige(oculto.length === 1 && oculto[0][1] === 0, que + 'no se lee su frase, y para quien no ve el dibujo no está la larga, entera y sola: «' + V.slice(0, 160) + '» · «' + O.slice(0, 200) + '»', p); }
        }
      })));
      t.exige(cuenta.larga >= 6 && cuenta.corta >= 2, 'entre todos los tamaños, la frase del suceso seguido sale ' + cuenta.larga + ' veces entera, ' + cuenta.corta + ' en su versión corta y ' + cuenta.oculta + ' solo para quien no ve el dibujo: tienen que salir las dos primeras');
    },

    /* Un día en que la luz de un suceso anda por la casilla de un lugar sin haber entrado en su margen, o habiendo salido ya de
       él, se dice así, y no que pasa por allí. Son los días que calcula mirada-check.js: la primera imagen de un agujero negro
       (abril de 2019) y Sirio, a 8,6 años luz; aquí, en la página de verdad, uno de cada. */
    'la luz de un suceso que aún no ha llegado al lugar, o que ya ha pasado': t => Promise.all([['2027-10-15T12:00:00Z', ['aun', 'aunNo']], ['2028-01-19T12:00:00Z', ['ya']]].flatMap(([dia, casos]) => [t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'luz&suceso=agujero', calma: true, dia }, async p => {
      await apunta(p); await asentada(t, p); const M = await moldes(p), n = await p.eval(() => HITOS.lista.find(e => e.id === 'agujero').n), sirio = await p.eval(() => ({ casilla: MIRADA.casilla(Math.log10(MIRADA.lugar(LUGARES.find(g => g.id === 'sirio'), MIRADA.anoDecimal(Date.now()), COSMOS).d), REGLA), n: T.lugares.sirio.n }));
      const r = await suyo(p), rot = await rotulo(p, n), todo = junto(r.vista + ' ' + r.oculto), hay = nombrado(M, n, todo), que = `abierta el ${dia.slice(0, 10)} siguiendo «${n}» a ${mide(m)}, `;
      t.exige(r.hash === '#luz&suceso=agujero' && r.casilla === sirio.casilla, que + `la regla no está en la casilla de ${sirio.n} o la dirección no lo dice: casilla ${r.casilla}, ${r.hash}`, p);
      t.exige(hay.length === 1 && casos.includes(hay[0][0]), que + `se esperaba que su luz ${casos[0] === 'ya' ? 'hubiera pasado ya' : 'no hubiera llegado'} y se lee «${todo.slice(0, 300)}»`, p);
      t.exige(rot.veces === 1 && rot.negrita === 1, que + `el dibujo escribe su nombre ${rot.veces} veces, ${rot.negrita} en negrita`, p);
    })))),

    /* Se deja de seguir un suceso al mover la regla, aunque se vuelva a su casilla. Mientras se sigue, las otras salas dicen la
       casilla en su dirección y al volver a la primera se sigue siguiendo, también tras recargar; el recorrido lo aparta y,
       al cerrarlo, lo devuelve. Un suceso que la exposición no enseña (el Big Bang, de antes del sistema solar) no cuenta, y
       la dirección se corrige. */
    'un suceso se deja de seguir al mover la regla, y lo guardan las salas y el recorrido': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'luz&suceso=luna69', calma: true, dia: DIA }, async p => {
      const donde = ' a ' + mide(m), SIGUE = '#luz&suceso=luna69'; await apunta(p); await asentada(t, p);
      const n = await p.eval(() => HITOS.lista.find(e => e.id === 'luna69').n), mira = async () => ({ ...(await suyo(p)), ...(await rotulo(p, n)) });
      const flecha = async k => { await p.eval(() => document.querySelector('#r-x').focus()); await p.tecla(k); await asentada(t, p); return mira(); };
      const al = await mira(); t.exige(al.hash === SIGUE && al.negrita === 1, 'al llegar por el enlace no se sigue el suceso' + donde + ': ' + al.hash + ', ' + al.negrita + ' rótulos en negrita', p);
      /* las otras salas: la casilla, y de vuelta, el suceso */
      for (const sala of ['espejo', 'punto']) { await t.pulsa(p, '#t-' + sala); await asentada(t, p); const r = await suyo(p); t.exige(new RegExp('^#' + sala + '&x=-?\\d+\\.\\d\\d$').test(r.hash) && r.casilla === al.casilla, `en la sala «${sala}» la dirección no dice la casilla de la luz que se sigue${donde}: ${r.hash}`, p); }
      await t.pulsa(p, '#t-luz'); await asentada(t, p); const vuelta = await mira(); t.exige(vuelta.hash === SIGUE && vuelta.negrita === 1 && vuelta.vista === al.vista, 'al volver a la primera sala ya no se sigue el suceso' + donde + ': ' + vuelta.hash, p);
      await p.recarga(); await apunta(p); await asentada(t, p); const otra = await mira(); t.exige(otra.hash === SIGUE && otra.negrita === 1 && otra.vista === al.vista, 'al recargar ya no se sigue el suceso' + donde + ': ' + otra.hash, p);
      /* el recorrido: lo aparta mientras dura y lo devuelve al cerrarlo. Se mira con el fin de los dinosaurios, cuya luz anda por la
         casilla del cúmulo de Fornax, que es la quinta parada: allí su nombre se escribe, y no en negrita, porque no se sigue */
      { await va(t, p, 'luz&suceso=kpg'); const kpg = await p.eval(() => HITOS.lista.find(e => e.id === 'kpg').n), ve = async () => ({ ...(await suyo(p)), ...(await rotulo(p, kpg)) }), antes = await ve();
        t.exige(antes.hash === '#luz&suceso=kpg' && antes.negrita === 1, 'no se sigue el fin de los dinosaurios' + donde + ': ' + antes.hash, p);
        await t.pulsa(p, '#b-tour'); await asentada(t, p); const una = await ve(); t.exige(una.casilla !== antes.casilla && una.negrita === 0, 'la primera parada del recorrido no lleva la regla a otro sitio' + donde, p);
        for (let k = 0; k < 4; k++) { await t.pulsa(p, '#c-next'); await asentada(t, p); }
        const quinta = await ve(); t.exige(quinta.casilla === antes.casilla && quinta.veces === 1 && quinta.negrita === 0, `en la parada de Fornax, el suceso que se seguía antes del recorrido se sigue siguiendo, o su nombre no se escribe${donde}: casilla ${quinta.casilla}, ${quinta.veces} rótulos, ${quinta.negrita} en negrita`, p);
        await t.pulsa(p, '#c-close'); await asentada(t, p); const tras = await ve(); t.exige(tras.hash === '#luz&suceso=kpg' && tras.negrita === 1 && tras.vista === antes.vista, 'al cerrar el recorrido no vuelve el suceso que se seguía' + donde + ': ' + tras.hash, p);
        await va(t, p, 'luz&suceso=luna69'); }
      /* un paso de la regla, y otro de vuelta: la misma casilla, ya sin seguirlo */
      const paso = await flecha('ArrowRight'); t.exige(/^#luz&x=-?\d+\.\d\d$/.test(paso.hash) && paso.casilla === al.casilla + 1 && paso.negrita === 0, 'al mover la regla se sigue siguiendo el suceso' + donde + ': ' + paso.hash + ', ' + paso.negrita + ' rótulos en negrita', p);
      const atras = await flecha('ArrowLeft'); t.exige(/^#luz&x=-?\d+\.\d\d$/.test(atras.hash) && atras.casilla === al.casilla && atras.negrita === 0 && atras.veces === 1, 'de vuelta en su casilla, el suceso se sigue otra vez sin que nadie lo pida, o su nombre ya no se escribe' + donde + ': ' + atras.hash + ', ' + atras.veces + ' rótulos, ' + atras.negrita + ' en negrita', p);
      /* lo que no vale: no se sigue nada, y la dirección queda en la escena de partida */
      for (const id of ['bigbang', 'constructor', 'Luna69']) { await va(t, p, 'luz&suceso=' + id); const r = await mira(); t.exige(r.hash === '#luz' && r.negrita === 0, `con #luz&suceso=${id}, que no vale, la dirección queda en ${r.hash}${donde}`, p); await va(t, p, 'luz&suceso=luna69'); }
    }))),
  },
};
