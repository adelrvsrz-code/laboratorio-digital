/* English texts for «Por qué doce notas» (Why twelve notes). An adaptation of doce-textos.es.js, not a word-for-word
   translation: same keys, same figures (doce-check.js enforces both), British spelling.
     ui          fixed texts: those of the template (t:key markers) and those doce-app.js asks for
     f           sentences with data in them; functions, because word order changes with the language.
                 Figures arrive already written in this language's format (base-fmt.js), unit included.
                 Names ending in «Corta» say the same in less room: doce-app.js shows the longest that fits
     solfa       names of the seven notes, C to B; doce-app.js adds sharps and flats
     intervalos  name of each interval in room 1
     afinaciones name of each tuning in room 3
     cert        certainty levels for the notes: [name, what it means]
     notas       «beyond the screen»: n (title) and d (own text)
     pasos       stops of the guided tour: n (title) and d (text)
   Thousands in hand-written figures are typed with a plain space; the base converts it on load.
   Mind numbers written as words: the check counts them as figures («two», «twelve», «eleven»). */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'Why twelve notes',
    'descripcion': 'A string, its harmonics and a sum that never comes out even: why the octave is split into twelve notes, and what that costs. With sound: hear the difference between a pure fifth and a tempered one.',
    'subtitulo': 'Intervals come from the harmonics of a string, pure fifths never get back to where they started, and every tuning hides the gap in its own way.',
    'pista': 'Drag the bridge and turn the sound on.',
    'escena': 'The drawing for this room: the strings and their harmonics, the circle of the octave with its stacked fifths, or the circle of the twelve notes. Everything it shows is also in the reading below, and all of it can be operated with the controls.',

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
    'fuera.texto': 'Where all this comes from, and how certain each figure is.',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',
    'cero': 'Start again',
    'cero.tip': 'Put the room back the way it opened',

    'salas': 'Rooms',
    'sala.cuerda': 'The string',
    'sala.quintas': 'The fifths',
    'sala.teclado': 'Sharing it out',
    'pasos2': 'How the octave is divided',
    'pasos2.rot': 'In this room:',
    'paso.quintas': 'Pure fifths',
    'paso.partes': 'Equal parts',
    'sonido': 'Sound',
    'sonido.tip': 'Turn the sound on or off (s)',
    'son.apagado': 'Off. Start with the volume low; headphones work best.',
    'son.apagado.corto': 'Start with the volume low; headphones work best.',

    'barras': 'A bar for each number of fifths or of parts. The arrow keys move from bar to bar.',
    'teclas': 'A keyboard spanning an octave. The arrow keys move from key to key.',
    'puente': 'Bridge',
    'intervalos': 'Move the bridge to an interval',
    'tipo': 'Which version of the interval',
    'pura': 'pure',
    'temperada': 'tempered',
    'parciales': 'Harmonics',
    'voz': 'Which string sounds',
    'voz.a': 'whole',
    'voz.b': 'short',
    'voz.ab': 'both',
    'n.quintas': 'Fifths',
    'n.partes': 'Parts',
    'escala': 'Hear the scale',
    'oye': 'Which interval sounds',
    'oye.q': 'fifth',
    'oye.t': 'third',
    'cadaquinta': 'Each fifth',
    'afinaciones': 'Named tunings',
    'modo': 'What sounds when you pick a key',
    'modo.nota': 'note',
    'modo.quinta': 'fifth',
    'modo.tercera': 'third',
    'modo.acorde': 'chord',

    'cv.lupa': 'around the start, magnified',
    'cv.lupa.q': 'around the pure fifth, magnified',
    'cv.lupa.t': 'around the pure third, magnified',
    'cv.sinbatido': 'no beating',
    'cv.aspero': 'too fast to count',
    'cv.fuera': 'outer ring: fifths',
    'cv.dentro': 'inner ring: major thirds',

    'lec.unisono': 'With the string unshortened, both give the same note.',
    'lec.nada': 'No harmonic of either note falls near a harmonic of the other.',
    'lec.seno': 'With a single harmonic per note there is nothing left to clash: the beating all but vanishes.',
    'lec.entera': 'The whole octave, undivided.',
    'lec.record': 'No shorter chain gets this close.',
    'lec.recordp': 'No smaller division does this well with the fifth.',
    'lec.lobo': 'This is the wolf fifth.',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.cuerda': 'Room 1. There is a whole string and an identical string that a bridge shortens, which makes it sound higher. Below them are the harmonics of each, on the same frequency ruler: the teeth pointing up belong to the whole string and those pointing down to the short string. Where a tooth falls exactly on another, the notes share that harmonic. Where it nearly does, their sum swells and fades: that is beating, and the strip at the bottom draws it as it goes by.',
    'ayuda.quintas': 'Room 2. The circle is an octave: a full turn brings you back to the same note. Each stroke is a pure fifth, and beyond 12 the dots carry on along a smaller ring. The magnifier enlarges the area around the start. In “Equal parts” the octave is cut into identical pieces and you can see how far the fifth (3:2) and the major third (5:4) stray from the pure intervals.',
    'ayuda.teclado': 'Room 3. The 12 notes, set out by fifths around a circle. The outer ring shows their fifths and the inner ring the major third on each note. In both, white means pure, blue narrow and orange wide, and the stroke is thicker the further it strays. The slider narrows or widens 11 fifths at once; the remaining fifth, from G♯ to E♭, is left with whatever is over.',
    'ayuda.sonido': 'The sound is off until you ask for it. Notes are sustained so that there is time to hear slow beats. Each note carries its first 8 harmonics, each weaker than the last; in room 1 you can give it anything from 1 to 12. The reference pitch is A at 440 Hz.',
    'ayuda.arrastrar': 'Drag the bridge',
    'ayuda.arrastrar.que': 'Shorten or lengthen the string',
    'ayuda.vistas': 'The string, pure fifths, equal parts, sharing it out',
    'ayuda.control': 'Move the main control of the room',
    'ayuda.lados': 'Harmonics, fifths, parts or key: down or up by a single step',
    'tecla.espacio': 'Space',
    'ayuda.espacio': 'Turn the sound on or off',
    'ayuda.e': 'Hear the scale, in room 2',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour',
    'ayuda.rigor': 'What is exact and what is not. Ratios, cents, commas and beats are calculated without approximation, for notes whose harmonics are exact multiples: an ideal string. The strings of a piano are stiff, their harmonics come out slightly sharp, and that is why its octaves are tuned a little wide. That notes sound good together when their harmonics coincide is a model that explains a great deal, not a law. Beats can be counted up to about 15 times a second; faster than that they are heard as roughness, and the limit shifts with pitch and with the listener. The sound is synthesised, not recorded, and what comes out of the loudspeaker depends on the device.',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    cvLarga: f => `whole string, ${f}`,
    cvCorta: f => `with bridge, ${f}`,
    tecla: nota => `${nota} key`,
    barraQ: (n, dist) => `${n} fifths: ${dist} from the start`,
    barraP: (n, q, t) => `${n} parts: the fifth, ${q} from pure; the third, ${t}`,

    cuerdaPura: (nombre, razon, parte) => `Pure ${nombre}, ${razon}: the short string is ${parte} the length of the whole string.`,
    cuerdaPuraCorta: (nombre, razon, parte) => `Pure ${nombre}, ${razon}: ${parte} of the string.`,
    cuerdaTemp: (nombre, cents, dif, mas) => `Tempered ${nombre}: ${cents}, ${dif} ${mas ? 'more' : 'less'} than the pure interval.`,
    cuerdaTempCorta: (nombre, dif, mas) => `Tempered ${nombre}: ${dif} ${mas ? 'more' : 'less'} than the pure interval.`,
    cuerdaCerca: (cents, dif, mas, nombre) => `The short string sounds ${cents} above the whole string: ${dif} ${mas ? 'more' : 'less'} than a pure ${nombre}.`,
    cuerdaCercaCorta: (cents, dif, mas, nombre) => `${cents}: ${dif} ${mas ? 'more' : 'less'} than a pure ${nombre}.`,
    cuerdaLibre: cents => `The short string sounds ${cents} above the whole string.`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),

    coincide: (k, m, f) => `Harmonic ${k} of the lower note and harmonic ${m} of the higher note meet at ${f}: no beating.`,
    /* how many times a second, or every how many seconds, also when the figure is 1 */
    veces: x => x === '1' ? 'once a second' : `${x} times a second`,
    cada: x => x === '1' ? 'every second' : `every ${x} seconds`,
    unas: x => 'about ' + T.f.veces(x),
    bate: (k, m, f1, f2, x) => `Harmonic ${k} of the lower note (${f1}) and harmonic ${m} of the higher (${f2}) beat ${T.f.veces(x)}.`,
    bateLento: (k, m, f1, f2, x) => `Harmonic ${k} of the lower note (${f1}) and harmonic ${m} of the higher (${f2}) give a beat ${T.f.cada(x)}.`,
    aspero: (k, m, dif) => `Harmonic ${k} of the lower note and harmonic ${m} of the higher lie ${dif} apart: too far to count beats, so it sounds rough.`,
    notasBaten: (f1, f2, x) => `The notes, at ${f1} and ${f2}, beat ${T.f.veces(x)}.`,
    notasLento: (f1, f2, x) => `The notes, at ${f1} and ${f2}, give a beat ${T.f.cada(x)}.`,
    notasAspero: (f1, f2) => `The notes, at ${f1} and ${f2}, are too close to sound clean and too far apart for beats to be counted.`,

    caben: (n, oct, dist, sobra, una, unaOct) => `${una ? 'A single pure fifth' : n + ' pure fifths'} ${sobra ? una ? 'does not fit into' : 'do not fit into' : una ? 'falls short of' : 'fall short of'} ${unaOct ? 'an octave' : oct + ' octaves'}: ${dist} ${sobra ? 'left over' : 'missing'}.`,
    repartidos: (hueco, n, parte, menos) => `Shared out: ${hueco}\u00A0÷\u00A0${n}\u00A0=\u00A0${parte} ${menos ? 'less' : 'more'} in each fifth.`,
    pasos2: (n, v1, c1, v2, c2) => `The ${n} notes leave steps of two sizes: ${v1} of ${c1} and ${v2} of ${c2}.`,
    pasos3: (n, v1, c1, v2, c2, v3, c3) => `The ${n} notes leave steps of three sizes: ${v1} of ${c1}, ${v2} of ${c2} and ${v3} of ${c3}.`,

    iguales: (n, oct, hueco, parte, menos, unaOct) => `${n} equal fifths do ${menos ? 'fit into' : 'reach'} ${unaOct ? 'an octave' : oct + ' octaves'}: ${hueco}\u00A0÷\u00A0${n}\u00A0=\u00A0${parte} ${menos ? 'less' : 'more'} each.`,
    repartoCorto: (hueco, n, parte, menos) => `${hueco}\u00A0÷\u00A0${n}\u00A0=\u00A0${parte} ${menos ? 'less' : 'more'} in each fifth.`,
    partes: (n, paso) => `The octave in ${n} equal parts of ${paso}.`,
    parteQ: (m, dif, larga, uno) => `The closest fifth, ${m} ${uno ? 'step' : 'steps'}, is ${dif} ${larga ? 'wide' : 'narrow'}.`,
    parteT: (m, dif, larga, uno) => `The major third, ${m} ${uno ? 'step' : 'steps'}, ${dif} ${larga ? 'wide' : 'narrow'}.`,

    afPura: (a, b, dif) => `Eleven pure fifths; the fifth that closes the circle, ${a} to ${b}, ends up ${dif} narrow.`,
    afPuraCorta: (a, b, dif) => `Eleven pure fifths; the closing fifth, ${a} to ${b}, ${dif} narrow.`,
    afPuraMinima: dif => `Eleven pure fifths; the last, ${dif} narrow.`,
    afIgual: dif => `All twelve fifths alike: ${dif} narrow each. No wolf.`,
    afIgualCorta: dif => `All twelve fifths, ${dif} narrow. No wolf.`,
    afGeneral: (dif, largas, a, b, lobo, loboLargo) => `Eleven fifths ${dif} ${largas ? 'wide' : 'narrow'}; the fifth that closes the circle, ${a} to ${b}, comes out ${lobo} ${loboLargo ? 'wide' : 'narrow'}.`,
    afGeneralCorta: (dif, largas, a, b, lobo, loboLargo) => `Eleven fifths ${dif} ${largas ? 'wide' : 'narrow'}; the closing fifth, ${a} to ${b}, ${lobo} ${loboLargo ? 'wide' : 'narrow'}.`,
    afGeneralMinima: (dif, largas, lobo, loboLargo) => `Eleven fifths ${dif} ${largas ? 'wide' : 'narrow'}; the last, ${lobo} ${loboLargo ? 'wide' : 'narrow'}.`,
    desv: (dif, larga) => dif == null ? 'pure' : `${dif} ${larga ? 'wide' : 'narrow'}`,
    selNota: (nota, f) => `${nota} sounds, at ${f}.`,
    selQuinta: (a, b, desv) => `From ${a} to ${b}, the fifth is ${desv}.`,
    selTercera: (a, b, desv) => `From ${a} to ${b}, the major third is ${desv}.`,
    selAcorde: (nota, q, t) => `${nota} major: fifth ${q}; third ${t}.`,
    ritmo: (tipo, x) => tipo === 'quieto' ? 'no beating' : tipo === 'lento' ? `a beat ${T.f.cada(x)}` : tipo === 'bate' ? `beats ${T.f.veces(x)}` : 'rough',
    acordeBate: (q, t) => `The fifth: ${q}. The third: ${t}.`,

    /* what there is to hear, in plain words: next to the sound button and above the strip that draws the beating */
    seOye: (tipo, x) => tipo === 'quieto' ? 'The sound holds still: there is no pulse to hear.'
      : tipo === 'muylento' ? `You hear a very slow pulse, ${T.f.cada(x)}.`
      : tipo === 'lento' ? `You hear a slow pulse, ${T.f.unas(x)}.`
      : tipo === 'rapido' ? `You hear a fast pulse, ${T.f.unas(x)}.`
      : tipo === 'aspero' ? 'It sounds rough: the pulse is too fast to count.'
      : tipo === 'una' ? 'A single note sounds: with no other beside it, there is no pulse.'
      : 'Both notes sound, with hardly any pulse between them.',
    seOyeDebil: (seg, x) => `It sounds rough and pulses faintly, ${seg ? `once ${T.f.cada(x)}` : T.f.unas(x)}.`,
    seOyeCorto: (tipo, x) => tipo === 'quieto' ? 'There is no pulse to hear.' : tipo === 'muylento' ? `It pulses ${T.f.cada(x)}.`
      : tipo === 'lento' || tipo === 'rapido' ? `It pulses ${T.f.unas(x)}.` : tipo === 'aspero' ? 'It sounds rough.' : tipo === 'una' ? 'A single note sounds.' : 'There is hardly any pulse.',
    late: (tipo, x) => tipo === 'quieto' ? 'does not pulse' : tipo === 'lento' ? `pulses ${T.f.cada(x)}` : tipo === 'bate' ? `pulses ${T.f.veces(x)}` : 'sounds rough',
    lateCorto: (tipo, x) => tipo === 'quieto' ? 'no pulse' : tipo === 'lento' ? T.f.cada(x) : tipo === 'bate' ? `${x} a second` : 'rough',
    lateMinimo: (tipo, x) => tipo === 'lento' && x !== '1' ? `every ${x}\u00A0s` : T.f.lateCorto(tipo, x),
    seOyeAcorde: (q, t) => `The fifth ${q}; the third ${t}.`,
    seOyeAcordeCorto: (q, t) => `Fifth: ${q}. Third: ${t}.`,
    cvBate: (f1, f2, lento, x) => `${f1} + ${f2} · rises and falls ${lento ? `once ${T.f.cada(x)}` : T.f.veces(x)}`,
    cvBateCorto: (f1, f2, lento, x) => `${f1} + ${f2} · ${lento ? `once ${T.f.cada(x)}` : T.f.veces(x)}`,
  },

  solfa: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],

  intervalos: {
    'octava': 'octave',
    'quinta': 'fifth',
    'cuarta': 'fourth',
    'tercera': 'major third',
    'tercera-menor': 'minor third',
  },

  afinaciones: {
    'pitagorica': 'Pythagorean',
    'igual': 'equal',
    'mesotonico': 'meantone',
  },

  cert: {
    mat: ['Exact result', 'Proved or computed; it does not depend on any measurement.'],
    ref: ['Reference fact', 'Documented in primary sources or in studies that cite them.'],
    conv: ['Convention', 'A value fixed by a standard or by a theory; it could have been a different one.'],
    est: ['Estimate', 'An approximate value, which varies from person to person.'],
    deb: ['Under debate', 'Specialists have not reached agreement.'],
  },

  notas: {
    'coma': { n: 'The Pythagorean comma', d: 'Twelve pure fifths climb almost as far as seven octaves, but not quite: they overshoot by 23.46 cents, about a quarter of a semitone. The exact ratio is 531 441/524 288, a power of three over a power of two, which is why it can never equal unity: no chain of pure fifths ever closes.' },
    'cent': { n: 'The cent', d: 'The unit in which everything here is measured. An octave is 1 200 cents and a semitone on the piano, 100. Alexander Ellis used it in 1885 to compare the scales of peoples around the world, and it has been the common yardstick of anyone studying tunings ever since.' },
    'la': { n: 'A at 440', d: 'That A sounds at 440 Hz is a convention: it is set by the standard ISO 16, of 1975. Here the whole string in room 1 is that A an octave lower, at 220 Hz, and from it come the F of room 2 and the C of room 3.' },
    'pitagoras': { n: 'What is credited to Pythagoras', d: 'Tuning by pure fifths bears his name, yet Pythagoras left nothing in writing and what is told about him comes much later. The oldest Pythagorean text in which the ratios of the octave, the fifth and the fourth appear, 2:1, 3:2 and 4:3, is by Philolaus, born a hundred years after him, although the discovery is probably earlier.' },
    'mesotonico': { n: 'Meantone temperament', d: 'In 1523 Pietro Aaron published in Venice a way of tuning the keyboard that starts from a just major third and narrows the fifths; Francisco de Salinas described it precisely in Salamanca in 1577. In its best-known form, quarter-comma, each fifth is narrowed by 5.38 cents, a quarter of the amount by which four pure fifths overshoot a pure major third: that leaves 8 pure thirds, 11 equal fifths and a wolf.' },
    'igual': { n: 'The twelfth root of two', d: 'For the 12 fifths to be equal, each semitone has to multiply the frequency by the twelfth root of 2: 1.059463. Zhu Zaiyu, a prince of the Ming dynasty, worked it out in a treatise of 1584. Simon Stevin reached the same result between 1585 and 1608, in a manuscript that was not printed until 1884.' },
    'bach': { n: '“Well-tempered” is not “equal”', d: 'In 1722 Bach gave the title The Well-Tempered Clavier to a collection of preludes and fugues in all 24 keys. Playing in every key called for a keyboard tuned for the purpose. But “well-tempered” does not necessarily mean “equal”, and which tuning he had in mind is still argued over.' },
    'cincuenta-y-tres': { n: 'Fifty-three', d: 'A run of 53 pure fifths lands almost exactly on 31 octaves: it overshoots by 3.62 cents. Jing Fang noticed it in China in the first century BC, and Nicholas Mercator in the seventeenth. In 1872–1873 Robert Bosanquet had a harmonium built with the octave in 53 equal parts and 84 keys to the octave; it belongs to the collection of the Science Museum in London.' },
    'consonancia': { n: 'Why it sounds good', d: 'The question is not settled. Helmholtz explained it in 1863 by the beating between harmonics, and Plomp and Levelt refined that in 1965. A study from 2010 points instead to how closely the whole resembles the harmonics of a single note, and another from 2016 found a people in the Bolivian Amazon who like consonances and dissonances equally. In 2024, from 235 440 responses, another concluded that both things count, the beating and the resemblance; that it depends on the timbre; and that slow beating is even liked.' },
    'umbral': { n: 'Two cents can hardly be heard, but they can be counted', d: 'Played in succession, two notes have to differ by some 3 cents in the high range and by more than 10 in the low one before anyone notices they are not the same. It also depends on the loudness and the listener: some trained musicians notice less than 2. Played together, far less is enough: the beating gives away the 2 cents by which the tempered fifth falls short.' },
    'otras': { n: 'Twelve is not the only answer', d: 'Indian music theory counts 22 unequal śrutis to the octave; modern Arab theory, 24 quarter tones; Turkish theory measures intervals in commas, 53 to the octave. These are theories: in practice, each tradition tunes with more nuance than a number can hold.' },
  },

  pasos: {
    'octava': { n: 'Half the string', d: 'Two identical strings; a bridge is set right at the midpoint of the second. What is left vibrates twice as fast and sounds an octave higher. Every harmonic it has falls on a harmonic of the whole string, which is why the notes blend into a single sound.' },
    'quinta': { n: 'Two thirds: the fifth', d: 'With the bridge at 2/3, the short string vibrates 3 times for every 2 of the whole string: this is the pure fifth. Harmonic 3 of the whole string and harmonic 2 of the short string meet at 660 Hz, and 6 meets 4 at 1 320 Hz. Nothing clashes.' },
    'quinta-piano': { n: 'The fifth on a piano', d: 'On a piano the fifth measures 700 cents: 1.96 less than the pure fifth. The harmonics that used to meet now sit at 660 Hz and 659.3 Hz, and their sum slowly swells and fades: a beat every 1.3 seconds. Turn the sound on and wait for it.' },
    'tercera-piano': { n: 'The third on a piano', d: 'The pure major third is 5:4. On a piano it measures 400 cents, 13.69 more, and here there is no waiting: harmonic 5 of the whole string and harmonic 4 of the short string beat 8.7 times a second. That is the price of having 12 equal notes.' },
    'seno': { n: 'No harmonics, no clash', d: 'The same tempered fifth, but with a single harmonic per string. No pair of harmonics is left to clash, and the beating all but vanishes. The beating is not in the notes: it is in their harmonics.' },
    'cinco': { n: 'Stacking fifths', d: 'Now the notes are made out of pure fifths, dropping an octave whenever needed. After 5 fifths you have passed through the notes of the pentatonic scale and you land 90.2 cents from the start: far from closing.' },
    'siete': { n: 'The white keys', d: 'After 7 fifths you have passed through the notes of the white keys, separated by 5 steps of 203.9 cents and 2 of 90.2. You do not get home this time either: you land 113.7 cents above the start, on what will become a black key.' },
    'doce': { n: 'Twelve: almost', d: 'After 12 fifths the octave is cut into nearly equal steps, of 113.7 and 90.2 cents, and you land just 23.46 cents from the start. It almost closes, but not quite: that gap is the Pythagorean comma. If the start and the end sound together, they beat 2.4 times a second.' },
    'cincuenta-y-tres': { n: 'Carrying on', d: 'Adding fifths fixes nothing for a long while: up to 41, no chain gets closer than the chain of 12. With 53 the gap shrinks to 3.62 cents, a beat every 2.7 seconds, but that would take 53 keys to the octave.' },
    'igualar': { n: 'Sharing out the gap', d: 'The way out: force the circle shut. The octave is split into 12 identical steps of 100 cents and each fifth carries its share of the comma: it ends up 1.96 cents narrow, a beat every 1.7 seconds. In exchange, the major third comes out 13.69 cents wide.' },
    'treinta-y-una': { n: 'Other divisions', d: 'Twelve is not the only division that works. With 31 parts the major third lies 0.78 cents from pure, but the fifth gets worse: 5.18 cents narrow. With 53 both come out right. Twelve is the smallest that gives a nearly perfect fifth.' },
    'pitagorica': { n: 'Leaving the gap in a single place', d: 'Another, older way out: tune 11 pure fifths and let the fifth that closes the circle take the whole comma. From G♯ to E♭ it ends up 23.46 cents narrow and sounds rough: this is the wolf fifth.' },
    'mesotonico': { n: 'Saving the thirds', d: 'Keyboards of the sixteenth and seventeenth centuries chose to look after the thirds. Narrow each fifth by 5.38 cents and four fifths in a row, from C to E, give a pure major third; the thirds of seven other major chords come out pure with it. This is meantone temperament.' },
    'lobo': { n: 'What it costs', d: 'What those chords gain, the others pay for. In G♯ major the fifth is the wolf, 35.7 cents wide, and the third overshoots by 41.1. In this tuning there are chords best left unplayed.' },
    'igual': { n: 'All alike', d: 'Equal temperament shares the comma out among the 12 fifths: 1.96 cents each. There is no wolf and every key sounds the same: just as good, and with the same third 13.69 cents wide, which on this C beats 10 times a second. It is the compromise that pianos and guitars are tuned to today.' },
  },
};
