/* English texts for “The map that lies”. There is one file like this per language (mapa-textos.<language>.js); they
   all have the same keys and state the same figures, and mapa-check.js enforces both. Spanish is the original; this
   is an adaptation, not a word-for-word translation.
     ui            fixed strings: those in the template (t:key markers) and those mapa-app.js asks for
     f             phrases with data in them; they are functions because word order changes with the language.
                   Figures arrive already written in the language’s format (base-fmt.js), with their unit
     piezas        the name of each piece, for the list
     frase         the same name as it goes inside a sentence, with its article if it takes one (“the United States”)
     corta         the few that also have a short form for inside a sentence, where the long one does not fit
     porque        for each piece let in with the wider margin (`holgada`, in mapa-data.js), why its outline does not
                   measure what its figure says: what follows the colon in f.lecAparta. No figures: how far off it is
                   comes from the exhibit, which measures it
     mapas         the name of each map in room 2
     dice          what each one preserves and what it spoils, in one sentence
     breve         the same in fewer words, for when that sentence does not fit in the line the reading has left
     props         the four properties on the scoreboard
     estados       what each light on the scoreboard means
     ciudades      the two on the route
     cert          certainty levels for the notes: [name, what it means]
     notas         “beyond the screen”: n (title) and d (original text)
     pasos         stops on the guided tour: n (title) and d (text)
   Thousands in hand-typed figures use a plain space; the base converts it on load. Mind the numbers written as
   words: the check counts them as figures (“two”, “four”, “seven”, “twelve”). And mind any word that says where one
   drawing sits relative to another: the globe goes beside the map or below it depending on the screen, so the texts
   do not say. Inside the map, “east–west” and “north–south” are fine: they do not change. */
