/* Textos en español de «El mapa que miente». Hay un archivo como este por idioma (mapa-textos.<idioma>.js) y todos
   tienen las mismas claves y dicen las mismas cifras: lo comprueba mapa-check.js.
     ui            textos fijos: los de la plantilla (marcadores t:clave) y los que pide mapa-app.js
     f             frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                   Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     piezas        nombre de cada pieza, para la lista
     frase         el mismo nombre como va dentro de una frase, con su artículo si lo lleva («la Antártida»)
     corta         los pocos que, dentro de una frase, tienen además una forma corta para donde la larga no cabe
     porque        de cada pieza que entra con holgura (`holgada`, en mapa-data.js), por qué su silueta no mide lo que
                   su cifra: lo que sigue a los dos puntos de f.lecAparta. Sin cifras: cuánto se aparta lo pone la
                   exposición, que lo mide
     mapas         nombre de cada mapa de la sala 2
     dice          lo que conserva y lo que estropea cada uno, en una frase
     breve         lo mismo en menos palabras, para cuando esa frase no cabe en la línea que le queda a la lectura
     props         las cuatro propiedades del marcador
     estados       qué quiere decir cada luz del marcador
     ciudades      las dos de la ruta
     cert          niveles de certeza de las notas: [nombre, qué significa]
     notas         «fuera de la pantalla»: n (título) y d (texto propio)
     pasos         paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «doce», «mil»). Y con
   las palabras que dicen dónde está un dibujo respecto a otro: el globo va junto al mapa o debajo de él según la
   pantalla, así que los textos no lo dicen. Dentro del mapa sí vale «a lo ancho» y «a lo alto»: no cambia. */
