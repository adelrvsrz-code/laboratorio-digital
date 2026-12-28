/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Relativa a qué». El formato, en su FICHA.
   Uso: node base/base-pruebas.js humedad */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
/* los tamaños en que se mira el dibujo: el móvil de las pruebas, uno pequeño de pie y tumbado, el más estrecho, una tableta
   de pie y un ordenador */
const TAMANOS = t => [t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 320, alto: 568, dedo: true }, { ancho: 768, alto: 1024, dedo: true }, t.MESA];
const mide = m => `${m.ancho} × ${m.alto}`;
/* Dos móviles en los que la interfaz se aprieta un paso y solo uno (`ap1`, sin `ap2` ni `low`), el primero en la sala 1 y el
   segundo en la 2, en los dos idiomas: es una franja de unos 8 px de alto en cada sala, y ninguno de los tamaños de arriba
   cae en ella. Si cambian los textos o los estilos, la franja se mueve; que cada regla de la lectura tenga su alto fijo lo
   mira además humedad-check.js */
const UN_PASO = [{ ancho: 390, alto: 586, dedo: true }, { ancho: 390, alto: 630, dedo: true }];
/* Escenas de las dos salas, con cada una de las frases de la lectura: con agua en el plato, en su casilla justa y sin ella,
   con aire y sin él; y el aire que se calienta, que se enfría, que llega a su punto de rocío, que lo pasa, que ya estaba
   saturado y que no cambia de temperatura */
const ESCENAS = ['caja&t=0&agua=5', 'caja&t=0&agua=40', 'caja&t=22.5', 'caja&t=30', 'caja&t=40&agua=5', 'caja&t=40&agua=40', 'caja&t=30&sin=1', 'caja&t=10&agua=40&sin=1',
  'aire', 'aire&t1=20&h1=50&t2=5', 'aire&t1=26&h1=90&t2=20', 'aire&t1=30&h1=70&t2=18', 'aire&t1=20&h1=50&t2=9.5', 'aire&t1=20&h1=50&t2=20', 'aire&t1=40&h1=100&t2=0',
  'aire&t1=40&h1=100&t2=40', 'aire&t1=0&h1=5&t2=40', 'aire&t1=5&h1=70&t2=0', 'aire&t1=30&h1=100&t2=29.5', 'aire&t1=35&h1=20&t2=5'];
/* el nivel de certeza de la cifra, como lo dicen los textos de cada idioma */
const NIVEL = { es: /calculad[ao]/i, en: /calculated/i };
/* Apunta lo que el dibujo escribe: cada vez que el lienzo se borra, la lista empieza de nuevo, así que al leerla tiene lo
   del último fotograma. */
