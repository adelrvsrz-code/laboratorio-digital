/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Sin moverte del sofá». El formato, en su FICHA.
   Uso: node base/base-pruebas.js sofa */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
/* los tamaños en que se mira el dibujo: el móvil de las pruebas, uno pequeño de pie y tumbado, el más estrecho, una tableta
   de pie y un ordenador */
const TAMANOS = t => [t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 768, alto: 1024, dedo: true }, t.MESA];
const mide = m => `${m.ancho} × ${m.alto}`;
const limpia = s => String(s).replace(/\s+/g, ' ').trim();
/* las cinco referencias, en su orden; en cuáles cuenta la fecha, y cuántas flechas lleva cada una */
const REFS = ['suelo', 'eje', 'sol', 'galaxia', 'fondo'], FECHA = { sol: true, galaxia: true, fondo: true }, CUANTAS = { suelo: 0, eje: 1, sol: 2, galaxia: 3, fondo: 4 };
/* Apunta lo que el dibujo escribe: cada vez que el lienzo se borra, la lista empieza de nuevo, así que al leerla tiene lo
   del último fotograma. */
const apunta = p => p.eval(() => {
  if (window.__escrito) return; const c = CanvasRenderingContext2D.prototype, { fillText, clearRect } = c; window.__escrito = [];
  c.clearRect = function (...a) { if (this.canvas.id === 'scene') window.__escrito = []; return clearRect.apply(this, a); };
  c.fillText = function (s, ...a) { if (this.canvas.id === 'scene' && String(s).trim() && this.globalAlpha > .05) window.__escrito.push(String(s)); return fillText.call(this, s, ...a); };
  dispatchEvent(new Event('resize'));      /* a quien pide menos movimiento el lienzo no se le repinta solo: sin esto, la primera lectura saldría vacía */
});
const ir = (p, hash) => p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash);
/* otra escena con la página abierta, y lo que el dibujo escribe en ella */
const escrito = async (t, p, hash) => {
  if (hash !== null) await ir(p, hash);
  await asentada(t, p); return p.eval(() => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window.__escrito.slice())))));
};
/* lo mismo sin esperar a que se escriba la dirección: para lo que no la mira */
const pintado = async (t, p, hash) => { if (hash) await ir(p, hash); await t.quieto(p, 160, 4000); return p.eval(() => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window.__escrito.slice()))))); };
/* un mando deslizante a un valor, como lo deja el dedo: con su aviso de cambio */
const mando = (p, sel, v) => p.eval((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
const elige = (p, id) => p.eval(id => { const e = document.querySelector('#s-lugar'); e.value = id; e.dispatchEvent(new Event('change', { bubbles: true })); }, id);
/* Lo que la página dice de la escena en que está */
const lee = p => p.eval(() => {
  const M = window.__mira, limpia = s => String(s).replace(/\s+/g, ' ').trim(), caja = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  return { hash: location.hash, dia: +M.q('#r-dia').value, v: +M.q('#r-v').value, lectura: limpia(M.q('#lectura').innerText), titular: limpia(M.q('#lec-t').innerText), mas: limpia(M.q('#lec-mas').textContent),
    fecha: limpia(M.q('#o-dia').innerText), oyeDia: limpia(M.q('#r-dia').getAttribute('aria-valuetext') || ''), vuelta: limpia(M.q('#o-v').innerText), oyeV: limpia(M.q('#r-v').getAttribute('aria-valuetext') || ''),
    lugar: M.q('#s-lugar').value, sinFecha: M.apagado(M.q('#r-dia')), niveles: Object.values(T.nivel), techo: Math.round(M.q('#dock').getBoundingClientRect().top),
    cDia: caja(M.q('#r-dia')), cV: caja(M.q('#r-v')), cLugar: caja(M.q('#lugar')), veLugar: M.seVe(M.q('#lugar')), veDias: M.seVe(M.q('#dias')) };
});
const flecha = async (t, p, sel, k) => { if (sel) await p.eval(sel => document.querySelector(sel).focus(), sel); else await p.eval(() => { if (document.activeElement) document.activeElement.blur(); }); await p.tecla(k); await asentada(t, p); return lee(p); };

module.exports = {
  salas: { flechas: { dedo: 'arrastre', raton: 'arrastre' }, noto: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { flechas: 302, noto: 309 },
  enlaces: {
    'flechas&dia=348': ['Respecto al fondo de microondas: unos 400 km/s (cálculo)', 'tú vas de 341 en junio a 400 km/s en diciembre', 'unos 214 en contra y unos 125 de través'],
    'flechas&dia=164': 'Respecto al fondo de microondas: unos 341 km/s (cálculo)',
    'flechas&r=suelo': 'Respecto al suelo: 0 km/h (exacto)',
    'flechas&r=eje': 'Respecto al eje de la Tierra: 1 277 km/h en Madrid (cálculo)',
    'flechas&r=eje&lugar=ecuador': 'Respecto al eje de la Tierra: 1 674 km/h en el ecuador (cálculo)',
    'flechas&r=eje&lugar=polo': 'Respecto al eje de la Tierra: 0 km/h en un polo (cálculo)',
    'flechas&r=sol&dia=4': ['Respecto al Sol: 30,3 km/s (cálculo)', 'de media, 29,78 (referencia)'],
    'flechas&r=galaxia&dia=153': ['Respecto al centro de la galaxia: 263 km/s, con un margen de 4 (cálculo)', 'El Sol gira con la galaxia a 247 km/s, con un margen de 4 (medida)'],
    'noto': 'El giro te quita el 0,20 % del peso en Madrid (cálculo)',
    'noto&v=120': 'Con una vuelta cada 2 h, el giro te quitaría el 29 % del peso en Madrid (modelo)',
    'noto&v=84&lugar=ecuador': 'Con una vuelta cada 1 h 24 min, en el ecuador no pesarías nada (modelo)',
  },
  vuelve: true,
  hoy: true,
  propias: {
    /* Todas las referencias, en los lugares extremos y en los dos extremos del año, y la segunda sala con cada vuelta: nada da
       error (tampoco donde no queda ninguna flecha que dibujar: el suelo, y el eje visto desde un polo), la dirección es la que
       se pidió y la cifra grande del dibujo es la del titular */
    'ninguna escena da error, y el dibujo da la cifra del titular': t => Promise.all([t.MOVIL, { ancho: 640, alto: 331, dedo: true }, t.MESA].map(m => t.usa(m, { hash: 'noto', calma: true }, async p => {
      await apunta(p); const donde = ' a ' + mide(m), todos = await p.eval(() => [...document.querySelectorAll('#s-lugar option')].map(o => o.value));
      t.exige(todos.length === 31 && todos.includes('polo') && todos.includes('ecuador') && todos.includes('madrid'), 'la lista de lugares no trae los 29 de «La misma Luna», el ecuador y un polo' + donde + ': ' + todos.length, p);
      const lugares = [...new Set(['madrid', 'ecuador', 'polo', todos[0], todos[28]])];
      for (const r of REFS) for (const l of lugares) for (const d of FECHA[r] ? [1, 365] : [null]) {
        const hash = 'flechas' + (r === 'fondo' ? '' : '&r=' + r) + (d ? '&dia=' + d : '') + (l === 'madrid' ? '' : '&lugar=' + l), son = await pintado(t, p, hash), e = await lee(p), aqui = ` en #${hash}` + donde;
        t.exige(!p.errores.length, 'da un error' + aqui + ': ' + p.errores.slice(0, 2).join(' | '), p); t.exige(e.hash === '#' + hash, 'la dirección no es la que se pidió' + aqui + ': ' + e.hash, p);
        t.exige(son.length >= 4 && /\d/.test(son[1]) && limpia(e.titular).includes(limpia(son[1])), `la cifra grande del dibujo, «${son[1]}», no está en el titular, «${e.titular}»` + aqui, p);
        /* una lupa que no llega a doblar el tamaño no ayuda: no se pone */
        for (const x of son) { const m = /×\s?([\d.,]+)$/.exec(x); if (m) t.exige(+m[1].replace(',', '.') >= 2, `la lupa aumenta menos del doble («${x}»)` + aqui, p); }
        const flechas = son.slice(3).filter(x => /km\/[sh]/.test(x)), deben = l === 'polo' ? { suelo: 0, eje: 0, sol: 1, galaxia: 2, fondo: 3 }[r] : CUANTAS[r];
        t.exige(flechas.length === deben, `el dibujo da la cifra de ${flechas.length} flechas y no de ${deben}` + aqui + ': ' + son.join(' | '), p);
      }
      for (let k = 0; k <= 14; k++) for (const l of ['madrid', 'ecuador', 'polo']) {
        await ir(p, 'noto' + (l === 'madrid' ? '' : '&lugar=' + l)); await mando(p, '#r-v', k); const son = await pintado(t, p), e = await lee(p), aqui = ` con la vuelta en la casilla ${k}, en ${l}` + donde;
        t.exige(!p.errores.length, 'da un error' + aqui + ': ' + p.errores.slice(0, 2).join(' | '), p); t.exige(e.vuelta === e.oyeV && e.vuelta.length > 2, 'la vuelta no se lee como se oye' + aqui + `: «${e.vuelta}» y «${e.oyeV}»`, p);
        t.exige(son.filter(x => e.niveles.some(n => x.endsWith('(' + n + ')'))).length === 4, 'el dibujo no da las cuatro filas con su nivel' + aqui + ': ' + son.join(' | '), p);
        /* un porcentaje no dice lo que no es: «100 %» solo donde se flota, y «0 %» solo en un polo */
        for (const x of [e.lectura, e.mas, ...son]) {
          t.exige(!/(^|[^\d.,])100\s?%/.test(x) || l === 'ecuador' && k === 14, `dice «100 %» sin haber llegado` + aqui + ': ' + x, p);
          t.exige(!/(^|[^\d.,])0(?:[.,]0+)?\s?%/.test(x) || l === 'polo', 'dice «0 %» quedando algo' + aqui + ': ' + x, p);
        }
      }
    }))),

    /* Cada cifra lleva su nivel al lado, también en el dibujo y en cada tamaño: la grande (con «unos» o con su margen donde los
       lleva), la de cada flecha y la de cada fila de la segunda sala, que en el móvil más estrecho se escribe en dos renglones */
    'la certeza, junto a la cifra del dibujo': t => Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'noto&v=90', calma: true }, async p => {
      await apunta(p);
      for (const [hash, nivel, margen, flechas] of [['flechas&r=suelo', 'mat', '', 0], ['flechas&r=eje', 'calc', '', 1], ['flechas&r=eje&lugar=ecuador', 'calc', '', 1], ['flechas&r=sol&dia=4', 'calc', '', 2], ['flechas&r=galaxia&dia=153', 'calc', '4', 3], ['flechas&dia=348', 'calc', '', 4], ['flechas&dia=164', 'calc', '', 4]]) {
        const son = await escrito(t, p, hash), e = await lee(p), donde = `a ${mide(m)}, en #${hash}`, palabra = await p.eval(z => T.nivel[z], nivel);
        t.exige((son[2] || '').includes(palabra), `el dibujo no escribe el nivel «${palabra}» junto a su cifra grande ` + donde + ': ' + son.join(' | '), p);
        t.exige(e.titular.includes('(' + palabra + ')'), `el titular no da el nivel «${palabra}» ` + donde + ': ' + e.titular, p);
        if (margen) t.exige(new RegExp('(^|\\D)' + margen + '(\\D|$)').test(son[2]) && new RegExp('\\D' + margen + '\\s*\\(').test(e.titular), 'la cifra grande no lleva su margen en el dibujo o en el titular ' + donde + `: «${son[2]}», «${e.titular}»`, p);
        if (/^flechas(&dia=\d+)?$/.test(hash)) t.exige(/^\D+\s\d/.test(son[1]) && limpia(e.titular).includes(limpia(son[1])), 'la cifra respecto al fondo no dice «unos» en el dibujo ' + donde + ': ' + son[1], p);
        /* y una lupa que no llega a doblar el tamaño no ayuda: no se pone (a 375 × 548, con el fondo, saldría de ×1,7) */
        for (const x of son) { const m = /×\s?([\d.,]+)$/.exec(x); if (m) t.exige(+m[1].replace(',', '.') >= 2, `la lupa aumenta menos del doble («${x}») ` + donde, p); }
        const con = son.slice(3).filter(x => /km\/[sh]/.test(x));
        t.exige(con.length === flechas && con.every(x => e.niveles.some(n => x.endsWith('(' + n + ')'))), `las ${flechas} flechas no llevan todas su cifra con su nivel ` + donde + ': ' + son.join(' | '), p);
        if (flechas > 2) t.exige(con.filter(x => /\D4\s\(/.test(x)).length === flechas - 2, 'las flechas del Sol y de la galaxia no llevan su margen en el dibujo ' + donde + ': ' + con.join(' | '), p);
      }
      for (const [hash, primero] of [['noto', 'calc'], ['noto&v=120', 'mod'], ['noto&v=84&lugar=ecuador', 'mod'], ['noto&lugar=polo', 'calc']]) {
        const son = await escrito(t, p, hash), e = await lee(p), donde = `a ${mide(m)}, en #${hash}`, [uno, med] = await p.eval(z => [T.nivel[z], T.nivel.med], primero), filas = son.filter(x => e.niveles.some(n => x.endsWith('(' + n + ')')));
        t.exige(filas.length === 4 && filas[0].endsWith('(' + uno + ')') && filas[3].endsWith('(' + med + ')'), 'las cuatro filas no llevan su cifra con su nivel ' + donde + ': ' + son.join(' | '), p);
        t.exige(e.titular.includes('(' + uno + ')'), `el titular no da el nivel «${uno}» ` + donde + ': ' + e.titular, p);
        t.exige(e.mas.includes('(' + med + ')') || e.lectura.includes('(' + med + ')'), 'la lectura no dice que el tirón de la galaxia es una medida ' + donde, p);
      }
    }))),

    /* Un umbral se mira en el paso de antes y en el de después. En el ecuador se deja de pesar con una vuelta de 1 h 24 min,
       que es la última casilla y da el valor justo: en la de antes aún queda peso, y en Madrid o en un polo, con esa misma
       vuelta, no se flota. Con las flechas del mando */
    'sin peso: la casilla de antes y la justa': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'noto', calma: true }, async p => {
      await apunta(p); const donde = ' a ' + mide(m), marcado = () => p.eval(() => window.__mira.qq('#vueltas .chipb').filter(e => e.getAttribute('aria-pressed') === 'true').map(e => e.dataset.v).join());
      let son = await escrito(t, p, 'noto&v=90&lugar=ecuador'), e = await lee(p);
      t.exige(/88\s?%/.test(e.titular) && son.some(x => /88\s?%/.test(x)) && await marcado() === '', 'con una vuelta de hora y media, en el ecuador no se pierde el 88 % del peso' + donde + ': ' + e.titular, p);
      e = await flecha(t, p, '#r-v', 'ArrowRight'); son = await escrito(t, p, null);
      t.exige(e.hash === '#noto&v=84&lugar=ecuador' && !/%/.test(e.titular) && son.some(x => /(^|\D)100\s?%/.test(x)) && await marcado() === 'sinpeso', 'un paso más no lleva a la casilla en que no se pesa' + donde + `: ${e.hash}, «${e.titular}»`, p);
      e = await flecha(t, p, '#r-v', 'ArrowRight'); t.exige(e.hash === '#noto&v=84&lugar=ecuador', 'hay una casilla más allá de la de no pesar' + donde + ': ' + e.hash, p);
      e = await flecha(t, p, '#r-v', 'ArrowLeft'); t.exige(e.hash === '#noto&v=90&lugar=ecuador' && /88\s?%/.test(e.titular), 'la flecha de vuelta no deja la casilla de antes' + donde + ': ' + e.hash, p);
      son = await escrito(t, p, 'noto&v=84'); e = await lee(p); t.exige(/58\s?%/.test(e.titular) && son.some(x => /58\s?%/.test(x)), 'con la vuelta de no pesar en el ecuador, en Madrid no se pierde el 58 %' + donde + ': ' + e.titular, p);
      son = await escrito(t, p, 'noto&v=84&lugar=polo'); e = await lee(p); t.exige(!/[1-9]\d*\s?%/.test(e.titular) && son.some(x => /(^|\D)0\s?%/.test(x)), 'en un polo, el giro quita peso' + donde + ': ' + e.titular, p);
      /* los tres ejemplos llevan a su casilla y se marcan solo en ella */
      for (const [id, hash] of [['dos', '#noto&v=120&lugar=polo'], ['sinpeso', '#noto&v=84&lugar=polo'], ['real', '#noto&lugar=polo']]) {
        await p.eval(id => window.__mira.q(`#vueltas [data-v="${id}"]`).click(), id); await asentada(t, p); e = await lee(p);
        t.exige(e.hash === hash && await marcado() === id, `el ejemplo ${id} no lleva a su casilla o no queda marcado` + donde + ': ' + e.hash, p);
      }
    }))),

    /* La fecha: los dos extremos del año (el mando no da la vuelta), los días en que se va más deprisa y más despacio respecto a
       cada referencia (tecleados aquí: 4 de enero y 5 de julio con el Sol, 2 de junio y 4 de diciembre con la galaxia, 14 de
       diciembre y 13 de junio con el fondo), que se marcan solo en su día, y «Hoy». Con el suelo o el eje, la fecha se apaga y
       dice por qué. Y otro día, la página se abre en ese día y su dirección no lo lleva */
    'la fecha: los extremos, los días señalados y hoy': t => Promise.all([
      ...[t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'flechas&dia=365', calma: true }, async p => {
        await asentada(t, p); const donde = ' a ' + mide(m), marcado = () => p.eval(() => window.__mira.qq('#dias .chipb').filter(e => e.getAttribute('aria-pressed') === 'true').map(e => e.dataset.v).join());
        const boton = async id => { await p.eval(id => window.__mira.q(`#dias [data-v="${id}"]`).click(), id); await asentada(t, p); return lee(p); };
        let e = await lee(p); t.exige(e.dia === 365 && /31/.test(e.fecha) && e.fecha === e.oyeDia, 'el último día no es el 31 de diciembre, o no se lee como se oye' + donde + `: «${e.fecha}», «${e.oyeDia}»`, p);
        e = await flecha(t, p, '#r-dia', 'ArrowRight'); t.exige(e.hash === '#flechas&dia=365', 'tras el 31 de diciembre hay otro día' + donde + ': ' + e.hash, p);
        await ir(p, 'flechas&dia=1'); e = await flecha(t, p, '#r-dia', 'ArrowLeft'); t.exige(e.hash === '#flechas&dia=1' && /(^|\D)1(\D|$)/.test(e.fecha) && !/31/.test(e.fecha), 'antes del 1 de enero hay otro día' + donde + `: ${e.hash}, «${e.fecha}»`, p);
        await ir(p, 'flechas&dia=59'); e = await flecha(t, p, '#r-dia', 'ArrowRight'); t.exige(e.hash === '#flechas&dia=60' && /(^|\D)1(\D|$)/.test(e.fecha), 'tras el 28 de febrero no viene el 1 de marzo' + donde + `: «${e.fecha}»`, p);
        for (const [r, max, min] of [['sol', 4, 186], ['galaxia', 153, 338], ['fondo', 348, 164]]) {
          const de = 'flechas' + (r === 'fondo' ? '' : '&r=' + r); await ir(p, de + '&dia=200'); await asentada(t, p);
          e = await boton('max'); t.exige(e.hash === `#${de}&dia=${max}` && await marcado() === 'max', `«la más rápida» respecto a ${r} no lleva al día ${max}` + donde + ': ' + e.hash, p);
          e = await flecha(t, p, '#r-dia', 'ArrowRight'); t.exige(e.dia === max + 1 && await marcado() === '', `un día después del más rápido respecto a ${r}, sigue marcado` + donde, p);
          e = await boton('min'); t.exige(e.hash === `#${de}&dia=${min}` && await marcado() === 'min', `«la más lenta» respecto a ${r} no lleva al día ${min}` + donde + ': ' + e.hash, p);
          e = await flecha(t, p, '#r-dia', 'ArrowLeft'); t.exige(e.dia === min - 1 && await marcado() === '', `un día antes del más lento respecto a ${r}, sigue marcado` + donde, p);
          e = await boton('hoy'); t.exige(e.hash === '#' + de && e.dia === 358 && await marcado() === 'hoy', `«Hoy» respecto a ${r} no lleva al 24 de diciembre, o la dirección lleva el día` + donde + ': ' + e.hash, p);
        }
        for (const r of ['suelo', 'eje']) {
          await ir(p, `flechas&r=${r}&dia=200`); await asentada(t, p); e = await lee(p);
          const no = await p.eval(() => { const M = window.__mira, d = M.q('#r-dia'), n = M.q('#' + d.getAttribute('aria-describedby')); return { apagados: [d, ...M.qq('#dias .chipb')].every(x => x.disabled), titulo: d.title, nota: n ? n.textContent.trim() : '' }; });
          t.exige(e.sinFecha && no.apagados && no.titulo.length > 20 && no.nota === no.titulo, `respecto a ${r}, la fecha no se apaga o no dice por qué` + donde + ': ' + JSON.stringify(no), p);
        }
      })),
      t.usa(t.MESA, { calma: true, dia: '2027-01-30T14:47:00Z' }, async p => {
        await asentada(t, p); let e = await lee(p); t.exige(/^(#flechas)?$/.test(e.hash) && e.dia === 30 && /30/.test(e.fecha), `un 30 de enero, la página no se abre en ese día: ${e.hash}, «${e.fecha}»`, p);
        await ir(p, 'flechas&dia=358'); await asentada(t, p); e = await lee(p); t.exige(e.hash === '#flechas&dia=358' && e.dia === 358, 'un 30 de enero, el enlace al 24 de diciembre no lo conserva: ' + e.hash, p);
      }),
    ]),

    /* La lectura tiene el alto fijo y lo que cambia junto a un mando ocupa siempre lo mismo: si no, el dibujo encogería o el
       mando cambiaría de ancho bajo el dedo. Y la escala del dibujo no depende de la fecha: la lupa aumenta lo mismo todo el año */
    'el dibujo y los mandos no cambian de tamaño': t => Promise.all([...TAMANOS(t), { ancho: 390, alto: 600, dedo: true }, { ancho: 1024, alto: 700, dedo: false }].map(m => t.usa(m, { hash: 'flechas', calma: true }, async p => {
      await apunta(p); const donde = ' a ' + mide(m), ahora = async () => { await t.quieto(p, 160, 4000); return lee(p); }, igual = (a, b) => a.join() === b.join(), lupa = son => son.find(x => /×\s?\d/.test(x)) || '';
      const todos = await p.eval(() => { const l = [...document.querySelectorAll('#s-lugar option')], largo = l.reduce((a, b) => b.textContent.length > a.textContent.length ? b : a), corto = l.reduce((a, b) => b.textContent.length < a.textContent.length ? b : a); return [...new Set([largo.value, corto.value, 'polo', 'ecuador', l[0].value, l[9].value, l[19].value])]; });      /* el nombre más largo y el más corto, los dos añadidos y unos cuantos más */
      let techo = null;
      for (const r of ['fondo', 'galaxia', 'sol', 'eje', 'suelo']) {
        await p.eval(r => window.__mira.q(`#refs [data-v="${r}"]`).click(), r); const de = await ahora(), l0 = lupa(await pintado(t, p));
        if (techo === null) techo = de.techo; t.exige(de.techo === techo, `al pasar a ${r}, los mandos empiezan en ${de.techo} px y no en ${techo}: la referencia se elige con un botón que se movería bajo el dedo` + donde, p);
        if (FECHA[r]) for (const d of [1, 100, 164, 250, 348, 365]) {
          await mando(p, '#r-dia', d); const es = await ahora(), l = lupa(await pintado(t, p));
          t.exige(es.techo === de.techo && igual(es.cDia, de.cDia), `respecto a ${r}, con el día ${d}, los mandos cambian de sitio o de ancho` + donde + `: ${es.techo} y ${de.techo}; ${es.cDia} y ${de.cDia}`, p);
          t.exige(l === l0, `respecto a ${r}, la lupa pasa de «${l0}» a «${l}» con el día ${d}` + donde, p);
        }
        for (const l of todos) { await elige(p, l); const es = await ahora(); t.exige(es.techo === de.techo && igual(es.cDia, de.cDia) && es.cLugar[2] === de.cLugar[2], `respecto a ${r}, con el lugar ${l}, los mandos cambian de sitio o de ancho` + donde + `: ${es.techo} y ${de.techo}; ${es.cLugar} y ${de.cLugar}`, p); }
        await elige(p, 'madrid');
      }
      await ir(p, 'noto'); await asentada(t, p); const de = await ahora();
      for (let k = 0; k <= 14; k++) { await mando(p, '#r-v', k); const es = await ahora(); t.exige(es.techo === de.techo && igual(es.cV, de.cV), `con la vuelta en la casilla ${k}, los mandos cambian de sitio o de ancho` + donde + `: ${es.techo} y ${de.techo}; ${es.cV} y ${de.cV}`, p); }
      for (const l of todos) { await elige(p, l); const es = await ahora(); t.exige(es.techo === de.techo && igual(es.cV, de.cV) && es.cLugar[2] === de.cLugar[2], `en la segunda sala, con el lugar ${l}, los mandos cambian de sitio o de ancho` + donde + `: ${es.cLugar} y ${de.cLugar}`, p); }
    }))),

    /* El lugar se elige en una lista del sistema, y lo que se ve es su nombre, puesto encima: se lee entero con cada uno de los
       31, dentro de su caja y de la pantalla. En un móvil de pie, en la primera sala, el lugar y los días señalados se turnan:
       los días donde la fecha cuenta y el lugar donde no (con el suelo o el eje); en la segunda sala el lugar está siempre */
    'el lugar se lee entero, y en el móvil se turna con los días señalados': t => Promise.all([...TAMANOS(t), { ancho: 360, alto: 640, dedo: true }].map(m => t.usa(m, { hash: 'noto', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), dePie = m.ancho < 600 && m.alto > m.ancho;
      const nombres = async sala => {
        for (const l of await p.eval(() => [...document.querySelectorAll('#s-lugar option')].map(o => o.value))) {
          await elige(p, l); await t.quieto(p, 120, 3000);
          const x = await p.eval(() => { const M = window.__mira, n = M.q('#n-lugar'), c = M.q('#lugar').getBoundingClientRect(), r = n.getBoundingClientRect(), s = M.q('#s-lugar'), g = document.createRange(); g.selectNodeContents(n); const w = g.getBoundingClientRect();
            return { dice: n.textContent, es: s.options[s.selectedIndex].textContent, corta: n.scrollWidth > n.clientWidth + 1 || w.right > r.right + 1 || w.right > c.right - 14 || c.right > innerWidth || c.left < 0, uno: new Set([...g.getClientRects()].map(q => Math.round(q.top))).size }; });
          t.exige(x.dice === x.es && x.dice.length > 2 && !x.corta && x.uno === 1, `el nombre del lugar ${l} no se lee entero en ${sala}` + donde + ': ' + JSON.stringify(x), p);
        }
        await elige(p, 'madrid');
      };
      let e = await lee(p); t.exige(e.veLugar, 'en la segunda sala no está el lugar' + donde, p); await nombres('la segunda sala');
      await ir(p, 'flechas&r=eje'); await asentada(t, p); e = await lee(p);
      t.exige(e.veLugar && e.veDias === !dePie, 'respecto al eje, el lugar no se ve, o los días señalados no se retiran en el móvil de pie' + donde + `: lugar ${e.veLugar}, días ${e.veDias}`, p); await nombres('la primera sala');
      await ir(p, 'flechas&r=suelo'); await asentada(t, p); e = await lee(p); t.exige(e.veLugar && e.veDias === !dePie, 'respecto al suelo, el lugar no se ve' + donde, p);
      for (const r of ['sol', 'galaxia', 'fondo']) { await p.eval(r => window.__mira.q(`#refs [data-v="${r}"]`).click(), r); await asentada(t, p); e = await lee(p); t.exige(e.veDias && e.veLugar === !dePie, `respecto a ${r}, los días señalados no se ven, o el lugar no se retira en el móvil de pie` + donde + `: lugar ${e.veLugar}, días ${e.veDias}`, p); }
    }))),

    /* Arrastrar el dibujo de lado cambia la fecha en la primera sala y lo que tarda la vuelta en la segunda; con el suelo o el
       eje, donde la fecha no cuenta, no cambia nada. Un toque sin arrastrar tampoco. Con el dedo y con el ratón */
    'arrastrar cambia la fecha o la vuelta, y solo donde cuenta': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'flechas&dia=180', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), c = await p.eval(() => window.__mira.campo()), a = [c.x + c.w * .3, c.y + c.h * .6], b = [c.x + c.w * .6, c.y + c.h * .6];
      await p.pulsa(a); await asentada(t, p); let e = await lee(p); t.exige(e.hash === '#flechas&dia=180', 'un toque sin arrastrar cambia algo' + donde + ': ' + e.hash, p);
      await p.arrastra(a, b); await asentada(t, p); e = await lee(p); t.exige(e.dia > 200 && e.hash === '#flechas&dia=' + e.dia, 'arrastrar el dibujo no adelanta la fecha' + donde + ': ' + e.hash, p);
      const ida = e.dia; await p.arrastra(b, a); await asentada(t, p); e = await lee(p); t.exige(e.dia < ida, 'arrastrar de vuelta no atrasa la fecha' + donde + `: del día ${ida} al ${e.dia}`, p);
      await ir(p, 'flechas&r=eje&dia=180'); await asentada(t, p); await p.arrastra(a, b); await asentada(t, p); e = await lee(p);
      t.exige(e.hash === '#flechas&r=eje&dia=180' && e.dia === 180, 'respecto al eje, arrastrar el dibujo cambia la fecha' + donde + ': ' + e.hash, p);
      await ir(p, 'noto'); await asentada(t, p); await p.arrastra(a, b); await asentada(t, p); e = await lee(p);
      t.exige(e.v > 0 && /^#noto&v=\d+$/.test(e.hash), 'arrastrar el dibujo no acorta la vuelta' + donde + ': ' + e.hash, p);
      const ida2 = e.v; await p.arrastra(b, a); await asentada(t, p); e = await lee(p); t.exige(e.v < ida2, 'arrastrar de vuelta no alarga la vuelta' + donde + `: de la casilla ${ida2} a la ${e.v}`, p);
    }))),

    /* Las teclas de la página, con el foco fuera de los mandos: de lado, la fecha o la vuelta; hacia arriba y hacia abajo, la
       referencia; «d», hoy o la vuelta de verdad; «1» y «2», las salas. Con el foco en la lista de lugares, las flechas son suyas */
    'las teclas, con el foco fuera de los mandos': t => t.usa(t.MESA, { hash: 'flechas&dia=180', calma: true }, async p => {
      await asentada(t, p); let e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.hash === '#flechas&dia=181', 'la flecha no adelanta un día: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowLeft'); t.exige(e.hash === '#flechas&dia=180', 'la flecha de vuelta no deja el día como estaba: ' + e.hash, p);
      for (const r of ['galaxia', 'sol', 'eje', 'suelo', 'suelo']) { e = await flecha(t, p, null, 'ArrowUp'); t.exige(e.hash === `#flechas&r=${r}&dia=180`, `la flecha hacia arriba no lleva a ${r}: ` + e.hash, p); }
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.hash === '#flechas&r=suelo&dia=180', 'respecto al suelo, la flecha cambia la fecha: ' + e.hash, p);
      for (const r of ['eje', 'sol', 'galaxia', 'fondo', 'fondo']) { e = await flecha(t, p, null, 'ArrowDown'); t.exige(e.hash === '#flechas' + (r === 'fondo' ? '' : '&r=' + r) + '&dia=180', `la flecha hacia abajo no lleva a ${r}: ` + e.hash, p); }
      e = await flecha(t, p, null, 'd'); t.exige(e.hash === '#flechas' && e.dia === 358, '«d» no lleva a hoy: ' + e.hash, p);
      e = await flecha(t, p, '#s-lugar', 'ArrowRight'); t.exige(e.dia === 358, 'con el foco en la lista de lugares, la flecha cambia la fecha: ' + e.hash, p); await elige(p, 'madrid');
      e = await flecha(t, p, null, '2'); t.exige(e.hash === '#noto', '«2» no abre la segunda sala: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.hash === '#noto&v=1200', 'la flecha no acorta la vuelta un paso: ' + e.hash, p);
      e = await flecha(t, p, null, 'd'); t.exige(e.hash === '#noto', '«d» no vuelve a la vuelta de verdad: ' + e.hash, p);
      e = await flecha(t, p, null, '1'); t.exige(e.hash === '#flechas', '«1» no abre la primera sala: ' + e.hash, p);
    }),

    /* El contador: con el reloj corriendo, lo recorrido desde que se abrió la página, que crece; a quien pide menos movimiento,
       lo de un minuto, que no cambia. Respecto al suelo, 0 km en los dos */
    'el contador corre, y con menos movimiento dice lo de un minuto': t => Promise.all([[false, 'cv.desde'], [true, 'cv.minuto']].map(([calma, clave]) => t.usa(t.MESA, { hash: 'flechas', calma }, async p => {
      await apunta(p); const rotulo = await p.eval(k => T.ui[k], clave), km = son => { const i = son.findIndex(x => x.startsWith(rotulo)); return i < 0 ? NaN : +limpia(son[i + 1] || '').replace(/[^\d]/g, ''); };
      const uno = km(await escrito(t, p, null)); await t.espera(1600); const dos = km(await escrito(t, p, null));
      t.exige(uno > 0 && (calma ? dos === uno && uno === 23900 : dos > uno + 300), `el contador ${calma ? 'cambia, o no da los 23 900 km de un minuto' : 'no crece'}: ${uno} y ${dos}`, p);
      const cero = await escrito(t, p, 'flechas&r=suelo'), i = cero.findIndex(x => x.startsWith(rotulo)); t.exige(i >= 0 && /^0\s?km$/.test(limpia(cero[i + 1] || '')), 'respecto al suelo, el contador no dice 0 km: ' + cero.join(' | '), p);
    }))),
  },
};
