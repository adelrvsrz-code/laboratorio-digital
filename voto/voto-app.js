/* voto-app.js
   Formato de números, puntuación y pintado. No contiene textos: salen de ESCENARIO y TEXTOS.
   La parte pura (F, derivados, valorHaciaNo, puntuar, ladoDeRespuesta) se exporta para voto-check.js. */
'use strict';

/* ---------- formato (español: coma decimal, espacio fino en miles y ante %) ---------- */
const F = (() => {
  const FINO = ' ';   // espacio fino de no separación
  const DURO = ' ';   // espacio de no separación
  const MENOS = '−';
  const signo = (x) => (x < 0 ? MENOS : '');
  const entero = (n) => {
    const s = String(Math.abs(Math.round(n)));
    // Los números de cuatro cifras no se separan: 1780, pero 38 254.
    return signo(n) + (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, FINO) : s);
  };
  const dec = (x, d) => signo(x) + Math.abs(x).toFixed(d || 0).replace('.', ',');
  const pct = (x, d) => dec(x, d) + FINO + '%';
  const millones = (n, d) => dec(n / 1e6, d == null ? 1 : d) + DURO + 'millones';
  return { FINO, DURO, MENOS, entero, dec, pct, millones };
})();

/* ---------- cálculo ---------- */

/* Porcentajes que se derivan del escrutinio oficial; no se escriben a mano en ningún texto. */
function derivados(o) {
  const validos = o.si + o.no;
  return {
    validos,
    cuadra: o.si + o.no + o.nulos + o.blancos === o.total,
    pctSiValidos: (100 * o.si) / validos,
    pctNoValidos: (100 * o.no) / validos,
    pctSiTotal: (100 * o.si) / o.total,
    pctNoTotal: (100 * o.no) / o.total
  };
}

/* idx: 0 primera voz, sin dudas · 1 primera voz, con dudas · 2 ninguna · 3 segunda, con dudas · 4 segunda, sin dudas.
   Devuelve de −2 (hacia el Sí) a +2 (hacia el No). */
function valorHaciaNo(dilema, idx) {
  const pos = idx - 2;
  return (dilema.voces[1].lado === 'no' ? pos : -pos) || 0;   // «|| 0» evita el cero negativo
}

function ladoDeRespuesta(dilema, idx) {
  if (idx === 2) return null;
  return dilema.voces[idx < 2 ? 0 : 1].lado;
}

/* pesoIdx: índice del dilema que cuenta doble, o −1 si todos pesan igual. */
function puntuar(esc, respuestas, pesoIdx) {
  const filas = esc.dilemas.map((d, i) => {
    const peso = i === pesoIdx ? 2 : 1;
    const valor = valorHaciaNo(d, respuestas[i]);
    return { id: d.id, valor, peso, puntos: valor * peso };
  });
  const suma = filas.reduce((a, x) => a + x.puntos, 0);
  const max = filas.reduce((a, x) => a + 2 * x.peso, 0);
  const abs = Math.abs(suma);
  let banda;
  if (10 * abs <= max) banda = 'indeciso';                 // hasta una décima del máximo
  else banda = (suma > 0 ? 'no' : 'si') + (2 * abs > max ? '-claro' : '-cerca');   // más de la mitad: claro
  return { filas, suma, max, banda };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { F, derivados, valorHaciaNo, ladoDeRespuesta, puntuar };
}

