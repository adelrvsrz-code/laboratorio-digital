/* Datos de las notas del laboratorio. Sin texto: todo lo que se lee está en notas-textos.<idioma>.js.
   Una nota es una página estática que nace de una exposición: responde a una pregunta, da sus cifras calculadas con
   las matemáticas de esa exposición y termina con un enlace a ella, en el estado del que habla el texto. */

/* Exposiciones a las que puede pertenecer una nota.
   rutas: ruta pública por idioma, la misma que declara el build de la exposición (notas-check.js lo comprueba). Si
          falta un idioma, la nota en ese idioma enlaza a la versión en español y lo avisa.
   tinte: su color de acento en la portada; es el de la nota.
   fuentes, da: archivos de la exposición con los que se calculan las cifras y se dibujan las figuras, y los nombres
          que definen. Se cargan tal cual, sin copiar nada.
   modulos: herramientas de desarrollo de la exposición que son módulos de Node: nombre → archivo.
   vale:  dice si un hash es un enlace profundo que la exposición entiende (notas-check.js lo exige de cada enlace). */
const EXPOS = {
  escalas: { rutas: { es: 'ordenes-de-magnitud/', en: 'en/orders-of-magnitude/' }, tinte: '#ff9a6a',
    fuentes: ['../escalas/escalas-data.js'], da: ['OBJECTS'],
    vale: ({ OBJECTS }, h) => OBJECTS.some(o => o.id === h) },
  luna: { rutas: { es: 'la-misma-luna/', en: 'en/the-same-moon/' }, tinte: '#e9e4d3',
    fuentes: ['../luna/luna-astro.js', '../luna/luna-data.js'], da: ['ASTRO', 'CITIES'],
    vale: ({ CITIES }, h) => h.split('-').every(t => t === 'vs' || /^t\d{12}$/.test(t) || /^paso[1-9]$/.test(t) || CITIES.some(c => c.id === t)) },
  espectro: { rutas: { es: 'el-espectro/', en: 'en/the-spectrum/' }, tinte: '#f58ef5',
    fuentes: ['../espectro/espectro-fis.js', '../espectro/espectro-data.js'], da: ['FIS', 'ATMOS', 'ITEMS'],
    modulos: { ATM: '../espectro/espectro-atm-gen.js' },
    vale: ({ ITEMS }, h) => ITEMS.some(o => o.id === h) },
  ondas: { rutas: { es: 'suma-de-ondas/', en: 'en/sum-of-waves/' }, tinte: '#b794f6',
    fuentes: ['../ondas/ondas-mat.js', '../ondas/ondas-data.js'], da: ['MAT', 'VISTAS', 'TONO', 'RUEDA', 'ASPAS'],
    /* la sala y, tras «&», lo suyo. De la sala 3 se mira lo que una nota puede querer enseñar: la velocidad del coche (v),
       que ha de ser una casilla de su mando, y sus interruptores */
    vale: ({ VISTAS, ASPAS, MAT }, h) => {
      const [sala, ...resto] = h.split('&'), coche = ASPAS.objetos.coche; if (!VISTAS.includes(sala)) return false;
      if (sala !== 'aspas') return true;
      return resto.every(kv => { const [k, x] = kv.split('='); return k === 'v' ? +x > 0 && +x <= coche.max && MAT.rejilla(+x, coche.paso) === +x : ['marca', 'larga', 'lenta'].includes(k) && x === '1'; });
    } },
  doce: { rutas: { es: 'por-que-doce-notas/', en: 'en/why-twelve-notes/' }, tinte: '#5ee0ff',
    fuentes: ['../doce/doce-mat.js', '../doce/doce-data.js'], da: ['MAT', 'REF', 'LA', 'VISTAS'],
    vale: ({ VISTAS }, h) => VISTAS.includes(h.split('&')[0]) },
  reloj: { rutas: { es: 'el-reloj-que-adelanta/', en: 'en/the-clock-that-runs-fast/' }, tinte: '#ffd166',
    fuentes: ['../reloj/reloj-fis.js', '../reloj/reloj-data.js'], da: ['FIS', 'VISTAS', 'ORBITAS', 'ALTURA', 'TIEMPO', 'RECEPTORES', 'SISTEMA', 'SATELITES', 'MOVIL', 'FABRICA'],
    /* la sala y, tras «&», lo suyo dentro de sus límites: h (altura, en kilómetros enteros) en la 1; t (segundos sin corregir) y rx (el receptor) en la 2 */
    vale: ({ VISTAS, ALTURA, TIEMPO, RECEPTORES }, h) => {
      const [v, ...resto] = h.split('&'), entre = (x, l, forma) => forma.test(x) && +x >= l.min && +x <= l.max;
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i), x = kv.slice(i + 1); return v === 'relojes' ? k === 'h' && entre(x, ALTURA, /^\d+$/) : k === 't' ? entre(x, TIEMPO, /^\d+(\.\d+)?$/) : k === 'rx' && RECEPTORES.includes(x); });
    } },
  gemelos: { rutas: { es: 'el-gemelo-que-vuelve-mas-joven/', en: 'en/the-twin-who-comes-back-younger/' }, tinte: '#5ee0ff',
    fuentes: ['../reloj/reloj-fis.js', '../gemelos/gemelos-fis.js', '../gemelos/gemelos-data.js'], da: ['REL', 'VISTAS', 'VELOCIDADES', 'VEL', 'V', 'D', 'DESDE', 'CAPAS', 'MUON', 'ANILLO'],
    /* la sala y, tras «&», lo suyo dentro de sus límites: vel (una velocidad con nombre) o w (log₁₀(γ − 1)) en la 1; v y d (el viaje), desde (el punto de vista) y capa en la 2 */
    vale: ({ VISTAS, VELOCIDADES, VEL, V, D, DESDE, CAPAS }, h) => {
      const [v, ...resto] = h.split('&'), entre = (x, l) => x !== '' && +x >= l.min && +x <= l.max;
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i), x = kv.slice(i + 1);
        return v === 'luz' ? (k === 'vel' ? VELOCIDADES.some(o => o.id === x) : k === 'w' && entre(x, VEL)) : k === 'v' ? entre(x, V) : k === 'd' ? entre(x, D) : k === 'desde' ? DESDE.includes(x) : k === 'capa' && CAPAS.includes(x); });
    } },
  elementos: { rutas: { es: 'donde-se-forjo-cada-elemento/', en: 'en/where-each-element-was-forged/' }, tinte: '#f58ef5',
    fuentes: ['../elementos/elementos-mat.js', '../elementos/elementos-data.js'], da: ['MAT', 'VISTAS', 'FRAGUAS', 'SIMBOLOS', 'PESOS', 'LIGEROS', 'SRP', 'REGLA', 'SOLAR', 'COSAS', 'MODOS', 'CAPAS', 'VIDAS'],
    /* la sala y, tras «&», lo suyo: e (un elemento) y f (una fragua) en las dos; capa (lo que enseña la tabla) en la 1; c (lo que se pesa) y m (por masa o por átomos) en la 2 */
    vale: ({ VISTAS, SIMBOLOS, FRAGUAS, CAPAS, COSAS, MODOS }, h) => {
      const [v, ...resto] = h.split('&'), admite = Object.assign({ e: SIMBOLOS, f: FRAGUAS.map(f => f.id) }, v === 'tabla' ? { capa: CAPAS } : { c: COSAS.map(c => c.id), m: MODOS });
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i); return Object.keys(admite).includes(k) && admite[k].includes(kv.slice(i + 1)); });
    } },
  tiempo: { rutas: { es: 'hace-cuanto/', en: 'en/how-long-ago/' }, tinte: '#ffd166',
    fuentes: ['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js'], da: ['TMP', 'VISTAS', 'HOY', 'SUCESOS', 'OTRAS', 'PERIODOS', 'EJE', 'VIDA', 'ORIGENES', 'UNIDADES'],
    /* la sala y, tras «&», s (un suceso), c y z (centro y zoom de la línea), o (el suceso que hace de principio), u (año, día u hora) o n (la primera tira) */
    vale: ({ VISTAS, SUCESOS, UNIDADES, EJE }, h) => {
      const [v, ...resto] = h.split('&'), es = x => SUCESOS.some(e => e.id === x);
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i), x = kv.slice(i + 1);
        return k === 's' || k === 'o' ? es(x) : k === 'u' ? UNIDADES.includes(x) : k === 'n' ? /^[0-4]$/.test(x) : k === 'z' ? x !== '' && +x >= EJE.zMin && +x <= 12 : k === 'c' && x !== '' && +x >= -3 && +x <= 11; });
    } },
  primos: { rutas: { es: 'todos-somos-primos/', en: 'en/we-are-all-cousins/' }, tinte: '#7ee8a2',
    fuentes: ['../primos/primos-mat.js', '../primos/primos-data.js'], da: ['PRI', 'VISTAS', 'TOPE', 'SERES', 'CRUCES', 'FUENTES'],
    /* la sala y, tras «&», a, b, c…: los seres vivos elegidos, todos distintos. En la sala de los tríos, tres; en la del
       encuentro, dos o más, hasta TOPE */
    vale: ({ VISTAS, TOPE, SERES }, h) => {
      const [v, ...resto] = h.split('&'), claves = 'abcdefghij'.slice(0, v === 'trio' ? 3 : Math.min(Math.max(resto.length, 2), TOPE)), ids = resto.map(kv => kv.slice(2));
      return VISTAS.includes(v) && (!resto.length || (resto.map(kv => kv.slice(0, 2)).join('') === [...claves].map(k => k + '=').join('')
        && ids.every(id => SERES.some(s => s.id === id)) && new Set(ids).size === ids.length));
    } },
  abuelos: { rutas: { es: 'el-arbol-que-no-cabe/', en: 'en/the-tree-that-doesnt-fit/' }, tinte: '#5fb3ff',
    fuentes: ['../base/base-azar.js', '../abuelos/abuelos-mat.js', '../abuelos/abuelos-data.js'], da: ['ABU', 'VISTAS', 'G', 'ANOS', 'NACE', 'EJE', 'CENSO', 'ONU', 'NACIDOS', 'DURA', 'MUNDO', 'REAL', 'PUEBLO', 'CHANG', 'MAPA', 'HERENCIA', 'COOP', 'MEDIA', 'EUROPA'],
    /* la sala y, tras «&»: g, a, n y z (la generación, los años por generación, el año de nacimiento y los años que
       abarca el eje, o «lejos»); m=pueblo, k (un puesto del árbol de verdad), t, d y s (el tamaño, el alcance y la
       tirada del pueblo), p y q (las personas elegidas); h, r y x (la generación, la tirada y el antepasado elegido
       de la sala de la herencia). Cada cosa, dentro de sus límites */
    vale: ({ VISTAS, G, ANOS, NACE, EJE, REAL, PUEBLO, HERENCIA }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='); if (i < 1) return false; o[kv.slice(0, i)] = kv.slice(i + 1); }
      const ent = (x, a, b) => /^\d{1,6}$/.test(x) && +x >= a && +x <= b, tam = PUEBLO.tam.includes(+o.t) ? +o.t : PUEBLO.tamDef, gen = ent(o.h, HERENCIA.min, HERENCIA.max) ? +o.h : HERENCIA.def;
      const admite = { g: x => ent(x, G.min, G.max), a: x => ent(x, ANOS.min, ANOS.max), n: x => ent(x, NACE.min, NACE.max) && (+x - NACE.min) % NACE.paso === 0, z: x => x === 'lejos' || ent(x, EJE.min, EJE.lejos),
        m: x => x === 'pueblo', k: x => ent(x, 1, 2 ** (REAL.gen + 1) - 1), t: x => ent(x, 1, 1e5) && PUEBLO.tam.includes(+x), d: x => PUEBLO.alcance.some(q => q.id === x), s: x => ent(x, 1, PUEBLO.semillas), p: x => ent(x, 1, tam), q: x => ent(x, 1, tam),
        h: x => ent(x, HERENCIA.min, HERENCIA.max), r: x => ent(x, 1, HERENCIA.semillas), x: x => ent(x, 0, 2 ** gen - 1) };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.keys(admite).includes(k) && admite[k](o[k]));
    } },
  cielo: { rutas: { es: 'por-que-el-cielo-es-azul/', en: 'en/why-the-sky-is-blue/' }, tinte: '#8ec5ff',
    fuentes: ['../base/base-atm.js', '../cielo/cielo-tablas.js', '../cielo/cielo-fis.js', '../cielo/cielo-data.js'], da: ['ATM76', 'TABLAS', 'CIELO', 'VISTAS', 'ALTURAS', 'SUPUESTOS', 'COLOR', 'SOL', 'SOLES', 'AIRE', 'LUGARES', 'LECTURA', 'TONOS', 'PUREZA', 'SMITH'],
    /* la sala y, tras «&»: alt (una altura del Sol con marca) o m (el aire que cruza el rayo, de 1 a lo que cruza con
       el Sol en el horizonte), gris y plano (los dos interruptores de la sala 1); sol (la altura del Sol), aire (un
       lugar con marca o la parte del aire que queda encima) y ozono=0. Cada cosa, dentro de sus límites */
    vale: ({ CIELO, VISTAS, ALTURAS, SUPUESTOS, SOL, AIRE, LUGARES }, h) => {
      const [v, ...resto] = h.split('&'), entre = (x, a, b) => x !== '' && +x >= a && +x <= b;
      const admite = { alt: x => ALTURAS.some(e => String(e) === x), m: x => entre(x, 1, CIELO.masaRefractada(0)), sol: x => entre(x, SOL.min, SOL.max),
        aire: x => LUGARES.some(l => l.id === x) || entre(x, AIRE.min, AIRE.max), ozono: x => x === '0' };
      for (const k of SUPUESTOS) admite[k] = x => x === '1';
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i); return Object.keys(admite).includes(k) && admite[k](kv.slice(i + 1)); });
    } },
  mapa: { rutas: { es: 'el-mapa-que-miente/', en: 'en/the-map-that-lies/' }, tinte: '#ffb454',
    fuentes: ['../mapa/mapa-geo.js', '../mapa/mapa-piezas.js', '../mapa/mapa-data.js'], da: ['GEO', 'SILUETAS', 'VISTAS', 'PIEZAS', 'INICIAL', 'MAPAS', 'CASCARA', 'MODOS', 'RECORRIDO'],
    /* la sala y, tras «&»: a y b (la pieza que se arrastra y la que se compara, distintas; b puede ser «nada»), c
       (dónde está el centro de la primera: longitud y latitud en grados, con una coma en medio), m (un mapa con
       nombre) o p (el exponente de la familia del mando), ci y ru (los círculos y la ruta), r (el radio del
       casquete en km, o una de sus marcas) y modo (cortar o estirar). Cada cosa, dentro de sus límites, y solo como
       la escribe la exposición: si la pieza que se arrastra es la que se compara de entrada, el enlace dice cuál es
       la otra */
    vale: ({ VISTAS, PIEZAS, INICIAL, MAPAS, CASCARA, MODOS }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='); if (i < 1) return false; o[kv.slice(0, i)] = kv.slice(i + 1); }
      const num = x => /^-?\d+(\.\d+)?$/.test(x), entre = (x, a, b) => num(x) && +x >= a && +x <= b, pieza = x => PIEZAS.some(p => p.id === x);
      const admite = { a: pieza, b: x => x === 'nada' || pieza(x), c: x => { const q = x.split(','); return q.length === 2 && entre(q[0], -180, 180) && entre(q[1], -90, 90); },
        m: x => MAPAS.some(e => e.id === x), p: x => entre(x, -1, 1), ci: x => x === '1', ru: x => x === '1',
        r: x => CASCARA.marcas.some(e => String(e) === x) || entre(x, CASCARA.min, CASCARA.max), modo: x => MODOS.includes(x) };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.keys(admite).includes(k) && admite[k](o[k])) && ('a' in o ? o.a : INICIAL.a) !== ('b' in o ? o.b : INICIAL.b);
    } },
  co2: { rutas: { es: 'cuanto-tarda-en-irse-el-co2/', en: 'en/how-long-co2-stays/' }, tinte: '#ffd166',
    fuentes: ['../base/base-azar.js', '../co2/co2-fis.js', '../co2/co2-tablas.js', '../co2/co2-data.js'], da: ['CO2', 'TABLAS', 'VISTAS', 'TIEMPOS', 'FECHAS', 'EJE', 'CANTIDADES', 'AIRES', 'ESTUDIOS', 'MOLECULA', 'INTERCAMBIO', 'MAR', 'MODOS', 'INICIAL', 'RECORRIDO'],
    /* la sala y, tras «&», lo suyo y nada de las otras: en la 1, t (los años: uno de los momentos del mando) y q (cuánto se
       suelta); en la 2, y (los años), tu y c (si se marcan los tuyos y si se ve el carbono 14 medido); en la 3, ppm (el aire
       de partida) y modo (lo que hace el mar) */
    vale: ({ VISTAS, TIEMPOS, CANTIDADES, MOLECULA, MAR, MODOS }, h) => {
      const [v, ...resto] = h.split('&'), entero = (x, a, b) => /^\d+$/.test(x) && +x >= a && +x <= b, bit = x => x === '0' || x === '1';
      const admite = {
        pulso: { t: x => TIEMPOS.some(t => String(t) === x), q: x => CANTIDADES.some(c => c.id === x) },
        molecula: { y: x => entero(x, 0, MOLECULA.max), tu: bit, c: bit },
        mar: { ppm: x => entero(x, MAR.min, MAR.max), modo: x => MODOS.includes(x) } };
      return VISTAS.includes(v) && resto.every(kv => { const i = kv.indexOf('='), k = kv.slice(0, i); return Object.keys(admite[v]).includes(k) && admite[v][k](kv.slice(i + 1)); });
    } },
  cuerpo: { rutas: { es: 'el-censo-de-tu-cuerpo/', en: 'en/a-census-of-your-body/' }, tinte: '#ff7d6e',
    fuentes: ['../cuerpo/cuerpo-mat.js', '../cuerpo/cuerpo-data.js'], da: ['CUE', 'VISTAS', 'MODOS', 'HOMBRE', 'PARTES', 'EDAD', 'TIEMPOS', 'INICIAL'],
    /* la sala y, tras «&», modo (contar o pesar) y lo suyo: en la primera, nucleo (1, solo las células que lo tienen); en la segunda,
       hace (uno de los momentos del mando) y edad (la de quien mira). El momento no puede quedar antes de que esa persona dejara de
       crecer; la infancia va aparte */
    vale: ({ CUE, VISTAS, MODOS, EDAD, TIEMPOS, INICIAL }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='); if (i < 1) return false; o[kv.slice(0, i)] = kv.slice(i + 1); }
      const edad = x => /^\d{2}$/.test(x) && +x >= EDAD.min && +x <= EDAD.max, tope = Math.max(1, ('edad' in o && edad(o.edad) ? +o.edad : INICIAL.edad) - EDAD.crece) * CUE.ANO;
      const admite = { modo: x => MODOS.includes(x), ...(v === 'censo' ? { nucleo: x => x === '0' || x === '1' } : { edad, hace: x => TIEMPOS.some(t => t.id === x && (t.d === Infinity || t.d <= tope)) }) };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.keys(admite).includes(k) && admite[k](o[k]));
    } },
  encuesta: { rutas: { es: 'cuanto-margen-tiene-una-encuesta/', en: 'en/how-far-off-a-poll-can-be/' }, tinte: '#5ee0ff',
    fuentes: ['../base/base-azar.js', '../encuesta/encuesta-mat.js', '../encuesta/encuesta-tablas.js', '../encuesta/encuesta-data.js'], da: ['ENC', 'TABLAS', 'VISTAS', 'MONEDA', 'PAISES', 'VERDAD', 'MAX', 'CIS', 'REDONDEO', 'RESPONDE', 'DESDE', 'INICIAL', 'SEMILLAS'],
    /* la sala y, tras «&», lo suyo. En la de la moneda: t (las tiradas escritas; 0, cara; 1, cruz), ver (1, los muros sin haber
       escrito nada), s y u (las semillas de los muros y de la tirada suelta). En la de la encuesta: n (a cuánta gente), p (la
       verdad, en %), pais, s y k (cuántas encuestas). En la de las dos: a y b (dos veranos, el más antiguo primero) y s; o bien
       modo=urnas, con desde (a partir de qué tamaño) y r (cuántas veces más contestan los de un lado; con signo menos, los del
       otro) */
    vale: ({ ENC, VISTAS, MONEDA, PAISES, VERDAD, MAX, CIS, RESPONDE, DESDE, INICIAL, SEMILLAS }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='); if (i < 1) return false; o[kv.slice(0, i)] = kv.slice(i + 1); }
      const entero = (a, b) => x => /^[1-9]\d*$/.test(x) && +x >= a && +x <= b, corte = (a, b) => x => entero(a, b)(x) && ENC.CORTES.includes(+x), semilla = entero(1, SEMILLAS);
      const pais = id => PAISES.find(p => p.id === id), verano = x => CIS.some(c => c.id === x), pasos = x => (Math.abs(x) - 1) / RESPONDE.paso;
      const admite = {
        moneda: { t: x => /^[01]+$/.test(x) && x.length <= MONEDA.n, ver: x => x === '1', s: semilla, u: semilla },
        encuesta: { n: x => corte(1, (pais(o.pais) || pais(INICIAL.pais)).N)(x), p: entero(VERDAD.min, VERDAD.max), pais: x => !!pais(x), s: semilla, k: entero(1, MAX) },
        dos: 'modo' in o ? { modo: x => x === 'urnas', desde: corte(DESDE.min, DESDE.max), r: x => /^-?\d(\.\d{1,2})?$/.test(x) && Math.abs(x) >= 1 && Math.abs(x) <= RESPONDE.max && Math.abs(pasos(x) - Math.round(pasos(x))) < 1e-6 }
          : { a: x => verano(x) && x < (o.b || INICIAL.b), b: x => verano(x) && x > (o.a || INICIAL.a), s: semilla },
      };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.keys(admite[v]).includes(k) && admite[v][k](o[k]));
    } },
  mareas: { rutas: { es: 'dos-mareas-al-dia/', en: 'en/two-tides-a-day/' }, tinte: '#5ee0ff',
    fuentes: ['../luna/luna-astro.js', '../luna/luna-mapa.js', '../mareas/mareas-mat.js', '../mareas/mareas-mapa.js', '../mareas/mareas-mar.js', '../mareas/mareas-puertos.js', '../mareas/mareas-data.js'],
    da: ['LAND', 'MAREA', 'MAPA', 'MAR', 'ATLAS', 'MEDIDOS', 'VISTAS', 'MODOS', 'CAIDA', 'LEJOS', 'PUERTOS', 'ANOS'],
    /* la sala y, tras «&», lo suyo. En la de caer: v (la manera de mirar), h (los minutos de caída, si la Tierra está suelta) y d (a
       cuántos km está la Luna). En las otras dos: p (el puerto) y t (el instante, UTC: un día, o un día y una hora de diez en diez
       minutos); y en la del mar, además, v (qué mar se ve) */
    vale: ({ VISTAS, MODOS, CAIDA, LEJOS, PUERTOS, ANOS }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='); if (i < 1) return false; o[kv.slice(0, i)] = kv.slice(i + 1); }
      const entero = (a, b, paso) => x => /^(0|[1-9]\d*)$/.test(x) && +x >= a && +x <= b && +x % paso === 0, puerto = x => PUERTOS.some(p => p.id === x);
      const hora = x => { const m = /^(\d{4}-\d\d-\d\d)(T\d\d:\d0)?$/.exec(x), t = m ? new Date(m[1] + (m[2] || 'T12:00') + 'Z') : NaN; return !isNaN(t) && t.toISOString().startsWith(x) && t >= Date.UTC(ANOS[0], 0, 2) && t <= Date.UTC(ANOS[1], 11, 30); };
      const admite = {
        caer: { v: x => MODOS.caer.includes(x), h: x => 'v' in o && o.v !== 'clavada' && entero(0, CAIDA.max, CAIDA.paso)(x), d: entero(LEJOS.min, LEJOS.max, LEJOS.paso) },
        'luna-y-sol': { p: puerto, t: hora }, mar: { p: puerto, t: hora, v: x => MODOS.mar.includes(x) },
      };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.keys(admite[v]).includes(k) && admite[v][k](o[k]));
    } },
  mientras: { rutas: { es: 'mientras-tanto/', en: 'en/meanwhile/' }, tinte: '#5ee0ff',
    fuentes: ['../mientras/mientras-mat.js', '../mientras/mientras-data.js'], da: ['MTT', 'HOY', 'EJE', 'LUGARES', 'DEFECTO', 'FUENTES', 'HITOS', 'ESTADOS', 'REINADOS', 'EN_TIEMPO'], modulos: { PARTES: '../mientras/mientras-partes.js' },
    /* el año del corte y, tras «&», z (cuántos años se ven), v=vida (el corte de una vida), o bien e (un suceso de los que se
       ofrecen, en su año) o bien s (un estado o un reinado, con su lugar delante: mex.azteca) y l (los lugares que se ven, si no
       son los de partida: sus ids con comas, escritos como los escribe la página) */
    vale: ({ MTT, HOY, EJE, LUGARES, DEFECTO, HITOS, ESTADOS, REINADOS, PARTES }, h) => {
      const m = /^(-?[1-9]\d{0,3})(?:&(.+))?$/.exec(h), o = Object.create(null), tiene = (c, k) => Object.prototype.hasOwnProperty.call(c, k); if (!m || +m[1] < EJE.min || +m[1] > HOY) return false;
      for (const kv of m[2] ? m[2].split('&') : []) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const suyo = ({ a, b }) => MTT.ano(Math.floor((MTT.num(a) + MTT.num(b) + 1) / 2)) === +m[1], suceso = x => PARTES.sucesos('es').some(s => s.id === x && suyo(s)) || tiene(HITOS, x) && !!(HITOS[x][2] || {}).p && suyo(MTT.extremo(MTT.lee(HITOS[x][1])));
      const de = x => { const [l, id, otro] = x.split('.'); return otro === undefined && [ESTADOS, REINADOS].some(c => tiene(c, l) && c[l].some(v => v[0] === id)); };
      const admite = { z: x => /^[1-9]\d{1,3}$/.test(x) && +x >= EJE.zMin && +x <= EJE.zMax, v: x => x === 'vida' && !('e' in o) && !('s' in o), e: x => suceso(x) && !('s' in o), s: de,
        l: x => { const q = MTT.pide(x, LUGARES.map(l => l.id), DEFECTO); return !!q && MTT.escribe(q, DEFECTO) === x; } };
      return Object.keys(o).every(k => tiene(admite, k) && admite[k](o[k]));
    } },
  humedad: { rutas: { es: 'relativa-a-que/', en: 'en/relative-to-what/' }, tinte: '#5ee0ff',
    fuentes: ['../humedad/humedad-fis.js', '../humedad/humedad-data.js'], da: ['HUM', 'VISTAS', 'GRANO', 'TEMP', 'AGUA', 'HUMEDAD', 'INICIAL', 'CASOS', 'GRAFICA'],
    /* la sala y, tras «&», lo suyo, siempre en una casilla de su mando: t (la temperatura), agua (los gramos de la caja) y sin=1 (sin aire) en
       la 1; t1 y h1 (la temperatura y la humedad de «aquí») y t2 (la temperatura de «allí») en la 2 */
    vale: ({ VISTAS, TEMP, AGUA, HUMEDAD }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null), casilla = (x, m) => /^\d+(\.\d+)?$/.test(x) && +x >= m.min && +x <= m.max && Number.isInteger((+x - m.min) / m.paso);
      for (const kv of resto) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const admite = v === 'caja' ? { t: x => casilla(x, TEMP), agua: x => casilla(x, AGUA), sin: x => x === '1' } : { t1: x => casilla(x, TEMP), h1: x => casilla(x, HUMEDAD), t2: x => casilla(x, TEMP) };
      return VISTAS.includes(v) && Object.keys(o).every(k => Object.prototype.hasOwnProperty.call(admite, k) && admite[k](o[k]));
    } },
  mirada: { rutas: { es: 'que-verian-hoy-de-nosotros/', en: 'en/what-they-would-see-of-us-today/' }, tinte: '#ffd166',
    fuentes: ['../base/base-cosmos.js', '../tiempo/tiempo-mat.js', '../mirada/mirada-mat.js', '../mirada/mirada-data.js'], da: ['MIRADA', 'COSMOS', 'TMP', 'VISTAS', 'REGLA', 'ESPEJOS', 'LUGARES', 'COSAS', 'LUZ', 'TELESCOPIOS', 'TIERRA_LUZ', 'SUCESOS_CLAVE', 'SENALES', 'RADIO', 'HWO', 'INICIAL'],
    modulos: { PARTES: '../mirada/mirada-partes.js' },
    /* la sala y, tras «&», la distancia, que es la misma en las tres: lugar (un lugar de los datos) o x (una casilla de la regla, en log₁₀ de
       años luz, con dos decimales); en la sala 2, además, cosa (lo que se mira) y d (el espejo, en log₁₀ de metros, en una casilla de su regla).
       En ese orden, que es en el que los escribe la página. La casilla de un lugar se dice con su nombre, y la regla acaba en la del más lejano.
       En la sala 1, en vez de la distancia puede ir suceso: el de «Hace cuánto» cuya luz se sigue, uno de los que la exposición enseña */
    vale: ({ MIRADA, COSMOS, VISTAS, REGLA, ESPEJOS, LUGARES, COSAS, INICIAL, PARTES }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null), casilla = (x, m) => /^-?\d+\.\d\d$/.test(x) && +x >= m.min && +x <= m.max && Math.abs((+x - m.min) / m.paso - Math.round((+x - m.min) / m.paso)) < 1e-6;
      for (const kv of resto) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const suyas = LUGARES.map(g => MIRADA.casilla(Math.log10(MIRADA.lugar(g, 2027, COSMOS).d), REGLA)), libre = x => { const i = MIRADA.casilla(+x, REGLA); return i < Math.max(...suyas) && !suyas.includes(i); };
      const admite = { lugar: x => !('x' in o) && x !== INICIAL.lugar && LUGARES.some(g => g.id === x), x: x => casilla(x, REGLA) && libre(x) };
      if (v === VISTAS[0]) admite.suceso = x => !('lugar' in o) && !('x' in o) && PARTES.sucesos().includes(x);
      if (v === 'espejo') Object.assign(admite, { cosa: x => x !== INICIAL.cosa && COSAS.some(c => c.id === x), d: x => casilla(x, ESPEJOS) });
      const orden = ['suceso', 'lugar', 'x', 'cosa', 'd'], puesto = Object.keys(o).map(k => orden.indexOf(k));
      return VISTAS.includes(v) && puesto.every((n, i) => !i || n > puesto[i - 1]) && Object.keys(o).every(k => Object.prototype.hasOwnProperty.call(admite, k) && admite[k](o[k]));
    } },
  atomo: { rutas: { es: 'vacio-para-quien/', en: 'en/empty-for-whom/' }, tinte: '#ffd166',
    fuentes: ['../atomo/atomo-fis.js', '../atomo/atomo-nube.js', '../atomo/atomo-data.js'], da: ['ATOMO', 'NUBE', 'VISTAS', 'MATERIALES', 'MEDIDO', 'NEUTRINO', 'COSAS', 'MURO', 'LAMINA', 'CASOS', 'INICIAL'],
    modulos: { PARTES: '../atomo/atomo-partes.js' },
    /* la sala y, tras «&», lo suyo, en el orden en que lo escribe la página: en la 1, m (de qué es el muro), g (su grosor, en metros, escrito
       como lo escribe la página y en una casilla de su mando: PARTES da las casillas, con los dos hitos que lee de otras exposiciones) y c
       (la calle que se mira); en la 2, z (los electrones del átomo) y sin=1 (sin exclusión) */
    vale: ({ ATOMO, NUBE, VISTAS, MATERIALES, COSAS, PARTES }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null), L = PARTES.todo('es').GR.L;
      for (const kv of resto) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const admite = v === 'muro' ? { m: x => MATERIALES.some(m => m.id === x), g: x => L.some(l => ATOMO.clave(l) === x), c: x => COSAS.some(c => c.id === x) } : { z: x => /^[1-9]\d?$/.test(x) && +x <= NUBE.hasta, sin: x => x === '1' };
      const orden = ['m', 'g', 'c', 'z', 'sin'], puesto = Object.keys(o).map(k => orden.indexOf(k));
      return VISTAS.includes(v) && puesto.every((n, i) => !i || n > puesto[i - 1]) && Object.keys(o).every(k => Object.prototype.hasOwnProperty.call(admite, k) && admite[k](o[k]));
    } },
  sofa: { rutas: { es: 'sin-moverte-del-sofa/', en: 'en/without-leaving-the-sofa/' }, tinte: '#ff9a6a',
    fuentes: ['../sofa/sofa-fis.js', '../sofa/sofa-data.js'], da: ['SOFA', 'VISTAS', 'TIERRA', 'ORBITA', 'C', 'ANO', 'GALACTICA', 'GRANDES', 'CENTRO', 'DEBATE', 'GRUPO', 'GAIA', 'VUELTAS', 'REFS', 'LUGARES_MAS', 'INICIAL'],
    modulos: { PARTES: '../sofa/sofa-partes.js' },
    /* la sala y, tras «&», lo suyo, en el orden en que lo escribe la página: en la 1, r (respecto a qué) y dia (el día del año, de 1 a 365;
       sin él, la fecha es la de hoy); en la 2, v (los minutos que tarda la Tierra en dar una vuelta, en una casilla de su mando); y en las
       dos, lugar: uno de «La misma Luna» (PARTES los da) o uno de los dos de aquí */
    vale: ({ SOFA, VISTAS, TIERRA, VUELTAS, REFS, LUGARES_MAS, INICIAL, PARTES }, h) => {
      const [v, ...resto] = h.split('&'), o = Object.create(null), lugares = PARTES.vecinas('es').lugares.concat(LUGARES_MAS).map(l => l.id);
      for (const kv of resto) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const minutos = VUELTAS.map((m, i) => String(m === null ? Math.round((i ? SOFA.vueltaSinPeso(TIERRA) : SOFA.vuelta(TIERRA)) / 60) : m)).slice(1);
      const admite = { lugar: x => x !== INICIAL.lugar && lugares.includes(x) };
      if (v === 'flechas') Object.assign(admite, { r: x => x !== INICIAL.r && REFS.some(r => r.id === x), dia: x => /^[1-9]\d{0,2}$/.test(x) && +x <= 365 }); else admite.v = x => minutos.includes(x);
      const orden = ['r', 'dia', 'v', 'lugar'], puesto = Object.keys(o).map(k => orden.indexOf(k));
      return VISTAS.includes(v) && puesto.every((n, i) => !i || n > puesto[i - 1]) && Object.keys(o).every(k => Object.prototype.hasOwnProperty.call(admite, k) && admite[k](o[k]));
    } },
  gravedad: { rutas: { es: 'cuanto-hay-que-apretar/', en: 'en/how-hard-to-squeeze/' }, tinte: '#ffd166',
    fuentes: ['../gravedad/gravedad-fis.js'], da: ['GRAV'],
    modulos: { PARTES: '../gravedad/gravedad-partes.js' },
    /* la sala y, tras «&», lo suyo, en el orden en que lo escribe la página: en la 2, o (el objeto elegido); y en las dos, la bola: m (su
       masa: el id de un objeto, o los soles que tiene, escritos como los escribe la página y en una casilla de su mando) y su tamaño, que es t
       (dentro, 1.5 o 1.125) o a (su ancho en metros, con seis cifras como mucho y sin pasar del de la última casilla del mando con esa
       masa). En la sala 2 la bola solo va si lleva su marca en el plano: no, si es uno de los objetos a su tamaño de verdad. Los datos,
       que leen los de otras tres exposiciones, los da PARTES */
    vale: ({ PARTES }, h) => {
      const { GRAV, VISTAS, OBJETOS, MANDOS, PARADAS, INICIAL, K } = PARTES.todo('es'), [v, ...resto] = h.split('&'), o = Object.create(null);
      for (const kv of resto) { const i = kv.indexOf('='), k = kv.slice(0, i); if (i < 1 || k in o) return false; o[k] = kv.slice(i + 1); }
      const obj = id => OBJETOS.find(x => x.id === id), casillas = Object.create(null), seis = x => Number(x.toPrecision(6));
      for (let i = 0; i <= Math.round((MANDOS.lm1 - MANDOS.lm0) / MANDOS.dm); i++) { const lm = MANDOS.lm0 + i * MANDOS.dm; if (!OBJETOS.some(x => Math.abs(Math.log10(x.gm / K.gmSol) - lm) < MANDOS.dm / 2)) casillas[String(Number((10 ** lm).toPrecision(4)))] = K.gmSol * 10 ** lm; }
      const de = 'm' in o ? obj(o.m) : obj(INICIAL.m), gm = de ? de.gm : casillas[o.m], num = x => /^\d+(\.\d+)?(e[+-]?\d+)?$/.test(x) && String(Number(x)) === x;
      /* el ancho de la última casilla del mando del tamaño con esa masa: la mayor que no pasa del tope */
      const tope = () => { let q = 1; for (let i = 0; i <= Math.round((MANDOS.u1 - MANDOS.u0) / MANDOS.du); i++) { const x = 1 + 10 ** (MANDOS.u0 + i * MANDOS.du); if (2 * x * GRAV.rs(gm) <= MANDOS.tope) q = x; } return seis(2 * q * GRAV.rs(gm)); };
      const admite = {
        m: x => x !== INICIAL.m && (!!obj(x) || x in casillas),
        t: x => !('a' in o) && (x === 'dentro' ? !(de && !de.R) : x === String(PARADAS.foton) || x === String(PARADAS.limite)),
        a: x => num(x) && +x >= 1e-6 && gm > 0 && +x <= tope() && seis(+x) === +x && (!!de || +x !== seis(2 * obj(INICIAL.m).R)),
      };
      if (v === 'existe') admite.o = x => x !== INICIAL.o && !!obj(x);
      /* un objeto a su tamaño: sin t ni a, o un agujero negro con un ancho que cabe en su horizonte */
      if (v === 'existe' && 'm' in o && de && !('t' in o) && (!('a' in o) || !de.R && +o.a / 2 <= GRAV.rs(de.gm))) return false;
      const orden = ['o', 'm', 't', 'a'], puesto = Object.keys(o).map(k => orden.indexOf(k));
      return VISTAS.includes(v) && puesto.every((n, i) => !i || n > puesto[i - 1]) && Object.keys(o).every(k => Object.prototype.hasOwnProperty.call(admite, k) && admite[k](o[k]));
    } },
};

