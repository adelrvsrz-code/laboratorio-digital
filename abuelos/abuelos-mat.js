/* Cuentas de «El árbol que no cabe». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (abuelos-check.js las mide contra casos con solución exacta y contra los valores publicados).
     ABU.puestos(g), ABU.exacto(g)        los puestos de la generación g: 2^g, y la misma cifra con todos sus dígitos
     ABU.ano(nace, anos, g)               el año en que cae la generación g
     ABU.tabla(censo, onu)                la población del mundo, año a año de los que dan las fuentes
     ABU.poblacion(tabla, ano)            la más baja y la más alta de las estimaciones en un año, interpoladas
     ABU.veredicto(puestos, pob)          si los puestos caben en esa población (−1), no caben (1) o está en la duda (0)
     ABU.cruce(tabla, nace, anos, max)    entre qué dos generaciones deja de caber el árbol
     ABU.azar(semilla)                    números al azar que se repiten con la misma semilla
     ABU.pueblo(n, alcance, G, semilla)   un pueblo cerrado: quiénes son la madre y el padre de cada cual
     ABU.antepasados(P, i)                los antepasados de una persona de hoy, generación a generación
     ABU.comunes(A, B)                    cuándo comparten antepasado dos personas y desde cuándo son los mismos
     ABU.linajes(P)                       de cuántos de los de hoy es antepasado cada cual, y las dos generaciones clave
     ABU.chang()                          las constantes del modelo de Chang, calculadas
     ABU.arbol(real)                      un árbol genealógico de verdad, puesto a puesto
     ABU.herencia(mapa, K, semilla)       qué antepasados dejan ADN: una tirada de la recombinación
     ABU.esperados(mapa, k)               cuántos lo dejan de media en ese modelo: la cuenta exacta
     ABU.aprox(k, pares, cruces)          la cuenta aproximada de cuántos lo dejan
     ABU.celda(p, k), ABU.deCelda(x, y, k)   dónde va cada antepasado en la rejilla, y al revés
     ABU.repartir(cosas, carriles, hueco)    reparte rótulos en carriles sin que se pisen */
