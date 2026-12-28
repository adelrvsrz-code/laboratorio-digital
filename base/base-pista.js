/* Base compartida del laboratorio: la pista de la primera visita (#hint) no tapa lo que hay escrito en el dibujo ni lo que se pulsa.
   Cada exposición la pone donde menos estorba, pero los rótulos cambian de sitio con la pantalla y con el idioma, y en un móvil caía
   encima de alguno. Mientras está, aquí se apunta dónde se escribe cada texto en el lienzo; si pisa alguno, se corre al hueco más
   cercano, y si no cabe en ninguno se estrecha, con más renglones. Donde ni así cabe no sale: lo que dice está también en la ayuda.
   Si el mismo sitio lleva un aviso que hay que leer (data-aviso), no se esconde: donde no hay hueco va donde lo pone la exposición.
   Y si la exposición no quiere que tape algo que no es un rótulo ni un mando (la caja de «Relativa a qué», que es de lo que habla su
   pista), lo dice en data-evita: «izquierda,arriba,derecha,abajo», en píxeles de la ventana; si son varias zonas, separadas por «;».
   El ensamblado lo pone en todas, con base-pista.css (base-build.js); cuando la pista se va, el lienzo vuelve a ser el de siempre. */
(function () {
'use strict';
const pista = document.getElementById('hint'), cv = document.getElementById('scene'); if (!pista || !cv) return;
/* AIRE: lo que se separa de un rótulo; MUESTRA: y por su izquierda, donde algunos llevan un punto de su color; ROCE: lo que puede entrar en la
   zona de un mando, que es mayor que su dibujo; ANCHOS: los que se prueban, respecto al suyo; SUELTOS: los rótulos que no van en el lienzo
   sino en la página; CADA: ms entre dos miradas a la página */
const AIRE = 3, MUESTRA = 16, ROCE = 3, ANCHOS = [1, .8, .65], SUELTOS = '.cap b,.cap span', MANDOS = 'button,a[href],input,select', CADA = 300;
const ctx = cv.getContext('2d'), de = CanvasRenderingContext2D.prototype, est = pista.style;
/* sitio: a dónde se corre y con qué ancho; null, si está bien donde la pone la exposición, y false, si no hay hueco */
let escrito = [], puesto = [], espera = false, clave = '', sitio = null;
const caja = () => pista.getBoundingClientRect(), callada = () => pista.classList.contains('off') || est.visibility === 'hidden';      /* la exposición la ha quitado o la ha escondido */
const evita = () => (pista.dataset.evita || '').split(';').map(z => z.split(',').map(Number)).filter(z => z.length === 4 && z.every(isFinite));
function forma(parte, ancho) {
  est.translate = ''; if (parte === 1) { delete pista.dataset.cabe; return; }
  pista.dataset.cabe = 'estrecha'; est.setProperty('--estrecha', Math.round(ancho * parte) + 'px');
}

/* Cada fotograma empieza borrando el lienzo: lo que hubiera escrito ya no cuenta. Mientras dibuja, la pista está como la hizo la exposición,
   que en algunas la mide entonces; al acabar, y antes de que se vea, se corre */
ctx.clearRect = function (...a) {
  escrito = []; if (!espera) { espera = true; if (!callada()) forma(1); queueMicrotask(() => { espera = false; coloca(); }); }
  return de.clearRect.apply(this, a);
};
ctx.fillText = function (s, x, y, ...a) {
  if (this.globalAlpha > .05 && String(s).trim()) {
    const m = this.measureText(s), t = this.getTransform(), k = cv.width / cv.clientWidth, X = [x - m.actualBoundingBoxLeft, x + m.actualBoundingBoxRight], Y = [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent];
    const p = X.flatMap(x => Y.map(y => [(t.a * x + t.c * y + t.e) / k, (t.b * x + t.d * y + t.f) / k])), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    escrito.push([Math.min(...xs) - MUESTRA, Math.min(...ys) - AIRE, Math.max(...xs) + AIRE, Math.max(...ys) + AIRE]);
  }
  return de.fillText.call(this, s, x, y, ...a);
};

/* el hueco más cercano a donde la quiere la exposición, con el mayor ancho que lo tenga; a los lados cuesta el doble, que centrada se lee como
   de todo el dibujo */
function hueco(ancho, libre) {
  const borde = (s, lado, si) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect()[lado] : si; }, techo = borde('.arriba,.top', 'bottom', 0) + 4, suelo = borde('#dock,.bottom', 'top', innerHeight) - 4;
  for (const parte of ANCHOS) {
    forma(parte, ancho); const { left, top, width: w, height: h } = caja(); let mejor = false, lejos = Infinity;
    const prueba = (x, y) => { const d = Math.hypot(2 * (x - left), y - top); if (d < lejos && libre(x, y, w, h)) { lejos = d; mejor = { parte, x, y, w, h }; } };
    prueba(left, top); for (let y = techo; y <= suelo - h; y += 3) { prueba(left, y); for (let x = 6; x <= innerWidth - 6 - w; x += 8) prueba(x, y); }
    if (mejor) return mejor;
  }
  return false;
}
/* Una vez corrida, ahí se queda mientras no la pise nada, para que no vaya de un lado a otro detrás de los rótulos; si la exposición le cambia el
   sitio o el tamaño, se empieza de nuevo. Donde no hay hueco no se busca en cada fotograma, sino de vez en cuando (busca) */
function coloca(busca) {
  if (callada()) return; forma(1);
  const r = caja(), o = cv.getBoundingClientRect(), k = [innerWidth, innerHeight, r.left, r.top, r.width, r.height, pista.dataset.evita].join(), ocupa = [...escrito.map(c => [c[0] + o.left, c[1] + o.top, c[2] + o.left, c[3] + o.top]), ...puesto, ...evita()];
  const libre = (x, y, w, h) => x >= 0 && x + w <= innerWidth && !ocupa.some(c => x < c[2] && x + w > c[0] && y < c[3] && y + h > c[1]);
  if (k !== clave) { clave = k; sitio = null; }
  if (sitio === false ? busca : sitio ? !libre(sitio.x, sitio.y, sitio.w, sitio.h) : !libre(r.left, r.top, r.width, r.height)) sitio = hueco(r.width, libre);
  forma(sitio ? sitio.parte : 1, r.width);
  if (sitio) { const s = caja(); est.translate = `${Math.round(sitio.x - s.left)}px ${Math.round(sitio.y - s.top)}px`; }
  else if (sitio === false && !pista.hasAttribute('data-aviso')) pista.dataset.cabe = 'no';
}
/* lo que no está en el lienzo se mira de vez en cuando, que un dibujo quieto no avisa. Una ficha cerrada ocupa su sitio, pero no se ve */
const seVe = e => !e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
const cajas = (s, n) => [...document.querySelectorAll(s)].filter(seVe).map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - n, r.top - n, r.right + n, r.bottom + n]);
const turno = setInterval(() => {
  if (!pista.isConnected) { clearInterval(turno); delete ctx.clearRect; delete ctx.fillText; return; }
  if (!callada()) { puesto = [...cajas(SUELTOS, AIRE), ...cajas(MANDOS, -ROCE)]; coloca(true); }
}, CADA);
})();