/* Rutas públicas de la sección por idioma: el índice, y cada nota en <índice><slug>/. */
const SECCION = { es: 'notas/', en: 'en/notes/' };

/* Niveles de certeza de una cifra: mat, resultado exacto; ref, dato de referencia; conv, convenio o norma;
   est, estimación; deb, cuestión en debate. Son los mismos de las exposiciones. */
const CERTEZAS = ['mat', 'ref', 'conv', 'est', 'deb'];

/* Las notas, de la más reciente a la más antigua.
   id       clave de sus textos
   expo     exposición a la que pertenece
   fecha, cambio   publicación y última revisión (AAAA-MM-DD); cambio se omite mientras no se revise; si solo se ha
            revisado un idioma, { idioma: fecha }
   slug     último tramo de su ruta, por idioma
   enlaces  estados de la exposición a los que lleva el texto: clave → hash. «expo» es el del botón final. Puede ser
            una función de lo que da la exposición, cuando el hash lleva algo calculado (un instante)
   figuras  las que usa, de notas-figuras.js, en el orden en que aparecen
   cifras   las que dice el texto, calculadas con lo que da la exposición: clave → [valor, formato, decimales].
            Formato (notas-lib.js, FORMATOS): num y pct, con sus decimales; cents, intervalo con su unidad; cuenta, una
            cantidad con su palabra de escala; ly y anos, años luz y años con la suya; ma, una fecha en millones de años,
            en el escalón de cada idioma («1 707» millones, «1.707» billion) y, en el tercer lugar, los decimales de su
            fuente o los dos extremos de su intervalo; ano, un año del calendario, sin separador de miles; hora, un
            instante como hora local en la zona que va en el tercer lugar. El texto las recibe ya escritas en su idioma. */