/* ---------- página ---------- */
if (typeof document !== 'undefined') (function () {
  const E = ESCENARIO, T = TEXTOS, N = E.dilemas.length, D = derivados(E.oficial);
  const CLAVE = 'voto-' + E.id;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const secInicio = $('#inicio'), secPaso = $('#paso'), secRes = $('#resultado'), main = $('#main');

  /* --- estado: solo en esta pestaña; nada sale del navegador --- */
  const vacio = () => ({ r: E.dilemas.map(() => null), p: null });
  function cargar() {
    try {
      const o = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
      const okR = o && Array.isArray(o.r) && o.r.length === N && o.r.every((x) => x === null || (Number.isInteger(x) && x >= 0 && x <= 4));
      const okP = o && (o.p === null || (Number.isInteger(o.p) && o.p >= -1 && o.p < N));
      if (okR && okP) return o;
    } catch (err) { /* sin almacenamiento: se sigue en memoria */ }
    return vacio();
  }
  function guardar() { try { sessionStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (err) { /* idem */ } }
  let estado = cargar();

  /* --- piezas --- */
  function htmlFuentes(ids) {
    if (!ids || !ids.length) return '';
    const enlaces = ids.map((id) => `<a href="${esc(E.fuentes[id].url)}">${esc(E.fuentes[id].corto)}</a>`).join(', ');
    return `<span class="fte">${esc(ids.length > 1 ? T.fichas.fuentes : T.fichas.fuente)}: ${enlaces}</span>`;
  }

  function htmlPapeleta(marca, trazo) {
    const clave = marca || 'ninguna';
    const raya = '<svg class="pap-trazo" viewBox="0 0 24 44" aria-hidden="true" focusable="false"><path d="M13.5 3C11.2 13 14 24 10.8 41" pathLength="1"/></svg>';
    const opcion = (k) => `<div class="pap-opcion"><span class="pap-linea">${marca === k ? raya : ''}</span><span class="pap-letra">${esc(T.lado[k])}</span></div>`;
    return `<figure class="papeleta" data-marca="${clave}" data-trazo="${trazo || ''}">
      <div class="pap-hoja" role="img" aria-label="${esc(T.papeleta.aria.base + ' ' + T.papeleta.aria[clave])}">
        <p class="pap-tit">Plebiscito</p>
        <p class="pap-sub">Presidente de la República</p>
        <p class="pap-nombre">Augusto Pinochet Ugarte</p>
        ${opcion('si')}${opcion('no')}
      </div>
      <figcaption>${esc(T.papeleta.pie[trazo || 'ninguna'])}</figcaption>
    </figure>`;
  }

  const htmlMigas = () => `<p class="migas"><a href="#inicio">${esc(T.marca)}</a><span>${esc(E.corto)}</span></p>`;
  const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1);   // solo la inicial: «Sí» y «No» conservan la suya

  function describir(d, idx) {
    const lado = ladoDeRespuesta(d, idx);
    if (!lado) return T.empuje.neutra;
    return (idx === 0 || idx === 4 ? T.empuje.fuerte : T.empuje.leve)(T.lado[lado]);
  }

  /* --- vistas --- */
  function pintarPregunta(i) {
    const d = E.dilemas[i], r = estado.r[i];
    const radio = (v, txt, voz) => `<label class="opcion"><input type="radio" name="r" value="${v}"${r === v ? ' checked' : ''}${voz ? ` aria-describedby="${voz}"` : ''}><span>${esc(txt)}</span></label>`;
    const lineas = E.dilemas.map((_, k) => `<span class="pr${estado.r[k] !== null ? ' hecha' : ''}${k === i ? ' actual' : ''}"></span>`).join('');
    secPaso.innerHTML = `
      <form class="pregunta" data-i="${i}" novalidate>
        ${htmlMigas()}
        <div class="progreso" role="img" aria-label="${esc(T.pregunta.de(i + 1, N))}">${lineas}</div>
        <h2 class="tema" tabindex="-1"><span class="orden">${esc(T.pregunta.de(i + 1, N))}</span>${esc(d.tema)}</h2>
        <p class="contexto">${esc(d.contexto(F, E))}</p>
        <p class="leyenda" id="leyenda">${esc(T.pregunta.leyenda)}</p>
        <div class="voces" role="radiogroup" aria-labelledby="leyenda">
          <div class="voz voz-1">
            <p class="voz-texto" id="voz-1">${esc(d.voces[0].texto)}</p>
            ${radio(0, T.opciones.fuerte, 'voz-1')}${radio(1, T.opciones.leve, 'voz-1')}
          </div>
          <div class="medio">${radio(2, T.opciones.neutra)}</div>
          <div class="voz voz-2">
            <p class="voz-texto" id="voz-2">${esc(d.voces[1].texto)}</p>
            ${radio(4, T.opciones.fuerte, 'voz-2')}${radio(3, T.opciones.leve, 'voz-2')}
          </div>
        </div>
        <div class="nav">
          <button type="button" class="boton sec" data-ac="atras">${esc(T.pregunta.anterior)}</button>
          <button type="submit" class="boton"${r === null ? ' disabled' : ''}>${esc(T.pregunta.siguiente)}</button>
        </div>
      </form>`;
  }

  function pintarPeso() {
    const radio = (v, txt) => `<label class="opcion"><input type="radio" name="p" value="${v}"${estado.p === v ? ' checked' : ''}><span>${esc(txt)}</span></label>`;
    secPaso.innerHTML = `
      <form class="peso" novalidate>
        ${htmlMigas()}
        <h2 class="tema" tabindex="-1" id="peso-tit">${esc(T.peso.titulo)}</h2>
        <p class="contexto">${esc(T.peso.texto)}</p>
        <div class="lista-peso" role="radiogroup" aria-labelledby="peso-tit">
          ${E.dilemas.map((d, i) => radio(i, d.tema)).join('')}
          ${radio(-1, T.peso.igual)}
        </div>
        <div class="nav">
          <button type="button" class="boton sec" data-ac="atras-peso">${esc(T.pregunta.anterior)}</button>
          <button type="submit" class="boton"${estado.p === null ? ' disabled' : ''}>${esc(T.peso.ver)}</button>
        </div>
      </form>`;
  }

  function htmlEmpuje(res) {
    const tope = 4;   // 2 puntos × peso doble: ancho máximo de una barra
    const filas = res.filas.map((fila, i) => {
      const d = E.dilemas[i];
      const frac = fila.puntos / tope;                       // −1 … 1
      const barra = fila.puntos === 0
        ? '<i class="cero"></i>'
        : `<i style="--izq:${(50 + Math.min(0, frac) * 50).toFixed(2)}%;--ancho:${(Math.abs(frac) * 50).toFixed(2)}%"></i>`;
      return `<li>
        <span class="emp-tema">${esc(d.tema)}${fila.peso === 2 ? ` <b class="emp-doble">${esc(T.empuje.doble)}</b>` : ''}
          <span class="emp-resp">${esc(describir(d, estado.r[i]))}</span></span>
        <span class="emp-via">${barra}</span>
      </li>`;
    }).join('');
    const lado = res.suma > 0 ? T.lado.no : T.lado.si;
    return `<section class="bloque">
      <h2>${esc(T.empuje.titulo)}</h2>
      <div class="emp-ejes" aria-hidden="true"><span></span><span class="emp-extremos"><span>${esc(T.lado.si)}</span><span>${esc(T.lado.no)}</span></span></div>
      <ol class="emp">${filas}</ol>
      <p class="emp-total">${esc(T.empuje.total(res.suma, res.max, lado))}</p>
    </section>`;
  }

  function htmlVotacion() {
    return `<section class="bloque">
      <h2>${esc(T.votacion.titulo)}</h2>
      <div class="barra-real" role="img" aria-label="${esc(T.lado.si + ' ' + F.pct(D.pctSiValidos, 2) + ', ' + T.lado.no + ' ' + F.pct(D.pctNoValidos, 2))}">
        <span class="br-si" style="flex:${D.pctSiValidos.toFixed(2)}">${esc(T.lado.si)} ${F.pct(D.pctSiValidos, 2)}</span>
        <span class="br-no" style="flex:${D.pctNoValidos.toFixed(2)}">${esc(T.lado.no)} ${F.pct(D.pctNoValidos, 2)}</span>
      </div>
      <p class="lectura">${esc(T.votacion.texto(F, E, D))}</p>
      <p>${htmlFuentes(E.fuentesVotacion)}</p>
    </section>`;
  }

  function htmlFichas() {
    const cert = (c) => { const t = T.certeza[c]; return typeof t === 'function' ? t(F, E) : t; };
    const fichas = E.dilemas.map((d, i) => {
      const k = d.ficha;
      const bando = (lado, titulo) => `<div class="bando"><h4>${esc(titulo)}</h4><p>${esc(k[lado].texto(F, E))}</p><p>${htmlFuentes(k[lado].fuentes)}</p></div>`;
      const sabia = k.entonces.map((x) => `<li>${esc(x.texto(F, E))}<span class="meta"><span class="cert">${esc(cert(x.certeza))}</span>${htmlFuentes(x.fuentes)}</span></li>`).join('');
      return `<article class="ficha">
        <header><h3>${esc(d.tema)}</h3><p class="ficha-tu">${esc(T.fichas.tuRespuesta)}: ${esc(minuscula(describir(d, estado.r[i])))}.</p></header>
        <div class="bandos">${bando('si', T.fichas.enSi)}${bando('no', T.fichas.enNo)}</div>
        <div><h4>${esc(T.fichas.entonces)}</h4><ul class="sabia">${sabia}</ul></div>
        <div class="luego"><h4>${esc(T.fichas.despues)}</h4><p>${esc(k.despues.texto(F, E))}</p><p>${htmlFuentes(k.despues.fuentes)}</p></div>
      </article>`;
    }).join('');
    return `<section class="bloque"><h2>${esc(T.fichas.titulo)}</h2>${fichas}</section>`;
  }

  function pintarResultado() {
    const res = puntuar(E, estado.r, estado.p);
    const banda = T.bandas[res.banda];
    const explica = T.explicacion[banda.lado || 'indeciso'](F, E, D);
    secRes.innerHTML = `
      <article class="res" data-banda="${res.banda}">
        ${htmlMigas()}
        <h1 tabindex="-1">${esc(banda.titular)}</h1>
        <div class="res-cab">
          ${htmlPapeleta(banda.marca, banda.trazo)}
          <div class="res-texto">
            <p>${esc(explica)}</p>
            <p class="aviso">${esc(T.aviso)}</p>
            <p class="acciones">
              <button type="button" class="boton" data-ac="copiar">${esc(T.acciones.copiar)}</button>
              <button type="button" class="boton sec" data-ac="reiniciar">${esc(T.acciones.reiniciar)}</button>
            </p>
            <div class="copia-manual" hidden>
              <label for="copia-texto">${esc(T.acciones.manual)}</label>
              <textarea id="copia-texto" readonly rows="4">${esc(T.copia(banda, F, E, D))}</textarea>
            </div>
          </div>
        </div>
        ${htmlEmpuje(res)}
        ${htmlVotacion()}
        ${htmlFichas()}
        <section class="bloque"><h2>${esc(T.despues.titulo)}</h2><p class="lectura">${esc(E.despues.texto(F, E))}</p><p>${htmlFuentes(E.despues.fuentes)}</p></section>
      </article>`;
  }

  /* --- navegación por el hash: #inicio, #pregunta-1 … #pregunta-5, #peso, #resultado --- */
  function vistaPermitida(v) {
    const primeraSin = estado.r.indexOf(null);              // −1 si están todas
    const hastaDonde = primeraSin === -1 ? 'peso' : (primeraSin === 0 ? 'inicio' : 'pregunta-' + (primeraSin + 1));
    const m = /^pregunta-(\d+)$/.exec(v);
    if (m) {
      const i = Number(m[1]) - 1;
      if (i < 0 || i >= N) return 'inicio';
      return primeraSin !== -1 && i > primeraSin ? 'pregunta-' + (primeraSin + 1) : v;
    }
    if (v === 'peso') return primeraSin === -1 ? v : hastaDonde;
    if (v === 'resultado') return primeraSin === -1 ? (estado.p === null ? 'peso' : v) : hastaDonde;
    return 'inicio';
  }

  function pintar(mover) {
    let pedida = 'inicio';
    try { pedida = decodeURIComponent((location.hash || '').slice(1)) || 'inicio'; } catch (err) { /* hash ilegible */ }
    const v = vistaPermitida(pedida);
    if (v !== pedida) { try { history.replaceState(null, '', '#' + v); } catch (err) { /* se pinta igualmente */ } }

    const esPaso = v === 'peso' || v.indexOf('pregunta-') === 0;
    secInicio.hidden = v !== 'inicio';
    secPaso.hidden = !esPaso;
    secRes.hidden = v !== 'resultado';
    document.body.setAttribute('data-vista', esPaso ? 'paso' : v);   // el pie se oculta mientras se responde
    if (!esPaso) secPaso.innerHTML = '';
    if (v !== 'resultado') secRes.innerHTML = '';

    if (v.indexOf('pregunta-') === 0) pintarPregunta(Number(v.split('-')[1]) - 1);
    else if (v === 'peso') pintarPeso();
    else if (v === 'resultado') pintarResultado();

    if (mover) {
      const visible = v === 'inicio' ? secInicio : (esPaso ? secPaso : secRes);
      const foco = $('[tabindex="-1"]', visible);
      window.scrollTo(0, 0);
      if (foco) foco.focus({ preventScroll: true });
    }
  }

  function ir(v) {
    if ((location.hash || '').slice(1) === v) pintar(true);
    else location.hash = v;
  }

  /* --- eventos --- */
  main.addEventListener('change', (ev) => {
    const t = ev.target, form = t.closest('form');
    if (!form) return;
    if (t.name === 'r') {
      const i = Number(form.dataset.i);
      estado.r[i] = Number(t.value);
      const linea = form.querySelectorAll('.pr')[i];
      if (linea) linea.classList.add('hecha');
    } else if (t.name === 'p') {
      estado.p = Number(t.value);
    } else return;
    guardar();
    $('[type="submit"]', form).disabled = false;
  });

  main.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const form = ev.target;
    if (form.classList.contains('pregunta')) {
      const i = Number(form.dataset.i);
      if (estado.r[i] !== null) ir(i + 1 < N ? 'pregunta-' + (i + 2) : 'peso');
    } else if (form.classList.contains('peso')) {
      if (estado.p !== null) ir('resultado');
    }
  });

  main.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ac]');
    if (!b) return;
    const ac = b.dataset.ac;
    if (ac === 'atras') {
      const i = Number(b.closest('form').dataset.i);
      ir(i > 0 ? 'pregunta-' + i : 'inicio');
    } else if (ac === 'atras-peso') {
      ir('pregunta-' + N);
    } else if (ac === 'reiniciar') {
      estado = vacio();
      guardar();
      ir('inicio');
    } else if (ac === 'copiar') {
      const caja = $('.copia-manual', secRes), area = $('#copia-texto', secRes);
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
    lista.innerHTML = Object.keys(E.fuentes).map((id) => `<li><a href="${esc(E.fuentes[id].url)}">${esc(E.fuentes[id].titulo)}</a></li>`).join('');
  }

  pintar(false);
})();
