/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Cuánto hay que apretar». El formato, en su FICHA.
   Uso: node base/base-pruebas.js gravedad */
/* la dirección se escribe medio segundo después del último cambio: una visita está asentada cuando lleva algo más sin moverse */
const asentada = (t, p) => t.quieto(p, 650, 6000);
/* los tamaños en que se mira el dibujo: el móvil de las pruebas, uno pequeño de pie y tumbado, el más estrecho, una tableta
   de pie y un ordenador */
const BAJO = { ancho: 640, alto: 331, dedo: true };
const TAMANOS = t => [t.MOVIL, { ancho: 375, alto: 548, dedo: true }, BAJO, { ancho: 320, alto: 568, dedo: true }, { ancho: 768, alto: 1024, dedo: true }, t.MESA];
const mide = m => `${m.ancho} × ${m.alto}`;
const limpia = s => String(s).replace(/\s+/g, ' ').trim();
const cifras = s => limpia(s).match(/\d+(?:[.,]\d+)?(?: \d{3})*/g) || [];
/* lo que no es una cifra con sus palabras: una cuenta que no ha salido, o una potencia de diez, que la letra del dibujo no trae */
const RARO = /NaN|undefined|Infinity|·\s?10|\de[+-]?\d|[⁰¹²³⁴⁵⁶⁷⁸⁹]/;
/* Apunta lo que el dibujo pinta: lo que escribe, los círculos y los rectángulos que traza y cada trazo, con su color, su
   grosor, cuántos tramos lleva y, si es uno solo, lo que avanza de lado y de alto. Cada vez que el lienzo se borra, las listas empiezan de
   nuevo, así que al leerlas tienen lo del último fotograma. */
const apunta = p => p.eval(() => {
  if (window.__escrito) return; const c = CanvasRenderingContext2D.prototype, { fillText, clearRect, arc, rect, stroke, lineTo, moveTo, beginPath } = c, suyo = x => x.canvas.id === 'scene'; let tramos = 0, de = [0, 0], a = [0, 0];
  window.__escrito = []; window.__discos = []; window.__cajas = []; window.__trazos = [];
  c.clearRect = function (...a) { if (suyo(this)) { window.__escrito = []; window.__discos = []; window.__cajas = []; window.__trazos = []; } return clearRect.apply(this, a); };
  c.fillText = function (s, ...a) { if (suyo(this) && String(s).trim() && this.globalAlpha > .05) window.__escrito.push(String(s)); return fillText.call(this, s, ...a); };
  c.arc = function (x, y, r, ...a) { if (suyo(this)) window.__discos.push([x, y, r]); return arc.call(this, x, y, r, ...a); };
  c.rect = function (x, y, w, h) { if (suyo(this)) window.__cajas.push([x, y, w, h]); return rect.call(this, x, y, w, h); };
  c.beginPath = function () { if (suyo(this)) tramos = 0; return beginPath.call(this); };
  c.moveTo = function (x, y) { if (suyo(this)) de = [x, y]; return moveTo.call(this, x, y); };
  c.lineTo = function (x, y) { if (suyo(this)) { tramos++; a = [x, y]; } return lineTo.call(this, x, y); };
  c.stroke = function (...q) { if (suyo(this)) window.__trazos.push([String(this.strokeStyle), this.lineWidth, tramos, a[0] - de[0], a[1] - de[1]]); return stroke.apply(this, q); };
  dispatchEvent(new Event('resize'));      /* a quien pide menos movimiento el lienzo no se le repinta solo: sin esto, la primera lectura saldría vacía */
});
const ir = (p, hash) => p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash);
const fotograma = p => p.eval(() => new Promise(ya => requestAnimationFrame(() => requestAnimationFrame(() => ya(window.__escrito.slice())))));
/* otra escena con la página abierta, y lo que el dibujo escribe en ella */
const escrito = async (t, p, hash) => { if (hash) await ir(p, hash); await asentada(t, p); return fotograma(p); };
/* lo mismo sin esperar a que se escriba la dirección: para lo que no la mira */
const pintado = async (t, p, hash) => { if (hash) await ir(p, hash); await t.quieto(p, 160, 4000); return fotograma(p); };
/* los rayos de la linterna que el dibujo pinta: [los que escapan, los que vuelven]. La raya de la leyenda, del mismo color,
   es un solo tramo de 13 px, de lado; el grosor se compara con holgura, que el lienzo lo guarda con menos cifras */
