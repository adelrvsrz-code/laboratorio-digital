/* precio-app.js
   Formato de números, estado de las escaleras y pintado. No contiene textos: salen de PRUEBA y TEXTOS.
   La parte pura (F, derivados, estado, navegación, geometría) se exporta para precio-check.js. */
'use strict';

/* ---------- formato (español, como en base/base-fmt.js: coma decimal, espacio fino en los miles y espacio sin salto ante %) ---------- */
const F = (() => {
  const FINO = '\u202F';   // espacio fino de no separación
  const DURO = '\u00A0';   // espacio de no separación
  const MENOS = '−';
  const PALABRAS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const signo = (x) => (x < 0 ? MENOS : '');
  const entero = (n) => {
    const s = String(Math.abs(Math.round(n)));
    // Los números de cuatro cifras no se separan: 3000, pero 300 000.
    return signo(n) + (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, FINO) : s);
  };
  const dec = (x, d) => signo(x) + Math.abs(x).toFixed(d || 0).replace('.', ',');
  const pct = (x, d) => dec(x, d) + DURO + '%';
  const millones = (n, d) => dec(n / 1e6, d == null ? 1 : d) + DURO + 'millones';
  const palabra = (n) => { if (!Number.isInteger(n) || n < 0 || n >= PALABRAS.length) throw new Error('sin palabra para ' + n); return PALABRAS[n]; };
  const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fecha = (f) => `${f[2]} de ${MESES[f[1] - 1]}`;                 // [año, mes, día] → «23 de octubre»
  const fechaLarga = (f) => `${fecha(f)} de ${f[0]}`;
  return { FINO, DURO, MENOS, entero, dec, pct, millones, palabra, mayus, fecha, fechaLarga };
})();

/* ---------- cálculo ---------- */

const diasEntre = (a, b) => Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5);
const mesesEntre = (a, b) => (b[0] - a[0]) * 12 + (b[1] - a[1]);

/* Lo que se deduce de las fechas y cifras de referencia; no se escribe a mano en ningún texto. */
function derivados(p) {
  const u = p.cifras.uk1833, e = p.cifras.eeuu2001, z = p.cifras.francia1898;
  return {
    aniosResto: u.finResto - u.vigor,
    aniosCampo: u.finCampo - u.vigor,
    aniosHastaLibres: u.finResto - u.ley,
    semanas: Math.floor(diasEntre(e.atentado, e.votoCamara) / 7),
    diasPresentadaVoto: diasEntre(e.presentada, e.votoCamara),
    senadoCuadra: e.senadoSi + e.senadoNo + e.senadoSinVoto === 100,
    mayoriaComision: e.comision - e.discrepantes,
    aniosPreso: Math.floor(mesesEntre(z.condena, z.carta) / 12),
    mesesExilio: mesesEntre(z.salida, z.regreso),
    mesesPicquart: mesesEntre(z.picquartPreso, z.picquartLibre),
    diasIndulto: diasEntre(z.rennes, z.indulto),
    aniosTrasZola: z.rehabilitacion[0] - z.muerteZola
  };
}

/* Estado: n[i] = precios aguantados en la escalera i; h[i] = escalera cerrada.
   Las funciones devuelven un estado nuevo; no modifican el que reciben. */
const vacio = (N) => ({ n: Array(N).fill(0), h: Array(N).fill(false) });

function valido(o, N, tope) {
  if (!o || !Array.isArray(o.n) || !Array.isArray(o.h) || o.n.length !== N || o.h.length !== N) return false;
  for (let i = 0; i < N; i++) {
    if (!Number.isInteger(o.n[i]) || o.n[i] < 0 || o.n[i] > tope) return false;
    if (o.h[i] !== true && o.h[i] !== false) return false;
    if (o.n[i] === tope && !o.h[i]) return false;                          // llegar arriba cierra la escalera
    if ((o.n[i] > 0 || o.h[i]) && i > 0 && !o.h[i - 1]) return false;      // las escaleras van en orden
  }
  return true;
}

function mantener(e, i, tope) {
  const n = e.n.slice(), h = e.h.slice();
  if (!h[i] && n[i] < tope) { n[i] += 1; if (n[i] === tope) h[i] = true; }
  return { n, h };
}

function soltar(e, i) {
  const h = e.h.slice();
  h[i] = true;
  return { n: e.n.slice(), h };
}