/* La nota del universo observable calcula con el universo de referencia de la base (base/base-cosmos.js: un modelo ΛCDM
   plano con los valores de Planck 2018), que notas-lib.js carga delante de este archivo: COSMOS. Es el mismo con el que
   «Qué verían hoy de nosotros» dice por dónde va hoy la luz. */

/* Nota del cielo: lo que responden los conos S a la luz de 400 nm, con su máximo en 1. Es la fila de 400 nm de los
   fundamentales de conos de la CIE (2006, campo de 2°, por unidad de energía). Va tecleada porque las tablas de la
   exposición son medias de bandas de 5 nm, y ahí la curva se dobla cada 5 nm: una media no dice lo que vale en un punto.
   La comprobación la coteja con la banda de 395 a 400 nm, que es la media de esta fila y la anterior. */
const CONO_S = { nm: 400, parte: .05665002 };

/* Nota del mapa: las dos latitudes en las que el texto dice cuánto agranda el mapa de Mercator. */
const MERCATOR = { lats: [60, 80] };

/* Nota del CO₂: lo que cada año se queda en el mar y en la tierra de todo lo que baja del aire, en GtC: los dos sumideros del
   Global Carbon Budget 2026, media de 2016 a 2025. La exposición no los usa; lo que baja y lo que hay sí son suyos. */
const SUMIDEROS = { mar: 3.0, tierra: 2.5 };

/* Nota del cuerpo. agua: la parte de toda el agua del cuerpo que se cambia al día, según Yamada y otros (2022) */
const CENSO = { agua: .099 };

/* Nota de las encuestas. El país, la verdad y la semilla son los de la sala 2 de la exposición, tal como se abre. n: a cuánta
   gente pregunta cada una; grande: la otra cantidad que dice el texto; cuantas: las parejas de la figura, que son las primeras
   encuestas de la sala cogidas de dos en dos; lejos: desde cuántos puntos de separación se cuentan aparte; pesa: la parte de las
   entrevistas que queda si corregir la muestra se come un tercio de lo que saben, como en las notas de la exposición */
const PAREJAS = { n: 1000, grande: 4000, cuantas: 15, lejos: 2, pesa: 2 / 3 };

/* Nota del Mediterráneo.
   dia, ano: el día de las cifras, de medianoche a medianoche en España, que es también con el que empieza la figura; y el año, UTC
   puertos: los de la figura, de fuera adentro
   caudal: lo que pasa por el Estrecho con la onda mayor de la Luna, en su momento de más y en m³/s: García Lafuente y otros (2000)
       y Bryden, Candela y Kinder (1994)
   area: la del Mediterráneo, en km² (Agencia Europea de Medio Ambiente)
   puntas: sus extremos en línea recta, en Tarifa y en el Líbano: [lat, lon, lat, lon]
   dentro: si un sitio cae en el Mediterráneo y no en el Atlántico, el mar de Mármara o el mar Negro
   suelo: lo que se queda del tirón de la Luna cuando el suelo cede; onda: lo que mediría su onda mayor en el ecuador, en metros, en
       un mar que se pusiera en su sitio al momento (Cartwright y Edden, 1973)
   poco: hasta dónde es poca marea, en cm */
const MEDITERRANEO = {
  dia: ['2026-12-23T23:00Z', '2026-12-24T23:00Z'], ano: ['2027-01-01', '2028-01-01'], puertos: ['cadiz', 'tarifa', 'malaga', 'alicante'],
  caudal: [2.96e6, 3.6e6], area: 2.5e6, puntas: [36, -5.6, 33.9, 35.5], suelo: .693, onda: .242334, poco: 20,
  dentro: (la, lo) => la > 30 && la < 46 && lo > -5.4 && lo < 36.6 && !(la > 40 && lo > 26.5) && !(la > 42.6 && lo < 3),
};

/* Nota de los imperios. antes y desde: las dos épocas que compara, los principios y finales que caen enteros antes de un año y
   los que caen enteros desde otro; lejos: desde cuántos años de separación se cuentan aparte; corte: el año al que manda */
const IMPERIO = { antes: 1000, desde: 1500, lejos: 10, corte: 1603 };

/* Nota de la Tierra hecha agujero negro. u: la casilla del mando del tamaño que pone de ejemplo entre el horizonte y 1,5 veces
   (el logaritmo de lo que la bola pasa de su horizonte, como lo lleva el mando de la exposición); hasta: hasta cuántas veces el
   horizonte llega su figura */
const MONEDA = { u: -0.65, hasta: 1.7 };