const rayos = p => p.eval(() => {
  const l = window.__trazos, son = (col, g) => l.filter(x => x[0] === col && Math.abs(x[1] - g) < .01 && !(x[2] === 1 && Math.abs(x[3] - 13) < .01 && Math.abs(x[4]) < .01)).length;
  return [son('#ffd166', 1.4), son('#ff7a59', 2)];
});
/* los puntos de la sala 2, por el orden de su lista: un disco de 4 px, o de 5 si es un agujero negro; y los aros de lo elegido */
const puntos = p => p.eval(() => ({ son: window.__discos.filter(d => d[2] === 4 || d[2] === 5).map(d => [d[0], d[1]]), aros: window.__discos.filter(d => d[2] === 10).map(d => [d[0], d[1]]) }));
/* la caja de la lupa de la sala 2, si está: el rectángulo que lleva otro dentro, el de su dibujo, a 30 y 22 px de su esquina */
const lupaDe = p => p.eval(() => { const c = window.__cajas; return c.find(b => c.some(q => Math.abs(q[0] - b[0] - 30) < .01 && Math.abs(q[1] - b[1] - 22) < .01 && Math.abs(q[2] - b[2] + 38) < .01)) || null; });
/* un mando deslizante a un valor, como lo deja el dedo, y una lista a una opción: con su aviso de cambio */
const mando = (p, sel, v) => p.eval((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
const elige = (p, sel, id) => p.eval((sel, id) => { const e = document.querySelector(sel); e.value = id; e.dispatchEvent(new Event('change', { bubbles: true })); }, sel, id);
const pulsa = (p, sel) => p.eval(sel => window.__mira.q(sel).click(), sel);
/* Lo que la página dice de la escena en que está */
const lee = p => p.eval(() => {
  const M = window.__mira, limpia = s => String(s).replace(/\s+/g, ' ').trim(), caja = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  const tam = M.q('#r-tam'), mas = M.q('#r-mas'), real = M.q('#b-real'), por = real.getAttribute('aria-describedby'), nota = por && M.q('#' + por);
  return { hash: location.hash, tam: +tam.value, tope: +tam.max, mas: +mas.value, topeMas: +mas.max,
    lectura: limpia(M.q('#lectura').innerText), titular: limpia(M.q('#lec-t').innerText), seLee: M.seVe(M.q('#lectura')) && M.q('#lectura').getClientRects().length > 0, resto: limpia(M.q('#lec-mas').textContent),
    ancho: limpia(M.q('#o-tam').textContent), oyeTam: limpia(tam.getAttribute('aria-valuetext') || ''), masa: limpia(M.q('#o-mas').textContent), oyeMas: limpia(mas.getAttribute('aria-valuetext') || ''),
    obj: M.q('#s-obj').value, sel: M.q('#s-sel').value, real: { apagado: real.disabled, titulo: real.title || '', por: por || '', nota: nota ? limpia(nota.textContent) : '' },
    niveles: Object.values(T.nivel), techo: Math.round(M.q('#dock').getBoundingClientRect().top), ventana: !!M.q('dialog[open]'),
    cTam: caja(tam), cMas: caja(mas), cObj: caja(M.q('#masa-de')), cReal: caja(real), cSel: caja(M.q('#objeto')), cIr: caja(M.q('#b-ir')) };
});
/* un texto de la página, como se lee */
const frase = (p, k) => p.eval(k => BASEFMT(T.lang).prose(T.ui[k]), k).then(limpia);
/* la ventana de las lecturas: todas, con su nombre, lo que valen y su nivel */
const ventana = async (t, p) => {
  await pulsa(p, '#b-lect'); await t.quieto(p, 120, 3000);
  const l = await p.eval(() => [...document.querySelectorAll('#lect .lf')].map(f => ({ n: f.querySelector('dt').textContent, v: f.querySelector('dd b').textContent, z: f.querySelector('.cz').textContent })));
  await p.tecla('Escape'); await t.quieto(p, 120, 3000); return l.map(r => ({ n: limpia(r.n), v: limpia(r.v), z: limpia(r.z) }));
};
const flecha = async (t, p, sel, k, veces = 1) => { if (sel) await p.eval(sel => document.querySelector(sel).focus(), sel); else await p.eval(() => { if (document.activeElement) document.activeElement.blur(); }); await p.tecla(k, veces); await asentada(t, p); return lee(p); };
/* una flecha con las mayúsculas, que da un salto de diez casillas */
const salto = async (t, p, k) => { await p.eval(k => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: true, bubbles: true, cancelable: true })), k); await asentada(t, p); return lee(p); };
/* el rótulo del ancho de la bola, entre lo que el dibujo escribe */
const rotuloAncho = async (p, son) => { const [a, b] = await p.eval(() => T.f.ancho('§').split('§')); return son.filter(s => s.startsWith(a) && s.includes(b) && /\d/.test(s)); };
/* Las filas de la lista de lecturas que el dibujo escribe: son de las de la ventana, por su orden (la que no cabe se salta),
   y cada una lleva al lado su nombre y su nivel: nombre, valor y nivel, o nombre, nivel y valor. Un nombre o un valor muy
   largos van partidos en dos renglones, así que se mira en todo lo escrito, seguido. Devuelve cuántas hay, o lo que falla */
function filasDibujadas(son, filas, niveles) {
  const l = son.map(limpia), todo = ' ' + l.join(' ') + ' ', sin = []; let k = 0, desde = 0;
  for (const f of filas) {
    const formas = [f.v, f.v.charAt(0).toLowerCase() + f.v.slice(1)].flatMap(v => [` ${f.n} ${v} (${f.z}) `, ` ${f.n} (${f.z}) ${v} `]), js = formas.map(s => todo.indexOf(s, desde)).filter(j => j >= 0);
    if (js.length) { k++; desde = Math.min(...js) + 1; } else if (todo.includes(` ${f.n} `)) sin.push(f.n);
  }
  const sueltos = l.filter(x => niveles.some(n => x === `(${n})`)).length;
  if (sin.length) return 'se escribe sin su valor o sin su nivel, o fuera de su orden: ' + sin.join(', ');
  return sueltos === k ? k : `hay ${sueltos} niveles escritos y ${k} lecturas con el suyo`;
}

