/* Textos de las notas en inglés: adaptación del original, notas-textos.es.js. Mismas claves y mismas cifras, no las
   mismas palabras. Ortografía británica. La estructura está descrita en el original. */
const T = {
  lang: 'en',

  ui: {
    'seccion': 'Notes',
    'indice.titulo': 'Notes',
    'indice.descripcion': 'Short pieces that grow out of the exhibits: one question, its answer with the figures in plain sight, and a link to check it for yourself.',
    'indice.entrada': 'Each note answers one question and ends inside an exhibit, where you can check it.',
    'inicio': 'Home',
    'nota.de': n => `From the exhibit [“${n}”](#)`,
    'cta.titulo': 'Check it yourself',
    'cta.abrir': n => `Open “${n}”`,
    'cta.soloEs': 'The exhibit is in Spanish for now.',
    'cifras.titulo': 'The figures in this note',
    'fuentes.titulo': 'Sources',
    'todas': 'All notes',
    'pie': 'Code under the MIT licence and content under CC BY-SA 4.0. The sources are in the [repository](https://github.com/adelrvsrz-code/laboratorio-digital).',
    'fecha': (d, m, a) => `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${a}`,
    'portada.titulo': 'Notes',
    'portada.todas': 'All notes',
    'expo.leer': 'A longer read:',
    'feed.titulo': n => `${n}: notes`,
    'feed.enlace': 'Follow the notes (Atom)',
  },

  expos: {
    'escalas': 'Orders of magnitude',
    'luna': 'La misma Luna',
    'espectro': 'El espectro',
    'ondas': 'A sum of waves',
    'doce': 'Why twelve notes',
  },

  cert: {
    mat: 'Exact result',
    ref: 'Reference fact',
    conv: 'Convention',
    est: 'Estimate',
    deb: 'Under debate',
  },

  notas: {
    'piano': {
      titulo: 'Why a piano is never perfectly in tune',
      descripcion: c => `Twelve pure fifths do not fit into seven octaves: they overshoot by ${c.coma}. A freshly tuned piano spreads that excess over all its fifths, and you can hear it.`,
      entrada: () => 'On a freshly tuned piano every fifth is slightly narrow and every major third is distinctly wide. Nobody slipped up: it is the price of having twelve keys to the octave.',
      cuerpo: c => [
        ['h', 'The sum that never comes out'],
        ['p', 'The intervals everything is measured against are simple ratios between frequencies. Twice the frequency is the octave, 2:1, and one and a half times is the fifth, 3:2. Tuned like that they are called pure, and the ear knows them because the sound holds still: it does not beat.'],
        ['p', `The trouble starts when they are chained. Climb by pure fifths and after 12 of them you land almost on the note you started from, 7 octaves higher. Almost. In cents, the tuner's unit, with 1 200 to the octave and 100 to each semitone of the piano, 12 pure fifths come to ${c.quintas} and 7 octaves to ${c.octavas}. That leaves ${c.coma} over, close to a quarter of a semitone. The excess has a name: the Pythagorean comma.`],
        ['p', `It is not a rounding error that more careful tuning would remove. A fifth multiplies the frequency by 3/2 and an octave by 2. For a stack of fifths to match a stack of octaves, a power of 3 would have to equal a power of 2, and that never happens: the first is odd and the second even. The pair that nearly match here are ${c.tres} and ${c.dos}.`],
        ['fig', 'circulo'],
        ['h', 'Where the excess is hidden'],
        ['p', 'A keyboard has 12 keys to the octave and with them the circle has to close, so the comma must be taken out somewhere. Each way of doing it is a tuning.'],
        ['p', `The oldest of the three described here keeps 11 fifths pure and loads the whole comma onto the one that closes the circle. That fifth ends up ${c.coma} narrow and sounds so rough that it is known as the [wolf fifth](#lobo).`],
        ['p', `Keyboards of the sixteenth and seventeenth centuries chose to look after the thirds instead. In meantone temperament each fifth is narrowed by ${c.meso}, which leaves 8 major thirds pure. The wolf gets worse in return, ${c.loboMeso} wide, and there are [chords best left unplayed](#mesotonico).`],
        ['p', `Today's piano takes the third way out, equal temperament: share the comma evenly among the 12 fifths. Each one ends up ${c.igual} narrow and every semitone multiplies the frequency by the same amount, the twelfth root of 2, which is ${c.raiz}. There is no wolf and every key sounds the same.`],
        ['fig', 'reparto'],
        ['h', 'What it costs'],
        ['p', `The same means equally good and equally bad. The fifth barely shows it: at middle C, the fifth from C to G beats once every ${c.batQuinta} seconds, slowly. The major third does show it. The pure one measures ${c.pura} cents and the piano's 400: it comes out ${c.tercera} wide, and from C to E it beats about ${c.batTercera} times a second. It is a fast shimmer we are so used to that it passes for the normal sound of a chord.`],
        ['p', 'The beats in this note are those of ideal strings, with exact harmonics. The strings of a real piano are stiff, their harmonics come out slightly sharp and the tuner compensates by stretching the octaves a little. That changes the beats of each instrument, not the sum: the comma still has to be shared out.'],
        ['p', 'Reading about it is not enough. In the exhibit you can [stack the fifths](#quintas) until the gap shows, tune the keyboard all three ways and hear how the same chord beats in each.'],
      ],
      figs: {
        'circulo': {
          alt: c => `A circle standing for the octave, with 12 pure fifths marked one after another. The line joining them does not return to the starting point: it ends ${c.coma} beyond it.`,
          pie: () => 'Twelve pure fifths, folded into a single octave, which is one full turn. The numbers give the order in which each note is reached.',
          r: c => ({ inicio: 'start', fin: 'after 12 fifths', hueco: `${c.coma} over` }),
        },
        'reparto': {
          alt: c => `Three rows of 12 bars, one per tuning. In Pythagorean tuning, 11 pure fifths and one ${c.coma} narrow. In meantone, 11 fifths ${c.meso} narrow and one ${c.loboMeso} wide. In equal temperament, 12 fifths ${c.igual} narrow.`,
          pie: () => 'How far each of the 12 fifths of the circle lies from pure, in cents and on the same scale in all three rows. Downwards, narrow; upwards, wide. The last bar is the fifth that closes the circle.',
          r: () => ({ pitagorica: 'Pythagorean', mesotonico: 'Meantone', igual: 'Equal', pura: 'pure' }),
        },
      },
      boton: 'The keyboard, in equal temperament and with the sound one tap away.',
      cifras: c => [
        [c.coma, `The Pythagorean comma: by how much 12 pure fifths overshoot 7 octaves. Its exact ratio is ${c.tres}/${c.dos}.`, 'mat'],
        [c.igual, `How much each fifth is narrowed in equal temperament, the comma divided by 12. This is where the twelfth root of 2, ${c.raiz}, comes from.`, 'mat'],
        [c.tercera, `By how much the piano's major third, of 400 cents, exceeds the pure one, of ${c.pura}.`, 'mat'],
        [`${c.meso} and ${c.loboMeso}`, 'Quarter-comma meantone, in its textbook form: how much each of its 11 fifths is narrowed and by how much the remaining one is wide. It leaves 8 major thirds pure.', 'mat'],
        [`${c.batQuinta} s and ${c.batTercera} a second`, `Beats of the fifth and of the major third above middle C, at ${c.doHz} Hz. Exact for ideal strings; on a real piano they vary from one instrument to the next.`, 'est'],
        ['440 Hz', 'The A that this C is derived from. It is set by the ISO 16 standard, of 1975: it could have been another.', 'conv'],
        ['16th–17th c.', 'The centuries of meantone temperament on keyboards. Pietro Aaron published a tuning of that kind in 1523 and Francisco de Salinas gave a precise description of the quarter-comma one in 1577.', 'ref'],
      ],
      fuentes: [
        'The intervals, the commas and the beats are our own calculation, made with the same functions the exhibit uses. The laboratory\'s checks repeat the comma with exact integers.',
        'Pietro Aaron, _Thoscanello de la musica_ (Venice, 1523), book II, chapter 41; Francisco de Salinas, _De musica libri septem_ (Salamanca, 1577). Consulted through secondary sources: M. Lindley, “An historical survey of meantone temperaments to 1620”; Encyclopaedia Britannica, “Tuning and temperament”; Wikipedia, “Quarter-comma meantone”.',
        'ISO 16:1975, _Acoustics — Standard tuning frequency (Standard musical pitch)_.',
        'On the stretched octaves of a real piano: Jaatinen and Pätynen, _Journal of the Acoustical Society of America_ (2022).',
      ],
    },
  },
};