const pendiente = (e) => e.h.indexOf(false);                 // −1 si están todas cerradas
const sinEmpezar = (e) => !e.h[0] && e.n[0] === 0;
const codigo = (niveles) => niveles.join('');

function deCodigo(s, N, tope) {
  if (typeof s !== 'string' || s.length !== N || !/^\d+$/.test(s)) return null;
  const v = s.split('').map(Number);
  return v.every((x) => x <= tope) ? v : null;
}

/* Dónde hay que seguir según el estado: inicio, la escalera abierta o el resultado. */
function dondeSeguir(e) {
  const pen = pendiente(e);
  if (pen === -1) return 'resultado-' + codigo(e.n);
  return sinEmpezar(e) ? 'inicio' : 'escalera-' + (pen + 1);
}

/* Navegación por el hash: inicio, escalera-1…N, carta-1…N, resultado-XYZ (X, Y, Z = precios aguantados).
   Un resultado con código válido siempre se puede ver: si no coincide con el estado propio, es el de otra persona. */
function vistaPermitida(e, pedida, N, tope) {
  const pen = pendiente(e);
  let m;
  if ((m = /^escalera-(\d+)$/.exec(pedida))) {
    const i = Number(m[1]) - 1;
    if (i < 0 || i >= N) return 'inicio';
    if (e.h[i]) return 'carta-' + (i + 1);
    return pen === i ? pedida : 'escalera-' + (pen + 1);
  }
  if ((m = /^carta-(\d+)$/.exec(pedida))) {
    const i = Number(m[1]) - 1;
    if (i < 0 || i >= N) return 'inicio';
    return e.h[i] ? pedida : dondeSeguir(e);
  }
  if ((m = /^resultado(?:-(\d+))?$/.exec(pedida))) {
    if (m[1] && deCodigo(m[1], N, tope)) return pedida;
    return dondeSeguir(e);
  }
  return 'inicio';
}

const esAjeno = (e, cod) => pendiente(e) !== -1 || codigo(e.n) !== cod;

function extremos(niveles) {
  const max = Math.max.apply(null, niveles), min = Math.min.apply(null, niveles);
  const idx = (v) => niveles.map((x, i) => (x === v ? i : -1)).filter((i) => i !== -1);
  return { max, min, iguales: max === min, idxMax: idx(max), idxMin: idx(min) };
}

/* Tamaño de la pesa: de 0,46 (ningún precio aguantado) a 1 (todos). Las pesas de un juego son semejantes entre sí. */
const escala = (n, tope) => 0.46 + (0.54 * n) / tope;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { F, diasEntre, mesesEntre, derivados, vacio, valido, mantener, soltar, pendiente, sinEmpezar, codigo, deCodigo, dondeSeguir, vistaPermitida, esAjeno, extremos, escala };
}