module.exports = {
  salas: { aprieta: { dedo: 'arrastre', raton: 'arrastre' }, existe: { dedo: [.79, .284], raton: [.8, .284] } },
  dibujo: { aprieta: 284, existe: 399 },
  enlaces: {
    'aprieta': ['La Tierra, a su tamaño: para irte hacen falta 11,2 km/s (cálculo)', 'Su horizonte mediría 1,77 cm de ancho: habría que encoger el suyo 718 millones de veces'],
    'aprieta&t=1.5': ['Con la masa de la Tierra en 2,66 cm de ancho, para irte hacen falta 245 000 km/s (cálculo)', 'Es el último tamaño en el que escapa toda la luz de la linterna'],
    'aprieta&t=1.125': ['Con la masa de la Tierra en 2 cm de ancho, de la luz de la linterna escapan 36 de cada 100 (cálculo)', 'Por debajo de 9/8 de su horizonte no se sostiene ninguna bola de fluido'],
    'aprieta&a=0.0355': ['Con la masa de la Tierra en 3,55 cm de ancho, para irte hacen falta 212 000 km/s (cálculo)', 'Un rayo que pasa rozando se tuerce 125° antes de irse'],
    'aprieta&t=dentro': ['Con la masa de la Tierra dentro de su horizonte, lo que entra tarda en llegar al centro, como mucho, 46,5 picosegundos (cálculo)', 'En menos de 1,77 cm de ancho, ni la luz sale'],
    'aprieta&m=luna': ['La Luna, a su tamaño: para irte hacen falta 2,38 km/s (cálculo)', 'Pesarías 6,04 veces menos que en la Tierra'],
    'aprieta&m=sol': ['El Sol, a su tamaño: para irte hacen falta 618 km/s (cálculo)', 'se tuerce 1,75 segundos de arco', 'Su horizonte mediría 5,91 km de ancho'],
    'aprieta&m=siriob': ['Sirio B, una enana blanca: para irte hacen falta entre 6 870 y 6 980 km/s (cálculo)', 'como si se alejara a entre 78,7 y 81,3 km/s; lo medido son 80,42 km/s, con un margen de 4,83'],
    'aprieta&m=j0740': ['PSR J0740+6620, una estrella de neutrones: para irte hacen falta entre 197 000 y 223 000 km/s (cálculo)', 'Su masa, entre 2,006 y 2,139 soles; su ancho, entre 22,8 y 27,4 km: entre 1,81 y 2,31 veces su horizonte'],
    'aprieta&m=sgra': ['Sagitario A*, un agujero negro: lo que entra tarda en llegar al centro, como mucho, 1,11 minutos (cálculo)', 'Su horizonte mide entre 25,3 y 25,5 millones de km de ancho'],
    'aprieta&m=m87': ['M87*, un agujero negro: lo que entra tarda en llegar al centro, como mucho, entre 1,04 y 1,29 días (cálculo)', 'Su horizonte mide entre 229 y 284 UA de ancho'],
    'existe': ['Tierra, un planeta: masa, 1 Tierra; ancho, 12 742 km (referencia)', 'Mide 718 millones de veces su horizonte, que tendría 1,77 cm de ancho'],
    'existe&o=j0740': ['PSR J0740+6620, una estrella de neutrones: masa, entre 2,006 y 2,139 soles; ancho, entre 22,8 y 27,4 km (medida)', 'Mide entre 1,81 y 2,31 veces su horizonte, que tendría entre 11,8 y 12,6 km de ancho'],
    'existe&o=sgra': ['Sagitario A*, un agujero negro: masa, entre 4,285 y 4,309 millones de soles; ancho de su horizonte, entre 25,3 y 25,5 millones de km (medida)', 'Su densidad media, por convenio: entre la Tierra entera y una enana blanca'],
    'existe&o=m87&t=1.125': ['M87*, un agujero negro: masa, entre 5 800 y 7 200 millones de soles; ancho de su horizonte, entre 229 y 284 UA (medida)', 'Su densidad media, por convenio: menos que el aire'],
  },
  vuelve: true,
  propias: {
    /* Los once objetos a su tamaño, los dos extremos del mando del tamaño con la masa menor, con la mayor y con dos de en
       medio, y la sala 2 con cada objeto: nada da error, no se escribe ninguna cuenta a medias (ni una potencia de diez, que
       la letra del dibujo no trae), la dirección es la que se pidió, y el dibujo dice lo mismo que el texto accesible: el
       ancho de la bola, con su nivel si es el de un objeto, cuántos de los veinte rayos escapan y cuántos vuelven, y el
       nombre y la medida del objeto de al lado */
    'ninguna escena da error, y el dibujo dice lo que el texto accesible': t => Promise.all([t.MOVIL, BAJO, t.MESA].map(m => t.usa(m, { hash: 'existe', calma: true }, async p => {
      await apunta(p); const donde = ' a ' + mide(m), ids = await p.eval(() => [...document.querySelectorAll('#s-sel option')].map(o => o.value));
      t.exige(ids.length === 11 && ids[0] === 'luna' && ids[10] === 'm87', 'la lista no trae los once objetos, de la Luna a M87*' + donde + ': ' + ids.join(), p);
      const x = await p.eval(() => { const P = BASEFMT(T.lang).prose; return { todos: P(T.ui['mas.todos']), ninguno: P(T.ui['mas.ninguno']), disco: P(T.f.masDisco('§')).split('§')[0], cruz: T.ui['cv.tubola'], vecino: P(T.f.masVecino('§', '¶')).split('§')[0], nombres: Object.fromEntries(Object.keys(T.obj).map(k => [k, T.obj[k].n])) }; });
      const mira = async (aqui, hash) => {
        const son = await pintado(t, p, hash), e = await lee(p);
        t.exige(!p.errores.length, 'da un error' + aqui + ': ' + p.errores.slice(0, 2).join(' | '), p);
        const raro = [e.lectura, e.resto, e.ancho, e.masa, e.oyeTam, e.oyeMas, ...son].find(s => RARO.test(s));
        t.exige(!raro, 'se escribe algo que no es una cifra con sus palabras' + aqui + ': ' + raro, p);
        t.exige(e.resto.length > 40 && (e.titular.length > 10 || !e.seLee), 'no se lee nada, o el texto accesible está vacío' + aqui, p);
        return { son, e };
      };
      /* la sala 1: la bola */
      const bola = async (aqui, hash) => {
        const { son, e } = await mira(aqui, hash), [sale, cae] = await rayos(p), ancho = await rotuloAncho(p, son), dentro = e.tam === 0;
        if (hash) t.exige(e.hash === '#' + hash, 'la dirección no es la que se pidió' + aqui + ': ' + e.hash, p);
        if (t.exige(ancho.length === 1, `el dibujo escribe ${ancho.length} veces el ancho de la bola` + aqui + ': ' + son.join(' | '), p)) {
          const nivel = (/\(([^)]+)\)$/.exec(ancho[0]) || [])[1], faltan = cifras(ancho[0]).filter(c => !e.resto.includes(c));
          t.exige(!faltan.length && (!nivel || e.resto.includes(`(${nivel})`)), `el ancho del dibujo, «${ancho[0]}», no es el del texto accesible` + aqui + ': ' + e.resto.slice(0, 160), p);
        }
        const dice = await p.eval((sale, cae) => BASEFMT(T.lang).prose(T.f.masRayos(sale + cae, sale, cae)), sale, cae);
        if (dentro) t.exige(sale + cae === 0 && e.resto.includes(limpia(x.disco)), `dentro del horizonte se pintan ${sale + cae} rayos, o no se dice que es un disco negro` + aqui, p);
        else t.exige(sale + cae === 20 && e.resto.includes(limpia(cae === 0 ? x.todos : sale === 0 ? x.ninguno : dice)), `el dibujo pinta ${sale} rayos que escapan y ${cae} que vuelven, y el texto accesible dice otra cosa` + aqui + ': ' + e.resto.slice(0, 260), p);
        /* el objeto de al lado: si el texto accesible lo nombra es que está dibujado, y el dibujo escribe su nombre y su medida */
        if (e.resto.includes(limpia(x.vecino))) t.exige(son.some(s => s.length > 5 && e.resto.includes(limpia(x.vecino) + ' ' + limpia(s))), 'el dibujo no escribe el nombre del objeto de al lado, que el texto accesible sí dice' + aqui + ': ' + son.join(' | '), p);
        return e;
      };
      for (const id of ids) { const e = await bola(` con ${id} a su tamaño` + donde, 'aprieta' + (id === 'tierra' ? '' : '&m=' + id)); t.exige(e.obj === id && e.real.apagado, `con ${id} a su tamaño, la lista no lo dice o el botón de su tamaño no se apaga` + donde, p); }
      const { topeMas } = await lee(p), masas = [0, topeMas, 122, 301];      /* la menor, la mayor y dos de en medio */
      for (const masa of masas) for (const tam of [0, 1, 2, 9999]) {
        await mando(p, '#r-mas', masa); await mando(p, '#r-tam', tam); const e = await bola(` con la masa en la casilla ${masa} y el tamaño en la ${tam}` + donde);
        t.exige(e.mas === masa && e.tam === Math.min(tam, e.tope) && e.ancho === e.ancho.trim() && e.ancho.length > 2 && e.masa.length > 2 && e.oyeTam.startsWith(e.ancho) && e.oyeMas.startsWith(e.masa), `los mandos no marcan lo que se ha puesto, o no se oyen como se leen` + donde + `: ${e.mas} y ${e.tam} de ${e.tope}; «${e.ancho}» y «${e.oyeTam}»; «${e.masa}» y «${e.oyeMas}»`, p);
      }
      /* la sala 2: cada objeto, con su nombre en el plano; y la bola de la sala 1, con su cruz */
      for (const id of ids) {
        const hash = 'existe' + (id === 'tierra' ? '' : '&o=' + id) + '&t=1.125', { son, e } = await mira(` en #${hash}` + donde, hash), { son: ps, aros } = await puntos(p), i = ids.indexOf(id);
        t.exige(e.hash === '#' + hash && e.sel === id, 'la dirección no es la que se pidió, o la lista no marca el objeto' + ` en #${hash}` + donde + ': ' + e.hash, p);
        t.exige(ps.length === 11 && aros.length === 1 && Math.hypot(aros[0][0] - ps[i][0], aros[0][1] - ps[i][1]) < 1, `el plano no pinta los once objetos, o el aro no rodea al elegido en #${hash}` + donde + `: ${ps.length} puntos y ${aros.length} aros`, p);
        t.exige(son.includes(x.nombres[id]) && son.includes(x.cruz), `el plano no escribe el nombre del elegido, «${x.nombres[id]}», o no marca la bola de la sala 1 en #${hash}` + donde + ': ' + son.join(' | '), p);
      }
    }))),

    /* Cada cifra lleva su nivel al lado, también en el dibujo y en cada tamaño. El ancho de la bola, si es el de un objeto
       (el de una bola que se ha elegido con el mando no lo lleva: es lo que se ha puesto), y con sus dos extremos si el
       objeto está medido. Cada lectura de la lista, que se escribe con su nombre y su nivel o no se escribe: son las primeras
       de la ventana de las lecturas, por su orden, y en la ventana están todas con el suyo. Y el titular, que lleva el suyo
       también cuando queda en su versión breve. En la sala 2, el titular de la ficha, también en el móvil más bajo que hay
       (320 × 454), donde la de Sagitario A* solo cabe en su versión más breve */
    'la certeza, junto a la cifra del dibujo y en la ventana de las lecturas': t => Promise.all([...TAMANOS(t), { ancho: 320, alto: 454, dedo: true }].map(m => t.usa(m, { hash: 'existe', calma: true }, async p => {
      await apunta(p); const N = await p.eval(() => T.nivel), irse = await p.eval(() => T.lect.irse.n);
      for (const [hash, nivel, dos, cuantas] of [['aprieta', 'ref', false, 9], ['aprieta&m=sol', 'ref', false, 9], ['aprieta&m=j0740', 'med', true, 9], ['aprieta&m=siriob', 'med', true, 9], ['aprieta&t=1.125', '', false, 9], ['aprieta&m=sol&a=30000', '', false, 9], ['aprieta&t=dentro', '', false, 6], ['aprieta&m=cygx1', 'med', true, 6]]) {
        const son = await escrito(t, p, hash), e = await lee(p), donde = `a ${mide(m)}, en #${hash}`, ancho = await rotuloAncho(p, son), filas = await ventana(t, p);
        t.exige(!p.errores.length, 'da un error ' + donde + ': ' + p.errores.slice(0, 2).join(' | '), p);
        t.exige(ancho.length === 1 && (nivel ? ancho[0].endsWith(`(${N[nivel]})`) : !/\(/.test(ancho[0])), `el ancho de la bola ${nivel ? `no lleva su nivel, «${N[nivel]}»,` : 'lleva un nivel que no es suyo'} en el dibujo ` + donde + ': ' + ancho.join(' | '), p);
        if (dos) t.exige(cifras(ancho[0] || '').length === 2, 'el ancho de un objeto medido no lleva sus dos extremos en el dibujo ' + donde + ': ' + ancho.join(' | '), p);
        t.exige(filas.length === cuantas && filas.every(f => f.n.length > 3 && f.v.length > 2 && e.niveles.includes(f.z)), `la ventana no trae las ${cuantas} lecturas, cada una con su nivel ` + donde + ': ' + filas.map(f => `${f.n}: ${f.v} (${f.z})`).join(' | '), p);
        const k = filasDibujadas(son, filas, e.niveles);
        t.exige(typeof k === 'number', 'en la lista del dibujo, ' + k + ' ' + donde + ': ' + son.join(' | '), p);
        t.exige(!e.seLee || !e.titular || e.titular.includes(`(${N.calc})`), `el titular no da su nivel, «${N.calc}», ` + donde + ': ' + e.titular, p);
        t.exige(k > 0 || e.seLee && e.titular.length > 10, 'ni el dibujo ni el titular dan una cifra con su nivel ' + donde, p);
        if (dos) {
          const f = filas.find(f => f.n === irse) || filas[1];
          t.exige(cifras(f.v).length === 2 && (!e.seLee || !e.titular || cifras(e.titular.split(/[:,]/).pop()).length >= 2), 'una cifra que sale de una masa y de un radio medidos no lleva sus dos extremos ' + donde + `: «${f.v}»; «${e.titular}»`, p);
        }
        if (typeof k === 'number' && (m === t.MESA || m.ancho === 768)) t.exige(k === cuantas, `con sitio de sobra, la lista del dibujo se queda en ${k} lecturas de ${cuantas} ` + donde, p);
      }
      for (const [hash, nivel] of [['existe', 'ref'], ['existe&o=sol', 'ref'], ['existe&o=j0740', 'med'], ['existe&o=siriob', 'med'], ['existe&o=sgra', 'med']]) {
        await escrito(t, p, hash); const e = await lee(p), donde = `a ${mide(m)}, en #${hash}`;
        t.exige(e.seLee && e.titular.includes(`(${N[nivel]})`), `la ficha no da el nivel de su masa y de su ancho, «${N[nivel]}», ` + donde + ': ' + e.titular, p);
        /* con sus dos extremos: los de la masa y los del ancho o, en la versión más breve, los del ancho */
        if (nivel === 'med') t.exige([2, 4].includes(cifras(e.titular.replace(/^[^:]*:/, '')).length), 'la ficha de un objeto medido no da los dos extremos de su masa y de su ancho ' + donde + ': ' + e.titular, p);
      }
    }))),

    /* Un umbral se mira en el paso de antes y en el de después, con las flechas del mando. A 1,5 veces el horizonte (una
       casilla que da el valor justo) escapa toda la luz, y en la casilla de antes ya no: 94 de cada 100, y dos de los veinte
       rayos vuelven. A 9/8, 36 de cada 100; en la de antes, la frase del cohete, y en la de después, no. La primera casilla
       es «Dentro», sin rayos; la segunda, a 1,001 veces el horizonte, donde ya no escapa ninguno de los veinte. Y la
       última casilla: con la masa de la Tierra, 1 774 010 km; con la de M87*, menos casillas y menos de un año luz */
    'los umbrales: la casilla de antes, la justa y la de después': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aprieta&t=1.5', calma: true }, async p => {
      await apunta(p); await asentada(t, p); const donde = ' a ' + mide(m), todo = e => e.lectura + ' ' + e.resto, primera = s => s.split('. ')[0];
      const [todos, ninguno, foton, limite, vuelve, dentro] = await Promise.all(['mas.todos', 'mas.ninguno', 'lec.foton', 'lec.limite', 'lec.vuelve', 'tam.dentro'].map(k => frase(p, k)));
      const cohete = limpia(await p.eval(() => T.f.lecCohete('§', '§').split('§')[0])), deCada = c => p.eval(c => T.f.deCada(c), c);
      let e = await lee(p), [sale, cae] = await rayos(p); const justa = e.tam;
      t.exige(e.hash === '#aprieta&t=1.5' && todo(e).includes(primera(foton)) && todo(e).includes(todos) && sale === 20 && cae === 0, 'a 1,5 veces el horizonte no escapa toda la luz, o no se dice' + donde + `: ${e.hash}, ${sale} y ${cae}`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowLeft'); [sale, cae] = await rayos(p);
      t.exige(e.tam === justa - 1 && /^#aprieta&a=0\.025\d+$/.test(e.hash) && e.titular.includes(await deCada('94')) && sale === 18 && cae === 2 && todo(e).includes(primera(vuelve)) && !todo(e).includes(todos), 'una casilla por debajo de 1,5 veces el horizonte no escapan 94 de cada 100, o no vuelven dos de los veinte rayos' + donde + `: ${e.hash}, «${e.titular}», ${sale} y ${cae}`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowRight'); t.exige(e.hash === '#aprieta&t=1.5' && e.tam === justa, 'la flecha de vuelta no deja la casilla justa de 1,5 veces' + donde + ': ' + e.hash, p);
      e = await flecha(t, p, '#r-tam', 'ArrowRight'); [sale, cae] = await rayos(p);
      t.exige(e.tam === justa + 1 && /^#aprieta&a=0\.02[789]\d+$/.test(e.hash) && sale === 20 && cae === 0 && !todo(e).includes(primera(foton)), 'una casilla por encima de 1,5 veces el horizonte no escapa toda la luz, o se sigue diciendo lo de la casilla justa' + donde + `: ${e.hash}, ${sale} y ${cae}`, p);

      await ir(p, 'aprieta&t=1.125'); await asentada(t, p); e = await lee(p); [sale, cae] = await rayos(p); const nueve = e.tam;
      t.exige(e.titular.includes(await deCada('36')) && todo(e).includes(primera(limite)) && sale === 8 && cae === 12, 'a 9/8 del horizonte no escapan 36 de cada 100, con ocho rayos de veinte' + donde + `: «${e.titular}», ${sale} y ${cae}`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowLeft');
      t.exige(e.tam === nueve - 1 && /^#aprieta&a=0\.019\d+$/.test(e.hash) && todo(e).includes(cohete) && !todo(e).includes(primera(limite)), 'una casilla por debajo de 9/8 no se dice que ya no se sostiene ninguna estrella' + donde + `: ${e.hash}, «${e.lectura.slice(0, 160)}»`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowRight', 2);
      t.exige(e.tam === nueve + 1 && /^#aprieta&a=0\.020\d+$/.test(e.hash) && !todo(e).includes(cohete) && !todo(e).includes(primera(limite)) && todo(e).includes(primera(vuelve)), 'una casilla por encima de 9/8 se sigue hablando del límite o del cohete' + donde + `: ${e.hash}, «${e.lectura.slice(0, 160)}»`, p);

      await ir(p, 'aprieta&t=dentro'); await asentada(t, p); e = await lee(p); [sale, cae] = await rayos(p);
      t.exige(e.tam === 0 && e.ancho === dentro && e.oyeTam === dentro && sale + cae === 0, 'la primera casilla no es «Dentro», o se pintan rayos' + donde + `: casilla ${e.tam}, «${e.ancho}», ${sale + cae} rayos`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowLeft'); t.exige(e.hash === '#aprieta&t=dentro' && e.tam === 0, 'hay una casilla por debajo de «Dentro»' + donde + ': ' + e.hash, p);
      e = await flecha(t, p, '#r-tam', 'ArrowRight'); [sale, cae] = await rayos(p);
      t.exige(e.tam === 1 && e.hash === '#aprieta&a=0.0177579' && sale === 0 && cae === 20 && todo(e).includes(ninguno), 'la casilla siguiente a «Dentro» no es la de 1,001 veces el horizonte, donde no escapa ninguno de los veinte rayos' + donde + `: ${e.hash}, ${sale} y ${cae}`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowLeft'); t.exige(e.hash === '#aprieta&t=dentro', 'la flecha de vuelta no deja la bola dentro' + donde + ': ' + e.hash, p);

      e = await flecha(t, p, '#r-tam', 'End'); const ultima = e.tope;
      t.exige(e.tam === e.tope && e.hash === '#aprieta&a=1774010000', 'la última casilla, con la masa de la Tierra, no es la de 1 774 010 km' + donde + `: ${e.hash}, casilla ${e.tam} de ${e.tope}`, p);
      e = await flecha(t, p, '#r-tam', 'ArrowRight'); t.exige(e.hash === '#aprieta&a=1774010000', 'hay una casilla más allá de la última' + donde + ': ' + e.hash, p);
      await ir(p, 'aprieta&m=m87&a=1e99'); await asentada(t, p); e = await lee(p);
      t.exige(e.hash === '#aprieta&m=m87&a=8633350000000000' && e.tam === e.tope && e.tope < ultima, 'con la masa de M87*, un ancho desmedido no se queda en la última casilla, que no llega a un año luz' + donde + `: ${e.hash}, casilla ${e.tam} de ${e.tope}`, p);
      e = await flecha(t, p, '#r-mas', 'End'); t.exige(e.hash === '#aprieta&m=10000000000&a=8633350000000000' && e.tam < e.tope, 'con la masa mayor, la bola no conserva su ancho, que su mando sí da' + donde + `: ${e.hash}, casilla ${e.tam} de ${e.tope}`, p);
      e = await flecha(t, p, '#r-tam', 'End'); t.exige(e.tam === e.tope && +e.hash.split('a=')[1] > 8633350000000000 && +e.hash.split('a=')[1] <= 9460730472580800, 'la última casilla, con la masa mayor, pasa de un año luz' + donde + ': ' + e.hash, p);
    }))),

    /* La lectura tiene el alto fijo y lo que cambia junto a un mando ocupa siempre lo mismo: si no, el dibujo encogería o un
       mando cambiaría de sitio bajo el dedo. Con cinco masas y cinco tamaños, con cada objeto en la lista de la sala 1 y con
       cada uno en la de la sala 2 */
    'el dibujo y los mandos no cambian de tamaño': t => Promise.all([...TAMANOS(t), { ancho: 390, alto: 600, dedo: true }, { ancho: 1024, alto: 700, dedo: false }].map(m => t.usa(m, { hash: 'aprieta', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), ahora = async () => { await t.quieto(p, 160, 4000); return lee(p); }, igual = (a, b) => a.join() === b.join();
      const ids = await p.eval(() => [...document.querySelectorAll('#s-sel option')].map(o => o.value)), de = await ahora();
      const mismo = (es, que) => t.exige(es.techo === de.techo && igual(es.cTam, de.cTam) && igual(es.cMas, de.cMas) && igual(es.cObj, de.cObj) && igual(es.cReal, de.cReal), que + ', los mandos cambian de sitio o de ancho' + donde + `: empiezan en ${es.techo} y en ${de.techo}; ${es.cTam} y ${de.cTam}; ${es.cMas} y ${de.cMas}; ${es.cObj} y ${de.cObj}; ${es.cReal} y ${de.cReal}`, p);
      for (const masa of [0, 61, 150, 262, de.topeMas]) for (const tam of [0, 1, 40, 140, 9999]) { await mando(p, '#r-mas', masa); await mando(p, '#r-tam', tam); mismo(await ahora(), `con la masa en la casilla ${masa} y el tamaño en la ${tam}`); }
      for (const id of ids) { await elige(p, '#s-obj', id); mismo(await ahora(), 'con la masa de ' + id); }
      await ir(p, 'existe'); const de2 = await ahora();
      for (const id of ids) { await elige(p, '#s-sel', id); const es = await ahora(); t.exige(es.techo === de2.techo && igual(es.cSel, de2.cSel) && igual(es.cIr, de2.cIr), `en la sala 2, con ${id}, los mandos cambian de sitio o de ancho` + donde + `: empiezan en ${es.techo} y en ${de2.techo}; ${es.cSel} y ${de2.cSel}; ${es.cIr} y ${de2.cIr}`, p); }
    }))),

    /* El objeto se elige en una lista del sistema, y lo que se ve es su nombre, puesto encima: se lee entero con cada uno de
       los once, dentro de su caja y de la pantalla, en las dos salas; y en la 1, también «otra», con una masa que no es de
       ninguno */
    'el nombre del objeto se lee entero en las dos listas': t => Promise.all([...TAMANOS(t), { ancho: 360, alto: 640, dedo: true }].map(m => t.usa(m, { hash: 'aprieta', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), ids = await p.eval(() => [...document.querySelectorAll('#s-sel option')].map(o => o.value));
      const nombre = async (lista, rotulo, caja, de) => {
        const x = await p.eval((lista, rotulo, caja) => {
          const M = window.__mira, n = M.q(rotulo), c = M.q(caja).getBoundingClientRect(), r = n.getBoundingClientRect(), s = M.q(lista), g = document.createRange(); g.selectNodeContents(n); const w = g.getBoundingClientRect();
          return { dice: n.textContent, es: s.options[s.selectedIndex].textContent, corta: n.scrollWidth > n.clientWidth + 1 || w.right > r.right + 1 || w.right > c.right - 14 || c.right > innerWidth || c.left < 0, uno: new Set([...g.getClientRects()].map(q => Math.round(q.top))).size, ve: M.seVe(M.q(caja)) };
        }, lista, rotulo, caja);
        t.exige(x.ve && x.dice === x.es && x.dice.length > 2 && !x.corta && x.uno === 1, `el nombre ${de} no se lee entero` + donde + ': ' + JSON.stringify(x), p);
      };
      for (const id of ids) { await elige(p, '#s-obj', id); await t.quieto(p, 120, 3000); await nombre('#s-obj', '#n-obj', '#masa-de', `de ${id} en la sala 1`); }
      await mando(p, '#r-mas', 0); await t.quieto(p, 120, 3000); await nombre('#s-obj', '#n-obj', '#masa-de', 'de una masa que no es de ningún objeto'); const e = await lee(p); t.exige(e.obj === '', 'con la masa menor, la lista sigue en un objeto' + donde + ': ' + e.obj, p);
      await ir(p, 'existe'); await asentada(t, p);
      for (const id of ids) { await elige(p, '#s-sel', id); await t.quieto(p, 120, 3000); await nombre('#s-sel', '#n-sel', '#objeto', `de ${id} en la sala 2`); }
    }))),

    /* La lupa va en lo oscuro, por debajo de la recta del horizonte: no tapa ningún objeto del plano ni el cerco del elegido
       (11 px desde su centro). En las pantallas bajas se hace más baja o más pequeña, o no se pone; donde hay sitio de
       sobra, está, y también en un móvil estrecho y alto (360 × 700), donde ocupa algo más de la mitad del ancho del plano.
       Ningún barrido de rótulos lo ve: un punto no es un rótulo */
    'la lupa no tapa ningún objeto del plano': t => Promise.all([...TAMANOS(t), { ancho: 844, alto: 390, dedo: true }, { ancho: 360, alto: 700, dedo: true }, { ancho: 488, alto: 600, dedo: true }, { ancho: 600, alto: 480, dedo: false }, { ancho: 1024, alto: 560, dedo: false }].map(m => t.usa(m, { hash: 'existe&o=sgra', calma: true }, async p => {
      await apunta(p); await asentada(t, p); await fotograma(p); const donde = ' a ' + mide(m), { son } = await puntos(p), caja = await lupaDe(p);
      t.exige(son.length === 11, 'en el plano no están los once objetos' + donde + ': ' + son.length, p);
      if (caja) {
        const [x, y, w, h] = caja, lejos = q => Math.hypot(Math.max(x - q[0], 0, q[0] - x - w), Math.max(y - q[1], 0, q[1] - y - h)), tapa = son.filter(q => lejos(q) < 12);
        t.exige(!tapa.length, `la lupa tapa ${tapa.length} de los objetos del plano, o su cerco,` + donde + ': ' + JSON.stringify(caja.map(Math.round)), p);
        t.exige(w >= 170 && h >= 104, 'la lupa es más pequeña de lo que se lee' + donde + ': ' + JSON.stringify(caja.map(Math.round)), p);
      }
      if (m === t.MOVIL || m === t.MESA || m.ancho === 768 || m.ancho === 360) t.exige(!!caja, 'con sitio de sobra, no hay lupa' + donde, p);
    }))),

    /* El dibujo entero es un mando. En la sala 1, arrastrar de lado cambia el tamaño, y un toque sin arrastrar, nada. En la
       sala 2, un toque en un objeto lo elige, al levantar el dedo; arrastrar, o tocar donde no hay nada, no. Con el dedo y con
       el ratón. Las tres estrellas de neutrones caen casi en el mismo punto: el toque elige una de ellas */
    'arrastrar cambia el tamaño, y un toque elige un objeto': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aprieta&t=1.5', calma: true }, async p => {
      await apunta(p); await asentada(t, p); const donde = ' a ' + mide(m), c = await p.eval(() => window.__mira.campo()), a = [c.x + c.w * .3, c.y + c.h * .6], b = [c.x + c.w * .6, c.y + c.h * .6];
      const ids = await p.eval(() => [...document.querySelectorAll('#s-sel option')].map(o => o.value)), juntas = ['j0030', 'j0437', 'j0740'];
      await p.pulsa(a); await asentada(t, p); let e = await lee(p); const justa = e.tam; t.exige(e.hash === '#aprieta&t=1.5', 'un toque sin arrastrar cambia algo' + donde + ': ' + e.hash, p);
      await p.arrastra(a, b); await asentada(t, p); e = await lee(p); t.exige(e.tam > justa + 40 && /^#aprieta&a=\d/.test(e.hash), 'arrastrar el dibujo no agranda la bola' + donde + ': ' + e.hash, p);
      const ida = e.tam; await p.arrastra(b, a); await asentada(t, p); e = await lee(p); t.exige(e.tam < ida, 'arrastrar de vuelta no la encoge' + donde + `: de la casilla ${ida} a la ${e.tam}`, p);
      await ir(p, 'existe'); await asentada(t, p); await fotograma(p); const { son } = await puntos(p);
      t.exige(son.length === ids.length, `el plano pinta ${son.length} objetos y la lista trae ${ids.length}` + donde, p);
      await p.arrastra(son[ids.indexOf('sol')], son[ids.indexOf('sgra')]); await asentada(t, p); e = await lee(p); t.exige(e.hash === '#existe' && e.sel === 'tierra', 'arrastrar por el plano elige un objeto' + donde + ': ' + e.hash, p);
      await p.pulsa([c.x + c.w * .12, c.y + c.h * .12]); await asentada(t, p); e = await lee(p); t.exige(e.hash === '#existe', 'un toque donde no hay nada elige un objeto' + donde + ': ' + e.hash, p);
      for (const id of [...ids].reverse()) {
        await p.pulsa(son[ids.indexOf(id)]); await asentada(t, p); await fotograma(p); e = await lee(p); const { aros } = await puntos(p), vale = juntas.includes(id) ? juntas : [id];
        t.exige(vale.includes(e.sel) && e.hash === '#existe' + (e.sel === 'tierra' ? '' : '&o=' + e.sel), `un toque en ${id} no lo elige` + donde + ': ' + e.hash, p);
        t.exige(aros.length === 1 && Math.hypot(aros[0][0] - son[ids.indexOf(e.sel)][0], aros[0][1] - son[ids.indexOf(e.sel)][1]) < 1, `tras tocar ${id}, el aro no rodea al elegido` + donde, p);
      }
    }))),

    /* Las teclas de la página, con el foco fuera de los mandos: de lado, el tamaño (con mayúsculas, diez casillas) o, en la
       sala 2, el objeto anterior o el siguiente; hacia arriba y hacia abajo, la masa, y la bola conserva su ancho; «t», a su
       tamaño, si la masa es la de un objeto; «l», la ventana de las lecturas; «1» y «2», las salas. Con una ventana abierta
       no mueven nada, y con el foco en la lista de objetos, las flechas son suyas */
    'las teclas, con el foco fuera de los mandos': t => t.usa(t.MESA, { hash: 'aprieta&t=1.5', calma: true }, async p => {
      await asentada(t, p); let e = await lee(p); const justa = e.tam, tierra = e.mas, ancho = e.ancho;
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.tam === justa + 1 && /^#aprieta&a=0\.02/.test(e.hash), 'la flecha no agranda la bola una casilla: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowLeft'); t.exige(e.hash === '#aprieta&t=1.5', 'la flecha de vuelta no deja la bola como estaba: ' + e.hash, p);
      e = await salto(t, p, 'ArrowRight'); t.exige(e.tam === justa + 10, `con mayúsculas, la flecha no salta diez casillas: de la ${justa} a la ${e.tam}`, p);
      e = await salto(t, p, 'ArrowLeft'); t.exige(e.hash === '#aprieta&t=1.5', 'el salto de vuelta no deja la bola como estaba: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowUp'); t.exige(e.mas === tierra + 1 && e.obj === '' && e.ancho === ancho && /^#aprieta&m=[\d.e-]+&a=0\.0266102$/.test(e.hash), `la flecha hacia arriba no sube la masa una casilla, o la bola no conserva su ancho: ${e.hash}, «${e.ancho}»`, p);
      const antes = e.hash; e = await flecha(t, p, null, 't'); t.exige(e.hash === antes, 'con una masa que no es de ningún objeto, «t» cambia algo: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowDown'); t.exige(e.hash === '#aprieta&a=0.0266102' && e.obj === 'tierra', 'la flecha hacia abajo no vuelve a la masa de la Tierra con el mismo ancho: ' + e.hash, p);
      e = await flecha(t, p, null, 't'); t.exige(e.hash === '#aprieta' && e.real.apagado, '«t» no pone la Tierra a su tamaño: ' + e.hash, p);
      e = await salto(t, p, 'ArrowUp'); t.exige(e.mas === tierra + 10 && /^#aprieta&m=[\d.e-]+$/.test(e.hash), `con mayúsculas, la flecha hacia arriba no salta diez casillas de masa: ${e.hash}`, p);
      const masa = e.hash.split('&')[1];
      e = await flecha(t, p, null, '2'); t.exige(e.hash === '#existe&' + masa, '«2» no abre la segunda sala con la bola marcada: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.hash === '#existe&o=jupiter&' + masa, 'en la sala 2, la flecha no pasa al objeto siguiente: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowLeft', 2); t.exige(e.hash === '#existe&o=luna&' + masa, 'la flecha de vuelta no pasa al anterior: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowLeft'); t.exige(e.hash === '#existe&o=luna&' + masa, 'antes del primer objeto hay otro: ' + e.hash, p);
      e = await flecha(t, p, null, 'ArrowUp'); t.exige(e.hash === '#existe&o=luna&' + masa, 'en la sala 2, la flecha hacia arriba cambia la masa de la bola: ' + e.hash, p);
      e = await flecha(t, p, null, '1'); t.exige(e.hash === '#aprieta&' + masa, '«1» no abre la primera sala: ' + e.hash, p);
      e = await flecha(t, p, null, 'l'); t.exige(e.ventana, '«l» no abre la ventana de las lecturas', p);
      e = await flecha(t, p, null, 'ArrowRight'); t.exige(e.ventana && e.hash === '#aprieta&' + masa, 'con la ventana abierta, la flecha cambia la bola: ' + e.hash, p);
      await p.tecla('Escape'); await asentada(t, p); e = await lee(p); t.exige(!e.ventana, 'Escape no cierra la ventana de las lecturas', p);
      const casilla = e.tam; e = await flecha(t, p, '#s-obj', 'ArrowRight'); t.exige(e.hash === '#aprieta&' + masa && e.tam === casilla || /^#aprieta(&m=[a-z0-9]+)?$/.test(e.hash), 'con el foco en la lista de objetos, la flecha cambia el tamaño: ' + e.hash, p);
    }),

    /* Lo apagado se lee y dice por qué. «A su tamaño» se apaga si la bola ya lo está (la Tierra, al abrir) o si su masa no es
       la de ningún objeto, con esa explicación de título y de descripción; y con un objeto apretado, lo devuelve a su tamaño */
    '«A su tamaño» se apaga y dice por qué': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aprieta', calma: true }, async p => {
      await asentada(t, p); const donde = ' a ' + mide(m), [ya, no] = await p.eval(() => [T.ui['m.real.ya'], T.ui['m.real.no']]);
      let e = await lee(p); t.exige(e.real.apagado && e.real.titulo === ya && e.real.por === 'n-real-ya' && e.real.nota === ya && ya.length > 15, 'con la Tierra a su tamaño, el botón no se apaga o no dice por qué' + donde + ': ' + JSON.stringify(e.real), p);
      await mando(p, '#r-mas', e.mas + 1); await asentada(t, p); e = await lee(p);
      t.exige(e.real.apagado && e.real.titulo === no && e.real.por === 'n-real-no' && e.real.nota === no && no.length > 15 && no !== ya, 'con una masa que no es de ningún objeto, el botón no se apaga o no dice por qué' + donde + ': ' + JSON.stringify(e.real), p);
      await ir(p, 'aprieta&m=sol&t=1.5'); await asentada(t, p); e = await lee(p);
      t.exige(!e.real.apagado && !e.real.titulo && !e.real.por, 'con el Sol apretado, el botón de su tamaño sigue apagado o sigue diciendo por qué' + donde + ': ' + JSON.stringify(e.real), p);
      await pulsa(p, '#b-real'); await asentada(t, p); e = await lee(p); t.exige(e.hash === '#aprieta&m=sol' && e.real.apagado && e.real.titulo === ya, 'el botón no devuelve el Sol a su tamaño' + donde + ': ' + e.hash, p);
      await ir(p, 'aprieta&m=sgra&t=1.5'); await asentada(t, p); await pulsa(p, '#b-real'); await asentada(t, p); e = await lee(p);
      t.exige(e.hash === '#aprieta&m=sgra' && e.tam === 0 && e.real.apagado, 'el tamaño de verdad de un agujero negro no es estar dentro de su horizonte' + donde + ': ' + e.hash, p);
    }))),

    /* La dirección dice lo que se ve. En la sala 2 la bola de la sala 1 es una cruz en el plano, y va en la dirección; si es
       un objeto a su tamaño, es su punto, sin cruz, y la dirección no la lleva. Un enlace a la sala 2 con una bola que no
       llevaría cruz no la cambia a escondidas: al volver a la sala 1 está la de siempre. Y «Ponlo en la sala 1» lleva el
       objeto elegido, a su tamaño */
    'en la sala 2, la dirección lleva la bola solo si se ve su cruz': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, { hash: 'aprieta&t=1.125', calma: true }, async p => {
      await apunta(p); await asentada(t, p); const donde = ' a ' + mide(m), [cruz, cruzDentro] = await p.eval(() => [T.ui['cv.tubola'], T.ui['cv.tubola.dentro']]), marca = await p.eval(() => T.f.masTuBola('§', '§').split('§')[0]);
      const sala = async n => { await pulsa(p, '#t-' + n); const son = await escrito(t, p); return { son, e: await lee(p) }; };
      let { son, e } = await sala('existe');
      t.exige(e.hash === '#existe&t=1.125' && son.includes(cruz) && e.resto.includes(limpia(marca)), 'con la Tierra apretada, la sala 2 no marca la bola, o su dirección no la lleva' + donde + ': ' + e.hash + '; ' + son.join(' | '), p);
      ({ e } = await sala('aprieta')); t.exige(e.hash === '#aprieta&t=1.125', 'al volver a la sala 1, la bola no es la que era' + donde + ': ' + e.hash, p);
      await ir(p, 'aprieta&t=dentro'); ({ son, e } = await sala('existe'));
      t.exige(e.hash === '#existe&t=dentro' && son.includes(cruzDentro), 'con la Tierra dentro de su horizonte, la sala 2 no lo marca' + donde + ': ' + e.hash + '; ' + son.join(' | '), p);
      await ir(p, 'aprieta&m=sol'); ({ son, e } = await sala('existe'));
      t.exige(e.hash === '#existe' && !son.includes(cruz) && !son.includes(cruzDentro) && !e.resto.includes(limpia(marca)), 'con el Sol a su tamaño, la sala 2 marca una bola, o su dirección la lleva' + donde + ': ' + e.hash + '; ' + son.join(' | '), p);
      ({ e } = await sala('aprieta')); t.exige(e.hash === '#aprieta&m=sol', 'al volver a la sala 1, el Sol no sigue a su tamaño' + donde + ': ' + e.hash, p);
      await ir(p, 'aprieta'); await asentada(t, p); await ir(p, 'existe&o=sgra&m=sol'); await asentada(t, p); e = await lee(p);
      t.exige(e.hash === '#existe&o=sgra' && e.sel === 'sgra', 'un enlace a la sala 2 con una bola sin cruz no se queda en lo que se ve' + donde + ': ' + e.hash, p);
      ({ e } = await sala('aprieta')); t.exige(e.hash === '#aprieta', 'un enlace a la sala 2 ha cambiado la bola sin que se viera' + donde + ': ' + e.hash, p);
      await ir(p, 'existe&o=sgra&m=sol&t=1.5'); await asentada(t, p); e = await lee(p); t.exige(e.hash === '#existe&o=sgra&m=sol&t=1.5', 'un enlace a la sala 2 con una bola con cruz no la conserva' + donde + ': ' + e.hash, p);
      ({ e } = await sala('aprieta')); t.exige(e.hash === '#aprieta&m=sol&t=1.5', 'la bola del enlace no llega a la sala 1' + donde + ': ' + e.hash, p);
      await ir(p, 'existe&o=j0740&t=1.125'); await asentada(t, p); await pulsa(p, '#b-ir'); await asentada(t, p); e = await lee(p);
      const foco = await p.eval(() => document.activeElement && document.activeElement.id);
      t.exige(e.hash === '#aprieta&m=j0740' && e.obj === 'j0740' && e.real.apagado && foco === 't-aprieta', '«Ponlo en la sala 1» no lleva el objeto elegido, a su tamaño, o el foco no va a la pestaña' + donde + `: ${e.hash}, foco en ${foco}`, p);
    }))),
  },
};
