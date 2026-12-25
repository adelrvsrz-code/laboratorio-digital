/* Cuentas de «Mientras tanto». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (mientras-check.js las mide contra casos hechos a mano).
     MTT.num(ano), MTT.ano(n)        un año de los libros en la cuenta seguida, y de vuelta: no hubo año cero
     MTT.lee(texto)                  las lecturas de una fecha, escritas como en mientras-data.js
     MTT.leeReino(texto)             las de un reinado, «desde..hasta»: { i, z }
     MTT.extremo(lecturas)           de la más antigua a la más reciente: lo que mide el extremo de una banda
     MTT.certeza(extremo, casa)      cómo de firme es ese extremo, según lo que dicen sus lecturas
     MTT.unoUOtro(extremo)           si su duda es entre dos años sueltos («1897 o 1910») y no un tramo («1212–1248»)
     MTT.conTiempo(HITOS, DE, EN)    los hitos de aquí y los que vienen de «Hace cuánto», juntos
     MTT.monta(datos, hoy)           los lugares, con sus estados y sus reinados colocados en el eje
     MTT.quien(lugar, a, b)          quién había en un año (a = b) o a lo largo de un tramo
     MTT.cuantos(lugar, a, b)        cuántos reinados hubo en un tramo, donde no falta ninguno en la lista
     MTT.firme(cosa, a)              si todas sus fuentes la dan por presente en ese año
     MTT.deQuien(reinado, lugar, a)  de cuál de los estados de su fila es un reinado en ese año, si se sabe
     MTT.elige(LS, a, n, sin)        a quién nombrar en un año, cuando no caben todos los lugares que se ven: se turnan (MTT.turno)
     MTT.deCasa(T, LS, en, a, dicho) de los lugares de un suceso, en cuáles hay que decir quién reinaba
     MTT.enteros(LS, a, b, n, sin)   lo mismo, entre quienes estuvieron todo un tramo
     MTT.dura(cosa)                  cuántos años duró, como poco y como mucho
     MTT.tramo(cosa)                 el tramo que se corta al elegirla
     MTT.nombre(T, cosa)             cómo se llama un estado o un reinado: en su banda, en una frase y en corto
     MTT.imperios(LS, a)             los imperios que están a la vez en varios lugares
     MTT.huecos(lugar, a, b)         los años sin reinado entre dos fechas
     MTT.pagina(LUGARES, c, l, ano)  la página del museo Met de la lectura `c` de un año en ese lugar
     MTT.paso(px, min)               cada cuántos años lleva una marca la regla
     MTT.fila(alto)                  lo que mide una fila por dentro: su rótulo, su letra y sus bandas
     MTT.caben, pide, abre, escribe, visibles, esperan, pon, quita      los lugares que se ven, de todos los que hay (más abajo)
   Un año es un tramo: el 1492 va de 1492,0 a 1493,0. Lo que ocurre en un año se coloca en su mitad, y un corte por un año
   pasa por ahí. Si ese año hubo un relevo, el corte da a quien llega. */
