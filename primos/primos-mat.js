/* Cuentas de «Todos somos primos»: el árbol y la regla del tiempo. Sin DOM, sin texto y sin datos propios: todo lo
   recibe. Las fechas van en millones de años (Ma) y las posiciones en la regla, en su logaritmo decimal. */
const PRI = (() => {
  const lg = Math.log10, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* Una estimación, { v, r: [lo más antiguo, lo más reciente] }: dónde se coloca y hasta dónde llega. Si el estudio
     no da valor central, se coloca en el centro del intervalo; si no da intervalo, los dos extremos son la cifra. */
  const centro = e => e.v != null ? e.v : (e.r[0] + e.r[1]) / 2;
  const viejo = e => e.r ? e.r[0] : e.v;
  const joven = e => e.r ? e.r[1] : e.v;

  /* El árbol. seres: [{ id }]; cruces: [{ id, h: [rama, rama], e, dt }], cada rama un ser vivo u otro cruce.
     Lanza si no es un árbol binario con una sola raíz que alcance a todos los seres vivos. */
  function arbol(seres, cruces) {
    const hoja = Object.create(null), nodo = Object.create(null), padre = Object.create(null), bajo = Object.create(null);
    for (const s of seres) { if (hoja[s.id]) throw new Error('ser vivo repetido: ' + s.id); hoja[s.id] = s; }
    for (const c of cruces) { if (nodo[c.id] || hoja[c.id]) throw new Error('cruce repetido: ' + c.id); nodo[c.id] = c; }
    for (const c of cruces) {
      if (!Array.isArray(c.h) || c.h.length !== 2 || c.h[0] === c.h[1]) throw new Error('el cruce ' + c.id + ' no junta dos ramas');
      for (const h of c.h) {
        if (!hoja[h] && !nodo[h]) throw new Error('el cruce ' + c.id + ' junta una rama que no existe: ' + h);
        if (padre[h]) throw new Error('la rama ' + h + ' se junta dos veces');
        padre[h] = c.id;
      }
    }
    const raices = cruces.filter(c => !padre[c.id]);
    if (raices.length !== 1) throw new Error('el árbol debe tener una raíz y tiene ' + raices.length);
    const raiz = raices[0].id;
    /* los seres vivos que cuelgan de una rama, en el orden del árbol */
    const hojas = id => bajo[id] || (bajo[id] = hoja[id] ? [id] : nodo[id].h.reduce((l, h) => l.concat(hojas(h)), []));
    if (hojas(raiz).length !== seres.length) throw new Error('hay seres vivos que no cuelgan de la raíz');

    const es = id => typeof id === 'string' && !!(hoja[id] || nodo[id]);
    /* los cruces por los que pasa el linaje de una rama, del más reciente al más antiguo (la raíz) */
    function linaje(id) { const l = []; for (let p = padre[id]; p; p = padre[p]) l.push(p); return l; }
    /* el antepasado común más reciente de dos ramas distintas */
    function comun(a, b) {
      const la = hoja[a] ? linaje(a) : [a].concat(linaje(a)), dentro = new Set(la);
      for (const p of hoja[b] ? linaje(b) : [b].concat(linaje(b))) if (dentro.has(p)) return p;
      return null;
    }
    const fecha = id => { const e = nodo[id].e; return { c: centro(e), v: viejo(e), j: joven(e) }; };
    /* la rama de un cruce que no lleva a «desde» */
    const otra = (cruce, desde) => { const h = nodo[cruce].h; return hojas(h[0]).includes(hojas(desde)[0]) ? h[1] : h[0]; };
    /* Quién se une por el camino: los cruces del linaje de «desde» (un ser vivo o un cruce) hasta llegar a «hasta»,
       sin contarlo (sin «hasta», hasta la raíz, incluida). De cada uno, la rama que se une y sus seres vivos. */
    function camino(desde, hasta) {
      const l = [];
      for (const c of linaje(desde)) { if (c === hasta) break; const rama = otra(c, desde); l.push({ cruce: c, rama, hojas: hojas(rama) }); }
      return l;
    }
    /* Tres seres vivos distintos: cuáles dos son parientes más cercanos (par), cuál queda fuera (solo), el cruce de
       los dos (dentro) y el de los tres (fuera). firme: false si todos los grupos que juntan a los dos y dejan fuera
       al tercero están en debate como rama entera (dt). */
    function trio(a, b, c) {
      const ab = comun(a, b), ac = comun(a, c), bc = comun(b, c), prof = id => linaje(id).length;
      const [dentro, par, solo] = [[ab, [a, b], c], [ac, [a, c], b], [bc, [b, c], a]].sort((x, y) => prof(y[0]) - prof(x[0]))[0];
      const fuera = comun(dentro, solo);
      let firme = false;
      for (let p = dentro; p !== fuera; p = padre[p]) if (!nodo[p].dt) firme = true;
      return { par, solo, dentro, fuera, firme };
    }
    /* El árbol pequeño que forman unos cuantos seres vivos distintos (dos o más), sin nadie más: solo sus antepasados
       comunes. cruces: del más reciente al más antiguo, y cada uno con las dos ramas que junta (de: un ser vivo u otro
       de estos cruces), el cruce en el que se une él a su vez (en: null en el último) y si esa unión es firme (false
       si todos los grupos que lo separan del siguiente están en debate como rama entera). fin: el último, el de
       todos. filas: el orden en que hay que dibujarlos para que ninguna rama cruce a otra, moviendo lo menos posible
       el orden en que llegan: en cada cruce va primero la rama que tiene al que llegó antes. */
    function inducido(ids) {
      const pos = Object.create(null); ids.forEach((id, i) => { pos[id] = i; });
      const suyos = r => hojas(r).filter(h => h in pos), primero = r => Math.min(...suyos(r).map(h => pos[h]));
      const dentro = new Set();
      for (let i = 0; i < ids.length; i++) for (let k = i + 1; k < ids.length; k++) dentro.add(comun(ids[i], ids[k]));
      const de = Object.create(null), en = Object.create(null);
      for (const c of dentro) {
        de[c] = nodo[c].h.map(h => { const l = suyos(h); return l.length === 1 ? l[0] : l.reduce((a, b) => comun(a, b)); }).sort((a, b) => primero(a) - primero(b));
        for (const r of de[c]) en[r] = c;
      }
      const fin = [...dentro].find(c => !en[c]);
      const firme = c => { if (!en[c]) return true; for (let p = c; p !== en[c]; p = padre[p]) if (!nodo[p].dt) return true; return false; };
      const orden = r => hoja[r] ? [r] : orden(de[r][0]).concat(orden(de[r][1]));
      /* un cruce es siempre más reciente que el siguiente de su linaje (la regla del catálogo); a igualdad, antes el más hondo */
      const cruces = [...dentro].sort((a, b) => fecha(a).c - fecha(b).c || linaje(b).length - linaje(a).length).map(c => ({ id: c, de: de[c], en: en[c] || null, firme: firme(c) }));
      return { cruces, fin, filas: orden(fin) };
    }
    /* Lo que incumple la regla del catálogo: de cada rama a su cruce, el centro crece y los extremos no decrecen.
       De cada fallo, la rama, su cruce y qué falla: «c», el centro; «v», el extremo antiguo; «j», el reciente. */
    function incoherencias() {
      const mal = [];
      for (const c of cruces) for (const h of c.h) if (nodo[h]) {
        const a = fecha(h), b = fecha(c.id);
        if (!(a.c < b.c)) mal.push({ rama: h, cruce: c.id, que: 'c' });
        if (a.v > b.v) mal.push({ rama: h, cruce: c.id, que: 'v' });
        if (a.j > b.j) mal.push({ rama: h, cruce: c.id, que: 'j' });
      }
      return mal;
    }
    return { raiz, hoja, nodo, padre, es, hojas, linaje, comun, fecha, otra, camino, trio, inducido, incoherencias };
  }

  /* Cuántos seres vivos se han unido ya a un linaje cuando se ha retrocedido hasta t Ma. pasos: lo que da camino(),
     cada uno con su fecha central en c. */
  const unidos = (pasos, t) => pasos.reduce((n, p) => n + (p.c <= t ? p.hojas.length : 0), 0);

  /* ---------- la regla ---------- */
  /* La ventana es su centro c y su ancho z, en décadas; lo antiguo queda a la izquierda. La regla acaba en eje.max,
     pero la ventana puede pasar de ahí eje.margen décadas, para que lo que cae junto al final no quede en el borde. */
  const tope = eje => lg(eje.max) + (eje.margen || 0);
  function limitar(c, z, eje) {
    const l0 = lg(eje.min), l1 = tope(eje);
    z = clamp(z, eje.zMin, l1 - l0);
    return { c: clamp(c, l0 + z / 2, l1 - z / 2), z };
  }
  /* La ventana que enseña lo que pasa entre dos fechas (Ma), la más reciente y la más antigua, con aire a los lados
     (más hacia hoy, donde van los nombres) y al menos eje.zEnc décadas. */
  function encuadre(joven, viejo, eje) {
    const l0 = lg(eje.min), l1 = tope(eje);
    let b = Math.min(l1, lg(viejo) + eje.aire), a = Math.max(l0, lg(joven) - 1.6 * eje.aire);
    if (b - a < eje.zEnc) { a = Math.max(l0, b - eje.zEnc); b = Math.min(l1, a + eje.zEnc); }
    return limitar((a + b) / 2, b - a, eje);
  }
  /* Reparte rótulos en carriles sin que se pisen. cosas: [{ x, w }], por orden de preferencia; cada una ocupa de
     x − w/2 a x + w/2. Devuelve el carril de cada una, o −1 si no cabe en ninguno. */
  function colocar(cosas, carriles, hueco) {
    const puestos = Array.from({ length: carriles }, () => []);
    return cosas.map(k => {
      const a = k.x - k.w / 2 - hueco, b = k.x + k.w / 2 + hueco;
      for (let i = 0; i < carriles; i++) if (puestos[i].every(p => b <= p[0] || a >= p[1])) { puestos[i].push([a, b]); return i; }
      return -1;
    });
  }

  return { lg, clamp, centro, viejo, joven, arbol, unidos, limitar, encuadre, colocar };
})();