const NOTAS = [
  {
    id: 'moneda', expo: 'gravedad', fecha: '2027-01-01',
    slug: { es: 'de-que-tamano-seria-la-tierra-si-fuera-un-agujero-negro', en: 'how-big-the-earth-would-be-if-it-were-a-black-hole' },
    /* el caso: la bola de la exposición con la masa de la Tierra, con las mismas llamadas que hace ella. hor, el ancho de su
       horizonte, en metros; ancho(q), el de la bola que mide q veces su horizonte, como lo escribe la página en una dirección
       (seis cifras); lee(q), lo que se leería en su suelo, y real, lo que se lee en el de la Tierra a su tamaño; ej, cuántas veces
       su horizonte mide la bola del ejemplo, que es una casilla del mando. De los objetos de verdad: j, la estrella de neutrones,
       y m, el agujero negro de M87, con lo que sale de llevar su masa y su radio a los bordes de su margen, como hace la
       exposición: jQ, cuántas veces su horizonte mide la estrella; mA, el ancho del horizonte del agujero, en unidades
       astronómicas, y mDens, su densidad media, en kg/m³ */
    caso: ({ PARTES }) => {
      const { GRAV, VECINAS, K, OBJETOS, MANDOS, PARADAS, DENSIDADES, INICIAL } = PARTES.todo('es'), obj = id => OBJETOS.find(o => o.id === id), T = obj(INICIAL.m), hor = 2 * GRAV.rs(T.gm);
      const j = obj('j0740'), m = obj('m87'), gm = (o, s) => K.gmSol * (o.ms + (s < 0 ? -o.dM[0] : s > 0 ? o.dM[1] : 0));
      return { GRAV, VECINAS, K, OBJETOS, MANDOS, PARADAS, DENSIDADES, INICIAL, T, hor, j, m, sol: obj('sol'), luna: obj('luna'), ej: 1 + 10 ** MONEDA.u, hasta: MONEDA.hasta,
        ancho: q => Number((q * hor).toPrecision(6)), lee: q => GRAV.lecturas(T.gm, q * hor / 2, q), real: GRAV.lecturas(T.gm, T.R),
        jQ: [(j.R - j.dR[0]) / GRAV.rs(gm(j, 1)), (j.R + j.dR[1]) / GRAV.rs(gm(j, -1))],
        mA: [-1, 1].map(s => 2 * GRAV.rs(gm(m, s)) / VECINAS.ua), mDens: [-1, 1].map(s => GRAV.densidad(gm(m, s), GRAV.rs(gm(m, s)), K.G)) };
    },
    /* expo: la exposición como se abre, con la Tierra a su tamaño; dentro: la primera casilla del mando, con su horizonte; sol: el
       Sol a su tamaño; foton, ejemplo y limite: la masa de la Tierra a 1,5 veces su horizonte, en la casilla del ejemplo y a 9/8;
       j0740 y m87: los dos objetos de verdad, a su tamaño; existe: la sala 2 como se abre */
    enlaces(x) {
      const k = this.caso(x);
      return { expo: 'aprieta', dentro: 'aprieta&t=dentro', sol: 'aprieta&m=sol', foton: 'aprieta&t=' + k.PARADAS.foton, ejemplo: 'aprieta&a=' + k.ancho(k.ej), limite: 'aprieta&t=' + k.PARADAS.limite,
        j0740: 'aprieta&m=' + k.j.id, m87: 'aprieta&m=' + k.m.id, existe: 'existe' };
    },
    figuras: ['escapa'],
    cifras(x) {
      const k = this.caso(x), tres = v => Number(v.toPrecision(3)), cm = q => [q * k.hor * 100, 'num', 2], L = k.lee(k.PARADAS.limite), E = k.lee(k.ej), j = k.j, m = k.m;
      return {
        horCm: cm(1), radMm: [k.hor * 500, 'num', 2], moneda: [k.VECINAS.esc.find(o => o.id === 'moneda').s * 100, 'num', 3],           /* el horizonte de la Tierra, su radio y la moneda de «Órdenes de magnitud» */
        tierraKm: [2 * k.T.R / 1e3, 'num', 0], veces: [tres(k.real.q), 'cuenta'], solKm: [2 * k.GRAV.rs(k.sol.gm) / 1e3, 'num', 2], lunaMm: [2 * k.GRAV.rs(k.luna.gm) * 1e3, 'num', 3],   /* la Tierra de verdad, y los horizontes del Sol y de la Luna */
        vesc: [k.real.vesc / 1e3, 'num', 1], relojUs: [k.real.atraso * k.K.dia * 1e6, 'num', 1], relojReal: [k.VECINAS.tierra.lg * k.K.dia * 1e6, 'num', 1],   /* en el suelo de la Tierra: km/s y microsegundos al día, sin giro y con él */
        fotonCm: cm(k.PARADAS.foton), ejCm: cm(k.ej), ejDe100: [Math.round(E.escapa * 100), 'num', 0], limCm: cm(k.PARADAS.limite), limDe100: [Math.round(L.escapa * 100), 'num', 0],   /* la luz que escapa */
        limPct: [L.beta, 'pct', 1], limPeso: [tres(L.peso / k.real.peso), 'cuenta'], lento: [L.lento, 'num', 0],                            /* a 9/8 del horizonte */
        jMa: [j.ms - j.dM[0], 'num', j.dec], jMb: [j.ms + j.dM[1], 'num', j.dec], jA: [2 * (j.R - j.dR[0]) / 1e3, 'num', 1], jB: [2 * (j.R + j.dR[1]) / 1e3, 'num', 1], jQa: [k.jQ[0], 'num', 2], jQb: [k.jQ[1], 'num', 2],   /* la estrella de neutrones */
        m87M: [m.ms, 'cuenta'], m87Mm: [m.dM[0], 'cuenta'], m87A: [k.mA[0], 'num', 0], m87B: [k.mA[1], 'num', 0],                            /* el agujero negro de M87 */
        centroPs: [k.GRAV.caida(k.T.gm) * 1e12, 'num', 1],                                                                                 /* dentro: picosegundos */
      };
    },
  },
  {
    id: 'quieto', expo: 'sofa', fecha: '2026-12-31',
    slug: { es: 'a-que-velocidad-te-mueves-sentado-en-el-sofa', en: 'how-fast-you-are-moving-while-sitting-on-the-sofa' },
    /* el caso: las escenas de la exposición, con las mismas llamadas que hace ella. giro, la velocidad de un lugar alrededor
       del eje, en km/h; ano, lo más despacio y lo más deprisa que se va en el año respecto a cada referencia, con su día;
       big, las flechas grandes (sf, el Sol respecto al fondo; sg, el Sol en la galaxia; gf, la galaxia respecto al fondo) y
       contra, las dos partes del giro del Sol respecto a la flecha de la galaxia; peso, la parte del peso que quita el giro
       en un lugar, con la vuelta de verdad o con otra; g, la gravedad en Madrid, con la que se comparan los demás tirones.
       Las paradas son las del recorrido de la exposición */
    caso: ({ SOFA, TIERRA, ORBITA, C, ANO, GALACTICA, GRANDES, GAIA, LUGARES_MAS, PARTES }) => {
      const lat = id => PARTES.vecinas('es').lugares.concat(LUGARES_MAS).find(l => l.id === id).lat, ano = r => SOFA.alAno(r, GRANDES, ORBITA, GALACTICA), g = SOFA.gravedad(lat('madrid'), TIERRA);
      return { lat, g, giro: id => SOFA.giro(lat(id), TIERRA) * 3.6, sol: ano('sol'), galaxia: ano('galaxia'), fondo: ano('fondo'), big: SOFA.grandes(GRANDES), contra: SOFA.contra(GRANDES),
        peso: (id, T) => SOFA.partePeso(lat(id), TIERRA, T), sin: SOFA.vueltaSinPeso(TIERRA), tira: SOFA.tiraSol(ORBITA) / g, marea: SOFA.mareaSol(ORBITA, TIERRA) / g, gaia: SOFA.porMillon(GAIA.a, ANO) / g,
        aberr: SOFA.aberracion(ORBITA.nasa.media, C), hora: SOFA.giro(0, TIERRA) / 1e3 };
    },
    /* expo: la exposición como se abre, respecto al fondo y en la fecha de hoy; giro y ecuador, respecto al eje; sol,
       galaxia, diciembre y junio, los días del año en que se va más deprisa o más despacio respecto a cada referencia;
       noto, dos y sinpeso, la sala 2 con la vuelta de verdad, con la de dos horas y con la que deja sin peso en el ecuador */
    enlaces(x) {
      const k = this.caso(x), min = Math.round(k.sin / 60);
      return { expo: 'flechas', giro: 'flechas&r=eje', ecuador: 'flechas&r=eje&lugar=ecuador', sol: 'flechas&r=sol&dia=' + k.sol.max[1], galaxia: 'flechas&r=galaxia&dia=' + k.galaxia.max[1],
        diciembre: 'flechas&dia=' + k.fondo.max[1], junio: 'flechas&dia=' + k.fondo.min[1], noto: 'noto', dos: 'noto&v=120', sinpeso: 'noto&v=' + min + '&lugar=ecuador' };
    },
    figuras: ['suma'],
    cifras(x) {
      const k = this.caso(x), dos = v => Number(v.toPrecision(2)), n0 = v => [Math.round(v), 'num', 0], G = x.GRANDES, gal = Math.round(x.SOFA.modulo(k.big.gf)), fMax = Math.round(k.fondo.max[0]), fMin = Math.round(k.fondo.min[0]);
      return {
        ejeMad: n0(k.giro('madrid')), ejeEc: n0(k.giro('ecuador')),                                          /* el giro, en km/h */
        orbMedia: [x.ORBITA.nasa.media, 'num', 2], orbMax: [x.ORBITA.nasa.max, 'num', 2], orbMin: [x.ORBITA.nasa.min, 'num', 2], aberr: [k.aberr, 'num', 1],   /* la órbita, como la da la hoja de la NASA, y la luz inclinada */
        sol: n0(G.sol[1]), solM: n0(G.margen), regiones: n0(x.CENTRO.regiones),                             /* el giro del Sol */
        beta: [G.beta[0], 'pct', 2], fondoSol: [G.fondo[0], 'num', 2], fondoM: [G.fondoMargen[0], 'num', 2],   /* el Sol respecto al fondo */
        gal: n0(gal), suma: n0(gal + G.sol[1]), redondo: n0(G.fondo[0]), angulo: n0(k.contra.angulo), contra: n0(k.contra.contra), traves: n0(k.contra.traves),   /* la galaxia: la suma de los módulos sale de las dos cifras como se dicen */
        fMax: n0(fMax), fMin: n0(fMin), baja: n0(fMax - fMin), gMax: n0(k.galaxia.max[0]), gMin: n0(k.galaxia.min[0]), hora: [k.hora, 'num', 2],   /* a lo largo del año: lo que baja sale de los dos extremos como se dicen */
        pesoEc: [k.peso('ecuador'), 'pct', 2], pesoMad: [k.peso('madrid'), 'pct', 2], tiraSol: [k.tira, 'pct', 2], marea: [dos(1 / k.marea), 'cuenta'],   /* lo que se nota */
        gaia: [x.GAIA.a, 'num', 2], gaiaM: [x.GAIA.margen, 'num', 2], galUno: [dos(1 / k.gaia), 'cuenta'],
        dosH: [k.peso('madrid', 7200), 'pct', 0], sinH: n0(Math.floor(k.sin / 3600)), sinMin: n0(Math.round(k.sin / 60) % 60),      /* el día más corto */
        cuasares: [x.DEBATE.cuasares / 1e6, 'num', 2], debAno: [x.DEBATE.ano, 'ano'], sigmas: [x.DEBATE.sigmas, 'num', 1],          /* lo que está en debate */
      };
    },
  },
  {
    id: 'mesa', expo: 'atomo', fecha: '2026-12-30',
    slug: { es: 'por-que-no-atraviesas-la-mesa-si-los-atomos-estan-casi-vacios', en: 'why-you-do-not-fall-through-the-table-if-atoms-are-almost-empty' },
    /* el caso: la exposición como se abre (un muro de plomo de 10 cm), con las mismas llamadas que hace ella: lo que dice cada
       calle (dice), el camino medio o el alcance de cada cosa en plomo (lam), el muro de la Tierra y el de Próxima, la lámina de
       oro y los átomos de la sala 2. x.PARTES.todo da los datos con los grosores del mando ya hechos (GR) y lo de los neutrinos (NU) */
    caso: ({ ATOMO, NUBE, MATERIALES, NEUTRINO, COSAS, LAMINA, INICIAL, PARTES }) => {
      const { GR, NU, VECINAS } = PARTES.todo('es'), pb = MATERIALES.find(m => m.id === INICIAL.m), oro = MATERIALES.find(m => m.id === LAMINA.m), cosa = id => COSAS.find(c => c.id === id);
      const lam = id => ATOMO.camino(cosa(id), pb, NU), dice = (id, L) => ATOMO.dice(cosa(id), pb, L, NU), Lt = GR.L[GR.de.tierra], Lp = GR.L[GR.de.proxima], pm = b => Math.round(b * ATOMO.A0 * 1e12), fe = NUBE.atomos[NUBE.hasta], h = NUBE.atomos[1];
      return { GR, VECINAS, pb, lam, dice, Lt, Lp, pm, fe, h, g: INICIAL.g, soloE: ATOMO.caminoNu(pb, NU).soloE, tocaUno: L => 1 / ATOMO.toca(L, lam('neutrino')), pasaProx: ATOMO.pasa(Lp, lam('neutrino')),
        atomosLam: LAMINA.g / ATOMO.hueco(oro), formula: 1 / ATOMO.rebota(oro, LAMINA.g, cosa(LAMINA.c).Z, LAMINA.Z, cosa(LAMINA.c).e), lleno: ATOMO.lleno(ATOMO.A0), fuera: 1 - ATOMO.dentro1s(h.con.b), golpe: ATOMO.retroceso(NEUTRINO.emax, ATOMO.masa(pb)), na: NUBE.atomos[11].con.p.map(p => p[1]) };
    },
    /* expo: el muro como se abre; neutrino y mano, ese muro mirando otra calle; proxima, el muro de plomo que llega hasta la
       estrella; lamina, la de oro; hidrogeno, sodio y sin: la sala 2 con un electrón, como se abre y con el hierro sin exclusión */
    enlaces(x) {
      const k = this.caso(x);
      return { expo: 'muro', neutrino: 'muro&c=neutrino', proxima: 'muro&g=' + x.ATOMO.clave(k.Lp) + '&c=neutrino', mano: 'muro&c=mano', lamina: `muro&m=${x.LAMINA.m}&g=${x.ATOMO.clave(x.LAMINA.g)}&c=${x.LAMINA.c}`,
        hidrogeno: 'pisos&z=1', sodio: 'pisos', sin: 'pisos&z=' + x.NUBE.hasta + '&sin=1' };
    },
    figuras: ['caminos'],
    cifras(x) {
      const k = this.caso(x), dos = v => Number(v.toPrecision(2)), n0 = v => [v, 'num', 0], al = v => v / x.ATOMO.LY, f = dos(k.pm(k.fe.con.b) / k.pm(k.fe.sin.b));
      return {
        grosor: n0(k.g * 100), neutrones: n0(k.dice('neutron', k.g)[1]),                                   /* el muro de la exposición, en centímetros, y los neutrones que lo cruzan de cada 100 */
        nuUno: [dos(k.tocaUno(k.g)), 'cuenta'], nuLy: [dos(al(k.lam('neutrino'))), 'num', 1], soloE: n0(Number(al(k.soloE).toPrecision(1))),   /* los neutrinos: 1 de cada cuántos toca algo, su camino medio y el que tendrían solo con electrones */
        conAno: [x.MEDIDO.conus.ano, 'ano'], conCont: n0(x.MEDIDO.conus.contados[0]), conContM: n0(x.MEDIDO.conus.contados[1]), conEsp: n0(x.MEDIDO.conus.esperados[0]), conEspM: n0(x.MEDIDO.conus.esperados[1]),   /* lo medido con neutrinos de más energía: los choques que contó CONUS+ y los que esperaba la fórmula, cada uno con su margen */
        solAno: [x.MEDIDO.sol.ano, 'ano'], golpe: n0(Math.ceil(k.golpe)),                                 /* los indicios con neutrinos del Sol, y el golpe a un núcleo de plomo: «menos de» tantos eV */
        tierraKm: n0(k.Lt / 1e3), tierraUno: [dos(k.tocaUno(k.Lt)), 'cuenta'],                             /* una Tierra de plomo */
        proxLy: [al(k.Lp), 'num', 4], proxPasan: n0(k.dice('neutrino', k.Lp)[1]),                           /* el muro hasta Próxima */
        alfa: n0(dos(k.lam('alfa') * 1e6)), rayosx: [dos(k.lam('rayosx') * 1e3), 'num', 2], electron: [dos(k.lam('electron') * 1e3), 'num', 2], neutron: [dos(k.lam('neutron') * 100), 'num', 1],   /* hasta dónde llega cada cosa en plomo: µm, mm, mm y cm */
        lamNm: n0(x.LAMINA.g * 1e9), lamAtomos: n0(dos(k.atomosLam)), lamDe: n0(x.LAMINA.de), lamAno: [x.LAMINA.ano, 'ano'], lamFormula: n0(dos(k.formula)),   /* la lámina de oro */
        lleno: n0(Number((k.lleno * 1e15).toPrecision(1))),                                                 /* partes de cada 1 000 billones que llena el protón */
        hPm: n0(k.pm(k.h.con.b)), fuera: [k.fuera, 'pct', 0],                                               /* el borde del hidrógeno y lo que queda fuera */
        naZ: n0(11), na1: n0(k.na[0]), na2: n0(k.na[1]),                                                    /* el sodio y sus dos primeros pisos */
        feZ: n0(x.NUBE.hasta), feCon: n0(k.pm(k.fe.con.b)), feSin: n0(k.pm(k.fe.sin.b)), feVeces: [f, 'num', 1], feSitio: n0(dos(f * f * f)),   /* el hierro, con exclusión y sin ella: las veces salen de los dos bordes como se dicen */
      };
    },
  },
  {
    id: 'dinosaurios', expo: 'mirada', fecha: '2026-12-29',
    slug: { es: 'se-podrian-ver-hoy-los-dinosaurios-desde-otra-galaxia', en: 'could-the-dinosaurs-be-seen-today-from-another-galaxy' },
    /* el caso: el lugar con el que se abre la exposición (INICIAL: el cúmulo de Fornax), el día de la fecha de la nota y
       con las mismas llamadas que hace la página. g, el lugar como está en los datos; f, su distancia en años luz, con sus
       extremos; kpg, el fin de los dinosaurios como lo da «Hace cuánto» (la exposición lo lee de allí al ensamblar), y
       luz, por dónde va hoy su luz, en años luz, con el universo de referencia de la base. m y e, la distancia y su margen
       en metros. Los espejos, en metros de diámetro: los dos con nombre, y los que hacen falta desde allí para separar el
       detalle de la exposición (justo), para verle la forma a lo que mide lo que un tiranosaurio (forma) y para ver
       redonda la Tierra (redonda). Los tamaños de la Tierra y del tiranosaurio son los de «Órdenes de magnitud», que la
       exposición también lee al ensamblar. proxima, la distancia a la estrella más cercana, en metros; N, los fotones
       por segundo que la Tierra devuelve al espacio */
    caso(x) {
      const { MIRADA: M, COSMOS: K, TMP, LUGARES, COSAS, LUZ, TELESCOPIOS, TIERRA_LUZ, SUCESOS_CLAVE, INICIAL, PARTES } = x;
      const hoy = M.aAnoDecimal(this.fecha.split('-').map(Number)), g = LUGARES.find(q => q.id === INICIAL.lugar), de = q => M.lugar(q, hoy, K), f = de(g);
      const kpg = PARTES.hitos('es').lista.find(s => s.id === SUCESOS_CLAVE.dinosaurios[1]), tam = PARTES.tamanos('es'), mide = id => tam[COSAS.find(c => c.id === id).de].s;
      const m = f.d * M.AL, e = (f.dhi - f.dlo) / 2 * M.AL, esp = (t, d) => M.espejo(t, d, LUZ.onda), tel = id => TELESCOPIOS.find(t => t.id === id).d;
      return { g, f, kpg, luz: K.dDeT(TMP.aAnos(kpg, hoy).t), m, e, esp, hubble: tel('hubble'), elt: tel('elt'), tierra: mide('tierra'), cosa: mide('cosa'), al: M.AL,
        justo: esp(LUZ.detalle, m), forma: esp(LUZ.forma, m), redonda: esp(mide('tierra'), m), proxima: de(LUGARES.find(q => q.id === 'proxima')).d * M.AL, N: M.fotones(TIERRA_LUZ) };
    },
    /* expo: la sala 2 como se abre, que es el espejo de la nota (desde Fornax, algo de 12 m y el espejo justo); luz, la
       sala 1, también como se abre; hubble, la sala 2 con el espejo del Hubble, en su casilla; punto, la sala 3 desde una
       estrella cercana, donde sí hay algo que notar (notas-check.js mira que cada uno lleve a lo que dice la nota) */
    enlaces({ MIRADA, ESPEJOS, TELESCOPIOS }) {
      const hubble = TELESCOPIOS.find(t => t.id === 'hubble'), i = MIRADA.casilla(Math.log10(hubble.d), ESPEJOS);
      return { expo: 'espejo', luz: 'luz', hubble: 'espejo&d=' + (ESPEJOS.min + i * ESPEJOS.paso).toFixed(2), punto: 'punto&lugar=trappist' };
    },
    figuras: ['espejos'],
    cifras(x) {
      const k = this.caso(x), { MIRADA: M, LUZ, TIERRA_LUZ } = x, M6 = 1e6, al = v => v / M.AL, d0 = v => [v, 'num', 0], d1 = v => [v, 'num', 1], dos = v => [Number(v.toPrecision(2)), 'cuenta'];
      const margen = (k.f.dhi - k.f.dlo) / 2, [e1, e2] = k.g.e, mpc = k.g.en[0];
      /* La Tierra que llega hoy al cúmulo, entre dos fechas: son la distancia menos su margen y más su margen, y la nota
         da las cuatro cifras juntas. Por eso los dos extremos salen de las otras dos ya redondeadas a la décima, que es
         como se leen (65,2 menos 4,7), y no de la cuenta exacta, que redondeada por su lado daba 60,6: se apartan de
         ella menos de una décima (notas-check.js lo mira) */
      const decima = v => Math.round(v * 10) / 10, fd = decima(k.f.d / M6), fe = decima(margen / M6);
      return {
        kpg: d0(k.kpg.ma), kpgFecha: [k.kpg.ma, 'ma', k.kpg.dec], kpgE: d0(k.kpg.e * M6), kpgD: d0(k.luz / M6),                     /* el fin de los dinosaurios, su margen en años y por dónde va hoy su luz */
        fornax: d1(k.f.d / M6), fornaxE: d1(margen / M6), fornaxLo: d1(fd - fe), fornaxHi: d1(fd + fe),                               /* el cúmulo: su distancia y la Tierra que llega hoy allí */
        mpc: d1(k.g.pc / mpc), mpcE1: d1(e1 / mpc), mpcE2: d1(e2 / mpc), veces: d0(margen / (k.kpg.e * M6)),                        /* como la da su fuente, y cuántas veces es su margen el de la fecha */
        kr: [M.KR, 'num', 2], onda: d0(LUZ.onda * 1e9), hubble: d1(k.hubble), elt: d0(k.elt),                                     /* la cuenta del espejo y los dos telescopios */
        hubbleSep: d0(al(M.separa(k.hubble, k.m, LUZ.onda))), eltSep: d1(al(M.separa(k.elt, k.m, LUZ.onda))),                      /* lo que separarían desde Fornax, en años luz */
        cosa: d0(k.cosa), detalle: d0(LUZ.detalle), formaD: d1(LUZ.forma),                                                        /* el largo del tiranosaurio y los dos detalles, en metros */
        justo: d1(al(k.justo)), justo0: d0(al(k.justo)), justoE: d1(al(k.esp(LUZ.detalle, k.e))), forma: d0(al(k.forma)),          /* los espejos que harían falta, en años luz */
        redonda: d0(k.redonda / 1e9), por: [LUZ.detalle / (M.KR * LUZ.onda), 'cuenta'], proxima: [al(k.proxima), 'num', 2],        /* el de la Tierra redonda, en millones de km; la regla, y la estrella más cercana */
        /* la luz: lo que devuelve la Tierra, cada cuántos años llega un fotón a un metro cuadrado y a un espejo como el del
           Hubble, y cuántos por segundo al espejo justo. Son órdenes de magnitud: van con dos cifras */
        albedo: [TIERRA_LUZ.bond, 'pct', 1], foton: dos(4 * Math.PI * k.m * k.m / k.N / M.ANO), fotonHubble: dos(1 / M.llegan(k.N, k.hubble, k.m) / M.ANO), fotJusto: dos(M.llegan(k.N, k.justo, k.m)),
      };
    },
  },
  {
    id: 'calefaccion', expo: 'humedad', fecha: '2026-12-28',
    slug: { es: 'por-que-la-calefaccion-reseca-el-aire', en: 'why-heating-dries-the-air' },
    /* el caso: dos de los ejemplos de la sala 2 de la exposición (CASOS), el aire de la calle que entra en una casa con
       calefacción y el de dentro junto a un cristal frío, y la caja de la sala 1 como se abre (INICIAL), con las mismas
       llamadas que hace la exposición. veces: por cuánto se multiplica lo que habría con agua de sobra de una marca de
       la gráfica a la siguiente, que van de diez en diez grados. falta: los gramos por metro cúbico que separan el aire
       recién calentado de la humedad del segundo ejemplo, que está a la misma temperatura (notas-check.js lo mira).
       SALON: los metros cúbicos del salón de la nota, que es un ejemplo suyo */
    caso: ({ HUM, CASOS, INICIAL, GRAFICA, TEMP }) => {
      const de = id => CASOS.find(c => c.id === id), cal = de('calefaccion'), cri = de('cristal'), tope = t => HUM.tope(t, false), m = GRAFICA.marcasT;
      const calor = HUM.mismo(cal.t1, cal.h1, cal.t2), frio = HUM.mismo(cri.t1, cri.h1, cri.t2), pasos = Array.from({ length: Math.round((TEMP.max - TEMP.min) / TEMP.paso) + 1 }, (_, i) => TEMP.min + i * TEMP.paso);
      return { cal, cri, calor, frio, tope, marcas: m, veces: m.slice(1).map((t, i) => tope(t) / tope(m[i])), aire: Math.max(...pasos.map(t => tope(t) / HUM.tope(t, true) - 1)),
        agua: INICIAL.agua, t0: INICIAL.t, fin: HUM.finPlato(INICIAL.agua, false), caja: t => HUM.caja(t, INICIAL.agua, false), falta: cri.h1 / 100 * tope(cal.t2) - calor.g / calor.V, SALON: 50 };
    },
    /* expo: la sala 2 como se abre, que es el aire de la nota; caja, fin y seca: la caja de la sala 1 al abrirla, en la
       casilla del mando en que se acaba el plato y a 30 °C; rocio y cristal: el aire de dentro en la casilla de su punto
       de rocío y junto al cristal (notas-check.js mira que cada uno lleve a lo que dice la nota) */
    enlaces({ HUM, INICIAL, TEMP, CASOS }) {
      const cri = CASOS.find(c => c.id === 'cristal'), dentro = `aire&t1=${cri.t1}&h1=${cri.h1}&t2=`;
      return { expo: 'aire', caja: 'caja', fin: 'caja&t=' + HUM.casilla(HUM.finPlato(INICIAL.agua, false), TEMP.paso), seca: 'caja&t=30',
        rocio: dentro + HUM.casilla(HUM.mismo(cri.t1, cri.h1, cri.t1).td, TEMP.paso), cristal: dentro + cri.t2 };
    },
    figuras: ['cajas', 'sube'],
    cifras(x) {
      const k = this.caso(x), { cal, cri, calor, frio } = k, g = v => [v, 'num', 1], pc = v => [v / 100, 'pct', 0], grados = v => [v, 'num', 0], c10 = k.caja(k.t0);
      return {
        tFuera: grados(cal.t1), tDentro: grados(cal.t2), hFuera: pc(cal.h1),                              /* el aire de la calle y la temperatura de la casa */
        g: g(calor.g), gDentro: g(calor.g / calor.V), crece: [calor.V - 1, 'pct', 0], hr: pc(calor.hr),    /* gramos por metro cúbico fuera y dentro, lo que se dilata y su humedad una vez dentro */
        tope0: g(k.tope(0)), tope10: g(k.tope(10)), tope20: g(k.tope(20)), tope30: g(k.tope(30)), tope40: g(k.tope(40)),   /* lo que habría con agua de sobra */
        vecesMin: [Math.min(...k.veces), 'num', 1], vecesMax: [Math.max(...k.veces), 'num', 1],          /* por cuánto se multiplica cada diez grados */
        aire: [k.aire, 'pct', 1],                                                                         /* lo más que añade el aire, de 0 a 40 °C */
        grano: [x.GRANO, 'num', 1],                                                                       /* gramos de cada grano de la figura */
        agua: grados(k.agua), t0: grados(k.t0), aire10: g(c10.aire), plato10: g(c10.plato),               /* la caja cerrada, como se abre */
        fin: [k.fin, 'num', 1], hr30: pc(k.caja(30).hr), hr40: pc(k.caja(40).hr),                         /* cuándo se acaba el plato, y después */
        tInt: grados(cri.t1), hInt: pc(cri.h1), tCristal: grados(cri.t2), gInt: g(frio.g), td: [frio.td, 'num', 1], rocio: g(frio.rocio),   /* el aire de dentro, su punto de rocío y lo que deja en un cristal frío */
        /* Lo que separa el aire recién calentado del de dentro, por metro cúbico y en el salón. Por metro cúbico va sin
           decimales, y el texto dice «algo más de»: con uno (4,1) no era la resta de las dos cifras que la nota da de ese
           aire (8,7 menos 4,5), ni el reparto de los gramos del salón (207 entre 50) */
        falta: grados(k.falta), salon: grados(k.SALON), vaso: grados(k.SALON * k.falta),
      };
    },
  },
  {
    id: 'imperio', expo: 'mientras', fecha: '2026-12-23', cambio: '2026-12-24',
    slug: { es: 'cuando-empieza-un-imperio', en: 'when-does-an-empire-begin' },
    /* el caso. lee(id): lo que dice cada fuente de un suceso, de la que da el año más temprano a la que da el más tardío.
       extremos: los principios y finales de los estados de la exposición, cada uno con el primer año y el último que dan sus
       fuentes (a y b, contados seguidos: el 1 a. C. es el 0), lo que va de uno a otro (d) y si no coinciden (no). mitad(l): de una
       lista, la distancia que supera la mitad. Los estados son los de los lugares de partida (DEFECTO), que son los que enseña
       la exposición al entrar y de los que habla la nota: los lugares que se añadan a la reserva no le cambian las cifras */
    caso: ({ MTT, HITOS, ESTADOS, FUENTES, DEFECTO }) => {
      const casa = c => FUENTES[c] ? FUENTES[c][0] : 'met', lee = id => MTT.lee(HITOS[id][1]).sort((p, q) => p.a - q.a || p.b - q.b);
      const ids = [...new Set(Object.entries(ESTADOS).filter(([l]) => DEFECTO.includes(l)).flatMap(([, v]) => v).flatMap(e => [e[1], e[2]]).filter(Boolean))];
      const extremos = ids.map(id => { const x = MTT.extremo(MTT.lee(HITOS[id][1])), a = MTT.num(x.a), b = MTT.num(x.b); return { id, a, b, d: b - a, no: MTT.certeza(x, casa) === 'difieren' }; });
      const no = extremos.filter(x => x.no), { antes, desde, lejos } = IMPERIO;
      return { lee, extremos, no, antes: no.filter(x => x.b < antes), desde: no.filter(x => x.a >= desde), lejos: no.filter(x => x.a >= desde && x.d >= lejos), mitad: l => l.map(x => x.d).sort((p, q) => q - p)[Math.ceil(l.length / 2) - 1] };
    },
    enlaces: ({ MTT, HITOS }) => { const de = id => { const x = MTT.extremo(MTT.lee(HITOS[id][1])); return MTT.ano(Math.floor((MTT.num(x.a) + MTT.num(x.b) + 1) / 2)); }, { corte } = IMPERIO; return {
      expo: corte + '&z=200', tokugawa: corte + '&z=60&s=jap.edo', yuan: '1275&z=100&s=chi.yuan', inca: de('incas-se-expanden') + '&z=200&e=incas-se-expanden', roma: de('cae-roma') + '&z=1500&e=cae-roma' }; },
    figuras: ['tokugawa', 'separan'],
    cifras(x) {
      const k = this.caso(x), ano = (id, i = 0, e = 'a') => [k.lee(id).at(i)[e], 'ano'], { antes, desde, lejos, corte } = IMPERIO, chile = k.lee('incas-se-expanden').find(l => l.de.includes('c14'));
      return {
        batalla: ano('edo'), titulo: ano('edo', 1), rival: ano('edo', 2), corte: [corte, 'ano'],                                                    /* el sogunato Tokugawa, según quién cuente */
        extremos: [k.extremos.length, 'num', 0], difieren: [k.no.length, 'num', 0], antes: [antes, 'ano'], desde: [desde, 'ano'],                 /* todos los principios y finales, y en cuántos no coinciden */
        mitadAntes: [k.mitad(k.antes), 'num', 0], mitadDesde: [k.mitad(k.desde), 'num', 0], lejos: [lejos, 'num', 0], quedan: [k.lejos.length, 'num', 0],
        capital: ano('safavidas-caen'), sahs: ano('safavidas-caen', -1), saqueo: ano('vijayanagar-cae'), dinastia: ano('vijayanagar-cae', -1), mali: ano('mali-acaba', -1),   /* los otros tres de los que quedan */
        nombre: ano('yuan'), vence: ano('yuan', 1), dos: [k.lee('yuan')[1].a - k.lee('yuan')[0].a, 'num', 0],                                       /* Kublai: el nombre, y el último Song */
        inca: ano('incas-se-expanden', -1), chileA: [chile.a, 'ano'], chileB: [chile.b, 'ano'],                                                     /* el año de la crónica y el radiocarbono del norte de Chile */
        roma: ano('cae-roma'), bizancio: ano('constantinopla-cae'), entre: [k.lee('constantinopla-cae')[0].a - k.lee('cae-roma')[0].a, 'num', 0],   /* las dos caídas */
      };
    },
  },
  {
    id: 'mediterraneo', expo: 'mareas', fecha: '2026-12-23', cambio: { en: '2026-12-24' },
    slug: { es: 'por-que-el-mediterraneo-casi-no-tiene-mareas', en: 'why-the-mediterranean-has-almost-no-tides' },
    /* el caso, que se calcula una vez, porque abrir el atlas lleva su tiempo. puertos: los de la figura. a, b: el día, en ms. puerto(id):
       su longitud y su curva, z(ms). marea(id): lo que sube y baja ese día; mayor(id): lo más que sube y baja en el año. celdas: las del
       atlas, con su latitud, su longitud, su superficie en km², los metros que la onda mayor de la Luna mueve el mar de arriba abajo, si
       son de mar (y no de la orilla que tapa la tierra) y si son del Mediterráneo. propia: los metros que se inclinaría cada celda del
       Mediterráneo si estuviera cerrado: lo que sube el mar del dibujo en ella, menos lo que sube de media en todo él */
    caso(x) { return this._caso = this._caso || this.calcula(x); },
    calcula({ MAREA, MAPA, MAR, ATLAS, MEDIDOS }) {
      const { dia, ano, suelo, onda, dentro } = MEDITERRANEO, [a, b] = dia.map(t => Date.parse(t)), RAD = Math.PI / 180, DIA = 86400000;
      const puerto = id => { const q = MEDIDOS[id] || ATLAS[id]; return { lon: q.lon, z: MAREA.puerto(Object.fromEntries(q.o.split(' ').map(w => { const [k, x, g] = w.split(','); return [k, [x / 1000, g / 10]]; }))) }; };
      const va = (id, a, b) => MAREA.mayor(MAREA.extremos(puerto(id).z, a - 2 * DIA, b + 2 * DIA), a, b), M = MAPA.prepara(MAR), k = 2 * M.ondas.indexOf('M2');
      const celdas = Array.from(M.IX, (m, i) => { const la = 89.5 - Math.floor(m / MAPA.NX), lo = m % MAPA.NX - 179.5, q = i * M.K + k; return { la, lo, km2: (MAREA.RT * RAD) ** 2 * Math.cos(la * RAD), va: 2 * Math.hypot(M.U[q], M.U[q + 1]), mar: !!M.ok[m], dentro: !!M.ok[m] && dentro(la, lo) }; });
      const medi = celdas.filter(c => c.dentro), eq = c => { const h = 2 * suelo * onda * Math.cos(c.la * RAD) ** 2; return [h * Math.cos(2 * c.lo * RAD), h * Math.sin(2 * c.lo * RAD)]; };
      const todo = medi.reduce((s, c) => s + c.km2, 0), media = [0, 1].map(i => medi.reduce((s, c) => s + c.km2 * eq(c)[i], 0) / todo);
      return { puertos: MEDITERRANEO.puertos, a, b, puerto, celdas, medi, marea: id => va(id, a, b), mayor: id => va(id, ...ano.map(t => Date.parse(t))), propia: medi.map(c => { const [x, y] = eq(c); return { lo: c.lo, va: Math.hypot(x - media[0], y - media[1]) }; }) };
    },
    enlaces: { expo: 'mar&p=alicante&t=2026-12-24T02:00', vivas: 'luna-y-sol&p=cadiz&t=2026-12-24T01:30', cadiz: 'mar&p=cadiz&t=2026-12-24T02:00', alicante: 'mar&p=alicante&t=2026-12-24T02:00', caer: 'caer&v=tierra&h=60', venecia: 'mar&p=venecia&t=2026-12-24T02:00' },
    figuras: ['apagan', 'rincones'],
    cifras(x) {
      const { puertos, caudal, area, puntas: [la, lo, la1, lo1], poco } = MEDITERRANEO, k = this.caso(x), RAD = Math.PI / 180, [cadiz, tarifa, malaga, alicante] = puertos.map(k.marea);
      const entra = caudal.map(q => 2 * q / (x.MAREA.VEL.M2 / 3600) / 1e9), pocas = k.medi.filter(c => 100 * c.va < poco), km2 = l => l.reduce((s, c) => s + c.km2, 0), punta = f => Math.max(...k.propia.filter(f).map(c => c.va));
      return {
        cadiz: [cadiz, 'num', 2], tarifa: [tarifa, 'num', 2], malaga: [100 * malaga, 'num', 0], alicante: [100 * alicante, 'num', 0], venecia: [k.marea('venecia'), 'num', 2],     /* lo que sube y baja el mar ese día */
        entra: [entra[0], 'num', 0], entraMas: [entra[1], 'num', 0], sube: [100 * (entra[0] + entra[1]) / 2 / area * 1000, 'num', 0], metro: [area / 1000, 'num', 0],                 /* lo que entra por el Estrecho en cada marea, en km³, y cuánto sube el mar con ello */
        largo: [Math.round(x.MAREA.RT * Math.acos(Math.sin(la * RAD) * Math.sin(la1 * RAD) + Math.cos(la * RAD) * Math.cos(la1 * RAD) * Math.cos((lo1 - lo) * RAD)) / 100) * 100, 'num', 0],   /* de punta a punta, a centenas */
        punta: [Math.round(50 * (punta(c => c.lo < 5) + punta(c => c.lo > 30)) / 5) * 5, 'num', 0],                                                                                    /* lo que se inclinaría en cada punta, de cinco en cinco */
        parte: [10 * km2(pocas) / km2(k.medi), 'num', 0], poco: [poco, 'num', 0], ano: [100 * k.mayor('alicante'), 'num', 0],                                                          /* dónde se mueve poco, y lo más que se mueve en Alicante */
      };
    },
  },
  {
    id: 'honradas', expo: 'encuesta', fecha: '2026-12-23', cambio: '2026-12-24',
    slug: { es: 'por-que-dos-encuestas-honradas-no-coinciden', en: 'why-two-honest-polls-disagree' },
    /* el caso, en puntos. margen(n): a cuánto de la verdad se quedan 95 de cada 100 encuestas a n personas; entre(n): cuánto se
       separan, como mucho, 95 de cada 100 parejas. separa(d): qué parte de las parejas se separa d puntos o más. parejas: lo que
       da cada encuesta de la figura, en %. cis(a, b): de un verano a otro, cuánto cambió lo que dio el CIS, a cuánta gente habría
       que preguntar en dos encuestas iguales para que la cuenta fuera la misma (la media armónica) y la probabilidad de separarse
       eso o más si nadie cambia de idea, con todas las entrevistas o con la parte que se diga */
    caso: ({ ENC, PAISES, CIS, REDONDEO, INICIAL }) => {
      const p = INICIAL.p / 100, { N } = PAISES.find(q => q.id === INICIAL.pais), { n, cuantas } = PAREJAS, margen = m => ENC.margen(p, m);
      const da = i => { const e = ENC.encuesta(INICIAL.encuesta, i, Math.round(N * p), N); e.sigue(n); return 100 * e.v[ENC.PUESTO.get(n)] / n; };
      const cis = (a, b, parte = 1) => { const [x, y] = [a, b].map(id => CIS.find(c => c.id === id)), de = c => ({ n: Math.round(c.n * parte), p: c.con / 100 }), d = y.con - x.con; return { d, n: 2 / (1 / x.n + 1 / y.n), por: ENC.separa(de(x), de(y), Math.abs(d) - REDONDEO) }; };
      return { p, margen, entre: m => Math.SQRT2 * margen(m), separa: d => ENC.separa({ n, p }, { n, p }, d), parejas: Array.from({ length: cuantas }, (_, i) => [da(2 * i), da(2 * i + 1)]), cis };
    },
    enlaces: { expo: 'encuesta&k=100', monton: 'encuesta&k=100', sube: 'dos&a=2023&b=2024', baja: 'dos&a=2025&b=2026', urnas: 'dos&modo=urnas', bando: 'dos&modo=urnas&r=-2.2' },
    figuras: ['parejas', 'caben'],
    cifras(x) {
      const { n, grande, cuantas, lejos, pesa } = PAREJAS, k = this.caso(x), d = k.parejas.map(([a, b]) => Math.abs(b - a)), sube = k.cis('2023', '2024'), baja = k.cis('2025', '2026'), u = x.ENC.urnas(x.TABLAS.urnas), dentro = u.e.reduce((s, e, i) => s + (Math.abs(e) <= x.ENC.margen(.5, u.m[i])), 0);
      return {
        p: [100 * k.p, 'num', 0], n: [n, 'num', 0], iguales: [100 * (1 - k.separa(100 / n)), 'num', 0], tercio: [1 / k.separa(lejos), 'num', 0], lejos: [lejos, 'num', 0],     /* el país, y dos encuestas en él: cuántas veces dan lo mismo y cuántas se separan */
        margen: [k.margen(n), 'num', 1], entre: [k.entre(n), 'num', 1], doble: [2 * k.margen(n), 'num', 1], raiz: [Math.SQRT2, 'num', 1],                                    /* el margen de una, el de la distancia entre dos, y lo que no es */
        grande: [grande, 'num', 0], entreGrande: [k.entre(grande), 'num', 1], juntas: [2 * n, 'num', 0], margenJuntas: [k.margen(2 * n), 'num', 1],                          /* con más gente, y juntando las dos */
        parejas: [cuantas, 'num', 0], encuestas: [2 * cuantas, 'num', 0], separadas: [d.filter(v => v >= lejos - 1e-9).length, 'num', 0], mayor: [Math.max(...d), 'num', 1],  /* las de la figura */
        sube: [Math.abs(sube.d), 'num', 1], unaSube: [1 / sube.por, 'num', 0], baja: [Math.abs(baja.d), 'num', 1], unaBaja: [Math.round(.01 / baja.por) * 100, 'num', 0],   /* la tortilla del CIS */
        unaPesa: [Math.round(.1 / k.cis('2025', '2026', pesa).por) * 10, 'num', 0],                                                                                         /* y si corregir la muestra le quita un tercio */
        total: [u.n, 'num', 0], dentro: [100 * dentro / u.n, 'num', 0],                                                                                                     /* las que se pudieron comparar con las urnas */
      };
    },
  },
  {
    id: 'siete', expo: 'cuerpo', fecha: '2026-12-23', cambio: '2026-12-24',
    slug: { es: 'por-que-tu-cuerpo-no-se-renueva-entero-cada-siete-anos', en: 'why-your-body-doesnt-replace-itself-every-seven-years' },
    /* el caso: queda(modo, t), de cien células o de cien kilos de células, los que ya estaban hace t días: [con las duraciones
       más cortas, con las centrales, con las más largas]. sin: los que nadie ha medido. mitad(id): en cuántos días se cambia la
       mitad de las células de una parte, igual, de la más corta a la más larga; Infinity, si no se cambian */
    caso: ({ CUE, PARTES }) => {
      const parte = id => PARTES.find(p => p.id === id), cuerpo = (modo, t) => CUE.cuerpo(PARTES, modo, t);
      const cuando = (v, i) => { let a = 0, b = 1e6; if (CUE.queda(v, b, i) > .5) return Infinity; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (CUE.queda(v, m, i) > .5) a = m; else b = m; } return b; };
      return { parte, queda: (modo, t) => cuerpo(modo, t).q, sin: modo => cuerpo(modo, 0).sin, mitad: id => [0, 1, 2].map(i => cuando(parte(id).v, i)) };
    },
    enlaces: { expo: 'queda', meses: 'queda&hace=120d', pesar: 'queda&modo=pesar', infancia: 'queda&hace=infancia', nuevas: 'queda&hace=80d' },
    figuras: ['quedan', 'mitades'],
    cifras(x) {
      const { CUE, HOMBRE, PARTES } = x, k = this.caso(x), p = k.parte, siete = 7 * CUE.ANO, suma = f => PARTES.reduce((s, q) => s + f(q), 0), carne = f => (f(p('musculo')) + f(p('grasa'))) / suma(f);
      const [n7a, n7, n7b] = k.queda('contar', siete), [p7a, p7, p7b] = k.queda('pesar', siete);
      return {
        kg: [HOMBRE.peso, 'num', 0], celulas: [Math.round(HOMBRE.n) * 1e12, 'cuenta'], rojos: [100 * p('rojos').n / suma(q => q.n), 'num', 0],                          /* el censo: cuántas y, de cada cien, los glóbulos rojos */
        carneN: [carne(q => q.n), 'pct', 1], carneKg: [carne(q => q.kg), 'pct', 0],                                                                              /* el músculo y la grasa, contando y pesando */
        n7: [n7 / 100, 'pct', 1], n7a: [n7a / 100, 'pct', 1], n7b: [n7b / 100, 'pct', 1], p7: [p7 / 100, 'pct', 0], p7a: [p7a / 100, 'pct', 0], p7b: [p7b / 100, 'pct', 0],   /* lo que ya estaba hace siete años, con su margen */
        n120: [k.queda('contar', 120)[1] / 100, 'pct', 0], n80: [k.queda('contar', 80)[1] / 100, 'pct', 0], p80: [k.queda('pesar', 80)[1] / 100, 'pct', 0],              /* y hace 120 y 80 días */
        sin: [k.sin('pesar') / 100, 'pct', 0],                                                                                                                     /* de lo que pesan, lo que nadie ha medido */
        vida: [p('rojos').v.d[1], 'num', 0], piel: [p('epidermis').v.d[1], 'num', 0], forro: [p('intestino').v.d[1], 'num', 1],                                       /* lo que duran, en días */
        grasa: [p('grasa').v.r[1], 'pct', 0], musculo: [p('musculo').v.m[1], 'num', 1], corazon: [p('corazon').v.r[1], 'pct', 1],                                     /* lo que se cambia al año de la grasa, la edad media del músculo y lo que se cambia al año del corazón */
        agua: [Math.LN2 / CENSO.agua, 'num', 0],                                                                                                                   /* en cuántos días se cambia la mitad del agua */
      };
    },
  },
  {
    id: 'cuatro', expo: 'co2', fecha: '2026-12-22', cambio: '2026-12-24',
    slug: { es: 'por-que-una-molecula-de-co2-dura-cuatro-anos-y-el-exceso-miles', en: 'why-a-co2-molecule-lasts-four-years-and-the-excess-thousands' },
    /* el caso: lo que queda en el aire a los t años, en tanto por ciento, de lo que se soltó. exceso: de lo que hay de más,
       con su margen (los modelos de la sala 1); tuyos: de las moléculas que se soltaron (la curva de la sala 2). bomba: el
       carbono 14 que sobraba en cada año desde el del máximo, con ese como 100 */
    caso: ({ CO2, TABLAS, MOLECULA }) => {
      const exceso = t => { const p = CO2.pulso(TABLAS, t); return { v: p.aire, d: p.aireD }; }, tuyos = t => 100 * Math.min(1, CO2.curva(MOLECULA.tuyos)(t));
      const b = TABLAS.bomba, { maximo, antes } = MOLECULA.bomba, de = a => b.v[a - b.desde], bomba = [];
      for (let a = maximo; a < b.desde + b.v.length; a++) bomba.push([a - maximo, 100 * (de(a) - de(antes)) / (de(maximo) - de(antes))]);
      return { exceso, tuyos, bomba, veces: (1000 + de(maximo)) / (1000 + de(antes)) };
    },
    enlaces: { expo: 'pulso&t=0', bombas: 'molecula&y=20&c=1', tuyos: 'molecula&y=20', siglo: 'pulso&t=100', cienmil: 'pulso&t=100000', mar: 'mar' },
    figuras: ['dosvidas'],
    cifras(x) {
      const { CO2, TABLAS, ESTUDIOS, MOLECULA, INTERCAMBIO: I, CANTIDADES } = x, k = this.caso(x), baja = I.tierra + I.mar, neto = SUMIDEROS.mar + SUMIDEROS.tierra, fin = CO2.banda(ESTUDIOS, 1e5), granos = p => Math.round(MOLECULA.pulso * p / 100);
      return {
        vida: [I.aire / baja, 'num', 1], vida0: [Math.round(I.aire / baja), 'num', 0],                    /* lo que pasa en el aire una molécula, en años */
        aire: [I.aire * 1e9, 'cuenta'], plantas: [I.tierra * 1e9, 'cuenta'], mar: [I.mar * 1e9, 'cuenta'], baja: [baja * 1e9, 'cuenta'],   /* lo que hay en el aire y lo que baja cada año, en toneladas de carbono */
        neto: [neto * 1e9, 'cuenta'], netoMar: [SUMIDEROS.mar * 1e9, 'cuenta'], netoTierra: [SUMIDEROS.tierra * 1e9, 'cuenta'], netoPct: [neto / baja, 'pct', 1],      /* lo que no vuelve */
        ano: [MOLECULA.bomba.maximo, 'ano'], veces: [k.veces, 'num', 2], b20: [k.bomba[20][1] / 100, 'pct', 0], ano20: [MOLECULA.bomba.maximo + 20, 'ano'],              /* el carbono 14 de las bombas */
        pulso: [CANTIDADES.find(c => c.id === 'pulso').kg / CO2.MASA / 1e3, 'cuenta'], modelos: [Math.max(...TABLAS.modelos), 'num', 0],                                /* lo que sueltan los modelos, en toneladas de carbono, y cuántos son */
        n: [MOLECULA.pulso, 'num', 0], mas20: [granos(k.exceso(20).v), 'num', 0], tuyos20: [granos(k.tuyos(20)), 'num', 0],                                             /* de 47 de más, a los 20 años: los que hay y los que son de los que se soltaron */
        mitad: [CO2.cuando(t => k.exceso(t).v, 50, 1, 1000), 'num', 0],                                                                                                /* cuándo se ha ido la mitad */
        a100: [k.exceso(100).v / 100, 'pct', 0], d100: [k.exceso(100).d, 'num', 0], a1000: [k.exceso(1000).v / 100, 'pct', 0], d1000: [k.exceso(1000).d, 'num', 0],    /* lo que queda del exceso, con dos desviaciones típicas */
        fin0: [fin.min / 100, 'pct', 0], fin1: [fin.max / 100, 'pct', 0],                                                                                              /* a los 100 000 años, según el estudio */
      };
    },
  },
  {
    id: 'groenlandia', expo: 'mapa', fecha: '2026-12-22', cambio: '2026-12-24',
    slug: { es: 'por-que-groenlandia-parece-tan-grande-como-africa', en: 'why-greenland-looks-as-big-as-africa' },
    /* el caso: las dos piezas con las que se abre la exposición, en el mapa de Mercator. mercator: ese mapa. a, b: la
       pieza que se arrastra y la que se compara, cada una con sus anillos, su centro, su figura en el marco propio
       y su superficie de referencia. agranda(p, c): cuánto agranda Mercator la superficie de la pieza con el centro
       en c (en el suyo, si no se dice otro), medido por su contorno. ecuador: adónde lleva la primera pieza la
       segunda parada del recorrido de la exposición, [longitud, latitud] en grados */
    caso: ({ GEO, SILUETAS, PIEZAS, INICIAL, MAPAS, RECORRIDO }) => {
      const mercator = GEO.cilindrico(MAPAS.find(m => m.id === 'mercator').p);
      const de = id => { const s = SILUETAS[id], rings = GEO.anillos(s), c = s.c.map(v => v * GEO.RAD); return { id, rings, c, fig: GEO.propia(rings, c), ref: PIEZAS.find(p => p.id === id).ref }; };
      const agranda = (p, c = p.c) => GEO.medida(p.fig, GEO.giro(c[0], c[1]), mercator).f;
      return { mercator, a: de(INICIAL.a), b: de(INICIAL.b), agranda, ecuador: RECORRIDO.find(e => e.id === 'ecuador').c };
    },
    enlaces(x) { return { expo: 'pieza', ecuador: 'pieza&c=' + this.caso(x).ecuador.join(','), iguales: 'precio&m=equalearth', mando: 'precio&m=equi&ci=1', cascara: 'cascara&modo=estirar', cerca: 'cascara&r=' + x.CASCARA.min + '&modo=estirar' }; },
    figuras: ['mapas', 'gajos'],
    cifras(x) {
      const { GEO, CASCARA } = x, k = this.caso(x), G = k.a, A = k.b, fG = k.agranda(G), fA = k.agranda(A), [l1, l2] = MERCATOR.lats;
      const lats = G.rings.flat().map(p => p[1]), area = f => 1 / Math.cos(f * GEO.RAD) ** 2;
      const cas = GEO.casquete(CASCARA.inicial), medio = GEO.casquete(CASCARA.max), cerca = GEO.casquete(CASCARA.min);
      return {
        veces: [A.ref / G.ref, 'num', 0], africa: [A.ref, 'cuenta'], groenlandia: [G.ref, 'cuenta'], africaKm: [A.ref, 'num', 0], groenlandiaKm: [G.ref, 'num', 0],   /* lo que miden de verdad, en km², y cuántas veces cabe una en la otra */
        fG: [fG, 'num', 1], fA: [fA, 'num', 2], uno: [GEO.medida(G.fig, GEO.giro(G.c[0], G.c[1]), GEO.equalEarth()).f, 'num', 0],                              /* lo que las agranda Mercator, y lo que las agranda un mapa que conserva las superficies */
        mas: [G.ref * fG / (A.ref * fA) - 1, 'pct', 0],                                                  /* cuánto más ocupa Groenlandia que África en el mapa de Mercator */
        fEc: [k.agranda(G, k.ecuador.map(v => v * GEO.RAD)), 'num', 2],                                  /* Groenlandia, llevada al ecuador */
        latSur: [Math.min(...lats), 'num', 0], latNorte: [Math.max(...lats), 'num', 0],                  /* entre qué latitudes queda Groenlandia */
        l1: [l1, 'num', 0], l2: [l2, 'num', 0], a1: [area(l1), 'num', 0], a2: [area(l2), 'num', 0],      /* lo que agranda Mercator a dos latitudes */
        corte: [k.mercator.fmax / GEO.RAD, 'num', 2],                                                    /* dónde se corta */
        radio: [CASCARA.inicial, 'num', 0], borde: [cas.borde, 'num', 0], plano: [cas.plano, 'num', 0], falta: [cas.falta, 'num', 0],   /* el casquete de la sala 3: su borde, el de un círculo plano y la diferencia, en km */
        estira: [cas.estira, 'pct', 2], hueco: [cas.hueco, 'pct', 1], huecoMedio: [medio.hueco, 'pct', 0], gajos: [CASCARA.gajos, 'num', 0],   /* lo que hay que estirarlo, o lo que queda vacío al cortarlo; y con medio mundo */
        cerca: [CASCARA.min, 'num', 0], cm: [cerca.falta * 1e5, 'num', 2],                               /* el casquete más pequeño y lo que le falta a su borde, en cm */
        R: [GEO.R, 'num', 0],                                                                            /* el radio de la esfera, en km */
      };
    },
  },
  {
    id: 'violeta', expo: 'cielo', fecha: '2026-12-21', cambio: { en: '2026-12-27' },
    slug: { es: 'por-que-el-cielo-no-es-violeta', en: 'why-the-sky-is-not-violet' },
    /* el caso: el rayo de la sala 1 de la exposición. bandas(o): las de la luz, con un supuesto si se pide. de(B, luz):
       a qué color puro equivale una luz, con qué pureza y qué parte del brillo pone ese color, tomando por blanco la
       luz del Sol de esas bandas antes de entrar en el aire. B y r: las bandas de verdad y lo que le pasa a la luz al
       cruzar una vez el aire que tenemos encima (el Sol en el cenit). eV, eA: la parte de la energía de lo desviado
       que cae en el violeta y en el azul de TONOS; yV: la del brillo que pone el violeta; pico: la banda donde lo
       desviado tiene su máximo. conoS: la banda donde los conos S responden más */
    caso: ({ CIELO: C, TABLAS, TONOS }) => {
      const bandas = o => C.bandas(TABLAS, 1, o);
      const de = (B, luz) => { const blanco = C.crom(C.xyz(B, B.E)), d = C.dominante(C.crom(C.xyz(B, luz)), blanco, C.lugar(B)); return { lam: d.lam, pureza: d.pureza, parte: C.parteDelPuro(d.pureza, d.xy[1], blanco[1]) }; };
      const B = bandas(), r = C.rayo(B, 1), hastaV = TONOS[0][0], hastaA = TONOS[1][0];
      let eV = 0, eA = 0, eT = 0, yV = 0, yT = 0;
      for (let b = 0; b < B.n; b++) { const d = r.desviado[b]; eT += d; yT += d * B.y[b]; if (B.lam[b] < hastaV) { eV += d; yV += d * B.y[b]; } else if (B.lam[b] < hastaA) eA += d; }
      const sMax = Math.max(...B.s);
      return { bandas, de, B, r, hastaA, eV: eV / eT, eA: eA / eT, yV: yV / yT, pico: B.lam[r.desviado.indexOf(Math.max(...r.desviado))], conoS: B.lam[B.s.indexOf(sMax)] };
    },
    enlaces: { expo: 'rayo', plano: 'rayo&plano=1', gris: 'rayo&gris=1', puesta: 'rayo&alt=0', hora: 'cielo&sol=-4' },
    figuras: [],
    cifras(x) {
      const C = x.CIELO, k = this.caso(x), d = k.de(k.B, k.r.desviado), Bp = k.bandas({ plano: true }), dp = k.de(Bp, C.rayo(Bp, 1).desviado);
      const mh = C.masaRefractada(0), puesta = k.de(k.B, C.rayo(k.B, mh).recto), decena = v => Math.round(v / 10) * 10, veces = (a, b) => C.sigma(a) / C.sigma(b);
      const { azul, rojo } = x.COLOR, violeta = CONO_S.nm, T = x.TABLAS;
      return {
        azul: [azul, 'num', 0], rojo: [rojo, 'num', 0], violeta: [violeta, 'num', 0],                    /* los tres colores que se comparan, en nm */
        vecesAR: [veces(azul, rojo), 'num', 0], vecesARd: [veces(azul, rojo), 'num', 2],                 /* cuánto más desvía el aire el azul que el rojo: en el texto y en la tabla */
        cuarta: [(rojo / azul) ** 4, 'num', 2],                                                        /* lo que daría la regla de la cuarta potencia */
        vecesVA: [veces(violeta, azul), 'num', 1], vecesVR: [veces(violeta, rojo), 'num', 0],            /* el violeta, frente al azul y frente al rojo */
        desde: [T.desde, 'num', 0], hasta: [T.desde + T.paso * T.n, 'num', 0], paso: [T.paso, 'num', 0], hastaAzul: [k.hastaA, 'num', 0],   /* los nm que abarcan las tablas y sus bandas; dónde acaba el azul */
        eVioleta: [k.eV, 'pct', 0], eAzul: [k.eA, 'pct', 0], yVioleta: [k.yV, 'pct', 1], pico: [decena(k.pico), 'num', 0],   /* el reparto de lo desviado */
        lam: [d.lam, 'num', 0], pureza: [d.pureza, 'pct', 0], parte: [d.parte, 'pct', 0], lamPlano: [dp.lam, 'num', 0],      /* a qué equivale para el ojo; y con un Sol plano */
        conoS: [decena(k.conoS), 'num', 0], menosS: [1 / CONO_S.parte, 'num', 0],                         /* los conos S: dónde tienen el máximo y cuánto menos responden al violeta */
        smithIdeal: [x.SMITH.ideal, 'num', 0], smithMedido: [x.SMITH.medido, 'num', 0],                  /* lo que publicó Smith (2005) */
        masa: [mh, 'num', 0], lamPuesta: [puesta.lam, 'num', 0],                                         /* la puesta de sol: el aire que cruza la luz y a qué color equivale la que llega derecha */
      };
    },
  },
  {
    id: 'billon', expo: 'abuelos', fecha: '2026-12-16', cambio: '2026-12-24',
    slug: { es: 'por-que-no-tienes-un-billon-de-antepasados', en: 'why-you-dont-have-a-trillion-ancestors' },
    /* el caso: la cuenta de la exposición con lo de entrada (cuándo nace quien hace de raíz y cuántos años dura una
       generación), su árbol de verdad, la tirada de entrada de su pueblo y su modelo de herencia. en(g): la generación
       g, con su año, sus puestos y la población del mundo en ese año; filas(y): las dos fechas de la tabla de población
       entre las que cae el año y; morgans: cuántos cortes hacen, de media, un padre y una madre juntos al pasar sus
       cromosomas */
    caso: ({ ABU, G, ANOS, NACE, CENSO, ONU, REAL, PUEBLO, MAPA }) => {
      const tabla = ABU.tabla(CENSO, ONU), suma = l => l.reduce((a, b) => a + b, 0);
      const en = g => { const y = ABU.ano(NACE.def, ANOS.def, g); return { g, y, p: ABU.puestos(g), pob: ABU.poblacion(tabla, y) }; };
      const P = ABU.pueblo(PUEBLO.tamDef, PUEBLO.alcance[0].v, PUEBLO.gen, PUEBLO.semilla);
      const filas = y => { const i = tabla.findIndex(r => r.y > y); return [tabla[i - 1].y, tabla[i].y]; };
      return { en, filas, cruce: ABU.cruce(tabla, NACE.def, ANOS.def, G.max), arbol: ABU.arbol(REAL), linajes: ABU.linajes(P), morgans: (suma(MAPA.h) + suma(MAPA.m)) / 100 };
    },
    enlaces: { expo: 'cuenta&g=40', cruce: 'cuenta', rey: 'pueblo&k=20', pueblo: 'pueblo&m=pueblo', mundo: 'cuenta&g=114&z=lejos', adn: 'herencia' },
    figuras: [],
    cifras(x) {
      const { en, filas, cruce, arbol, linajes, morgans } = this.caso(x), dos = v => Number(v.toPrecision(2)), decena = y => Math.round(y / 10) * 10;
      const a = en(cruce.nocaben), b = en(40), n = x.NACIDOS.n, g5 = arbol.porGen[x.REAL.gen], [poca, mas] = x.MUNDO, k = x.HERENCIA.def, [tablaA, tablaB] = filas(a.y);
      let gn = 1; while (x.ABU.puestos(gn) <= n) gn++;                                                 /* la primera generación con más puestos que personas han nacido */
      return {
        anos: [x.ANOS.def, 'num', 0], nace: [x.NACE.def, 'ano'], anosMin: [x.ANOS.min, 'num', 0], anosMax: [x.ANOS.max, 'num', 0],   /* lo de entrada: años por generación y año de nacimiento; y entre cuánto y cuánto deja poner lo primero */
        durMadre: [x.DURA.quebec.madre, 'num', 1], durPadre: [x.DURA.quebec.padre, 'num', 1],          /* lo que dura una generación en las genealogías de Quebec, por las madres y por los padres */
        p10: [en(10).p, 'cuenta'], p20: [en(20).p, 'cuenta'],                                          /* los puestos de las generaciones 10 y 20 */
        gCruce: [a.g, 'num', 0], anoCruce: [decena(a.y), 'ano'], pCruceTodo: [a.p, 'num', 0],          /* la primera que no cabe */
        pobCruceA: [dos(a.pob.lo) / 1e6, 'num', 0], pobCruceB: [dos(a.pob.hi), 'cuenta'],              /* y la gente que había: de tantos a tantos millones */
        tablaA: [tablaA, 'ano'], tablaB: [tablaB, 'ano'],                                              /* las dos fechas de la tabla entre las que se interpola */
        g40: [b.g, 'num', 0], ano40: [decena(b.y), 'ano'], p40: [b.p, 'cuenta'], pob40: [dos(b.pob.lo), 'cuenta'],       /* la del título */
        nacidos: [Number(n.toPrecision(3)), 'cuenta'], gNacidos: [gn, 'num', 0], hasta: [x.NACIDOS.hasta, 'ano'],   /* todos los que han nacido, desde qué generación son menos que los puestos y hasta qué año se cuentan */
        puestos: [arbol.total, 'num', 0], personas: [arbol.distintas, 'num', 0], genRey: [x.REAL.gen, 'num', 0],         /* el árbol de Carlos II */
        puestos5: [g5.puestos, 'num', 0], personas5: [g5.personas, 'num', 0], veces: [arbol.veces.fernando1, 'num', 0],
        tam: [x.PUEBLO.tamDef, 'num', 0], T: [linajes.T, 'num', 0], U: [linajes.U, 'num', 0],          /* el pueblo de entrada: cuándo aparece el primer antepasado de todos y desde cuándo es «todos o nadie» */
        todos: [linajes.todos[linajes.U], 'num', 0], nadie: [x.PUEBLO.tamDef - linajes.todos[linajes.U], 'num', 0],
        chang: [x.CHANG.iguales, 'num', 2],
        comunPoca: [-poca.comun, 'ano'], igualesPoca: [-poca.iguales, 'ano'], comunMas: [mas.comun, 'ano'], igualesMas: [-mas.iguales, 'ano'],   /* el modelo del mundo: años antes de Cristo, salvo comunMas */
        europeos: [x.EUROPA.n, 'num', 0], milAnos: [x.EUROPA.anos, 'num', 0],
        gAdn: [k, 'num', 0], antAdn: [x.ABU.puestos(k), 'num', 0], conAdn: [x.MEDIA[k], 'num', 0], coop: [x.ABU.aprox(k, x.COOP.pares, x.COOP.cruces), 'num', 0],   /* cuántos antepasados dejan ADN */
        pares: [x.COOP.pares, 'num', 0], cortes: [morgans, 'num', 0],                                  /* los pares de cromosomas que cuenta el modelo y los cortes que añade cada generación */
        trozos40: [dos(2 * x.COOP.pares + morgans * (b.g - 1)), 'num', 0],                             /* en cuántos trozos llega el genoma desde la generación 40 */
      };
    },
  },
  {
    id: 'hongos', expo: 'primos', fecha: '2026-12-15', cambio: { en: '2026-12-26' },
    slug: { es: 'por-que-un-champinon-es-mas-pariente-tuyo-que-de-un-roble', en: 'why-a-mushroom-is-more-closely-related-to-you-than-to-an-oak' },
    /* el caso: el trío de la exposición (el champiñón, el roble y una persona) con sus mismas cuentas: quién queda
       fuera, el cruce de los dos parientes y el de los tres, y cada fecha como la da el catálogo. de(cruce, estudio):
       el intervalo que un estudio da para un cruce, [lo más antiguo, lo más reciente], en millones de años */
    caso: ({ PRI, SERES, CRUCES }) => {
      const A = PRI.arbol(SERES, CRUCES), t = A.trio('humano', 'champinon', 'roble');
      const de = (cruce, f) => { const n = A.nodo[cruce], e = [n.e].concat(n.o || []).find(q => !f || q.f === f); return e.r; };
      return { A, t, de, tib: A.comun('humano', 'tiburon') };
    },
    enlaces: { expo: 'trio&a=humano&b=champinon&c=roble', par: 'encuentro&a=humano&b=champinon', aletas: 'trio&a=delfin&b=tiburon&c=hipopotamo', tiburon: 'encuentro&a=humano&b=tiburon', roble: 'encuentro&a=champinon&b=roble' },
    figuras: ['ramas'],
    cifras(x) {
      const { t, de, tib } = this.caso(x), op = de(t.dentro), euc = de(t.fuera), par = de(t.fuera, 'parfrey11'), mah = de(t.fuera, 'mah23'), bet = de(t.fuera, 'betts18'), ti = de(tib);
      return {
        opA: [op[0], 'ma', op], opB: [op[1], 'ma', op], opAncho: [op[0] - op[1], 'num', 0],              /* el antepasado común del champiñón y de una persona, y lo que mide su margen */
        eucA: [euc[0], 'ma', euc], eucB: [euc[1], 'ma', euc],                                           /* el de los dos con el roble, según el estudio que dibuja la exposición */
        parA: [par[0], 'ma', par], parB: [par[1], 'ma', par], mahA: [mah[0], 'ma', mah], mahB: [mah[1], 'ma', mah], betA: [bet[0], 'ma', bet], betB: [bet[1], 'ma', bet],   /* y según otros tres */
        tibA: [ti[0], 'ma', ti], tibB: [ti[1], 'ma', ti],                                               /* el de una persona y un tiburón */
      };
    },
  },
  {
    id: 'fechas', expo: 'tiempo', fecha: '2026-12-15', cambio: { es: '2026-12-24', en: '2026-12-26' },
    slug: { es: 'por-que-el-sistema-solar-esta-mejor-fechado-que-nuestra-especie', en: 'why-the-solar-system-is-better-dated-than-our-own-species' },
    /* el caso: cuatro sucesos del catálogo de la exposición, con sus mismas cuentas, y el año que empieza en el Big Bang */
    caso: ({ TMP, SUCESOS, HOY, OTRAS }) => {
      const hoy = TMP.anoDecimal(HOY), de = id => { const s = SUCESOS.find(x => x.id === id); return Object.assign({}, s, TMP.aAnos(s, hoy)); };
      const bb = de('bigbang'), seg = t => TMP.comprimir(t, bb.t, TMP.TOTAL.ano);
      return { bb, sol: de('sol'), otras: OTRAS.sol, sap: de('sapiens'), vida: de('vida'), pin: de('pintura'), luna: de('luna69'), seg, en: e => TMP.partes(seg(e.t), 'ano') };
    },
    enlaces: { expo: 'linea', sol: 'linea&s=sol&z=0.5', sap: 'linea&s=sapiens&z=2.2', vida: 'linea&s=vida&z=0.6', pin: 'linea&s=pintura&z=2.2', ano: 'ano&s=sapiens', aqui: 'ano&o=sapiens&s=luna69' },
    figuras: [],
    cifras(x) {
      const { bb, sol, otras, sap, vida, pin, seg, en } = this.caso(x), m = e => (e.viejo - e.joven) / 2, rel = e => m(e) / e.t;
      return {
        sol: [sol.ma, 'ma', sol.dec], solM: [m(sol), 'anos'], solPct: [rel(sol), 'pct', 4],             /* el sistema solar: millones de años, margen y margen relativo */
        masA: [otras[0] - sol.ma, 'num', 1], masB: [otras[1] - sol.ma, 'num', 1], conDuda: [(otras[1] - sol.ma) / sol.ma, 'pct', 2],   /* cuánto más antiguo lo hacen otros dos equipos, y la mayor de las dos diferencias en proporción */
        sap: [sap.t, 'anos'], sapM: [m(sap), 'anos'], sapPct: [rel(sap), 'pct', 0],                     /* nuestra especie */
        veces: [Number((rel(sap) / rel(sol)).toPrecision(2)), 'num', 0],                                /* cuántas veces más ancha, en proporción */
        bb: [bb.ma, 'ma'], porSeg: [bb.t / x.TMP.TOTAL.ano, 'num', 0],                                  /* el Big Bang, en millones de años, y los años que caben en un segundo del año comprimido */
        solDia: [en(sol).dia, 'num', 0], solMin: [seg(m(sol)) / 60, 'num', 0],                          /* día de septiembre en que nace el sistema solar, y su margen en minutos */
        sapDia: [en(sap).dia, 'num', 0], sapH: [en(sap).h, 'num', 0], sapMin: [en(sap).min, 'num', 0], faltan: [seg(sap.t) / 60, 'num', 0], sapSeg: [seg(m(sap)), 'num', 0],   /* nuestra especie: hora, minuto, minutos que faltan y margen en segundos */
        vidaA: [vida.ma[0], 'ma', vida.ma], vidaB: [vida.ma[1], 'ma', vida.ma], vidaAncho: [vida.ma[0] - vida.ma[1], 'num', 0],   /* las primeras huellas de vida */
        pin: [pin.ka[1] * 1e3, 'anos'],                                                                 /* la edad mínima de la pintura */
      };
    },
  },
  {
    id: 'gemelos', expo: 'gemelos', fecha: '2026-12-13', cambio: { en: '2026-12-24' },
    slug: { es: 'por-que-el-gemelo-que-viaja-vuelve-mas-joven', en: 'why-the-travelling-twin-comes-back-younger' },
    /* el caso: el viaje de partida de la exposición, con las mismas llamadas que hace ella, y los muones del anillo del CERN */
    caso: ({ REL, V, D, VELOCIDADES }) => ({ vj: REL.viaje(V.inicial, D.inicial), giro: REL.giro(V.inicial, REL.G0), anillo: REL.deGamma(VELOCIDADES.find(o => o.id === 'anillo').gamma) }),
    enlaces: { expo: 'viaje', ida: 'viaje&desde=ida', ahora: 'viaje&capa=ahora', luz: 'viaje&capa=luz' },
    figuras: ['viaje'],
    cifras(x) {
      const { REL, MUON } = x, { vj, giro, anillo } = this.caso(x);
      return {
        v: [vj.beta, 'num', 1], d: [vj.d, 'num', 0],                             /* la velocidad, en unidades de c, y los años luz hasta la estrella */
        casa: [vj.T, 'num', 0], nave: [vj.tau, 'num', 0],                        /* años que pasan en casa y a bordo */
        medio: [vj.T / 2, 'num', 0], tramo: [vj.tau / 2, 'num', 0],              /* lo que dura cada trayecto, en casa y a bordo */
        factor: [vj.gamma, 'num', 3],                                            /* cuánto más dura un año del reloj que se mueve */
        regreso: [vj.regreso, 'num', 3],                                         /* la velocidad de la nave que vuelve, vista desde la que va */
        antes: [vj.antes, 'num', 1], despues: [vj.despues, 'num', 1], salto: [vj.salto, 'num', 1],   /* el «ahora» de la nave en casa antes y después de la media vuelta, y lo que hay en medio */
        k: [vj.k, 'num', 0], ve: [vj.T / 2 + vj.d, 'num', 0],                    /* el factor Doppler, y el año en que llega a casa la luz de la media vuelta */
        gamma: [anillo.gamma, 'num', 2], reposo: [MUON.vida * 1e6, 'num', 1], anillo: [anillo.gamma * MUON.vida * 1e6, 'num', 1],   /* el anillo del CERN: factor, y vida media en reposo y en el anillo, en microsegundos */
        giro: [giro.tau / REL.ANO, 'num', 1], giroCasa: [giro.t / REL.ANO, 'num', 1],   /* una media vuelta a 1 g: años de a bordo y de casa */
      };
    },
  },
  {
    id: 'atomos', expo: 'elementos', fecha: '2026-12-11', cambio: { es: '2026-12-24', en: '2026-12-27' },
    slug: { es: 'de-donde-vienen-los-atomos-de-tu-cuerpo', en: 'where-the-atoms-in-your-body-came-from' },
    /* el caso: el cuerpo de la sala 2 de la exposición, con las mismas llamadas que hace ella. masa y atomos: la parte
       de cada elemento; porMasa y porAtomos: la de cada fragua; rep: el reparto de un elemento, en % */
    caso: x => {
      const { MAT, SIMBOLOS, PESOS, COSAS } = x, cosa = COSAS.find(c => c.id === 'cuerpo'), rep = s => MAT.reparto(s, SIMBOLOS.indexOf(s) + 1, x);
      const masa = MAT.masas(cosa, x), atomos = MAT.atomos(masa, PESOS);
      return { cosa, rep, masa, atomos, gramos: Object.fromEntries(cosa.receta), total: cosa.receta.reduce((s, r) => s + r[1], 0), porMasa: MAT.cuenta(masa, rep), porAtomos: MAT.cuenta(atomos, rep) };
    },
    enlaces: { expo: 'balanza', bigbang: 'tabla&e=H&f=bb', oxigeno: 'tabla&e=O&f=gra', carbono: 'tabla&e=C', hierro: 'tabla&e=Fe&f=ena', atomos: 'balanza&m=atomos', certeza: 'tabla&capa=certeza', yodo: 'tabla&e=I&f=rap' },
    figuras: ['cuerpo'],
    cifras(x) {
      const { PESOS, REGLA, VIDAS } = x, c = this.caso(x), g = c.gramos, m = c.porMasa, a = c.porAtomos, C = c.rep('C');
      return {
        kilos: [c.total / 1e3, 'num', 0], elementos: [c.cosa.receta.length, 'num', 0],                  /* el hombre de referencia y los elementos de su lista */
        oKg: [g.O / 1e3, 'num', 0], cKg: [g.C / 1e3, 'num', 0], hKg: [g.H / 1e3, 'num', 0], nKg: [g.N / 1e3, 'num', 1],
        cuatro: [c.masa.O + c.masa.C + c.masa.H + c.masa.N, 'pct', 0],                                    /* lo que suman esos cuatro, en peso */
        feG: [g.Fe, 'num', 1], feEna: [c.rep('Fe').ena / 100, 'pct', 0], feEnaG: [g.Fe * c.rep('Fe').ena / 100, 'num', 1],   /* el hierro, en gramos, y el de las enanas blancas */
        nPeq: [c.rep('N').peq / 100, 'pct', 0],                                                           /* el nitrógeno de las estrellas pequeñas */
        /* la cuenta por fraguas, por peso y por número de átomos (la figura las lee con estos nombres: fragua + Masa o Atomos) */
        graMasa: [m.gra, 'pct', 0], peqMasa: [m.peq, 'pct', 0], bbMasa: [m.bb, 'pct', 0], enaMasa: [m.ena, 'pct', 1],
        graAtomos: [a.gra, 'pct', 0], peqAtomos: [a.peq, 'pct', 0], bbAtomos: [a.bb, 'pct', 0], enaAtomos: [a.ena, 'pct', 1],
        graKg: [m.gra * c.total / 1e3, 'num', 0], oMasa: [c.masa.O, 'pct', 0], cMasa: [c.masa.C, 'pct', 0],
        veces: [PESOS.O / PESOS.H, 'num', 0],                                                             /* lo que pesa un átomo de oxígeno, en átomos de hidrógeno */
        /* los dos extremos: todo el carbono a las estrellas pequeñas, o todo a las grandes */
        graMin: [m.gra - c.masa.C * (C.gra || 0) / 100, 'pct', 0], graMax: [m.gra + c.masa.C * (C.peq || 0) / 100, 'pct', 0],
        paso: [REGLA.paso / 100, 'pct', 0],                                                               /* a cuánto redondea la exposición */
        yRap: [c.rep('I').rap / 100, 'pct', 0],                                                           /* el yodo de las capturas rápidas */
        sistema: [VIDAS.sistema, 'ma'],                                                                   /* edad del sistema solar, en millones de años */
      };
    },
  },
  {
    id: 'gps', expo: 'reloj', fecha: '2026-12-11', cambio: { en: '2026-12-24' },
    slug: { es: 'por-que-los-relojes-del-gps-adelantan-38-microsegundos-al-dia', en: 'why-gps-clocks-gain-38-microseconds-a-day' },
    /* el caso: la órbita del sistema de la exposición (GPS), la de la Estación Espacial y la del equilibrio, y lo que
       le pasa a la posición tras un día sin descontar el adelanto, con las mismas llamadas que hace la exposición */
    caso: ({ FIS, ORBITAS, SISTEMA, SATELITES }) => {
      const radio = o => o.h != null ? FIS.RE + o.h * 1e3 : o.cruce ? FIS.CRUCE : FIS.radioDe(FIS.DIA_SID * o.dias / o.vueltas);
      const de = id => radio(ORBITAS.find(o => o.id === id)), a = de(SISTEMA), r = FIS.ritmo(a), DIA = 86400;
      const sats = SATELITES.map(o => ({ fi: o.fi * Math.PI / 180, s: o.s })), m = FIS.medir(a, sats, r.neto * DIA);
      const error = real => { const p = FIS.fijar(m.sats, m.rhos, real, m.P).p; return Math.hypot(p[0] - m.P[0], p[1] - m.P[1]); };
      return { a, r, DIA, iss: de('iss'), perfecto: error(false), real: error(true) };
    },
    /* la altura del equilibrio va al enlace en kilómetros enteros, como la escribe la exposición, que así la reconoce */
    enlaces({ FIS }) { return { expo: 'relojes', iss: 'relojes&h=400', cruce: 'relojes&h=' + Math.round((FIS.CRUCE - FIS.RE) / 1e3), perfecto: 'posicion', real: 'posicion&rx=real' }; },
    figuras: ['ritmo'],
    cifras(x) {
      const { FIS, MOVIL, FABRICA } = x, c = this.caso(x), us = v => v * c.DIA * 1e6;   /* de ritmo a microsegundos al día */
      return {
        neto: [us(c.r.neto), 'num', 1], gana: [us(c.r.grav), 'num', 1], pierde: [-us(c.r.vel), 'num', 1],   /* la suma, lo que adelanta la altura y lo que atrasa la velocidad */
        altura: [(c.a - FIS.RE) / 1e3, 'num', 0], v: [FIS.velocidad(c.a) / 1e3, 'num', 2],   /* km sobre el ecuador y km/s */
        partes: [c.r.neto * 1e12, 'num', 1],                                     /* el mismo adelanto, en partes en 10¹² */
        anos: [1 / (c.r.neto * 365.25 * c.DIA), 'num', 0],                       /* años que tardaría en adelantar un segundo */
        fabrica: [FABRICA * (1 - c.r.neto) / 1e6, 'num', 11], nominal: [FABRICA / 1e6, 'num', 2],   /* MHz a los que se ajusta el reloj en tierra, y los que se ven desde ella */
        iss: [-us(FIS.ritmo(c.iss).neto), 'num', 1], hIss: [(c.iss - FIS.RE) / 1e3, 'num', 0],   /* lo que atrasa un reloj en la Estación Espacial, y su altura */
        cruce: [(FIS.CRUCE - FIS.RE) / 1e3, 'num', 0],                           /* altura a la que los dos efectos se anulan */
        km: [FIS.C * c.r.neto * c.DIA / 1e3, 'num', 1],                          /* lo que se acorta cada distancia en un día */
        movil: [MOVIL, 'num', 1], segundos: [MOVIL / (FIS.C * c.r.neto), 'num', 0],   /* la precisión de un móvil y lo que tarda en superarla el error de cada distancia */
        perfecto: [c.perfecto / 1e3, 'num', 0], real: [c.real * 100, 'num', 0],  /* error de posición tras un día en el modelo: km con reloj perfecto, cm con receptor real */
        vaiven: [FIS.excentrica(c.a, .01) * 1e9, 'num', 1], vaivenM: [FIS.C * FIS.excentrica(c.a, .01), 'num', 1],   /* excentricidad 0,01: nanosegundos y metros */
      };
    },
  },
  {
    id: 'universo', expo: 'escalas', fecha: '2026-12-11', cambio: { en: '2026-12-24' },
    slug: { es: 'como-puede-medir-93000-millones-de-anos-luz-el-universo', en: 'how-the-universe-can-be-93-billion-light-years-across' },
    enlaces: { expo: 'universo' },
    figuras: ['distancias'],
    cifras: ({ OBJECTS }) => {
      /* la edad, el borde y a qué distancia está hoy lo que emitió el fondo cósmico, del modelo de la base */
      const K = COSMOS, tH = K.tH, edad = K.edad, radio = K.borde, fondo = K.dist(1 / (1 + K.z));     /* tH: 1/H0 en años; en años luz, c/H0 */
      const LY = K.C * K.ANO;
      return {
        expo: [OBJECTS.find(o => o.id === 'universo').s / LY, 'ly'],             /* el diámetro que da la exposición */
        edad: [edad, 'anos'], viaje: [edad, 'ly'],                                /* la edad, y lo que ha recorrido la luz más antigua */
        radio: [radio, 'ly'], diametro: [2 * radio, 'ly'],                       /* horizonte de partículas, hoy */
        hubble: [tH, 'ly'],                                                      /* distancia de Hubble, c/H0 */
        veces: [radio / tH, 'num', 1],                                           /* velocidad de recesión del borde, en veces c */
        fondo: [fondo, 'ly'],                                                    /* a qué distancia está hoy lo que emitió el fondo cósmico */
        emision: [fondo / (1 + K.z), 'ly'],                                      /* y a cuál estaba al emitirlo */
        estira: [1 + K.z, 'num', 0],                                             /* lo que se ha estirado el espacio desde entonces */
        h0: [K.H0, 'num', 1], materia: [K.Om, 'pct', 1],
      };
    },
  },
  {
    id: 'luna-sur', expo: 'luna', fecha: '2026-12-11', cambio: '2026-12-24',
    slug: { es: 'por-que-la-luna-se-ve-del-reves-en-el-hemisferio-sur', en: 'why-the-moon-looks-upside-down-in-the-southern-hemisphere' },
    /* el ejemplo: el cuarto creciente de marzo de 2027, visto desde Madrid y Ciudad del Cabo cuando la Luna pasa por
       el meridiano de cada una, y desde Quito cuando se pone */
    caso: ({ ASTRO: A, CITIES }) => {
      const de = id => CITIES.find(c => c.id === id), cuarto = A.phaseTime(Date.UTC(2027, 2, 1), 90);
      const paso = c => A.nextTransit(c.lat, c.lon, cuarto - 12 * 3600e3), ve = (c, t) => A.observe(A.frame(t), c.lat, c.lon);
      const M = de('madrid'), K = de('elcabo'), Q = de('quito'), tM = paso(M), tK = paso(K), tQ = A.nextSet(Q.lat, Q.lon, paso(Q));
      return { cuarto, M, K, Q, tM, tK, tQ, oM: ve(M, tM), oK: ve(K, tK), oQ: ve(Q, tQ), dec: A.frame(cuarto).moon.dec };
    },
    enlaces(x) {
      const c = this.caso(x), tok = t => { const d = new Date(t), p = (n, l = 2) => String(n).padStart(l, '0'); return 't' + d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + p(d.getUTCMinutes()); };
      return { expo: 'madrid-vs-elcabo-' + tok((c.tM + c.tK) / 2), madrid: 'madrid-' + tok(c.tM), cabo: 'elcabo-' + tok(c.tK), quito: 'quito-' + tok(c.tQ), frontera: 'paso5' };
    },
    figuras: ['discos'],
    cifras(x) {
      const c = this.caso(x), A = x.ASTRO;
      return {
        dia: [new Date(c.tM + 3600e3).getUTCDate(), 'num', 0],                   /* el día, en Madrid (UTC+1 en marzo) */
        horaMadrid: [c.tM, 'hora', c.M.tz], horaCabo: [c.tK, 'hora', c.K.tz], horaQuito: [c.tQ, 'hora', c.Q.tz],
        altMadrid: [c.oM.alt, 'num', 0], altCabo: [c.oK.alt, 'num', 0],          /* altura de la Luna al pasar por el meridiano */
        norteMadrid: [A.n180(c.oM.north), 'num', 0], norteCabo: [c.oK.north, 'num', 0],   /* giro del norte lunar desde la vertical */
        giro: [A.n360(c.oK.north - c.oM.north), 'num', 0],                       /* de una ciudad a la otra */
        norteQuito: [c.oQ.north, 'num', 0],
        latitudes: [c.M.lat - c.K.lat, 'num', 0],                                /* grados de latitud entre Madrid y Ciudad del Cabo */
        frontera: [c.dec, 'num', 1],                                             /* latitud del punto sublunar ese día */
        tope: [28.7, 'num', 1],                                                  /* lo más que se aleja del ecuador; lo mide luna-check.js */
      };
    },
  },
  {
    id: 'rayos-x', expo: 'espectro', fecha: '2026-12-11', cambio: { en: '2026-12-24' },
    slug: { es: 'por-que-los-telescopios-de-rayos-x-estan-en-el-espacio', en: 'why-x-ray-telescopes-have-to-be-in-space' },
    enlaces: { expo: 'chandra', globo: 'globo', gtc: 'gtc' },
    figuras: ['altitud'],
    cifras: ({ ATM, ITEMS }) => {
      const RHO = 1.225e-3;                                                      /* densidad del aire a nivel del mar, g/cm³ (U.S. Standard Atmosphere 1976) */
      const sobre = km => ATM.column(km) / ATM.column(0), gtc = ITEMS.find(o => o.id === 'gtc').alt, globo = ITEMS.find(o => o.id === 'globo').alt;
      return {
        alt1: [ATM.tauAlt(1e-3), 'num', 0], alt10: [ATM.tauAlt(1e-2), 'num', 0],   /* km a los que se quedan los rayos X de 1 y de 10 keV */
        aire1: [10 / (ATM.muRho(1e-3) * RHO), 'num', 1],                         /* mm de aire a nivel del mar que los reducen a 1/e */
        aire10: [1 / (ATM.muRho(1e-2) * RHO) / 100, 'num', 1],                   /* y metros, para los de 10 keV */
        columna: [ATM.column(0) / 1000, 'num', 2],                               /* kg de aire sobre cada cm² del suelo */
        agua: [ATM.column(0) / 100, 'num', 1],                                   /* metros de agua que pesan lo mismo */
        gtc: [gtc, 'num', 1], sobreGtc: [sobre(gtc), 'pct', 0],                  /* un observatorio de montaña y el aire que le queda encima */
        globo: [globo, 'num', 0], sobreGlobo: [sobre(globo), 'pct', 1],          /* un globo estratosférico */
        altGlobo: [ATM.tauAlt(3e-2), 'num', 0],                                  /* km a los que llegan los rayos X de 30 keV */
      };
    },
  },
  {
    id: 'ruedas', expo: 'ondas', fecha: '2026-12-11', cambio: '2026-12-28',
    slug: { es: 'por-que-las-ruedas-giran-hacia-atras-en-los-videos', en: 'why-wheels-spin-backwards-on-video' },
    /* la rueda es la de la sala 3 de la exposición (RUEDA, en ondas-data.js): un neumático 205/55 R16 con una llanta de 5
       radios, filmado a 24 fotogramas por segundo. expo: la sala, que se abre con el ejemplo de la nota; quieta: la casilla
       del mando que da la primera parada; borron: el ejemplo, con fotos largas (notas-check.js mira las tres cosas); tono
       y limite: lo mismo con una onda, en la sala 2 */
    enlaces: { expo: 'aspas', quieta: 'aspas&v=34.3', limite: 'tono&r=0.5', borron: 'aspas&larga=1', tono: 'tono&r=0.9' },
    figuras: ['muestras', 'plegado'],
    cifras: ({ MAT, RUEDA }) => {
      const R = RUEDA, diam = R.llanta * 25.4 + 2 * R.ancho * R.perfil / 100, perim = MAT.contorno(R);         /* mm y m */
      const kmh = r => r * R.fps / R.radios * perim * 3.6;                       /* velocidad a la que los radios avanzan r huecos por fotograma */
      const r = 0.9, hueco = 360 / R.radios;
      return {
        fps: [R.fps, 'num', 0], radios: [R.radios, 'num', 0], hueco: [hueco, 'num', 0],
        diam: [diam / 10, 'num', 0], perim: [perim, 'num', 2],                   /* cm y m */
        real: [r * hueco, 'num', 1],                                             /* grados que gira de verdad entre dos fotogramas */
        visto: [MAT.aparente(r) * hueco, 'num', 1],                              /* y los que parece girar, hacia atrás */
        vueltas: [r * R.fps / R.radios, 'num', 1],                               /* vueltas por segundo reales */
        vistas: [MAT.aparente(r) * R.fps / R.radios, 'num', 1],                  /* y aparentes */
        vAtras: [kmh(r), 'num', 0], vQuieta: [kmh(1), 'num', 0], vAdelante: [kmh(1.1), 'num', 0],
        vLimite: [kmh(.5), 'num', 0], vQuieta2: [kmh(2), 'num', 0],
      };
    },
  },
  {
    id: 'piano', expo: 'doce', fecha: '2026-12-11', cambio: { en: '2026-12-24' },
    slug: { es: 'por-que-un-piano-nunca-esta-afinado', en: 'why-a-piano-is-never-in-tune' },
    enlaces: { expo: 'teclado', quintas: 'quintas', lobo: 'teclado&d=0&k=8&m=quinta', mesotonico: 'teclado&d=-5.377&k=8' },
    figuras: ['circulo', 'reparto'],
    cifras: ({ MAT, REF }) => {
      const Q = MAT.QUINTA, igual = -MAT.COMA_PIT / 12, meso = -MAT.COMA_SIN / 4;
      const DO = REF.teclado, sol = DO * MAT.razon(700), mi = DO * MAT.razon(400);
      return {
        quintas: [12 * Q, 'num', 2],                         /* doce quintas puras, en cents */
        octavas: [7 * MAT.OCTAVA, 'num', 0],                 /* siete octavas */
        coma: [MAT.COMA_PIT, 'cents', 2],                    /* lo que sobra */
        tres: [Math.pow(3, 12), 'num', 0],                   /* 3¹² y 2¹⁹: la razón exacta de la coma */
        dos: [Math.pow(2, 19), 'num', 0],
        igual: [-igual, 'cents', 2],                         /* lo que se estrecha cada quinta en el temperamento igual */
        raiz: [MAT.razon(100), 'num', 6],                    /* la raíz duodécima de dos */
        meso: [-meso, 'cents', 2],                           /* lo que se estrecha en el mesotónico de cuarto de coma */
        loboMeso: [MAT.lobo(Q + meso) - Q, 'cents', 1],      /* lo que se pasa su lobo */
        pura: [MAT.TERCERA, 'num', 1],                       /* la tercera mayor pura, en cents */
        tercera: [400 - MAT.TERCERA, 'cents', 2],            /* lo que se pasa la tercera del piano */
        doHz: [DO, 'num', 1],                                /* el do central, con la = 440 Hz */
        batQuinta: [1 / Math.abs(3 * DO - 2 * sol), 'num', 1],   /* segundos entre dos batidos de la quinta do–sol */
        batTercera: [Math.abs(4 * mi - 5 * DO), 'num', 0],   /* batidos por segundo de la tercera do–mi */
      };
    },
  },
];