const MTT = (() => {
const num = y => y < 0 ? y + 1 : y, ano = n => n <= 0 ? n - 1 : n;

/* «met+lmex:~1427 lazt:1325/1345» → [{ de: ['met', 'lmex'], a: 1427, b: 1427, ca: true }, …] */
const UNA = /^([a-z0-9.+]+):(.+)$/, FECHA = /^(~?)(-?\d+)(?:\/(-?\d+))?$/;
function fecha(s, de) {
  const m = FECHA.exec(s); if (!m) throw new Error('fecha mal escrita: ' + s);
  const a = +m[2], b = m[3] === undefined ? a : +m[3];
  if (!a || !b || b < a) throw new Error('fecha imposible: ' + s);
  return { de, a, b, ca: m[1] === '~' };
}
const partes = s => s.trim().split(/\s+/).map(p => { const m = UNA.exec(p); if (!m) throw new Error('lectura mal escrita: ' + p); return [m[1].split('+'), m[2]]; });
const lee = s => partes(s).map(([de, f]) => fecha(f, de));
function leeReino(s) {
  const i = [], z = [];
  for (const [de, f] of partes(s)) {
    const m = f.split('..'); if (m.length !== 2 || !m[0] && !m[1]) throw new Error('reinado mal escrito: ' + f);
    const x = m[0] && fecha(m[0], de), y = m[1] && fecha(m[1], de); if (x && y) x.p = y.a;   /* los dos años salen de la misma línea de la misma página, la del segundo (pagina) */
    if (x) i.push(x); if (y) z.push(y);
  }
  return { i, z };
}

/* un extremo: a y b, los años entre los que caen sus lecturas; ca, si ninguna lo da sin un «hacia» */
const extremo = L => ({ L, a: Math.min(...L.map(l => l.a)), b: Math.max(...L.map(l => l.b)), ca: L.every(l => l.ca) });

/* Lo firme que es un extremo. casa(código): la institución de esa fuente; dos páginas de la misma casa son una lectura.
   una: solo una casa la da; difieren: no dan los mismos años; hacia: dan los mismos y todas, por aproximados; igual: dan los
   mismos y alguna, sin «hacia» */
function certeza(x, casa) {
  if (new Set(x.L.flatMap(l => l.de.map(casa))).size < 2) return 'una';
  if (x.L.some(l => l.a !== x.L[0].a || l.b !== x.L[0].b)) return 'difieren';
  return x.ca ? 'hacia' : 'igual';
}
/* Cómo se escribe la duda de un extremo. Si cada lectura da un año y entre todas dan dos, es uno u otro: «1897 o 1910», que es
   lo que dicen las fuentes. Si alguna da un intervalo (la conquista duró de 219 a 19 a. C.) o entre todas dan tres años o más,
   es un tramo, y va con raya: «1212–1248». Una lectura suelta no tiene lecturas dentro, y la suya es un tramo */
const unoUOtro = x => !!x.L && x.L.every(l => l.a === l.b) && new Set(x.L.map(l => l.a)).size === 2;

/* Coloca un tramo en el eje. i0 e i1: entre qué dos puntos empieza; z0 y z1: entre qué dos acaba; ic y zc, sus centros. im y
   zm: desde dónde y hasta dónde se le da por presente, que es lo más ancho que dicen sus fuentes; un relevo lo ajusta
   (relevo). fi y fz: desde dónde y hasta dónde lo dan por presente todas (firme); los estrecha el estado al que se ata un
   reinado (durante, o el de otro lugar que lo presta). `eras`: los años de la lista son enteros (en China, la era que acaba en
   1449 dura todo ese año) */
function coloca(o, hoy, eras) {
  const m = eras ? 0 : .5, f = eras ? 1 : .5;
  o.i0 = o.i ? num(o.i.a) + m : -Infinity; o.i1 = o.i ? num(o.i.b) + m : -Infinity; o.ic = o.i ? (o.i0 + o.i1) / 2 : -Infinity;
  o.z0 = o.z ? num(o.z.a) + f : hoy + 1; o.z1 = o.z ? num(o.z.b) + f : hoy + 1; o.zc = (o.z0 + o.z1) / 2;
  o.im = o.i0; o.zm = o.z1; o.fi = o.i1; o.fz = o.z0;
  return o;
}
/* Cuando uno releva a otro, los dos se reparten la duda por la mitad: ningún año queda sin nadie ni con los dos */
function relevo(x, y) { const c = (Math.min(x.z0, y.i0) + Math.max(x.z1, y.i1)) / 2; x.zm = c; y.im = c; }

/* Reparte el alto de la banda entre los que coinciden en un mismo lugar: cada uno guarda sus tramos { a, b, k, n }, el hueco k
   de n. Un solape de menos de seis años es de las fuentes, no de la historia, y no parte la banda; salvo entre dos reyes de
   sedes distintas (sede: dos ciudades mayas), que reinan a la vez de verdad aunque coincidan un año */
const ROCE = 6;
function filas(V) {
  const T = V.map(e => ({ e, a: e.im, b: e.zm }));
  for (const t of T) for (const u of T) if (u !== t && u.e.sede === t.e.sede && u.a < t.a && u.b > t.a && u.b < t.b && u.b - t.a < ROCE) t.a = u.b;
  const P = [...new Set(T.flatMap(t => [t.a, t.b]))].sort((x, y) => x - y);
  for (const e of V) e.tramos = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const F = T.filter(t => t.a <= P[i] && t.b >= P[i + 1]).sort((x, y) => x.e.o - y.e.o || x.a - y.a);
    F.forEach((t, k) => {
      const u = t.e.tramos[t.e.tramos.length - 1];
      if (u && u.b === P[i] && u.k === k && u.n === F.length) u.b = P[i + 1]; else t.e.tramos.push({ a: P[i], b: P[i + 1], k, n: F.length });
    });
  }
  return V;
}

/* Los sucesos de «Hace cuánto» se suman a los de aquí. DE: su fecha, leída de allí al ensamblar (mientras-partes.js); EN: en
   qué lugares va cada uno y con qué preferencia */
function conTiempo(HITOS, DE, EN) {
  const H = Object.assign({}, HITOS);
  for (const s of DE) {
    if (!EN[s.id]) throw new Error('falta el suceso «' + s.id + '» en EN_TIEMPO'); if (H[s.id]) throw new Error('hito repetido: ' + s.id);
    H[s.id] = [EN[s.id][0], 'tiempo:' + (s.ca ? '~' : '') + s.a + (s.b === s.a ? '' : '/' + s.b), { p: EN[s.id][1], t: true }];
  }
  return H;
}

/* Los lugares listos para dibujar, y los hitos. Cada estado y cada reinado: { id, lugar, tipo: 'e' | 'r', i, z, im, zm…,
   tramos }; los reinados de otro lugar que se le prestan a este llevan `en`, dónde se dibujan, y `de`, el estado que los trae.
   Quien en su casa es ajeno a los estados de la fila lo sigue siendo donde se le presta, salvo que el préstamo diga `suyo`:
   Alejandro no es un seléucida ni un Ptolomeo, y en Grecia es el rey de Macedonia. Cada hito: { id, en, p, x, y } */
function monta({ LUGARES, HITOS, ESTADOS, REINADOS }, hoy) {
  const H = Object.create(null);
  for (const [id, [en, lecturas, op]] of Object.entries(HITOS)) {
    const x = extremo(lee(lecturas)), y0 = num(x.a) + .5, y1 = num(x.b) + .5;
    H[id] = Object.assign({ id, tipo: 'h', en: en ? en.split(' ') : [], p: 0, x, y0, y1, y: (y0 + y1) / 2 }, op);
  }
  const pide = id => { if (!H[id]) throw new Error('falta el hito «' + id + '»'); return H[id]; };
  const LS = LUGARES.map(l => {
    const E = ESTADOS[l.id].map(([id, hi, hz, op]) => coloca(Object.assign({ id, lugar: l.id, en: l.id, tipo: 'e', o: 0, hi, hz, i: hi ? pide(hi).x : null, z: hz ? pide(hz).x : null }, op), hoy));
    for (const x of E) for (const y of E) if (x.hz && x.hz === y.hi) relevo(x, y);
    const R = REINADOS[l.id].map(([id, s, op]) => { const v = leeReino(s); return coloca(Object.assign({ id, lugar: l.id, en: l.id, tipo: 'r', o: 0, i: extremo(v.i), z: v.z.length ? extremo(v.z) : null }, op), hoy, l.eras); });
    R.forEach((y, k) => { const x = R[k - 1]; if (x && x.sede === y.sede && y.i0 - x.z1 <= 1 && x.z0 - y.i1 <= 1) relevo(x, y); });   /* si el segundo empieza a mitad del primero, o reina en otra ciudad, no lo releva: reinan a la vez */
    return { id: l.id, todos: l.todos || [], E: filas(E), R };
  });
  const de = Object.fromEntries(LS.map(l => [l.id, l]));
  LUGARES.forEach((l, k) => {
    for (const [otro, id, { solo, sin, suyo } = {}] of l.prestado || []) {
      const e = LS[k].E.find(x => x.id === id);
      for (const r of de[otro].R) if (r.lugar === otro && r.zm > e.im && r.im < e.zm && (!solo || solo.includes(r.id)) && (!sin || !sin.includes(r.id))) LS[k].R.push(Object.assign({}, r, { en: l.id, de: id, im: Math.max(r.im, e.im), zm: Math.min(r.zm, e.zm), fi: Math.max(r.fi, e.fi), fz: Math.min(r.fz, e.fz) }, suyo && { ajeno: 0 }));
    }
  });
  for (const l of LS) {
    for (const r of l.R) if (r.durante && r.en === r.lugar) { const e = l.E.find(x => x.id === r.durante); r.im = Math.max(r.im, e.im); r.zm = Math.min(r.zm, e.zm); r.fi = Math.max(r.fi, e.fi); r.fz = Math.min(r.fz, e.fz); }
    l.R.sort((x, y) => x.im - y.im || x.zm - y.zm); filas(l.R);
  }
  return { LS, H };
}

/* Quién coincide con el tramo [a, b], o con el instante a = b */
const toca = (x, a, b) => a === b ? x.im <= a && a < x.zm : x.im < b && x.zm > a;
const quien = (l, a, b) => ({ E: l.E.filter(e => toca(e, a, b)), R: l.R.filter(r => toca(r, a, b)) });

/* Cuántos reinados hubo en un tramo. Solo donde la lista los tiene todos (l.todos); si no, 0: un número de menos parecería la
   cuenta de los que hubo. Un rey se cuenta en su casa, y no otra vez donde también reina */
const cuantos = (l, a, b) => l.todos.some(([p, q]) => num(p) <= a && (q === undefined || b <= num(q) + 1)) ? quien(l, a, b).R.filter(r => r.en === r.lugar && !r.g).length : 0;

/* A quién nombrar en un año cuando solo caben n. Los lugares se turnan: van por una rueda que avanza un puesto cada año (turno),
   de modo que ninguno es siempre el último, y en tantos años seguidos como lugares pasan todos por delante. Dentro de su turno
   da igual que haya un reinado o solo un estado: de unos lugares se conocen los gobernantes uno a uno y de otros no, y eso no
   los hace menos.
   Solo se nombra a quien todas sus fuentes dan por presente ese año (firme): el dibujo puede enseñar una duda, y una frase no.
   Tampoco es firme nunca el estado que su propia fuente no da por confirmado (d). Fuera, los lugares de `sin`; los que reina
   otro (ya se le nombra en su casa), y los estados que hoy se llaman como su lugar (v: -1). Con varios estados a la vez, el que
   lleva v: 1. Un estado que está en varios lugares se nombra una vez; ninguna, si ya lo dice otra frase (ya) o si ese año se
   puede nombrar a quien lo gobierna, que es quien lo dice. Los lugares de `antes` van delante de todos los demás. Devuelve
   [{ l, r, e }], de oeste a este.
   La rueda (rueda): los lugares están escritos de oeste a este, y se recorren a saltos de algo más de un tercio de la lista (el
   primero que no comparte divisor con ella, para pasar por todos): así dos turnos seguidos caen lejos uno de otro. Con los
   catorce de partida, de cinco en cinco: México, Italia, Irán, los Andes, Turquía, la India, África occidental, Egipto, China,
   España, Etiopía, Japón, Francia e Irak. Devuelve el puesto de cada lugar en ella */
const firme = (x, a) => !x.d && x.fi <= a && a <= x.fz;
const mismo = x => x.c || x.m || x.id;                    /* lo que es: su imperio, el estado de otro lugar que es este mismo (m), o él */
const mcd = (a, b) => b ? mcd(b, a % b) : a, RUEDAS = {};
const rueda = n => RUEDAS[n] || (RUEDAS[n] = (() => { let s = Math.max(1, Math.round(n * .382)); while (mcd(s, n) > 1) s++; const p = []; for (let i = 0; i < n; i++) p[i * s % n] = i; return p; })());
const turno = (k, a, n) => { const t = (rueda(n)[k] - Math.floor(a)) % n; return t < 0 ? t + n : t; };      /* cuántos lugares van delante del lugar k ese año */
/* fuera: [desde, hasta]: en esos años su lista lo sigue contando, pero no está en el país ni lo gobierna (Constantino II de Grecia,
   en el exilio desde diciembre de 1967 y rey para su fuente hasta 1973; sin `hasta`, ya no vuelve). Se dibuja; una frase no dice
   que estuviera allí, y nombra lo que había (decisión 92) */
const dentro = (x, a, b = a) => !(x.fuera && x.fuera[0] <= b && !(a >= x.fuera[1]));
const reina = (l, a) => quien(l, a, a).R.filter(x => firme(x, a) && dentro(x, a)).pop();      /* de los que reinaban, el que llegó el último */
function elige(LS, a, n, sin = [], ya = [], antes = []) {
  const v = LS.map((l, k) => {
    if (sin.includes(l.id)) return { ok: false };
    const r = reina(l, a), e = quien(l, a, a).E.filter(x => firme(x, a)).sort((x, y) => (y.v || 0) - (x.v || 0) || x.o - y.o)[0];
    return { l: l.id, k, r, e, ok: r ? r.en === r.lugar : !!e && e.v !== -1, t: turno(k, a, LS.length) };
  }).filter(x => x.ok).sort((x, y) => antes.includes(y.l) - antes.includes(x.l) || x.t - y.t);
  const dicho = new Set(ya), sale = []; for (const x of v) if (x.r && x.e) dicho.add(mismo(x.e));
  for (const x of v) { const c = x.e && mismo(x.e); if (sale.length === n) break; if (!x.r && dicho.has(c)) continue; dicho.add(c); sale.push(x); }
  return sale.map(({ l, k, r, e }) => ({ l, k, r, e })).sort((x, y) => x.k - y.k);
}

/* Con quién coincidió de principio a fin algo que fue de a a b: quienes estuvieron todo ese tramo, según todas sus fuentes */
const enteros = (LS, a, b, n, sin, ya) => { const todo = x => !x.d && x.fi <= a && b <= x.fz && dentro(x, a, b); return elige(LS.map(l => ({ id: l.id, E: l.E.filter(todo), R: l.R.filter(todo) })), (a + b) / 2, n, sin, ya); };
/* Lo que la frase calla: los lugares donde hay algo ese año, firme o no (lo que enseña la lista de lugares), y que no están entre
   los dichos. Es la cuenta de «y 7 lugares más»: nombrados y callados suman siempre los lugares que tienen algo */
const callados = (LS, a, dichos) => LS.filter(l => !dichos.includes(l.id) && (q => q.E.length + q.R.length > 0)(quien(l, a, a))).map(l => l.id);

/* Cuántos años duró: [como poco, como mucho]. Lo que sigue hoy, hasta la mitad de este año, como todo lo demás */
const dura = x => { const f = x.z ? 0 : .5; return [Math.round(x.z0 - f - x.i1), Math.round(x.z1 - f - x.i0)]; };

/* El tramo que se corta al elegir algo: de su principio a su fin. Lo que empezó y acabó el mismo año, ese año entero */
const tramo = x => x.zc > x.ic ? [x.ic, x.zc] : [Math.floor(x.ic), Math.floor(x.ic) + 1];

/* Cómo se llama un estado o un reinado. En los textos va de una a tres maneras, «etiqueta|en una frase|corta»; si solo hay una,
   es la de la frase, y la etiqueta es la misma sin el artículo. Los de un grupo con tratamiento (t: papa, era, sogun) lo llevan
   en la frase. De ahí: { n, f, c } */
function nombre(T, o) {
  const v = (o.tipo === 'e' ? T.estados : T.reinos)[o.id].split('|'), f = v[1] || v[0], n = v[1] ? v[0] : T.f.etiqueta(f);
  return { n, f: o.t && !v[1] ? T.f.trato[o.t](f) : f, c: v[2] || n };
}

/* De los lugares donde pasa un suceso (en), en cuáles hay que decir quién reinaba, y antes que a nadie: es a quien más se conoce, y
   por él se sitúa a los demás. Son los que tienen a alguien, firme y en su casa, a quien no se ha nombrado ya al contarlo (dicho).
   Se mira el nombre de pila: con «Carlos V» queda dicho Carlos I, y «Nader Shah» no es Muhammad Shah; de dos que reinaban juntos,
   basta uno */
const palabras = s => s.split(/[^\p{L}]+/u), propia = w => /^\p{Lu}/u.test(w || ''), pila = s => palabras(s).filter((w, i, v) => propia(w) && !propia(v[i - 1]));
function deCasa(T, LS, en, a, dicho) {
  const ya = palabras(dicho);
  return en.filter(i => { const l = LS.find(l => l.id === i), r = l && reina(l, a); return r && r.en === r.lugar && !pila(nombre(T, r).n).some(w => ya.includes(w)); });      /* un lugar del suceso que no está entre los que se ven no cuenta */
}

/* De cuál de los estados de su fila (l) es un reinado en un instante, para decirlo en el rótulo del corte; null, si de ninguno o
   si no se sabe: mejor no unirlos que unirlos mal.
   Si lo dicen los datos (de, durante, o el estado de aquí que lo trae prestado), ese, mientras alguna de sus fuentes lo dé por
   presente: aunque el corte no haya llegado aún a él o lo haya dejado atrás, en la duda de un relevo. ajeno: reina aquí sin ser de
   ninguno de los estados de la fila (Alejandro no es un seléucida, ni José I un Borbón).
   Si no lo dicen, se deduce de quién hay en ese instante: el único estado o, entre varios, el único que lleva r. Y solo cuando él
   y el reinado son firmes ese año y lo son a la vez más de un instante: en el año de un relevo, el que se va no es del estado que
   llega (Cuauhtémoc no es de Nueva España) */
function deQuien(r, l, a) {
  if (r.ajeno) return null;
  const id = r.de || r.durante; if (id) { const e = l.E.find(x => x.id === id); return e && e.i0 <= a && a <= e.z1 ? e : null; }
  const E = l.E.filter(x => toca(x, a, a)), v = E.length > 1 ? E.filter(x => x.r) : E, e = v.length === 1 ? v[0] : null;
  return e && firme(r, a) && firme(e, a) && Math.min(r.fz, e.fz) > Math.max(r.fi, e.fi) ? e : null;
}

/* Los imperios que están en dos lugares o más en un instante, del que más tiene al que menos: [{ c, en }]. Como en una frase,
   solo donde todas las fuentes lo dan por presente: en la duda de un relevo no se dice que ya esté. Salvo que el relevo sea entre
   dos bandas del mismo imperio (el Egipto romano y el bizantino, de 330 a 395): ahí lo que se duda es el nombre, y el imperio está */
function imperios(LS, a) {
  const m = Object.create(null), seguido = (x, y) => x.c === y.c && !x.d && !y.d && x.hz && x.hz === y.hi && x.fi <= a && a <= y.fz;
  for (const l of LS) for (const e of quien(l, a, a).E) if (e.c && (firme(e, a) || l.E.some(x => seguido(x, e) || seguido(e, x)))) (m[e.c] = m[e.c] || []).includes(l.id) || m[e.c].push(l.id);
  return Object.entries(m).filter(([, en]) => en.length > 1).sort((p, q) => q[1].length - p[1].length).map(([c, en]) => ({ c, en }));
}

/* Los años sin reinado entre a y b: [[desde, hasta], …], de más de `min` años */
function huecos(l, a, b, min = 1) {
  const V = []; let hasta = a;
  for (const r of l.R.filter(x => x.zm > a && x.im < b).sort((x, y) => x.im - y.im)) { if (r.im - hasta > min) V.push([hasta, r.im]); hasta = Math.max(hasta, r.zm); }
  if (b - hasta > min) V.push([hasta, b]);
  return V;
}

/* La cronología del museo Met va por regiones y periodos. `c` es la fuente como se escribe en los datos: «met», la región del
   lugar; «met.egi», la de otro; «met.07cam», esa página y no otra. Sin página dicha, es la del periodo de ese año, o la del más
   cercano que tenga esa región en la lista del lugar */
const TOPES = [[2, -2000], [3, -1000], [4, 0], [5, 500], [6, 1000], [7, 1400], [8, 1600], [9, 1800], [10, 1900], [11, Infinity]];
function pagina(LUGARES, c, lugar, y) {
  const d = c.split('.')[1] || '', url = (p, r) => `https://www.metmuseum.org/toah/ht/${p}/${r}.html`;
  if (/^\d\d/.test(d)) return url(d.slice(0, 2), d.slice(2));
  const met = LUGARES.find(l => l.id === (d || lugar)).met, n = TOPES.find(([, t]) => y <= t)[0];
  const hay = Object.keys(met).map(Number).sort((p, q) => Math.abs(p - n) - Math.abs(q - n) || p - q)[0];
  return url(String(hay).padStart(2, '0'), met[hay]);
}

/* Dónde cae en la pantalla la línea del corte, en píxeles. Casi siempre está en su sitio (x0) y lo que se mueve bajo ella es el
   tiempo. Junto a los extremos de la historia es al revés: el dibujo se queda quieto, sin enseñar nada de antes del primer año
   ni de después de hoy, y la que se mueve es la línea: hasta lo, con el corte en el primer año (c0), y hasta hi, con el corte en
   hoy (c1). A: píxeles por año. Si la historia entera es más estrecha que lo que va de lo a hi, se queda pegada al principio */
const corteX = (c, A, x0, lo, hi, c0, c1) => Math.min(Math.max(x0, hi - (c1 - c) * A), lo + (c - c0) * A);
/* Lo contrario, para quien coge la línea y se la lleva: el año que deja el corte en x. La línea solo se deja llevar fuera de su
   sitio, así que hay que decir de qué lado estaba (lado: −1, hacia el primer año; 1, hacia hoy): viniendo de un lado no pasa de
   su sitio, donde el año ya no depende de ella. Si la historia entera cabe entre lo y hi, no tiene sitio donde pararse */
const corteAno = (x, A, x0, lo, hi, c0, c1, lado) => {
  const suelta = (c1 - c0) * A <= hi - lo;
  return Math.min(c1, Math.max(c0, suelta || lado < 0 ? c0 + ((suelta ? x : Math.min(x, x0)) - lo) / A : c1 - (hi - Math.max(x, x0)) / A));
};
/* Entre qué años del corte está la línea en su sitio y lo que se mueve es el dibujo: [desde, hasta]. Fuera de ellos el dibujo está
   quieto y se mueve ella. Si la historia entera cabe en la pantalla no hay ninguno, y desde es mayor que hasta */
const corteCasa = (A, x0, lo, hi, c0, c1) => [c0 + (x0 - lo) / A, c1 - (hi - x0) / A];
/* El sitio de la línea (xc) y hasta dónde puede irse, de lo que mide el dibujo: de xl a xr, con xn como el punto desde el que
   se puede escribir a su izquierda y aire como el sitio que su rótulo tiene que conservar a un lado. junto: la disposición que
   escribe los nombres de los lugares sobre las filas, a la izquierda de la línea (la estrecha y la baja); ahí la línea no se
   mueve hacia el primer año. Hacia hoy llega hasta el borde (gira) si su rótulo puede pasarse al otro lado: va del lado en que
   tiene más sitio, y eso vale cuando en el peor punto, con la línea a medio camino, le queda el suyo a los dos. Si no, se para
   donde al rótulo le queda ese sitio a la derecha. El margen del final (para la palabra «hoy» o, con el dedo, para poder coger
   la línea sin salirse de la pantalla) no pasa de lo que sobra con la historia entera (anos) en lo más alejado (zMax): así
   cabe de un extremo al otro */
const linea = (xl, xr, xn, aire, junto, anos, zMax) => {
  const xc = junto ? Math.min(118, Math.round(xr * .32)) : xl + Math.round((xr - xl) * .34), gira = (xr - 29 - xn) / 2 >= aire;
  const fin = xr - Math.min(Math.max(Math.floor((xr - xl) * (1 - anos / zMax)) - 2, 16), junto ? 44 : 72);
  return { xc, lo: junto ? xc : xl + 2, hi: gira ? fin : Math.max(xc, Math.min(xr - 20 - aire, fin)), gira };
};
/* de qué lado de la línea va el rótulo del corte: a la izquierda (true) cuando puede pasarse y ahí tiene más sitio */
const aIzquierda = (x, xr, xn, gira) => gira && x - 9 - xn > xr - 20 - x;
/* con la línea en x, si se ve la historia entera entre xl y xr: de medio año antes de c0 a medio año después de c1 */
const seVeTodo = (c, A, x, xl, xr, c0, c1) => x - (c - c0 + .5) * A >= xl - .5 && x + (c1 + .5 - c) * A <= xr + .5;
/* La marca más fina de la regla que deja al menos `min` píxeles entre dos */
const PASOS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const paso = (px, min) => PASOS.find(p => p * px >= min) || 1000;

/* Las bandas que se reparten una fila. A cada una de las n le toca hs / n de alto, menos el hueco que la separa de la siguiente:
   1 px, o la cuarta parte de lo que le toca si es menos (a cuatro que coinciden en un móvil les tocan 0,95 px, y con el hueco
   entero no se dibujaban) */
const alto = (hs, n) => hs / n - (n > 1 ? Math.min(1, hs / n / 4) : 0);
/* Y dónde responde cada una al dedo, que no acierta en una raya: en una franja de `min` píxeles por lo menos, contados desde
   abajo. La de abajo no puede crecer hacia los reinados, así que coge por arriba lo que le falta, y las de encima se corren
   hacia el hueco del rótulo (ht), que es de su fila; si no hay sitio para tanto, se reparten lo que hay a partes iguales. Donde
   las bandas ya miden eso, la franja es la banda. Devuelve dónde empieza la franja de la banda k, que acaba donde empieza la de
   k + 1; yb es donde empiezan las bandas, y hs, lo que ocupan entre todas */
const raya = (k, n, yb, hs, ht, min) => Math.min(yb + k * hs / n, yb + hs - (n - k) * Math.min(min, (hs + ht - 2) / n));

/* Lo que mide una fila por dentro, según su alto (lh): ht, el renglón de su rótulo; zt, el cuerpo de su letra; hb, el alto de sus
   bandas. Los reinados asoman debajo de los estados si a las bandas les quedan REINOS píxeles, y eso pasa desde FILA píxeles de
   fila: es lo que se le guarda a cada una al contar cuántas caben */
const REINOS = 8.5, FILA = 26, CUERPOS = [14.5, 13.5, 12.5, 11];
const fila = lh => { const ht = lh >= 42 ? 19 : lh >= 29.5 ? 16.5 : lh >= 22 ? 15 : 12.5; return { ht, zt: CUERPOS[lh >= 36 ? 0 : lh >= 29.5 ? 1 : lh >= 22 ? 2 : 3], hb: Math.max(4, lh - ht - (lh >= 40 ? 6 : lh >= 28 ? 3.5 : 2.5)) }; };
/* Los cuerpos más pequeños que uno, de mayor a menor: con ellos se prueba el rótulo de una fila que con el suyo no cabe ni en su
   versión más corta. Son los que la página ya usa en las filas más bajas, no una letra nueva */
const menores = z => CUERPOS.filter(c => c < z);

/* Los lugares que se ven. Hay más de los que caben: de partida se ven unos (defecto) y los demás están en la reserva. Lo que pide
   el visitante es una lista: primero los de partida que conserva, en su orden, y detrás los que ha puesto, por el orden en que los
   puso. Se ven los primeros que caben, siempre de oeste a este, que es el orden del catálogo (orden); los últimos en llegar son
   los primeros que se quedan sin sitio cuando la pantalla encoge, y esperan a que lo haya.
     caben(alto, fijo)            cuántas filas caben en ese alto guardándole FILA píxeles a cada una; nunca menos que las de partida (fijo)
     pide(texto, orden, defecto)  la lista que trae un enlace («mex,esp,cor»), ya en su orden; null si no vale: menos de MIN_LUGARES conocidos
     abre(texto, orden, defecto)  los lugares con que se abre un enlace, o lo guardado: los que dice y, si no los dice o no valen, los de partida
     escribe(quiere, defecto)     la lista como va en el enlace; nada si es la de partida, que no se escribe
     visibles(quiere, orden, n)   de la lista, los n primeros, de oeste a este
     esperan(quiere, n)           los que no caben
     pon(quiere, id, defecto)     la lista con un lugar más
     quita(quiere, id)            y con uno menos, si quedan al menos MIN_LUGARES
     faltan(quiere, defecto, reserva)       los que no están en la lista, por el orden en que entrarían: los de partida que se
                                  quitaron y, detrás, los de la reserva en su orden (reserva)
     ponTodos(quiere, defecto, reserva, n)  la lista con los que faltan, hasta donde quepan (n): es «Poner todos» */
const MIN_LUGARES = 2;
const caben = (alto, fijo) => Math.max(fijo, Math.floor(alto / FILA));
const enOrden = (v, defecto) => [...defecto.filter(id => v.includes(id)), ...v.filter(id => !defecto.includes(id))];
function pide(s, orden, defecto) {
  const hay = Object.create(null), v = []; for (const id of orden) hay[id] = true;
  for (const id of String(s).split(',')) if (hay[id] && !v.includes(id)) v.push(id);
  return v.length < MIN_LUGARES ? null : enOrden(v, defecto);
}
/* Un enlace abre siempre lo mismo, lo abra quien lo abra: sus lugares o, si no los trae, los de partida; nunca los que tuviera
   guardados quien lo abre, que solo vuelven con la dirección sin enlace (mientras-app.js). texto: lo que trae («l=»), o undefined */
const abre = (s, orden, defecto) => pide(s, orden, defecto) || defecto.slice();
const escribe = (quiere, defecto) => quiere.join() === defecto.join() ? '' : quiere.join(',');
const visibles = (quiere, orden, n) => { const v = quiere.slice(0, n); return orden.filter(id => v.includes(id)); };
const esperan = (quiere, n) => quiere.slice(n);
const pon = (quiere, id, defecto) => quiere.includes(id) ? quiere : enOrden([...quiere, id], defecto);
const quita = (quiere, id) => quiere.length <= MIN_LUGARES ? quiere : quiere.filter(x => x !== id);
const faltan = (quiere, defecto, reserva) => [...defecto, ...reserva].filter(id => !quiere.includes(id));
const ponTodos = (quiere, defecto, reserva, n) => enOrden([...quiere, ...faltan(quiere, defecto, reserva).slice(0, Math.max(0, n - quiere.length))], defecto);
/* Lo que la frase dice por su cuenta. Un suceso de un lugar que no está en pantalla se dibuja con los de otros lugares y se puede
   elegir, pero la frase habla de las filas que se ven y no lo saca ella: así, un lugar que entra en la reserva no le cambia la
   frase a quien no lo ha puesto. Los que no son de ningún lugar de la lista (la independencia de Estados Unidos) y los que vienen
   de «Hace cuánto» (t) se dicen siempre, como antes de que los lugares se pudieran quitar y poner. Y por lo mismo se siguen
   diciendo los que no eran de ningún lugar hasta que el suyo entró en la reserva (u: la Reforma y la caída del Muro, con Alemania;
   la Revolución rusa, con Rusia): ganan fila, y la frase de quien no la ha puesto no cambia. ix: las filas que se ven, por lugar */
const seDice = (h, ix) => !h.en.length || !!h.t || !!h.u || h.en.some(k => k in ix);

return { num, ano, lee, leeReino, extremo, certeza, unoUOtro, coloca, relevo, filas, conTiempo, monta, toca, quien, cuantos, firme, deQuien, mismo, elige, enteros, dura, tramo, nombre, deCasa, imperios, huecos, pagina, paso, corteX, corteAno, corteCasa, linea, aIzquierda, seVeTodo, ROCE, PASOS, rueda, turno, callados, alto, raya, fila, menores, CUERPOS, REINOS, FILA, MIN_LUGARES, caben, pide, abre, escribe, visibles, esperan, pon, quita, faltan, ponTodos, seDice };
})();
if (typeof module !== 'undefined') module.exports = MTT;