const ABU = (() => {

/* ---------- la cuenta ---------- */
/* Los puestos de la generación g. Una potencia de dos es exacta en coma flotante, así que 2 ** g vale para comparar
   y para dibujar con cualquier g; para escribirla con todos sus dígitos más allá de 2^53 hace falta la otra. */
const puestos = g => 2 ** g;
const exacto = g => (1n << BigInt(g)).toString();
/* Un año del calendario en la cuenta de los astrónomos, que sí tiene año cero: el 200 a. C. es el −199. */
const astro = a => a < 0 ? a + 1 : a;
/* El año en que cae la generación g de alguien que nace en `nace`, con `anos` años por generación. */
const ano = (nace, anos, g) => nace - g * anos;

/* La población del mundo como una sola lista ordenada: la tabla histórica (en millones, con la estimación más baja
   y la más alta) y, después de su último año, la serie de Naciones Unidas (una sola cifra, en personas). Devuelve
   [{ y, lo, hi }], con el año en la cuenta de los astrónomos y las cifras en personas. */
function tabla(censo, onu) {
  const t = censo.map(r => ({ y: astro(r.a), lo: r.lo * 1e6, hi: r.hi * 1e6 }));
  for (const [a, n] of onu) t.push({ y: a, lo: n, hi: n });
  for (let i = 1; i < t.length; i++) if (!(t[i].y > t[i - 1].y)) throw new Error('tabla: los años no van en orden');
  return t;
}
/* La población en un año cualquiera: entre dos años de la tabla se interpola en línea recta sobre el logaritmo (un
   crecimiento a ritmo constante), el extremo bajo por un lado y el alto por otro. Fuera de la tabla no hay dato: null.
   i: el tramo de la tabla en el que cae. */
function poblacion(t, y) {
  if (!(y >= t[0].y && y <= t[t.length - 1].y)) return null;
  let i = 0; while (i < t.length - 2 && t[i + 1].y <= y) i++;
  const a = t[i], b = t[i + 1], f = (y - a.y) / (b.y - a.y);
  return { lo: a.lo * (b.lo / a.lo) ** f, hi: a.hi * (b.hi / a.hi) ** f, i };
}
/* −1: los puestos caben incluso en la estimación más baja; 1: no caben ni en la más alta; 0: depende de cuál se crea. */
const veredicto = (p, pob) => p < pob.lo ? -1 : p > pob.hi ? 1 : 0;
/* Entre qué generaciones deja de caber el árbol: `caben`, la última en la que los puestos caben seguro; `nocaben`, la
   primera en la que seguro que no. Entre una y otra, si hay alguna, depende de la estimación. */
function cruce(t, nace, anos, max) {
  let caben = 0, nocaben = null;
  for (let g = 1; g <= max; g++) {
    const pob = poblacion(t, ano(nace, anos, g)); if (!pob) break;
    const v = veredicto(puestos(g), pob);
    if (v > 0) { nocaben = g; break; }
    if (v < 0) caben = g;
  }
  return { caben, nocaben };
}

/* ---------- azar con semilla ---------- */
/* Un generador de números al azar que da siempre la misma serie con la misma semilla (el algoritmo «mulberry32»): así
   una tirada se puede enlazar y repetir. Devuelve una función que da números en [0, 1). */
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- el pueblo ---------- */
/* Un pueblo cerrado de n personas por generación (n par), puestas en corro: las de sitio par son mujeres y las de
   sitio impar, hombres. Cada persona de la generación g tiene una madre y un padre en la generación g + 1 (la de
   antes), sacados al azar, cada uno por su lado, de entre los que ocupan un sitio a `w` puestos o menos del suyo.
   alcance: la fracción del corro que queda al alcance (1: todo el pueblo, y entonces es el modelo de Chang con dos
   sexos); G: generaciones hacia atrás. Devuelve madre[g][i] y padre[g][i]: el sitio, en la generación g + 1, de la
   madre y del padre de la persona i de la generación g. La generación 0 es la de hoy. */
function pueblo(n, alcance, G, semilla) {
  if (!(n >= 4) || n % 2 || n > 65534) throw new Error('pueblo: n debe ser par, de 4 a 65 534');
  const rnd = azar(semilla), w = Math.max(1, Math.round(alcance * n / 2)), todo = 2 * w + 1 >= n;
  /* par: 0 para una mujer (sitio par), 1 para un hombre */
  const elegir = (i, par) => {
    if (todo) return 2 * Math.floor(rnd() * n / 2) + par;
    let d = -w; if ((((i + d) % 2) + 2) % 2 !== par) d++;
    const cuantos = Math.floor((w - d) / 2) + 1;
    return (((i + d + 2 * Math.floor(rnd() * cuantos)) % n) + n) % n;
  };
  const madre = [], padre = [];
  for (let g = 0; g < G; g++) {
    const M = new Uint16Array(n), P = new Uint16Array(n);
    for (let i = 0; i < n; i++) { M[i] = elegir(i, 0); P[i] = elegir(i, 1); }
    madre.push(M); padre.push(P);
  }
  return { n, G, alcance, w, todo, madre, padre };
}
/* Los antepasados de la persona i de hoy: filas[g][j] vale 1 si la persona j de la generación g es antepasada suya
   (la fila 0 es ella misma), y cuenta[g], cuántas son. */
function antepasados(P, i) {
  const filas = [new Uint8Array(P.n)], cuenta = [1]; filas[0][i] = 1;
  for (let g = 0; g < P.G; g++) {
    const a = filas[g], b = new Uint8Array(P.n), M = P.madre[g], F = P.padre[g]; let c = 0;
    for (let j = 0; j < P.n; j++) if (a[j]) { b[M[j]] = 1; b[F[j]] = 1; }
    for (let j = 0; j < P.n; j++) c += b[j];
    filas.push(b); cuenta.push(c);
  }
  return { filas, cuenta };
}
/* Dos personas de hoy, por sus antepasados (lo que da `antepasados`): primero, la generación en la que comparten
   antepasado por primera vez; iguales, la generación a partir de la cual sus antepasados son exactamente los mismos
   (una vez iguales, lo son ya para siempre); cuantos[g], los que comparten en cada generación. null si no llega. */
function comunes(A, B) {
  const G = A.filas.length - 1, n = A.filas[0].length, cuantos = [0];
  let primero = null, iguales = null;
  for (let g = 1; g <= G; g++) {
    const a = A.filas[g], b = B.filas[g]; let c = 0, dif = 0;
    for (let j = 0; j < n; j++) { if (a[j] && b[j]) c++; else if (a[j] !== b[j]) dif++; }
    cuantos.push(c);
    if (primero === null && c) primero = g;
    if (iguales === null && !dif) iguales = g;
  }
  return { primero, iguales, cuantos };
}
const bits = v => { v = v - ((v >>> 1) & 0x55555555); v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; };
/* De cuántas personas de hoy es antepasada cada una: cuenta[g][j], para la persona j de la generación g (la fila 0
   son ellas mismas: 1). T: la primera generación en la que alguien es antepasado de todos los de hoy (su antepasado
   común más reciente). U: la primera en la que cada cual es antepasado de todos o de nadie; de ahí hacia atrás ya es
   siempre así. todos[g]: cuántos son antepasados de todos. null si no se llega en las generaciones simuladas. */
function linajes(P) {
  const n = P.n, W = Math.ceil(n / 32);
  let cur = new Uint32Array(n * W);
  for (let i = 0; i < n; i++) cur[i * W + (i >>> 5)] = 1 << (i & 31);
  const cuenta = [new Uint16Array(n).fill(1)], todos = [n === 1 ? 1 : 0];
  let T = null, U = null;
  for (let g = 0; g < P.G; g++) {
    const nxt = new Uint32Array(n * W), M = P.madre[g], F = P.padre[g];
    for (let j = 0; j < n; j++) {
      const o = j * W, m = M[j] * W, f = F[j] * W;
      for (let k = 0; k < W; k++) { const v = cur[o + k]; if (v) { nxt[m + k] |= v; nxt[f + k] |= v; } }
    }
    const c = new Uint16Array(n); let llenos = 0, vacios = 0;
    for (let j = 0; j < n; j++) {
      let s = 0; for (let k = 0; k < W; k++) s += bits(nxt[j * W + k]);
      c[j] = s; if (s === n) llenos++; else if (!s) vacios++;
    }
    cuenta.push(c); todos.push(llenos);
    if (T === null && llenos) T = g + 1;
    if (U === null && llenos + vacios === n) U = g + 1;
    cur = nxt;
  }
  return { cuenta, todos, T, U };
}

/* Las constantes del modelo de Chang (1999), en el que cada persona saca a sus dos padres al azar de entre todos los
   de la generación anterior. Con n personas, el antepasado común más reciente de todos aparece hacia la generación
   log₂ n, y hacia la (1 + ζ) · log₂ n cada cual es antepasado de todos o de nadie. gamma: la menor raíz de
   γ·e^(−γ) = 2·e^(−2); nadie: γ / 2, la fracción que no deja descendencia a la larga; zeta: −1 / log₂ γ. */
function chang() {
  const obj = 2 * Math.exp(-2); let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (m * Math.exp(-m) < obj) lo = m; else hi = m; }
  const gamma = (lo + hi) / 2, zeta = -1 / Math.log2(gamma);
  return { gamma, nadie: gamma / 2, zeta, iguales: 1 + zeta };
}

/* ---------- un árbol de verdad ---------- */
/* Un árbol genealógico puesto a puesto. real: { raiz, gen, personas: [{ id, p, ma }] }. Cada puesto lleva su número
   (k: 1 es la raíz; el padre del puesto k es el 2k y la madre, el 2k + 1), su generación (g) y quién lo ocupa (id).
   porGen[g]: los puestos de esa generación y las personas distintas que los ocupan. veces[id]: en cuántos puestos
   está cada persona. total y distintas no cuentan la raíz. */
function arbol(real) {
  const de = Object.create(null); for (const p of real.personas) de[p.id] = p;
  const sitios = [{ k: 1, g: 0, id: real.raiz }];
  for (let i = 0; i < sitios.length; i++) {
    const s = sitios[i], p = de[s.id];
    if (!p) throw new Error('arbol: no existe ' + s.id);
    if (s.g >= real.gen) continue;
    if (!de[p.p] || !de[p.ma]) throw new Error('arbol: faltan los padres de ' + s.id);
    sitios.push({ k: 2 * s.k, g: s.g + 1, id: p.p }, { k: 2 * s.k + 1, g: s.g + 1, id: p.ma });
  }
  const veces = Object.create(null), porGen = [];
  for (const s of sitios) { if (s.g) veces[s.id] = (veces[s.id] || 0) + 1; (porGen[s.g] || (porGen[s.g] = { puestos: 0, ids: new Set() })).puestos++; porGen[s.g].ids.add(s.id); }
  return { sitios, veces, porGen: porGen.map(x => ({ puestos: x.puestos, personas: x.ids.size })), total: sitios.length - 1, distintas: Object.keys(veces).length };
}

/* ---------- la herencia ---------- */
/* Qué antepasados dejan ADN: una tirada. Los antepasados de la generación k se numeran de 0 a 2^k − 1 con el camino
   que lleva a ellos, un bit por generación (0: el padre; 1: la madre): el padre de p es 2p y la madre, 2p + 1.
   De cada autosoma se tienen dos copias, la que vino del padre y la que vino de la madre. Cada copia es un mosaico
   de trozos, y cada trozo viene de un antepasado. Para pasar de una generación a la anterior, cada antepasado que
   aún tiene algún trozo hace su meiosis: en cada cromosoma, los cruces caen al azar y sin estorbarse (un proceso de
   Poisson, con tantos de media como dice el mapa para su sexo: 100 cM, un cruce), y lo que queda a cada lado de un
   cruce viene de su padre o de su madre, alternando desde un lado elegido a cara o cruz.
   Simplificación: los cruces se reparten por igual a lo largo del cromosoma en hombres y en mujeres (ellas hacen más,
   pero en los mismos sitios); la posición va de 0 a 1.
   mapa: { h, m }, la longitud genética de cada cromosoma en centimorgans. K: hasta qué generación.
   Devuelve gens[k], para k de 1 a K: ids, los antepasados con algún trozo, en orden; trozos y parte, cuántos trozos
   y qué fracción del ADN (medida en longitud genética) dejó cada uno; total, los trozos que hay; segs[copia][cromosoma]
   = { ini, own }, dónde empieza cada trozo y de quién es. */
function herencia(mapa, K, semilla) {
  const rnd = azar(semilla), C = mapa.h.length, suma = mapa.h.reduce((s, h, c) => s + h + mapa.m[c], 0);
  const peso = mapa.h.map((h, c) => suma > 0 ? (h + mapa.m[c]) / (2 * suma) : 1 / (2 * C));   /* lo que pesa una copia de cada cromosoma */
  let segs = [0, 1].map(copia => Array.from({ length: C }, () => ({ ini: [0], own: [copia] })));
  const gens = [null];
  const resumen = k => {
    const m = new Map(); let total = 0;
    for (const copia of segs) copia.forEach((s, c) => {
      for (let i = 0; i < s.own.length; i++) {
        const largo = (i + 1 < s.ini.length ? s.ini[i + 1] : 1) - s.ini[i], o = m.get(s.own[i]) || [0, 0];
        o[0]++; o[1] += largo * peso[c]; m.set(s.own[i], o); total++;
      }
    });
    const ids = Int32Array.from([...m.keys()].sort((a, b) => a - b));
    return { k, n: 2 ** k, ids, trozos: Uint16Array.from(ids, p => m.get(p)[0]), parte: Float64Array.from(ids, p => m.get(p)[1]), total, segs };
  };
  gens.push(resumen(1));
  for (let k = 2; k <= K; k++) {
    segs = segs.map(copia => copia.map((s, c) => {
      const meiosis = new Map(), ini = [], own = [];
      for (let i = 0; i < s.own.length; i++) {
        const p = s.own[i], a = s.ini[i], b = i + 1 < s.ini.length ? s.ini[i + 1] : 1;
        let m = meiosis.get(p);
        if (!m) {
          const L = (p & 1 ? mapa.m[c] : mapa.h[c]) / 100, xs = [];
          for (let x = -Math.log(1 - rnd()) / L; x < 1; x += -Math.log(1 - rnd()) / L) xs.push(x);
          m = { xs, lado: rnd() < .5 ? 0 : 1 }; meiosis.set(p, m);
        }
        let j = 0; while (j < m.xs.length && m.xs[j] <= a) j++;
        let lado = (m.lado + j) & 1;
        ini.push(a); own.push(2 * p + lado);
        for (; j < m.xs.length && m.xs[j] < b; j++) { lado ^= 1; ini.push(m.xs[j]); own.push(2 * p + lado); }
      }
      return { ini, own };
    }));
    gens.push(resumen(k));
  }
  return { K, gens, peso };
}
/* La cuenta aproximada de cuántos antepasados de la generación k dejan ADN (la de Graham Coop): cada copia del
   genoma llega troceada en unos pares + cruces · (k − 1) trozos, que se reparten entre 2^(k−1) antepasados; si caen
   al azar, a cada uno le tocan de media m trozos y no le toca ninguno con probabilidad e^(−m). */
const aprox = (k, pares, cruces) => 2 ** k * (1 - Math.exp(-(pares + cruces * (k - 1)) / 2 ** (k - 1)));
/* Cuántos antepasados de la generación k dejan ADN, de media, en el modelo de `herencia`: la cuenta exacta, sin tirar
   ningún dado. Un antepasado deja algo en un cromosoma si, en algún punto, las k − 1 meiosis que lo separan de hoy
   pasaron a la vez la hebra que venía de él. A lo largo del cromosoma, cada meiosis cambia de hebra con cada cruce:
   son k − 1 interruptores independientes, y la pregunta es si alguna vez están todos en la posición buena. Solo
   importa cuántos están en la mala, por separado entre las meiosis de hombres (h de ellas, con el mapa de los
   hombres) y las de mujeres. Como la suma de los ritmos no depende del estado, el número de cambios a lo largo del
   cromosoma es de Poisson, y basta seguir, cambio a cambio, la probabilidad de no haber pasado aún por «todos en la
   buena». El resultado depende de cuántos hombres hay en el camino, no de su orden; el sexo del propio antepasado no
   cuenta. Devuelve { media, pasa }: pasa[h], la probabilidad de dejar ADN con h hombres en el camino. */
function esperados(mapa, k) {
  const C = mapa.h.length, n = k - 1, pasa = [];
  let media = 0, comb = 1;                                     /* comb: las maneras de elegir h de n */
  for (let h = 0; h <= n; h++) {
    const f = n - h, W = f + 1, N = (h + 1) * W; let nada = 1;
    for (let c = 0; c < C && nada > 0; c++) {
      const a = mapa.h[c] / 100, b = mapa.m[c] / 100, ritmo = h * a + f * b;
      /* v[i * W + j]: probabilidad de tener i interruptores de hombre y j de mujer en la mala, sin haber pasado por (0, 0) */
      let v = new Float64Array(N), ci = 1;
      for (let i = 0; i <= h; i++) { let cj = 1; for (let j = 0; j <= f; j++) { v[i * W + j] = ci * cj / 2 ** n; cj = cj * (f - j) / (j + 1); } ci = ci * (h - i) / (i + 1); }
      v[0] = 0;
      if (!(ritmo > 0)) { nada *= v.reduce((s, x) => s + x, 0); continue; }
      let quedan = v.reduce((s, x) => s + x, 0), term = Math.exp(-ritmo), sin = term * quedan, acum = term;
      for (let paso = 1; paso < 4000 && (1 - acum) * quedan > 1e-13; paso++) {
        const u = new Float64Array(N);
        for (let i = 0; i <= h; i++) for (let j = 0; j <= f; j++) {
          const x = v[i * W + j]; if (!x) continue;
          if (i) u[(i - 1) * W + j] += x * i * a / ritmo;
          if (i < h) u[(i + 1) * W + j] += x * (h - i) * a / ritmo;
          if (j) u[i * W + j - 1] += x * j * b / ritmo;
          if (j < f) u[i * W + j + 1] += x * (f - j) * b / ritmo;
        }
        u[0] = 0; v = u; quedan = v.reduce((s, x) => s + x, 0);
        term *= ritmo / paso; acum += term; sin += term * quedan;
      }
      nada *= sin;
    }
    pasa.push(1 - nada); media += 2 * comb * (1 - nada);
    comb = comb * (n - h) / (h + 1);
  }
  return { media, pasa };
}
/* Dónde va el antepasado p de la generación k en la rejilla: los bits de su camino se reparten por turnos entre la
   columna y la fila, de modo que cada mitad de la rejilla es la familia de uno de los padres; cada cuarto, la de uno
   de los abuelos, y así. cols y filas: lo que mide la rejilla. deCelda es la cuenta al revés. */
function celda(p, k) {
  let x = 0, y = 0;
  for (let b = k - 1, i = 0; b >= 0; b--, i++) { const bit = (p >>> b) & 1; if (i % 2 === 0) x = x * 2 + bit; else y = y * 2 + bit; }
  return { x, y, cols: 2 ** Math.ceil(k / 2), filas: 2 ** Math.floor(k / 2) };
}
function deCelda(x, y, k) {
  let p = 0; const nx = Math.ceil(k / 2), ny = Math.floor(k / 2);
  for (let i = 0; i < k; i++) p = p * 2 + (i % 2 === 0 ? (x >>> (nx - 1 - (i >> 1))) & 1 : (y >>> (ny - 1 - (i >> 1))) & 1);
  return p;
}

/* ---------- rótulos ---------- */
/* Reparte rótulos en carriles. cosas: [{ id, a, b }], cada una con el tramo que ocupa a lo largo del eje, ya en
   orden de preferencia. Cada una va al primer carril en el que no pisa a las ya puestas (dejando `hueco` entre
   ellas); la que no cabe en ninguno se queda sin carril (−1). Devuelve { id: carril }. */
function repartir(cosas, carriles, hueco = 0) {
  const puestas = Array.from({ length: Math.max(0, carriles) }, () => []), donde = Object.create(null);
  for (const c of cosas) {
    donde[c.id] = -1;
    for (let k = 0; k < puestas.length; k++) {
      if (puestas[k].some(p => c.a < p.b + hueco && c.b > p.a - hueco)) continue;
      puestas[k].push(c); donde[c.id] = k; break;
    }
  }
  return donde;
}

return { puestos, exacto, astro, ano, tabla, poblacion, veredicto, cruce, azar, pueblo, antepasados, comunes, linajes, chang, arbol, herencia, aprox, esperados, celda, deCelda, repartir };
})();