const T = (() => {
/* «a» más el nombre de una pieza como va en una frase: «a Groenlandia», «a la Antártida», «al círculo» */
const a = s => s.startsWith('el ') ? 'al ' + s.slice(3) : 'a ' + s;
/* y «de»: «de Chile», «de la India», «del Reino Unido» */
const de = s => s.startsWith('el ') ? 'del ' + s.slice(3) : 'de ' + s;
const may = s => s.charAt(0).toUpperCase() + s.slice(1);
return {
  lang: 'es',

  ui: {
    'titulo': 'El mapa que miente',
    'descripcion': 'En el mapa de siempre Groenlandia parece tan grande como África, que mide 14 veces lo que ella. Arrastra un país por el mapa de Mercator y mira cómo cambia de tamaño mientras un globo lo enseña sin cambiar; pasa de un mapa a otro para ver qué conserva cada uno, y aplana un trozo de esfera para ver por qué ninguno puede conservarlo todo.',
    'subtitulo': 'Todos los mapas planos mienten, y cada uno elige en qué. Arrastra un país y mira cuánto.',
    'pista': 'Arrastra Groenlandia hacia el ecuador.',
    'escena.pieza': 'El mapa del mundo de Mercator con una pieza, un país, que se puede arrastrar, y un globo que la enseña con su tamaño de verdad. Todo lo que muestra el dibujo está también en la lectura de abajo y se maneja con los controles y con el teclado.',
    'escena.precio': 'El mundo entero en el mapa elegido, con la pieza, el país con el que se compara y, si se ponen, unos círculos iguales y una ruta. Todo lo que muestra el dibujo está también en la lectura de abajo y se maneja con los controles y con el teclado.',
    'escena.cascara': 'Un trozo redondo de la Tierra, siempre con Madrid en el centro, puesto plano, cortado en gajos o estirado, y un globo que enseña lo que abarca. Todo lo que muestra el dibujo está también en la lectura de abajo y se maneja con los controles y con el teclado.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.corto': 'Recorrido',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'fuera': 'Fuera de la pantalla',
    'fuera.corto': 'Notas',
    'fuera.boton': 'Notas: fuera de la pantalla',
    'fuera.tip': 'Fuera de la pantalla (i)',
    'fuera.titulo': 'Fuera de la pantalla',
    'fuera.texto': 'De dónde sale cada dato, qué es exacto y qué es una elección, y qué deja fuera.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.pieza': 'La pieza',
    'sala.precio': 'El precio',
    'sala.cascara': 'La cáscara',

    'pieza': 'Pieza',
    'otra': 'Comparar con',
    'nada': 'nada',
    'sitios': 'Llevar la pieza',
    'casa': 'a su sitio',
    'ecuador': 'al ecuador',
    'mando': 'De Lambert a Mercator',
    'mando.entre': 'sin nombre',
    'mando.fuera': 'otra familia',
    'mapas': 'Mapas',
    'capas': 'Qué se dibuja encima',
    'circulos': 'círculos iguales',
    'ruta': 'Madrid–Tokio',
    'marcador': 'Qué conserva este mapa',
    'radio': 'Radio',
    'marcas': 'Radios con marca',
    'medio': 'medio mundo',
    'modos': 'Cómo se aplana',
    'modo.cortar': 'cortar en gajos',
    'modo.estirar': 'estirar',

    'en.ecuador': 'en el ecuador',
    'cv.ecuador': 'ecuador',
    'cv.escala': 'a la misma escala que el ecuador del mapa',
    'cv.escala.c': 'misma escala que el ecuador',
    'cv.parece': 'en este mapa parece que mide',
    'cv.parece.c': 'en este mapa parece',
    'cv.parece.m': 'parece',
    'cv.leda': 'el mapa le da',
    'cv.letoca': 'la superficie que le toca',
    'cv.letoca.c': 'lo que le toca',
    'cv.borde': 'su borde mide',
    'cv.plano': 'el de un círculo plano mediría',
    'cv.plano.c': 'en un círculo plano',
    'cv.faltan': 'faltan',
    'cv.infinito': 'sin límite',
    'cv.centro': 'centro fijo',

    'lec.justa': 'Aquí el mapa le da la superficie que le toca.',
    'lec.sinfin': 'Una parte cae donde este mapa agranda sin límite.',
    'lec.fiel': 'Donde está el centro de la pieza, el mapa no estira ni encoge.',
    'lec.casi': 'A este tamaño la diferencia no se nota: por eso el plano de una ciudad no engaña.',

    'ayuda.titulo': 'Cómo se usa',
    'ayuda.pieza': 'La pieza. Un país se arrastra por el mapa de Mercator, el que usan la mayoría de los mapas de internet. El mapa lo agranda más cuanto más lejos del ecuador; el globo lo enseña siempre igual, porque es el mismo trozo de Tierra. Se puede comparar con otro, que se queda en su sitio.',
    'ayuda.precio': 'El precio. El mismo mundo en siete mapas. Un mando pasa sin saltos del de Lambert, que conserva las superficies, al de Mercator, que conserva las formas; en los mapas de otra familia no actúa. El marcador dice qué conserva cada mapa; los círculos, todos iguales sobre la Tierra, enseñan qué estropea.',
    'ayuda.cascara': 'La cáscara. Un trozo redondo de la Tierra, puesto plano: o se corta, o se estira. Cuanto mayor es el trozo, más le falta al borde. El centro es siempre Madrid: con cualquier otro las medidas serían las mismas.',
    'ayuda.arrastrar': 'Arrastrar',
    'ayuda.arrastrar.que': 'mover la pieza por el mapa',
    'ayuda.vistas': 'cambiar de sala',
    'ayuda.flechas': 'en la sala 1, mover la pieza un grado hacia el norte o hacia el sur (con mayúsculas, 5); en la 2, mover el mando, si el mapa es de su familia; en la 3, cambiar el radio',
    'ayuda.lados': 'en la sala 1, moverla hacia el oeste o hacia el este; en la 2, pasar al mapa anterior o al siguiente; en la 3, al radio con marca anterior o al siguiente',
    'ayuda.ce': 'llevar la pieza a su sitio o al ecuador',
    'ayuda.ot': 'en la sala 2, poner o quitar los círculos y la ruta',
    'ayuda.m': 'en la sala 3, cortar o estirar',
    'ayuda.ri': 'recorrido guiado y notas',
    'ayuda.cerrar': 'cerrar',
    'ayuda.rigor': 'La geometría es exacta, sobre una Tierra esférica: cada mapa es su fórmula, y lo que agranda a una pieza se mide siguiendo su contorno. Las siluetas son las de Natural Earth, simplificadas, y cada superficie es la de su fuente. Las notas dicen qué es una cosa y qué otra.',
    'ayuda.mareas': 'Para ver cuánto mar está alto y cuánto está bajo en un mismo instante hace falta un mapa que conserve las superficies. Sobre uno así se mueve la marea de todo el mundo en',
    'ayuda.mareas.ver': 'Dos mareas al día',
  },

  f: {
    paso: (i, n) => `${i} de ${n}`,
    por: n => `× ${n}`,
    marca: (prop, estado) => `${prop}: ${estado}`,
    aLat: (g, h) => `a ${g} ${h === 'N' ? 'N' : 'S'}`,
    cvMide: b => `${may(b)} mide`,
    cvLoQue: a => `lo que ${a}`,
    cvKm: (n, sup) => `${n}: ${sup}`,
    cvKmAparta: (sup, pct, menos) => `${sup} (silueta: ${menos ? '−' : '+'}${pct})`,
    cvAparta: (pct, menos) => `su silueta mide un ${pct} ${menos ? 'menos' : 'más'}`,
    cvApartaC: (pct, menos) => `silueta: un ${pct} ${menos ? 'menos' : 'más'}`,
    cvApartaDe: (nom, pct, menos) => `la silueta ${de(nom)} mide un ${pct} ${menos ? 'menos' : 'más'}`,
    cvApartaDeC: (n, pct, menos) => `${n}, silueta: ${menos ? '−' : '+'}${pct}`,
    lecDonde: (nom, sup, donde) => `${may(nom)} mide ${sup} y tiene el centro ${donde}.`,
    lecAparta: (pct, menos, porque) => `Su silueta mide un ${pct} ${menos ? 'menos' : 'más'} que esa cifra: ${porque}`,
    lecApartaDe: (nom, pct, menos, porque) => `La silueta ${de(nom)} mide un ${pct} ${menos ? 'menos' : 'más'} que su cifra: ${porque}`,
    lecApartaBreve: (nom, sup, pct, menos) => `${may(nom)}: ${sup}; su silueta, un ${pct} ${menos ? 'menos' : 'más'}.`,
    lecDa: veces => `El mapa le da ${veces} la superficie que le toca.`,
    lecFuera: pct => `El ${pct} de la pieza cae más allá de donde el mapa se corta y no se dibuja.`,
    lecRazon: (b, a, real, parece) => `${may(b)} mide ${real} lo que ${a}; en este mapa, ahora, parece que mide ${parece}.`,
    lecRazonIgual: (b, a, real) => `${may(b)} mide ${real} lo que ${a}, y en este mapa, ahora, es lo que parece.`,
    lecOtra: (b, veces) => `${may(a(b))} el mapa le da ${veces} la superficie que le toca.`,
    lecEntera: nom => `La silueta ${de(nom)} está entera, pegada al borde.`,
    lecPolo: (nom, h) => `${may(nom)} cubre el polo ${h === 'N' ? 'norte' : 'sur'}, que en este mapa no es un punto sino una línea: por eso va de lado a lado.`,
    lecEntre: (lat, ancho, alto) => `Un mapa de la familia sin nombre propio: a ${lat} de latitud multiplica las longitudes por ${ancho} a lo ancho y por ${alto} a lo alto.`,
    lecEntreBreve: (lat, ancho, alto) => `A ${lat} de latitud multiplica por ${ancho} a lo ancho y por ${alto} a lo alto.`,
    lecEstira: (mas, menos) => `Donde está el centro de la pieza, las longitudes se multiplican por ${mas} en la dirección que más y por ${menos} en la que menos.`,
    lecEstiraIgual: n => `Donde está el centro de la pieza, las longitudes se multiplican por ${n} en todas las direcciones.`,
    lecCirculos: radio => `Los círculos son iguales sobre la Tierra: ${radio} de radio cada uno.`,
    lecRuta: (a, b, corto, fijo) => `De ${a} a ${b}: ${corto} por el camino más corto, el trazo continuo, y ${fijo} sin cambiar de rumbo, el trazo de rayas.`,
    lecCasquete: (radio, ciudad, borde) => `Un trozo de la Tierra de ${radio} de radio alrededor de ${ciudad}: su borde mide ${borde}.`,
    lecPlano: (plano, falta) => `Un círculo plano de ese radio tiene un borde de ${plano}: a la cáscara le faltan ${falta}.`,
    lecCortar: pct => `Cortada en gajos, lo que falta son los huecos: el ${pct} del borde.`,
    lecEstirar: pct => `Sin cortarla, hay que estirar el borde un ${pct}.`,
  },

  piezas: {
    groenlandia: 'Groenlandia', africa: 'África', antartida: 'Antártida', rusia: 'Rusia', canada: 'Canadá', alaska: 'Alaska', eeuu: 'Estados Unidos',
    brasil: 'Brasil', australia: 'Australia', mexico: 'México', rdcongo: 'R. D. del Congo', kazajistan: 'Kazajistán', indonesia: 'Indonesia', mongolia: 'Mongolia',
    peru: 'Perú', colombia: 'Colombia', sudafrica: 'Sudáfrica', madagascar: 'Madagascar', espana: 'España', francia: 'Francia', alemania: 'Alemania', italia: 'Italia',
    noruega: 'Noruega', suecia: 'Suecia', finlandia: 'Finlandia', nuevazelanda: 'Nueva Zelanda', china: 'China', india: 'India', argelia: 'Argelia', chile: 'Chile',
    ucrania: 'Ucrania', filipinas: 'Filipinas', reinounido: 'Reino Unido', islandia: 'Islandia', circulo: 'un círculo',
  },
  frase: {
    groenlandia: 'Groenlandia', africa: 'África', antartida: 'la Antártida', rusia: 'Rusia', canada: 'Canadá', alaska: 'Alaska', eeuu: 'Estados Unidos',
    brasil: 'Brasil', australia: 'Australia', mexico: 'México', rdcongo: 'la República Democrática del Congo', kazajistan: 'Kazajistán', indonesia: 'Indonesia', mongolia: 'Mongolia',
    peru: 'Perú', colombia: 'Colombia', sudafrica: 'Sudáfrica', madagascar: 'Madagascar', espana: 'España', francia: 'Francia', alemania: 'Alemania', italia: 'Italia',
    noruega: 'Noruega', suecia: 'Suecia', finlandia: 'Finlandia', nuevazelanda: 'Nueva Zelanda', china: 'China', india: 'la India', argelia: 'Argelia', chile: 'Chile',
    ucrania: 'Ucrania', filipinas: 'Filipinas', reinounido: 'el Reino Unido', islandia: 'Islandia', circulo: 'el círculo',
  },
  corta: { rdcongo: 'la R. D. del Congo' },
  porque: {
    china: 'la cifra, la oficial, es redonda y no consta qué territorios cuenta; la silueta es lo que China administra, sin Taiwán.',
    india: 'la cifra, la oficial, cuenta toda Cachemira; la silueta, solo la parte que la India administra.',
    argelia: 'la cifra es la oficial; contornos más finos tampoco llegan a ella, y no se ha averiguado por qué.',
    chile: 'a esta escala la silueta no sigue los miles de islas y canales de la Patagonia; eso explica solo una parte.',
    filipinas: 'la cifra es redonda y contornos más finos tampoco llegan a ella; la silueta, además, no dibuja miles de islas pequeñas.',
    reinounido: 'a esta escala la silueta pierde detalle de la costa e islas pequeñas.',
    islandia: 'la cifra es redonda, la silueta pierde detalle de la costa y, tan al norte, la esfera mide de menos.',
  },
  mapas: { lambert: 'Lambert', equi: 'equirrectangular', mercator: 'Mercator', gallpeters: 'Gall-Peters', equalearth: 'Equal Earth', acimutal: 'acimutal', winkel: 'Winkel Tripel' },
  dice: {
    lambert: 'Cilíndrico de Lambert: conserva las superficies y lo paga con las formas, que aplasta cada vez más lejos del ecuador.',
    equi: 'Equirrectangular: un grado mide lo mismo a lo ancho que a lo alto. Conserva las distancias a lo largo de los meridianos, y nada más.',
    mercator: 'Mercator: conserva las formas y los rumbos, y lo paga con las superficies, que crecen sin límite hacia los polos.',
    gallpeters: 'Gall-Peters: conserva las superficies, con las formas justas a 45° de latitud; estira los trópicos a lo alto y aplasta los polos.',
    equalearth: 'Equal Earth: conserva las superficies y curva los meridianos para estropear menos las formas.',
    acimutal: 'Acimutal equidistante, con el polo norte en el centro: desde ahí, las distancias y las direcciones son las de verdad; el polo sur es el borde entero.',
    winkel: 'Winkel Tripel: no conserva nada exactamente; reparte el error entre superficies, formas y distancias.',
  },
  breve: {
    lambert: 'Cilíndrico de Lambert: conserva las superficies y aplasta las formas.',
    equi: 'Equirrectangular: un grado mide lo mismo a lo ancho que a lo alto.',
    mercator: 'Mercator: conserva las formas y los rumbos, no las superficies.',
    gallpeters: 'Gall-Peters: conserva las superficies, no las formas.',
    equalearth: 'Equal Earth: conserva las superficies y estropea menos las formas.',
    acimutal: 'Acimutal equidistante: distancias y direcciones de verdad desde el polo norte.',
    winkel: 'Winkel Tripel: no conserva nada exactamente; reparte el error.',
  },
  props: { sup: 'superficie', forma: 'forma', dist: 'distancia', dir: 'dirección' },
  estados: { no: 'no la conserva', parte: 'solo desde un punto o a lo largo de los meridianos', si: 'la conserva en todo el mapa' },
  ciudades: { madrid: 'Madrid', tokio: 'Tokio' },

  cert: {
    mat: ['Matemática exacta', 'un resultado de la geometría, no una medida'],
    ref: ['Valor de referencia', 'el que da su fuente, citada en las notas del proyecto'],
    calc: ['Cálculo', 'a partir de datos de referencia; la comprobación lo repite'],
    convenio: ['Elección declarada', 'una entre varias razonables; se dice cuál y por qué'],
    doc: ['Hecho documentado', 'leído en su fuente, que se cita'],
  },

  notas: {
    esfera: { n: 'Una Tierra esférica', d: 'Aquí la Tierra es una esfera de 6 371 km de radio, el radio medio. La de verdad está achatada un 0,3 %: los mapas de precisión lo tienen en cuenta, pero nada de lo que se ve aquí cambiaría a simple vista.' },
    siluetas: { n: 'Las siluetas', d: 'Los contornos son los de Natural Earth a escala 1:50 millones, de dominio público, simplificados. Una pieza está en la lista si su silueta mide lo mismo que su superficie de referencia con un 2 % de margen; siete entran con más, hasta un 5 %, y la nota siguiente dice cuáles y por qué. Arabia Saudí, Marruecos y Pakistán se apartan más y no están. Natural Earth dibuja quién administra cada territorio, no a quién pertenece; aquí Rusia va sin Crimea y Ucrania con ella, que es como las miden sus cifras de referencia, y el fondo del mapa no dibuja fronteras.' },
    holgura: { n: 'Las siete que entran con holgura', d: 'La silueta de estas siete piezas se aparta de su cifra entre un 2 % y un 5 %. De la India, el Reino Unido e Islandia la causa está medida; de Argelia, Chile, China y Filipinas, solo en parte. Al elegir una, la exposición lo dice junto a su cifra. Pieza por pieza:' },
    superficies: { n: 'Cuánto mide cada pieza', d: 'Las superficies son las del anuario demográfico de las Naciones Unidas de 2024. Groenlandia, 2 166 086 km², que es también la cifra de su oficina de estadística. África, 30,3 millones de km²: la suma de los países y territorios del anuario, con Sudán tomado del Banco Mundial porque el anuario lo deja en blanco. La Antártida, 13,8 millones de km² con sus plataformas de hielo, del British Antarctic Survey. Alaska y Estados Unidos, de su oficina del censo: la tierra firme de Alaska, y el país sin sus aguas costeras.' },
    veces: { n: 'Qué quiere decir «× 16,4»', d: 'La cifra que acompaña a cada pieza es cuánto agranda el mapa su superficie: la que ocupa en el dibujo, partida por la que le tocaría si todo el mapa estuviera a la misma escala, que en Mercator es la del ecuador. No es una estimación: se calcula siguiendo el contorno de la pieza. Lo que cae fuera del mapa no cuenta.' },
    globo: { n: 'El globo testigo', d: 'El globo es la Tierra vista desde muy lejos, de frente al centro de la pieza. Lo que queda en su centro se ve con su forma y su tamaño; lo que se acerca al borde se ve de lado, más estrecho, como en un globo de verdad. Por eso una pieza muy grande, como África, ocupa en el globo algo menos que en el ecuador del mapa.' },
    mercator: { n: 'Por qué crece Mercator', d: 'En el mapa de Mercator (1569) todos los paralelos se dibujan tan largos como el ecuador, aunque en la Tierra se van haciendo más cortos. Para que las formas no se deformen, los meridianos se estiran en la misma proporción, y las superficies, el cuadrado: a 60° de latitud, 4 veces; a 80°, 33; en el polo, sin límite. Por eso hay que cortarlo: este acaba a 85,05°, como los de internet, que es donde el mapa queda cuadrado.' },
    familia: { n: 'La familia del mando', d: 'El mando recorre una familia de mapas en los que solo cambia cuánto se estira cada meridiano: el coseno de la latitud elevado a un exponente. Con 1 sale el de Lambert (1772), que conserva las superficies; con 0, el equirrectangular; con −1, el de Mercator. Solo esas paradas tienen nombre, y entre ellas ningún mapa conserva nada exactamente.' },
    mapas: { n: 'Los otros mapas', d: 'Gall-Peters es el cilíndrico de superficies iguales con la escala justa a 45°: lo describió Gall en 1855 y lo hizo famoso Peters desde 1973. Equal Earth (Šavrič, Patterson y Jenny, 2018) también conserva las superficies. Winkel Tripel (1921) es el de muchos atlas, porque reparte los errores sin exagerar ninguno. El acimutal equidistante es antiguo; el de aquí va centrado en el polo norte.' },
    circulos: { n: 'Los círculos iguales', d: 'Cada círculo tiene 700 km de radio sobre la Tierra. La idea es de Tissot, del siglo XIX: un círculo pequeño se convierte en el mapa en una elipse, y sus ejes dicen cuánto estira el mapa en cada dirección. Los de aquí no son diminutos, así que donde el mapa cambia deprisa no salen elipses perfectas.' },
    ruta: { n: 'De Madrid a Tokio', d: 'El camino más corto entre dos puntos de una esfera es un arco de círculo máximo: 10 762 km de Madrid a Tokio. El que no cambia de rumbo, una recta en el mapa de Mercator, mide 12 559 km, un 17 % más. Un avión de verdad no sigue exactamente ninguno: cuentan los vientos y el espacio aéreo.' },
    cascara: { n: 'Euler, Gauss y Milnor', d: 'Que una esfera no se puede poner plana sin deformarla lo demostró Euler en 1775, aunque se deducía ya de la geometría de los griegos, y Gauss explicó en 1827 por qué: la curvatura de una superficie no cambia al doblarla sin estirarla, y la de la esfera no es la del plano. Milnor demostró en 1969 cuál es el mapa que menos deforma un casquete: el que conserva las distancias desde su centro, que es el de la sala 3 cuando se estira. Todo ello está tomado de segunda mano, no de los artículos originales.' },
    onu: { n: 'La ONU y los mapas', d: 'El 4 de septiembre de 2026 la Asamblea General de las Naciones Unidas aprobó, por 164 votos a favor, 1 en contra y 6 abstenciones, una resolución que pide usar más los mapas que conservan las superficies, y nombra Equal Earth. No obliga a nadie ni prohíbe el de Mercator. Lo que se ve en esta exposición vale para cualquiera de ellos: un mapa plano que conserva las superficies deforma las formas, y al revés. Ninguno es el verdadero; se elige según para qué se vaya a usar.' },
    fuera: { n: 'Lo que queda fuera', d: 'Los mapas cónicos y los interrumpidos, que cortan los océanos para deformar menos los continentes; los mapas que no ponen el norte arriba ni Europa en el centro, que es otra elección; y la forma real de la Tierra, que no es una esfera perfecta.' },
  },

  pasos: {
    mapa: { n: 'El mapa de siempre', d: 'Este es el mapa de Mercator, el que usan la mayoría de los mapas de internet. En él Groenlandia y África parecen de un tamaño parecido. África mide 14 veces lo que Groenlandia. Coge Groenlandia y arrástrala hacia el ecuador.' },
    ecuador: { n: 'La misma pieza, en otro sitio', d: 'Es la misma Groenlandia, con el mismo contorno y los mismos kilómetros. En su sitio el mapa le daba 16,4 veces la superficie que le toca; aquí, 1,01. Ahora sí se ve que cabe muchas veces en África.' },
    testigo: { n: 'El testigo', d: 'El globo gira para tener la pieza siempre de frente y la enseña como es, sin cambiar. Está dibujado a la misma escala que el ecuador del mapa: por eso en el ecuador la pieza del mapa y la del globo miden lo mismo, y lejos de él la del mapa crece.' },
    corte: { n: 'Donde el mapa se acaba', d: 'La Antártida mide menos de la mitad que África, y este mapa le da 24 veces la superficie que le toca. Ni siquiera está entera: hacia los polos el mapa de Mercator crece sin límite y hay que cortarlo. Este acaba a 85,05° de latitud y deja fuera casi el 7 % de la Antártida.' },
    formas: { n: 'Lo que Mercator sí conserva', d: 'Todos estos círculos son iguales sobre la Tierra: 700 km de radio. Mercator los dibuja cada vez mayores hacia los polos, pero no los aplasta: conserva las formas. Por eso un rumbo fijo es en él una línea recta, y para eso se hizo en 1569: para navegar.' },
    superficies: { n: 'El mismo mundo, sin mentir en el tamaño', d: 'Este mapa, el de Lambert, conserva las superficies: todos los círculos ocupan lo mismo, y Groenlandia cabe sus 14 veces en África. Lo paga con las formas: lejos del ecuador los círculos son óvalos aplastados.' },
    mando: { n: 'Un mando entre los dos', d: 'Los dos mapas son de la misma familia: en todos, un paralelo se dibuja tan largo como el ecuador, y solo cambia cuánto se estira el mapa a lo alto. Mueve el mando de Lambert a Mercator. A medio camino está este, el equirrectangular. En ninguna posición del mando se conservan a la vez las superficies y las formas.' },
    otros: { n: 'Otras maneras de repartir el error', d: 'Equal Earth, de 2018, conserva las superficies curvando los meridianos, y las formas sufren menos. Winkel Tripel, de 1921, no conserva nada exactamente y reparte el error. El marcador dice qué conserva cada mapa: ninguno enciende las cuatro luces.' },
    ruta: { n: 'El camino más corto no es la recta', d: 'De Madrid a Tokio, la recta de este mapa es el camino que no cambia de rumbo: 12 559 km. El más corto es la curva, que sube hasta los 68° de latitud y mide 10 762 km. En el mapa acimutal casi se cambian los papeles.' },
    cascara: { n: 'Por qué ninguno puede', d: 'Esto es un trozo de la Tierra de 3 000 km de radio alrededor de Madrid, cortado en doce gajos y puesto plano. Su borde mide 18 161 km, pero un círculo plano de ese radio tiene 18 850 km de borde. Faltan 689 km: son los huecos entre los gajos.' },
    estirar: { n: 'O se corta, o se estira', d: 'Para cerrarlo sin cortes hay que estirar el borde un 3,79 %, y con él todo lo que hay cerca. No hay mapa que lo haga mejor: Milnor demostró en 1969 que, de todos los mapas planos de un casquete, este es el que menos deforma.' },
    cerca: { n: 'De cerca, casi plano', d: 'Con 10 km de radio, al borde le faltan 2,58 cm: por eso el plano de una ciudad no engaña. La mentira crece con el tamaño de lo que se quiere aplanar. Prueba con medio mundo.' },
    elegir: { n: 'Elegir en qué mentir', d: 'Un mapa plano no puede conservar a la vez superficie, forma, distancia y dirección. No es un fallo de quien lo dibuja: es geometría. Mercator eligió los rumbos; los mapas como este eligen los tamaños. La pregunta no es cuál dice la verdad, sino para qué se va a usar.' },
  },
};
})();