const apunta = p => p.eval(() => {
  if (window.__escrito) return; const c = CanvasRenderingContext2D.prototype, { fillText, clearRect } = c; window.__escrito = [];
  c.clearRect = function (...a) { if (this.canvas.id === 'scene') window.__escrito = []; return clearRect.apply(this, a); };
  c.fillText = function (s, ...a) { if (this.canvas.id === 'scene' && String(s).trim() && this.globalAlpha > .05) window.__escrito.push(String(s)); return fillText.call(this, s, ...a); };
});
/* otra escena con la página abierta, y lo que el dibujo escribe en ella */
const escrito = async (t, p, hash) => {
  await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash);
  await asentada(t, p); return p.eval(() => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window.__escrito.slice())))));
};
/* un mando deslizante a un valor, como lo deja el dedo: con su aviso de cambio */
const mando = (p, sel, v) => p.eval((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
const lee = p => p.eval(() => { const M = window.__mira, de = s => M.T(M.q(s).innerText);
  return { hash: location.hash, lectura: M.estado().lectura, t: de('#o-t'), t2: de('#o-t2'), dice: M.T(M.q('#r-t').getAttribute('aria-valuetext')), dice2: M.T(M.q('#r-t2').getAttribute('aria-valuetext')) }; });

/* Escenas en que se mira que los gramos sumen. Menos las de la caja y la del cristal, son de las que no sumaban cuando cada
   cifra se redondeaba por su cuenta: la de entrada de la sala 2, dos de sus ejemplos (el sótano y, en el recorrido, el
   desierto), un aire que se calienta y otro al que le falta poco para el 100 % */
const SUMAS = ['caja', 'caja&t=30', 'caja&t=30&sin=1', 'caja&t=40&agua=5', 'caja&t=3&agua=40',
  'aire', 'aire&t1=20&h1=50&t2=5', 'aire&t1=30&h1=70&t2=18', 'aire&t1=35&h1=20&t2=5', 'aire&t1=0&h1=95&t2=20', 'aire&t1=20&h1=62&t2=30', 'aire&t1=0.5&h1=100&t2=0'];
/* Lo que cada frase de la página dice en sus huecos, leído con la propia frase: se la llama con una marca en cada argumento
   y se busca en lo escrito, así que vale en los dos idiomas y aquí no se copian sus palabras. De cada pedido
   [clave, huecos, argumentos que no son cifras] devuelve todas las veces que aparece, por orden, con lo que dice en cada
   hueco. En el dibujo la frase tiene que ser el rótulo entero; en la lectura y en el párrafo escondido se la busca dentro.
   Si la clave es una lista, son maneras de decir lo mismo, de la más larga a la más breve: cada rótulo cuenta una vez, por
   la primera que le vale («faltan 3 g» también casa con «faltan 3 g para el 100 %») */
const dichos = (p, dibujo, pedidos) => p.eval((dibujo, pedidos) => {
  const limpia = s => String(s).replace(/\s+/g, ' ').trim(), F = BASEFMT(T.lang), M = window.__mira;
  const lectura = limpia(M.q('#lectura').innerText), mas = limpia(M.q('#lec-mas').textContent);
  const patron = (clave, huecos, fijos) => limpia(F.prose(T.f[clave](...Array.from({ length: huecos }, (_, i) => '\u00a7' + 'abcdef'[i] + '\u00a7'), ...(fijos || [])))).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\u00a7[a-f]\u00a7/g, '(.+?)');
  const r = { lectura, mas, agua: +M.q('#r-agua').value, sin: M.q('#b-sin').getAttribute('aria-pressed') === 'true' };
  for (const [claves, huecos, fijos] of pedidos) {
    const clave = [].concat(claves)[0], pts = [].concat(claves).map(k => patron(k, huecos, fijos)), enteros = pts.map(pt => new RegExp('^' + pt + '$'));
    r[clave] = /^cv/.test(clave) ? dibujo.map(limpia).map(s => enteros.map(e => e.exec(s)).find(Boolean)).filter(Boolean).map(m => m.slice(1)) : [new RegExp(pts[0]).exec(/^mas/.test(clave) ? mas : lectura)].filter(Boolean).map(m => m.slice(1));
  }
  return r;
}, dibujo, pedidos);
/* una cifra escrita («13,7 g», “13.7 g”), en décimas de gramo */
const decimas = s => Math.round(parseFloat(String(s).replace(/\s/g, '').replace(',', '.')) * 10);

module.exports = {
  salas: { caja: { dedo: 'arrastre', raton: 'arrastre' }, aire: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { caja: 362, aire: 317 },
  enlaces: {
    'caja&t=22.5': 'a 22,4 °C se acaba el plato',
    'caja&t=30': 'Humedad calculada: 66 %, con 20 g en el aire de los 30,5 g',
    'caja&t=30&sin=1': 'con 20 g en vapor de los 30,4 g',
    'aire': 'pasa del 100 % al 26 %, con los mismos 4,9 g',
    'aire&t1=20&h1=50&t2=5': 'y sobran 2,2 g, que se quedan en gotas',
    'aire&t1=20&h1=50&t2=9.5': 'justo a 9,3 °C, el punto de rocío de este aire',
    /* un porcentaje que redondeado sería «100 %» sin serlo, o «0 %», lleva un decimal */
    'aire&t1=5&h1=70&t2=0': 'pasa del 70 % al 99,9 %',
    'aire&h1=5&t2=40': 'pasa del 5 % al 0,4 %',
  },
  vuelve: true,
  propias: {
    /* Lo que se busca con el mando de la temperatura no cae en uno de sus pasos: el plato se acaba a 22,44 °C y el mando va
       de medio en medio grado. La casilla más cercana da el valor justo, y las de al lado, lo que marcan: se llega con las
       flechas, el mando lo dice (lo que se lee a su lado y lo que oye quien no lo ve) y la dirección lleva la casilla */
    'la casilla justa, con las flechas': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'caja&t=22', calma: true }, async p => {
      const donde = ' en ' + mide(m), flecha = async (sel, k) => { await p.eval(sel => document.querySelector(sel).focus(), sel); await p.tecla(k); await asentada(t, p); return lee(p); };
      await asentada(t, p); const antes = await lee(p);
      t.exige(/^22\s?°C$/.test(antes.t) && antes.hash === '#caja&t=22', 'la caja no se abre a 22 °C' + donde + ': ' + antes.t + ', ' + antes.hash, p);
      const justo = await flecha('#r-t', 'ArrowRight');
      t.exige(justo.hash === '#caja&t=22.5' && /^22[,.]4\s?°C$/.test(justo.t) && justo.dice === justo.t, 'un paso más no da la temperatura justa a la que se acaba el plato' + donde + ': se lee «' + justo.t + '», se oye «' + justo.dice + '» y la dirección es ' + justo.hash, p);
      t.exige(/100\s?%/.test(justo.lectura) && /22[,.]4/.test(justo.lectura), 'en la casilla justa la lectura no da el 100 % ni la temperatura justa' + donde + ': ' + justo.lectura, p);
      const mas = await flecha('#r-t', 'ArrowRight');
      t.exige(mas.hash === '#caja&t=23' && /^23\s?°C$/.test(mas.t) && /\b97\s?%/.test(mas.lectura), 'la casilla de después no da lo que marca, 23 °C y un 97 %' + donde + ': «' + mas.t + '», ' + mas.hash + ', ' + mas.lectura, p);
      await flecha('#r-t', 'ArrowLeft'); const vuelta = await flecha('#r-t', 'ArrowLeft');
      t.exige(vuelta.hash === antes.hash && vuelta.t === antes.t && vuelta.lectura === antes.lectura, 'al volver con las flechas no se pasa por la casilla justa o no se vuelve a lo de antes' + donde + ': ' + vuelta.hash, p);
      /* y en la sala 2, el punto de rocío: 9,27 °C para un aire a 20 °C y al 50 % */
      await p.eval(() => new Promise(ya => { addEventListener('hashchange', () => ya(), { once: true }); location.hash = 'aire&t1=20&h1=50&t2=10'; })); await asentada(t, p);
      const rocio = await flecha('#r-t2', 'ArrowLeft');
      t.exige(rocio.hash === '#aire&t1=20&h1=50&t2=9.5' && /^9[,.]3\s?°C$/.test(rocio.t2) && rocio.dice2 === rocio.t2 && /100\s?%/.test(rocio.lectura), 'un paso menos no da el punto de rocío justo' + donde + ': se lee «' + rocio.t2 + '», se oye «' + rocio.dice2 + '» y la dirección es ' + rocio.hash, p);
      const frio = await flecha('#r-t2', 'ArrowLeft');
      t.exige(frio.hash === '#aire&t1=20&h1=50&t2=9' && /^9\s?°C$/.test(frio.t2), 'la casilla de después del punto de rocío no da lo que marca' + donde + ': «' + frio.t2 + '», ' + frio.hash, p);
    }))),

    /* La cifra principal es un porcentaje calculado, y lo dice a su lado también en el dibujo, en cada tamaño: con el plato
       lleno y vacío, con el aire que se calienta y con el que se empaña */
    'la certeza, junto a la cifra del dibujo': t => Promise.all(TAMANOS(t).map(m => t.usa(m, { hash: 'caja', calma: true }, async p => {
      await apunta(p);
      for (const hash of ['caja&t=12', 'caja&t=30', 'caja&t=30&sin=1', 'aire&t2=20.5', 'aire&t1=20&h1=50&t2=5', 'aire&t1=20&h1=50&t2=9.5']) {
        const son = await escrito(t, p, hash), donde = `a ${mide(m)}, en #${hash}`;
        t.exige(son.some(s => /^\d+([,.]\d)?\s?%$/.test(s)), 'el dibujo no escribe el porcentaje ' + donde + ': ' + son.join(' | '), p);
        t.exige(son.some(s => NIVEL[t.idioma].test(s)), 'el dibujo da el porcentaje sin decir que es calculado ' + donde + ': ' + son.join(' | '), p);
      }
    }))),

    /* Los gramos que se dicen son los granos que se dibujan, y por eso suman: lo del aire y lo del plato, el agua de la
       caja; lo que hay y lo que falta, lo que habría con agua de sobra; lo que sigue en el aire y el rocío, lo que ese aire
       traía. Se lee en el dibujo y en la lectura, y los dos dicen lo mismo. En un ordenador cabe todo y tiene que estar; en
       una tableta, todos los rótulos del dibujo (`entero`), y de la lectura, como en el móvil, se mira lo que haya. La página
       se abre en una escena que no es ninguna de ellas: con el movimiento reducido, el dibujo solo se rehace si algo cambia */
    'los gramos que se dicen suman': t => Promise.all([t.MESA, { ancho: 768, alto: 1024, dedo: true }, t.MOVIL].map(m => t.usa(m, { hash: 'caja&t=1', calma: true }, async p => {
      await apunta(p);
      for (const hash of SUMAS) {
        const dibujo = await escrito(t, p, hash), donde = ` en #${hash}, a ${mide(m)}`, entero = m !== t.MOVIL, todo = m === t.MESA;
        const uno = l => l.length ? l[0].map(decimas) : null, pide = (que, ok) => t.exige(ok, que + donde + ': ' + dibujo.join(' | '), p);
        if (/^caja/.test(hash)) {
          const d = await dichos(p, dibujo, [['cajaAgua', 3, [false]], ['cajaSeca', 3, [false]], ['cajaFaltan', 2]]), sin = d.sin;
          const e = sin ? await dichos(p, dibujo, [['cajaAgua', 3, [true]], ['cajaSeca', 3, [true]], ['cajaFaltan', 2]]) : d, agua = uno(e.cajaAgua), seca = uno(e.cajaSeca), falta = uno(e.cajaFaltan), escritas = dibujo.filter(s => /^[\d.,]+\s?g$/.test(s.trim())).map(decimas);
          pide('la lectura no dice los gramos de la caja', !!agua !== !!seca && (!todo || !seca || !!falta));
          if (agua) { t.exige(agua[1] + agua[2] === e.agua * 10, `lo del aire y lo del plato no suman los ${e.agua} g de la caja` + donde + ': ' + e.lectura, p); if (entero) pide('el dibujo no dice los mismos gramos que la lectura', escritas.includes(agua[1]) && escritas.includes(agua[2])); }
          if (seca && falta) { t.exige(seca[1] === e.agua * 10 && seca[1] + falta[1] === seca[2], 'lo que hay y lo que falta no suman lo que habría con agua de sobra' + donde + ': ' + e.lectura, p); if (entero) pide('el dibujo no dice lo que falta como la lectura', escritas.includes(falta[1])); }
        } else {
          const d = await dichos(p, dibujo, [['cvEnAire', 1], ['cvMismos', 1], [['cvFaltan', 'cvFaltanC'], 1], ['cvRocioG', 1], ['aireCambia', 3], ['aireCasi', 2], ['aireMoja', 3], ['aireMojaYa', 2], ['aireSube', 2], ['aireBaja', 2], ['aireQuedan', 3], ['masCurva', 6]]);
          const h1 = +new URLSearchParams(hash.replace(/^aire&?/, '')).get('h1') || 100, t1 = +new URLSearchParams(hash.replace(/^aire&?/, '')).get('t1') || 0;
          const aqui = d.cvEnAire.length ? decimas(d.cvEnAire[0][0]) : null, faltan = d.cvFaltan.map(l => decimas(l[0])), rocio = uno(d.cvRocioG), mojaL = uno(d.aireMoja) || uno(d.aireMojaYa), quedan = uno(d.aireQuedan);
          pide('el dibujo no dice los gramos del aire de «aquí»', aqui !== null);
          if (mojaL || rocio) {      /* sobra agua: lo que queda en el aire y el rocío son lo que traía */
            const sobra = mojaL ? mojaL[mojaL.length - 1] : null, alli = d.cvEnAire.length > 1 ? decimas(d.cvEnAire[1][0]) : null;
            pide('la lectura o el dibujo no dicen el rocío', sobra !== null && rocio !== null && sobra === rocio[0]);
            if (entero) pide('el dibujo no dice lo que sigue en el aire', alli !== null); if (todo) pide('la lectura no dice lo que queda en el aire', !!quedan);
            if (alli !== null) pide(`lo que sigue en el aire y el rocío no suman lo que traía`, alli + rocio[0] === aqui);
            if (quedan) t.exige(quedan[1] + sobra === quedan[2] && quedan[2] === aqui && (alli === null || alli === quedan[1]), 'lo que queda en el aire y lo que sobra no suman lo que traía, o no es lo que dice el dibujo' + donde + ': ' + d.lectura, p);
          } else {                   /* no sobra: lo que lleva y lo que le falta son lo que habría con agua de sobra */
            const lleva = uno(d.aireCambia) || uno(d.aireCasi), habria = uno(d.aireSube) || uno(d.aireBaja), mismos = uno(d.cvMismos), enB = h1 < 100 ? faltan[1] : faltan[0];
            pide('la lectura no dice los gramos que lleva el aire', !!lleva && lleva[lleva.length - 1] === aqui);
            if (entero) pide('el dibujo no dice los mismos gramos «allí», o no dice lo que falta', !!mismos && mismos[0] === aqui && enB !== undefined); if (todo) pide('la lectura no dice lo que habría con agua de sobra', !!habria);
            if (habria && enB !== undefined) pide(`lo que lleva y lo que falta no suman lo que habría con agua de sobra (${habria[1] / 10})`, aqui + enB === habria[1]);
          }
          /* «aquí»: lo que lleva y lo que le falta son lo que habría a esa temperatura, que el párrafo escondido da para tres */
          const curva = uno(d.masCurva), i = curva ? [1, 3, 5].find(i => curva[i] === t1 * 10) : undefined;
          if (h1 < 100 && i !== undefined && (entero || faltan.length === 2)) pide(`«aquí», lo que lleva y lo que le falta no suman lo que habría con agua de sobra (${curva[i - 1] / 10})`, faltan.length > 0 && aqui + faltan[0] === curva[i - 1]);
        }
      }
    }))),

    /* La lectura tiene el alto fijo: si creciera con una frase más larga, el dibujo encogería al mover un mando. Se mira
       dónde empiezan los mandos, que es donde acaba el dibujo, en un recorrido por las dos salas */
    'el dibujo no cambia de tamaño al mover los mandos': t => Promise.all([...TAMANOS(t), ...UN_PASO].map(m => t.usa(m, { hash: 'caja', calma: true }, async p => {
      const donde = ' a ' + mide(m), techo = async () => { await t.quieto(p, 250, 4000); return p.eval(() => Math.round(document.querySelector('#dock').getBoundingClientRect().top)); };
      await asentada(t, p); const de = await techo();
      for (const [sel, v] of [['#r-t', 0], ['#r-t', 22.5], ['#r-t', 40], ['#r-agua', 5], ['#r-t', 0.5], ['#r-agua', 40], ['#r-t', 35]]) {
        await mando(p, sel, v); const es = await techo();
        t.exige(es === de, `con ${sel} en ${v}, los mandos de la caja empiezan en ${es} px y no en ${de}` + donde, p);
      }
      await t.pulsa(p, '#b-sin'); t.exige(await techo() === de, 'al quitar el aire, los mandos de la caja cambian de sitio' + donde, p);
      await t.pulsa(p, '#t-aire'); await asentada(t, p); const de2 = await techo();
      for (const [sel, v] of [['#r-t2', 0], ['#r-t2', 40], ['#r-h1', 5], ['#r-t1', 40], ['#r-h1', 100], ['#r-t2', 0], ['#r-h1', 50], ['#r-t2', 28.5]]) {
        await mando(p, sel, v); const es = await techo();
        t.exige(es === de2, `con ${sel} en ${v}, los mandos del aire empiezan en ${es} px y no en ${de2}` + donde, p);
      }
    }))),

    /* La pista de la primera visita no tapa la caja, que es lo que hay que mirar: la página le dice a la base dónde está
       (data-evita). En un ordenador cabe a su lado y tiene que verse */
    'la pista no tapa la caja': t => Promise.all([t.MESA, { ancho: 1024, alto: 700, dedo: false }, { ancho: 768, alto: 1024, dedo: true }, t.MOVIL].map(m => t.usa(m, {}, async p => {
      await t.quieto(p, 400, 5000);
      const r = await p.eval(() => {
        const M = window.__mira, h = M.q('#hint'), c = h.getBoundingClientRect(), zonas = (h.dataset.evita || '').split(';').map(z => z.split(',').map(Number)), z = zonas[0] || [];
        /* dónde está la caja de verdad: es lo único opaco del lienzo, así que por el medio de cada lado se busca dónde empieza lo
           opaco seguido, de 12 px fuera de lo que la página dice a 12 px dentro. `bordes` es lo que se aparta cada lado */
        const cv = M.q('#scene'), o = cv.getBoundingClientRect(), k = cv.width / o.width, g = cv.getContext('2d');
        const opaco = (x, y) => g.getImageData(Math.round((x - o.left) * k), Math.round((y - o.top) * k), 1, 1).data[3] === 255;
        const lado = (x, y, dx, dy) => { let d = 12; while (d > -12 && opaco(x + dx * (d - 1), y + dy * (d - 1))) d--; return d; };      // hacia dentro, d > 0; lo opaco llega hasta d
        const mx = (z[0] + z[2]) / 2, my = (z[1] + z[3]) / 2;
        const bordes = z.length === 4 && z.every(isFinite) ? [lado(z[0], my, 1, 0), lado(mx, z[1], 0, 1), lado(z[2], my, -1, 0), lado(mx, z[3], 0, -1)] : [];
        return { seVe: M.seVe(h) && c.width > 0, pista: [c.left, c.top, c.right, c.bottom], zonas, bordes };
      });
      const z = r.zonas[0] || [];
      t.exige(r.zonas.length === 1 && z.length === 4 && z.every(isFinite) && z[2] - z[0] >= 100 && Math.abs(z[2] - z[0] - (z[3] - z[1])) <= 2, 'la página no dice dónde está la caja a ' + mide(m) + ': ' + JSON.stringify(r.zonas), p);
      t.exige(r.bordes.length === 4 && r.bordes.every(d => Math.abs(d) <= 3), 'la caja no está donde la página dice a ' + mide(m) + ': dice ' + z.map(Math.round) + ', y sus lados se apartan ' + r.bordes + ' px', p);
      if (m === t.MESA) t.exige(r.seVe, 'en un ordenador no se ve la pista de la primera visita', p);
      if (r.seVe) t.exige(r.pista[2] <= z[0] || r.pista[0] >= z[2] || r.pista[3] <= z[1] || r.pista[1] >= z[3], 'la pista tapa la caja a ' + mide(m) + ': la pista, ' + r.pista.map(Math.round) + '; la caja, ' + z.map(Math.round), p);
    }))),

    /* Los granos del aire se mecen. A quien pide menos movimiento se le quedan quietos: el dibujo no cambia mientras no se
       toque nada. Y sin esa petición sí cambia, que es lo que dice que la prueba mira algo */
    'con movimiento reducido, los granos se quedan quietos': t => Promise.all([true, false].map(calma => t.usa(t.MESA, { hash: 'caja&t=30', calma }, async p => {
      await asentada(t, p);
      const igual = await p.eval(() => new Promise(ya => { const c = document.querySelector('#scene'), a = c.toDataURL(); setTimeout(() => ya(a === c.toDataURL()), 500); }));
      t.exige(igual === calma, calma ? 'con movimiento reducido, el dibujo sigue moviéndose' : 'sin movimiento reducido, los granos no se mueven', p);
    }))),

    /* En un móvil pequeño y tumbado la lectura se queda en un renglón y su titular no cabe: ahí va la versión breve, con la
       misma cifra y su nivel. Si tampoco cupiera, la lectura se quedaría en blanco. Los tamaños de las pruebas de la casa no
       llegan a necesitarla (el titular cabe entero desde 640 px de ancho), así que se mira aquí, escena a escena */
    'tumbado y estrecho, la lectura dice la cifra con su nivel': t => Promise.all([{ ancho: 568, alto: 320, dedo: true }, { ancho: 480, alto: 320, dedo: true }].map(m => t.usa(m, { hash: 'caja', calma: true }, async p => {
      await asentada(t, p);
      for (const e of ESCENAS) {
        await p.eval(e => { location.hash = e; }, e); await t.quieto(p, 200, 4000);
        const l = await p.eval(() => window.__mira.T(document.querySelector('#lec-t').innerText));
        t.exige(/%/.test(l) && NIVEL[t.idioma].test(l), `en #${e}, a ${mide(m)}, la lectura no dice la cifra con su nivel: «${l}»`, p);
      }
    }))),
  },
};