/* ---------- página ---------- */
if (typeof document !== 'undefined') (function () {
  const P = PRUEBA, T = TEXTOS, N = P.escaleras.length, TOPE = P.precios, D = derivados(P);
  const CLAVE = P.id;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const main = $('#main'), cab = $('#cab'), estante = $('#estante'), secInicio = $('#inicio'), vista = $('#vista');

  /* --- estado: solo en esta pestaña; nada sale del navegador --- */
  function cargar() {
    try {
      const o = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
      if (valido(o, N, TOPE)) return { n: o.n.slice(), h: o.h.slice() };
    } catch (err) { /* sin almacenamiento: se sigue en memoria */ }
    return vacio(N);
  }
  function guardar() { try { sessionStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (err) { /* idem */ } }
  let estado = cargar();

  /* --- la repisa: se crea una vez y solo cambian tamaños y rótulos, para que la pesa crezca a la vista --- */
  /* Silueta de la pesa a tamaño completo, con la base centrada en el origen: cuerpo, cuello y pomo en un solo trazo. */
  const FORMA = '<path d="M-37 0H37L30-58H7V-66H8A5 5 0 0 0 8-76H-8A5 5 0 0 0-8-66H-7V-58H-30Z"/>';
  estante.innerHTML = P.escaleras.map((e) => `
    <li class="pesa-item" data-estado="sin" data-hist="no">
      <div class="plato">
        <svg class="pesa" viewBox="18 16 84 82" aria-hidden="true" focusable="false">
          <g transform="translate(60 96)">
            <g class="molde">${FORMA}</g>
            <g class="propia">${FORMA}<line x1="-29" y1="-50" x2="29" y2="-50"/></g>
            <g class="ajena"><g class="halo">${FORMA}</g><g class="trazo">${FORMA}</g></g>
          </g>
        </svg>
      </div>
      <p class="pesa-nombre">${esc(e.nombre)}</p>
      <p class="pesa-estado"></p>
      <p class="pesa-hist" hidden></p>
    </li>`).join('');
  const piezas = Array.prototype.map.call(estante.children, (li) => ({
    li, propia: $('.propia', li), ajena: $('.ajena', li), txt: $('.pesa-estado', li), hist: $('.pesa-hist', li)
  }));

  /* niveles y cerradas: lo que se enseña (el estado propio o el de un enlace); actual: escalera en juego o −1. */
  function pintarEstante(niveles, cerradas, actual) {
    piezas.forEach((z, i) => {
      const n = niveles[i], k = P.escaleras[i].carta;
      const est = cerradas[i] ? 'sellada' : (i === actual || n > 0 ? 'juego' : 'sin');
      const s = escala(n, TOPE);
      z.li.dataset.estado = est;
      z.li.dataset.hist = cerradas[i] ? 'si' : 'no';
      if (i === actual) z.li.setAttribute('aria-current', 'step'); else z.li.removeAttribute('aria-current');
      z.propia.style.transform = `scale(${est === 'sin' ? 0 : s.toFixed(3)})`;
      z.ajena.style.transform = `scale(${escala(k.nivel, TOPE).toFixed(3)})`;
      z.txt.textContent = est === 'sellada' ? T.estante.sellada(n, TOPE) : T.estante[est];
      z.hist.textContent = T.estante.historia(k.corto, k.nivel, TOPE);
      z.hist.hidden = !cerradas[i];
    });
  }

  /* --- piezas de texto --- */
  function htmlFuentes(ids) {
    if (!ids || !ids.length) return '';
    const enlaces = ids.map((id) => `<a href="${esc(P.fuentes[id].url)}">${esc(P.fuentes[id].corto)}</a>`).join(', ');
    return `<span class="fte">${esc(ids.length > 1 ? T.carta.fuentes : T.carta.fuente)}: ${enlaces}</span>`;
  }
  const htmlMigas = () => `<p class="migas"><a href="#inicio">${esc(T.marca)}</a></p>`;
  const htmlTituloOculto = () => `<h1 class="oculto">${esc(T.titulo)}</h1>`;   // las vistas de paso no enseñan titular, pero la página lo conserva
  const comillas = (s) => '«' + s + '»';

  /* --- vistas --- */
  function pintarInicio() {
    cab.innerHTML = `<h1 tabindex="-1">${esc(T.titulo)}</h1>`;
    const hueco = $('#arranque-botones');
    if (!hueco) return;
    if (sinEmpezar(estado)) {
      hueco.innerHTML = `<a class="boton" href="#escalera-1">${esc(T.inicio.empezar)}</a>`;
    } else {
      const destino = dondeSeguir(estado);
      hueco.innerHTML = `<a class="boton" href="#${destino}">${esc(pendiente(estado) === -1 ? T.inicio.verResultado : T.inicio.seguir)}</a>
        <button type="button" class="boton sec" data-ac="de-cero">${esc(T.inicio.deCero)}</button>`;
    }
  }

  function pintarEscalera(i) {
    const e = P.escaleras[i], n = estado.n[i], pr = e.precios[n];
    const marcas = e.precios.map((_, k) => `<i class="${k < n ? 'hecha' : k === n ? 'actual' : ''}"></i>`).join('');
    const opcion = (ac, rotulo, texto) => `<button type="button" class="opcion" data-ac="${ac}"><span class="op-rot">${esc(rotulo)}</span><span class="op-txt">${esc(texto)}</span></button>`;
    cab.innerHTML = htmlMigas() + htmlTituloOculto();
    vista.innerHTML = `
      <article class="paso" data-i="${i}">
        <p class="orden">${esc(T.paso.orden(i + 1, N))}</p>
        ${n === 0 ? `<p class="situacion">${esc(e.situacion)}</p>` : ''}
        <p class="principio">${esc(e.principio)}</p>
        <div class="precio">
          <h2 class="precio-tit" tabindex="-1"><span class="marcas" aria-hidden="true">${marcas}</span>${esc(T.paso.precio(n + 1, TOPE))}</h2>
          <p class="precio-texto">${esc(pr.texto)}</p>
        </div>
        <div class="opciones">
          ${opcion('mantener', T.paso.mantener, pr.mantener)}
          ${opcion('soltar', T.paso.soltar, pr.soltar)}
        </div>
      </article>`;
  }

  function pintarCarta(i) {
    const e = P.escaleras[i], k = e.carta, n = estado.n[i];
    const cert = (c) => T.certeza[c];
    const datos = k.datos.map((x) => `<li>${esc(x.texto(F, P, D))}<span class="meta"><span class="cert">${esc(cert(x.certeza))}</span>${htmlFuentes(x.fuentes)}</span></li>`).join('');
    const lecturas = k.lecturas.map((x) => `<div class="lectura"><h4>${esc(x.titulo)}</h4><p>${esc(x.texto(F, P, D))}</p>${x.fuentes.length ? `<p>${htmlFuentes(x.fuentes)}</p>` : ''}</div>`).join('');
    cab.innerHTML = htmlMigas() + htmlTituloOculto();
    vista.innerHTML = `
      <article class="carta" data-i="${i}">
        <p class="orden">${esc(e.nombre)}</p>
        <h2 class="carta-lugar" tabindex="-1">${esc(k.lugar)}</h2>
        <p class="carta-titular">${esc(k.titular)}</p>
        <dl class="compara">
          <div><dt>${esc(T.carta.rotuloTu)}</dt><dd>${esc(T.carta.tu(n, TOPE))}</dd></div>
          <div><dt>${esc(T.carta.rotuloEllos)}</dt><dd>${esc(k.ellos)}</dd></div>
        </dl>
        <p class="analogia">${esc(k.analogia)}</p>
        <p class="carta-texto">${esc(k.texto.texto(F, P, D))} ${htmlFuentes(k.texto.fuentes)}</p>
        <ul class="sabia">${datos}</ul>
        <section class="lecturas-bloque"><h3>${esc(T.carta.lecturas)}</h3><div class="lecturas">${lecturas}</div></section>
        <section class="luego"><h3>${esc(T.carta.despues)}</h3><p>${esc(k.despues.texto(F, P, D))}</p><p>${htmlFuentes(k.despues.fuentes)}</p></section>
        <div class="nav"><button type="button" class="boton" data-ac="seguir">${esc(i + 1 < N ? T.carta.siguiente : T.carta.ultimo)}</button></div>
      </article>`;
  }

  function pintarResultado(niveles, ajeno) {
    const R = T.resultado, x = extremos(niveles);
    const nombres = (idx) => idx.map((i) => comillas(P.escaleras[i].nombre));
    const frase = x.iguales ? R.iguales(x.max, TOPE) : R.mas(nombres(x.idxMax), x.max, TOPE) + ' ' + R.menos(nombres(x.idxMin), x.min);
    const filas = P.escaleras.map((e, i) => `<li><span class="res-nombre">${esc(e.nombre)}</span>
      <span class="res-linea">${esc((ajeno ? R.filaAjena : R.fila)(niveles[i], TOPE, e.carta.lugar, e.carta.nivel))}</span>
      ${ajeno ? '' : `<a class="res-enlace" href="#carta-${i + 1}">${esc(R.verCarta)}<span class="oculto">: ${esc(e.carta.lugar)}</span></a>`}</li>`).join('');
    const copia = T.copia(
      P.escaleras.map((e, i) => `${comillas(e.nombre)}, ${T.estante.sellada(niveles[i], TOPE)}`).join('; '),
      P.escaleras.map((e) => T.estante.historia(e.carta.corto, e.carta.nivel, TOPE)).join('; '));
    cab.innerHTML = `${htmlMigas()}<h1 tabindex="-1">${esc(ajeno ? R.tituloAjeno : R.titulo)}</h1>`;
    vista.innerHTML = `
      <article class="res">
        <p class="leyenda">${esc(ajeno ? T.estante.leyendaAjena : T.estante.leyenda)}</p>
        ${ajeno ? `<p class="res-frase">${esc(R.ajeno)}</p>` : `<p class="res-frase">${esc(frase)}</p>`}
        <ol class="res-lista">${filas}</ol>
        <p class="aviso">${esc(R.aviso)}</p>
        ${ajeno
          ? `<p class="acciones"><button type="button" class="boton" data-ac="propia">${esc(pendiente(estado) === -1 ? R.verMias : R.hacer)}</button></p>`
          : `<p class="acciones">
              <button type="button" class="boton" data-ac="copiar">${esc(T.acciones.copiar)}</button>
              <button type="button" class="boton sec" data-ac="reiniciar">${esc(T.acciones.reiniciar)}</button>
            </p>
            <div class="copia-manual" hidden>
              <label for="copia-texto">${esc(T.acciones.manual)}</label>
              <textarea id="copia-texto" readonly rows="4">${esc(copia)}</textarea>
            </div>`}
      </article>`;
  }

  /* --- navegación --- */
  function pintar(mover) {
    let pedida = 'inicio';
    try { pedida = decodeURIComponent((location.hash || '').slice(1)) || 'inicio'; } catch (err) { /* hash ilegible */ }
    const v = vistaPermitida(estado, pedida, N, TOPE);
    if (v !== pedida) { try { history.replaceState(null, '', '#' + v); } catch (err) { /* se pinta igualmente */ } }

    const tipo = v.split('-')[0];                       // inicio | escalera | carta | resultado
    const num = Number(v.split('-')[1]) - 1;
    secInicio.hidden = tipo !== 'inicio';
    vista.hidden = tipo === 'inicio';
    document.body.setAttribute('data-vista', tipo);     // el pie se oculta mientras se responde
    if (tipo === 'inicio') vista.innerHTML = '';

    if (tipo === 'inicio') { pintarInicio(); pintarEstante(estado.n, estado.h, -1); }
    else if (tipo === 'escalera') { pintarEscalera(num); pintarEstante(estado.n, estado.h, num); }
    else if (tipo === 'carta') { pintarCarta(num); pintarEstante(estado.n, estado.h, -1); }
    else {
      const cod = v.slice('resultado-'.length), niveles = deCodigo(cod, N, TOPE), ajeno = esAjeno(estado, cod);
      pintarResultado(niveles, ajeno);
      pintarEstante(niveles, niveles.map(() => true), -1);
    }

    if (mover) {
      const foco = $('[tabindex="-1"]', tipo === 'escalera' || tipo === 'carta' ? vista : cab);
      window.scrollTo(0, 0);
      if (foco) foco.focus({ preventScroll: true });
    }
  }

  /* reemplazar: la vista nueva ocupa el sitio de la actual en el historial (de la escalera a su carta),
     para que «atrás» recorra carta, carta, inicio sin pasos muertos. */
  function ir(v, reemplazar) {
    if ((location.hash || '').slice(1) === v) { pintar(true); return; }
    if (reemplazar) {
      try { history.replaceState(null, '', '#' + v); pintar(true); return; } catch (err) { /* se intenta por el hash */ }
    }
    location.hash = v;
  }

  /* --- eventos --- */
  main.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ac]');
    if (!b) return;
    const ac = b.dataset.ac;
    if (ac === 'mantener' || ac === 'soltar') {
      const i = Number(b.closest('[data-i]').dataset.i);
      estado = ac === 'mantener' ? mantener(estado, i, TOPE) : soltar(estado, i);
      guardar();
      if (estado.h[i]) ir('carta-' + (i + 1), true); else pintar(true);
    } else if (ac === 'seguir') {
      const i = Number(b.closest('[data-i]').dataset.i);
      ir(i + 1 < N ? 'escalera-' + (i + 2) : 'resultado-' + codigo(estado.n));
    } else if (ac === 'reiniciar' || ac === 'de-cero') {
      estado = vacio(N);
      guardar();
      ir(ac === 'de-cero' ? 'escalera-1' : 'inicio');
    } else if (ac === 'propia') {
      ir(dondeSeguir(estado));
    } else if (ac === 'copiar') {
      const caja = $('.copia-manual', vista), area = $('#copia-texto', vista);
      const aMano = () => { caja.hidden = false; area.focus(); area.select(); };
      try {
        navigator.clipboard.writeText(area.value).then(() => {
          b.textContent = T.acciones.copiado;
          setTimeout(() => { b.textContent = T.acciones.copiar; }, 2200);
        }, aMano);
      } catch (err) { aMano(); }
    }
  });

  window.addEventListener('hashchange', () => pintar(true));

  /* --- lista completa de fuentes al pie --- */
  const lista = $('#lista-fuentes');
  if (lista) {
    lista.innerHTML = Object.keys(P.fuentes).map((id) => `<li><a href="${esc(P.fuentes[id].url)}">${esc(P.fuentes[id].titulo)}</a></li>`).join('');
  }

  pintar(false);
})();