const T = (() => {
const may = s => s.charAt(0).toUpperCase() + s.slice(1);
return {
  lang: 'en',

  ui: {
    'titulo': 'The map that lies',
    'descripcion': 'On the usual map Greenland looks as big as Africa, which is 14 times its size. Drag a country across Mercator’s map and watch it change size while a globe shows it unchanged; switch from one map to another to see what each preserves, and flatten a piece of a sphere to see why none can preserve everything.',
    'subtitulo': 'Every flat map lies; each one chooses what to lie about. Drag a country and see how much.',
    'pista': 'Drag Greenland towards the equator.',
    'escena.pieza': 'Mercator’s map of the world with a piece, a country, that can be dragged, and a globe that shows it at its true size. Everything the drawing shows is also in the reading below, and all of it can be operated with the controls and the keyboard.',
    'escena.precio': 'The whole world on the chosen map, with the piece, the country it is compared with and, if they are switched on, some equal circles and a route. Everything the drawing shows is also in the reading below, and all of it can be operated with the controls and the keyboard.',
    'escena.cascara': 'A round piece of the Earth, always with Madrid at its centre, laid flat, cut into gores or stretched, and a globe that shows how much ground it covers. Everything the drawing shows is also in the reading below, and all of it can be operated with the controls and the keyboard.',

    'herramientas': 'Tools',
    'cerrar': 'Close',
    'recorrido': 'Guided tour',
    'recorrido.corto': 'Tour',
    'recorrido.tip': 'Guided tour (r)',
    'recorrido.cerrar': 'Close the tour',
    'anterior': 'Back',
    'siguiente': 'Next',
    'fin': 'Finish',
    'fuera': 'Beyond the screen',
    'fuera.corto': 'Notes',
    'fuera.boton': 'Notes: beyond the screen',
    'fuera.tip': 'Beyond the screen (i)',
    'fuera.titulo': 'Beyond the screen',
    'fuera.texto': 'Where each figure comes from, what is exact and what is a choice, and what is left out.',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'salas': 'Rooms',
    'sala.pieza': 'The piece',
    'sala.precio': 'The cost',
    'sala.cascara': 'The peel',

    'pieza': 'Piece',
    'otra': 'Compare with',
    'nada': 'nothing',
    'sitios': 'Send the piece',
    'casa': 'back home',
    'ecuador': 'to the equator',
    'mando': 'From Lambert to Mercator',
    'mando.entre': 'unnamed',
    'mando.fuera': 'another family',
    'mapas': 'Maps',
    'capas': 'What is drawn on top',
    'circulos': 'equal circles',
    'ruta': 'Madrid–Tokyo',
    'marcador': 'What this map preserves',
    'radio': 'Radius',
    'marcas': 'Marked radii',
    'medio': 'half the world',
    'modos': 'How it is flattened',
    'modo.cortar': 'cut into gores',
    'modo.estirar': 'stretch',

    'en.ecuador': 'on the equator',
    'cv.ecuador': 'equator',
    'cv.escala': 'at the same scale as the map’s equator',
    'cv.escala.c': 'same scale as the equator',
    'cv.parece': 'on this map it looks like',
    'cv.parece.c': 'on this map it looks',
    'cv.parece.m': 'looks',
    'cv.leda': 'the map gives it',
    'cv.letoca': 'the area it should have',
    'cv.letoca.c': 'what it should have',
    'cv.borde': 'its edge measures',
    'cv.plano': 'a flat circle’s would measure',
    'cv.plano.c': 'on a flat circle',
    'cv.faltan': 'missing',
    'cv.infinito': 'without limit',
    'cv.centro': 'fixed centre',

    'lec.justa': 'Here the map gives it the area it should have.',
    'lec.sinfin': 'Part of it falls where this map enlarges without limit.',
    'lec.fiel': 'At the centre of the piece the map neither stretches nor shrinks.',
    'lec.casi': 'At this size the difference cannot be seen: that is why a city plan does not mislead.',

    'ayuda.titulo': 'How to use it',
    'ayuda.pieza': 'The piece. Drag a country across Mercator’s map, the one most maps on the internet use. The map enlarges it more the further it is from the equator; the globe always shows it unchanged, because it is the same piece of the Earth. It can be compared with another, which stays where it belongs.',
    'ayuda.precio': 'The cost. The same world on seven maps. A slider goes smoothly from Lambert’s, which preserves areas, to Mercator’s, which preserves shapes; on maps from another family it is switched off. The scoreboard says what each map preserves; the circles, all the same size on the Earth, show what it spoils.',
    'ayuda.cascara': 'The peel. A round piece of the Earth, laid flat: either you cut it or you stretch it. The larger the piece, the more its edge falls short. The centre is always Madrid: with any other, the measurements would be the same.',
    'ayuda.arrastrar': 'Drag',
    'ayuda.arrastrar.que': 'move the piece across the map',
    'ayuda.vistas': 'switch rooms',
    'ayuda.flechas': 'in room 1, move the piece one degree north or south (with Shift, 5); in room 2, move the slider, if the map belongs to its family; in room 3, change the radius',
    'ayuda.lados': 'in room 1, move it west or east; in room 2, go to the previous or the next map; in room 3, to the previous or the next marked radius',
    'ayuda.ce': 'send the piece back home or to the equator',
    'ayuda.ot': 'in room 2, show or hide the circles and the route',
    'ayuda.m': 'in room 3, cut or stretch',
    'ayuda.ri': 'guided tour and notes',
    'ayuda.cerrar': 'close',
    'ayuda.rigor': 'The geometry is exact, on a spherical Earth: each map is drawn from its formula, and how much it enlarges a piece is measured by following the outline. The outlines are those of Natural Earth, simplified, and each area is the one its source gives. The notes say which is which.',
    'ayuda.mareas': 'To see how much of the sea is high and how much is low at any one moment, you need a map that preserves areas. The tides of the whole world move across one in',
    'ayuda.mareas.ver': 'Two tides a day',
  },

  f: {
    paso: (i, n) => `${i} of ${n}`,
    por: n => `× ${n}`,
    marca: (prop, estado) => `${prop}: ${estado}`,
    aLat: (g, h) => `at ${g} ${h === 'N' ? 'N' : 'S'}`,
    cvMide: b => `${may(b)} is`,
    cvLoQue: a => `the size of ${a}`,
    cvKm: (n, sup) => `${n}: ${sup}`,
    cvKmAparta: (sup, pct, menos) => `${sup} (outline: ${menos ? '−' : '+'}${pct})`,
    cvAparta: (pct, menos) => `its outline measures ${pct} ${menos ? 'less' : 'more'}`,
    cvApartaC: (pct, menos) => `outline: ${pct} ${menos ? 'less' : 'more'}`,
    cvApartaDe: (nom, pct, menos) => `the outline of ${nom} measures ${pct} ${menos ? 'less' : 'more'}`,
    cvApartaDeC: (n, pct, menos) => `${n}, outline: ${menos ? '−' : '+'}${pct}`,
    lecDonde: (nom, sup, donde) => `${may(nom)} covers ${sup} and its centre is ${donde}.`,
    lecAparta: (pct, menos, porque) => `Its outline measures ${pct} ${menos ? 'less' : 'more'} than that figure: ${porque}`,
    lecApartaDe: (nom, pct, menos, porque) => `The outline of ${nom} measures ${pct} ${menos ? 'less' : 'more'} than its figure: ${porque}`,
    lecApartaBreve: (nom, sup, pct, menos) => `${may(nom)}: ${sup}; its outline, ${pct} ${menos ? 'less' : 'more'}.`,
    lecDa: veces => `The map gives it ${veces} the area it should have.`,
    lecFuera: pct => `${pct} of the piece falls beyond where the map is cut off and is not drawn.`,
    lecRazon: (b, a, real, parece) => `${may(b)} is ${real} the size of ${a}; on this map, right now, it looks ${parece} the size.`,
    lecRazonIgual: (b, a, real) => `${may(b)} is ${real} the size of ${a}, and on this map, right now, that is how it looks.`,
    lecOtra: (b, veces) => `The map gives ${b} ${veces} the area it should have.`,
    lecEntera: nom => `${may(nom)} is all there, right up against the edge.`,
    lecPolo: (nom, h) => `${may(nom)} covers the ${h === 'N' ? 'North' : 'South'} Pole, which on this map is not a point but a line: that is why it runs from side to side.`,
    lecEntre: (lat, ancho, alto) => `A map of the family with no name of its own: at latitude ${lat} it multiplies lengths by ${ancho} east–west and by ${alto} north–south.`,
    lecEntreBreve: (lat, ancho, alto) => `At latitude ${lat} it multiplies by ${ancho} east–west and by ${alto} north–south.`,
    lecEstira: (mas, menos) => `At the centre of the piece, lengths are multiplied by ${mas} in the direction of greatest stretch and by ${menos} in the direction of least.`,
    lecEstiraIgual: n => `At the centre of the piece, lengths are multiplied by ${n} in every direction.`,
    lecCirculos: radio => `The circles are all the same on the Earth: ${radio} in radius each.`,
    lecRuta: (a, b, corto, fijo) => `From ${a} to ${b}: ${corto} by the shortest path, the solid line, and ${fijo} on a constant bearing, the dashed line.`,
    lecCasquete: (radio, ciudad, borde) => `This is the part of the Earth within ${radio} of ${ciudad}: its edge is ${borde} long.`,
    lecPlano: (plano, falta) => `A flat circle of the same radius has an edge of ${plano}, so the peel falls ${falta} short.`,
    lecCortar: pct => `Cut into gores, it leaves gaps that add up to ${pct} of the edge.`,
    lecEstirar: pct => `Left uncut, the edge has to be stretched by ${pct}.`,
  },

  piezas: {
    groenlandia: 'Greenland', africa: 'Africa', antartida: 'Antarctica', rusia: 'Russia', canada: 'Canada', alaska: 'Alaska', eeuu: 'United States',
    brasil: 'Brazil', australia: 'Australia', mexico: 'Mexico', rdcongo: 'DR Congo', kazajistan: 'Kazakhstan', indonesia: 'Indonesia', mongolia: 'Mongolia',
    peru: 'Peru', colombia: 'Colombia', sudafrica: 'South Africa', madagascar: 'Madagascar', espana: 'Spain', francia: 'France', alemania: 'Germany', italia: 'Italy',
    noruega: 'Norway', suecia: 'Sweden', finlandia: 'Finland', nuevazelanda: 'New Zealand', china: 'China', india: 'India', argelia: 'Algeria', chile: 'Chile',
    ucrania: 'Ukraine', filipinas: 'Philippines', reinounido: 'United Kingdom', islandia: 'Iceland', circulo: 'a circle',
  },
  frase: {
    groenlandia: 'Greenland', africa: 'Africa', antartida: 'Antarctica', rusia: 'Russia', canada: 'Canada', alaska: 'Alaska', eeuu: 'the United States',
    brasil: 'Brazil', australia: 'Australia', mexico: 'Mexico', rdcongo: 'the Democratic Republic of the Congo', kazajistan: 'Kazakhstan', indonesia: 'Indonesia', mongolia: 'Mongolia',
    peru: 'Peru', colombia: 'Colombia', sudafrica: 'South Africa', madagascar: 'Madagascar', espana: 'Spain', francia: 'France', alemania: 'Germany', italia: 'Italy',
    noruega: 'Norway', suecia: 'Sweden', finlandia: 'Finland', nuevazelanda: 'New Zealand', china: 'China', india: 'India', argelia: 'Algeria', chile: 'Chile',
    ucrania: 'Ukraine', filipinas: 'the Philippines', reinounido: 'the United Kingdom', islandia: 'Iceland', circulo: 'the circle',
  },
  corta: { rdcongo: 'the DR Congo' },
  porque: {
    china: 'the official figure is a round number, and which territories it counts is not stated; the outline is what China administers, without Taiwan.',
    india: 'the official figure counts all of Kashmir; the outline, only the part India administers.',
    argelia: 'the figure is the official one; finer outlines fall short of it too, for reasons that have not been established.',
    chile: 'at this scale the outline cannot follow the thousands of islands and channels of Patagonia; that explains only part of it.',
    filipinas: 'the figure is a round number and finer outlines fall short of it too; the outline also leaves out thousands of small islands.',
    reinounido: 'at this scale the outline loses coastal detail and small islands.',
    islandia: 'the figure is rounded, the outline loses coastal detail and, this far north, the sphere comes up short.',
  },
  mapas: { lambert: 'Lambert', equi: 'equirectangular', mercator: 'Mercator', gallpeters: 'Gall-Peters', equalearth: 'Equal Earth', acimutal: 'azimuthal', winkel: 'Winkel Tripel' },
  dice: {
    lambert: 'Lambert’s cylindrical: it preserves areas and pays with shapes, which it squashes more and more away from the equator.',
    equi: 'Equirectangular: a degree measures the same east–west as north–south. It preserves distances along the meridians, and nothing else.',
    mercator: 'Mercator: it preserves shapes and bearings, and pays with areas, which grow without limit towards the poles.',
    gallpeters: 'Gall-Peters: it preserves areas, with shapes right at latitude 45°; it stretches the tropics north–south and squashes the poles.',
    equalearth: 'Equal Earth: it preserves areas and curves the meridians so as to spoil shapes less.',
    acimutal: 'Azimuthal equidistant, with the North Pole at the centre: from there, distances and directions are the true ones; the South Pole is the whole rim.',
    winkel: 'Winkel Tripel: it preserves nothing exactly; it shares the error out among areas, shapes and distances.',
  },
  breve: {
    lambert: 'Lambert’s cylindrical: it preserves areas and squashes shapes.',
    equi: 'Equirectangular: a degree measures the same east–west as north–south.',
    mercator: 'Mercator: it preserves shapes and bearings, not areas.',
    gallpeters: 'Gall-Peters: it preserves areas, not shapes.',
    equalearth: 'Equal Earth: it preserves areas and spoils shapes less.',
    acimutal: 'Azimuthal equidistant: true distances and directions from the North Pole.',
    winkel: 'Winkel Tripel: it preserves nothing exactly; it shares the error out.',
  },
  props: { sup: 'area', forma: 'shape', dist: 'distance', dir: 'direction' },
  estados: { no: 'not preserved', parte: 'only from one point or along the meridians', si: 'preserved across the whole map' },
  ciudades: { madrid: 'Madrid', tokio: 'Tokyo' },

  cert: {
    mat: ['Exact mathematics', 'a result of geometry, not a measurement'],
    ref: ['Reference value', 'the one its source gives; the source is cited in the project notes'],
    calc: ['Calculation', 'from reference data; the check repeats it'],
    convenio: ['Stated choice', 'one of several reasonable ones; the text says which one and why'],
    doc: ['Documented fact', 'read in its source, which is cited'],
  },

  notas: {
    esfera: { n: 'A spherical Earth', d: 'Here the Earth is a sphere 6 371 km in radius, the mean radius. The real one is flattened by 0.3%: precision maps take that into account, but nothing here would look any different to the naked eye.' },
    siluetas: { n: 'The outlines', d: 'The outlines are those of Natural Earth at 1:50 million, in the public domain, simplified. A piece is on the list if the area of its outline matches its reference figure to within 2%; seven are let in with more, up to 5%, and the next note says which and why. Morocco, Pakistan and Saudi Arabia are further off and are not here. Natural Earth draws who administers each territory, not who it belongs to; here Russia is shown without Crimea and Ukraine with it, which is how their reference figures count them, and the background map draws no borders.' },
    holgura: { n: 'The seven let in with some leeway', d: 'The outline of these seven pieces is between 2% and 5% off its figure. For India, the United Kingdom and Iceland the cause has been measured; for Algeria, Chile, China and the Philippines, only in part. When you pick one, the exhibit says so along with its figure. Piece by piece:' },
    superficies: { n: 'How big each piece is', d: 'The areas are those of the United Nations Demographic Yearbook 2024. Greenland, 2 166 086 km², which is also the figure of its statistics office. Africa, 30.3 million km²: the sum of the countries and territories in the yearbook, with Sudan taken from the World Bank because the yearbook leaves it blank. Antarctica, 13.8 million km² with its ice shelves, from the British Antarctic Survey. Alaska and the United States, from the US Census Bureau: the land area of Alaska, and the country without its coastal waters.' },
    veces: { n: 'What “× 16.4” means', d: 'The figure that goes with each piece says how much the map enlarges its area: the area it takes up in the drawing, divided by the one it would take up if the whole map were at the same scale, which in Mercator is the scale at the equator. It is not an estimate: it is worked out by following the outline of the piece. Whatever falls off the map does not count.' },
    globo: { n: 'The globe as a witness', d: 'The globe is the Earth seen from very far away, facing the centre of the piece. Whatever lies at its centre shows its true shape and size; whatever nears the rim is seen side-on, narrower, as on a real globe. That is why a very large piece, such as Africa, takes up slightly less on the globe than on the map’s equator.' },
    mercator: { n: 'Why Mercator grows', d: 'On Mercator’s map (1569) every parallel is drawn as long as the equator, although on the Earth they get shorter and shorter towards the poles. To keep shapes undistorted, the meridians are stretched in the same proportion, and so areas grow by its square: at latitude 60°, 4 times; at 80°, 33; at the pole, without limit. That is why it has to be cut off: this one ends at 85.05°, like those on the internet, which is where the map comes out square.' },
    familia: { n: 'The slider’s family', d: 'The slider runs through a family of maps in which the only thing that changes is how much each meridian is stretched: the cosine of the latitude raised to an exponent. With 1 you get Lambert’s (1772), which preserves areas; with 0, the equirectangular; with −1, Mercator’s. Only those stops have a name, and between them no map preserves anything exactly.' },
    mapas: { n: 'The other maps', d: 'Gall-Peters is the equal-area cylindrical map with true scale at 45°: Gall described it in 1855 and Peters made it famous from 1973. Equal Earth (Šavrič, Patterson and Jenny, 2018) also preserves areas. Winkel Tripel (1921) is the one many atlases use, because it shares the errors out without exaggerating any. The azimuthal equidistant goes back a long way; the one here is centred on the North Pole.' },
    circulos: { n: 'The equal circles', d: 'Each circle is 700 km in radius on the Earth. The idea is Tissot’s, from the nineteenth century: a small circle becomes an ellipse on the map, and its axes say how much the map stretches in each direction. The ones here are not tiny, so where the map changes quickly they do not come out as perfect ellipses.' },
    ruta: { n: 'From Madrid to Tokyo', d: 'The shortest path between two points on a sphere is an arc of a great circle: 10 762 km from Madrid to Tokyo. The path that never changes bearing, a straight line on Mercator’s map, measures 12 559 km, 17% more. A real aircraft follows neither exactly: winds and airspace play their part.' },
    cascara: { n: 'Euler, Gauss and Milnor', d: 'That a sphere cannot be laid flat without distorting it was proved by Euler in 1775, although it already followed from the geometry of the Greeks, and Gauss explained why in 1827: the curvature of a surface does not change when it is bent without stretching, and a sphere does not have the curvature of a plane. Milnor proved in 1969 which map distorts a spherical cap least: the one that preserves distances from its centre, which is the one in room 3 when it is stretched. All of this comes from secondary sources, not from the original papers.' },
    onu: { n: 'The UN and maps', d: 'On 4 September 2026 the United Nations General Assembly adopted, by 164 votes to 1 with 6 abstentions, a resolution that calls for wider use of maps that preserve areas and names Equal Earth. It binds no one and does not ban Mercator’s. What this exhibit shows holds for any of them: a flat map that preserves areas distorts shapes, and vice versa. None is the true one; you choose according to what it is for.' },
    fuera: { n: 'What is left out', d: 'Conic maps and interrupted ones, which cut the oceans to distort the continents less; maps that do not put north at the top or Europe in the centre, which is another choice; and the real shape of the Earth, which is not a perfect sphere.' },
  },

  pasos: {
    mapa: { n: 'The usual map', d: 'This is Mercator’s map, the one most maps on the internet use. On it Greenland and Africa look about the same size. Africa is 14 times the size of Greenland. Grab Greenland and drag it towards the equator.' },
    ecuador: { n: 'The same piece, somewhere else', d: 'It is the same Greenland, with the same outline and the same kilometres. At home the map gave it 16.4 times the area it should have; here, 1.01. Now you can see that it fits into Africa many times over.' },
    testigo: { n: 'The witness', d: 'The globe turns so as to keep the piece always facing you and shows it as it is, unchanged. It is drawn at the same scale as the map’s equator: that is why, on the equator, the piece on the map and the one on the globe measure the same, and away from it the one on the map grows.' },
    corte: { n: 'Where the map ends', d: 'Antarctica is less than half the size of Africa, and this map gives it 24 times the area it should have. It is not even whole: towards the poles Mercator’s map grows without limit and has to be cut off. This one ends at latitude 85.05° and leaves out almost 7% of Antarctica.' },
    formas: { n: 'What Mercator does preserve', d: 'All these circles are the same on the Earth: 700 km in radius. Mercator draws them larger and larger towards the poles, but does not squash them: it preserves shapes. That is why a constant bearing is a straight line on it, and that is what it was made for in 1569: navigation.' },
    superficies: { n: 'The same world, without lying about size', d: 'This map, Lambert’s, preserves areas: every circle takes up the same area, and Greenland fits into Africa its full 14 times. It pays with shapes: away from the equator the circles are squashed ovals.' },
    mando: { n: 'A slider between the two', d: 'The two maps belong to the same family: in all of them a parallel is drawn as long as the equator, and the only thing that changes is how much the map is stretched north–south. Move the slider from Lambert to Mercator. Halfway along is this one, the equirectangular. At no position of the slider are areas and shapes both preserved.' },
    otros: { n: 'Other ways of sharing out the error', d: 'Equal Earth, from 2018, preserves areas by curving the meridians, and shapes suffer less. Winkel Tripel, from 1921, preserves nothing exactly and shares the error out. The scoreboard says what each map preserves: none of them gets all four lights.' },
    ruta: { n: 'The shortest way is not the straight line', d: 'From Madrid to Tokyo, the straight line on this map is the path that never changes bearing: 12 559 km. The shortest is the curve, which climbs to latitude 68° and measures 10 762 km. On the azimuthal map the roles are almost reversed.' },
    cascara: { n: 'Why none of them can', d: 'This is the part of the Earth within 3 000 km of Madrid, cut into twelve gores and laid flat. Its edge is 18 161 km long, but a flat circle of that radius has an edge of 18 850 km. The missing 689 km are the gaps between the gores.' },
    estirar: { n: 'Either you cut it or you stretch it', d: 'To close it without cuts the edge has to be stretched by 3.79%, and with it everything near it. No map does better: Milnor proved in 1969 that, of all the flat maps of a spherical cap, this is the one that distorts least.' },
    cerca: { n: 'Close up, almost flat', d: 'With a radius of 10 km, the edge is 2.58 cm short: that is why a city plan does not mislead. The lie grows with the size of what you want to flatten. Try it with half the world.' },
    elegir: { n: 'Choosing what to lie about', d: 'A flat map cannot preserve area, shape, distance and direction all together. It is not a failing of whoever draws it: it is geometry. Mercator chose bearings; maps like this one choose sizes. The question is not which one tells the truth, but what it is going to be used for.' },
  },
};
})();
