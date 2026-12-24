/* Texts of “The tree that doesn’t fit” in British English. An adaptation of the Spanish original
   (abuelos-textos.es.js): same keys and same figures, not the same words; abuelos-check.js checks it.
     ui         fixed texts: those of the template (t:key markers) and those abuelos-app.js asks for
     f          phrases with data inside; they are functions because word order changes with the language.
                Figures arrive already written in the format of the language (base-fmt.js)
     gen        what the ancestors of the first generations are called
     mundo      each set of assumptions of the model of the world
     real       the people in the real tree: n (name) and c (short: the label of their box)
     cert       levels of certainty: [name, what it means]
     notas      “off screen”: n (title) and d (own text)
     pasos      stops of the guided tour: n (title) and d (text)
   Thousands in hand-typed figures are typed with a normal space; the base converts it on loading.
   Mind numbers written as words: the check counts them as figures (“two”, “ten”, “a thousand”). */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'The tree that doesn’t fit',
    'descripcion': 'Each generation doubles the places in your family tree, and by about generation 29 there are more of them than there were people in the world. A line that runs off the chart, the tree of a king with 62 places for 32 people, a simulated village where everyone ends up related, and the ancestors who left you no DNA at all.',
    'subtitulo': 'Two parents, four grandparents, eight great-grandparents… Keep doubling and, a few centuries back, your tree has more places than there were people in the world. Where the count breaks down, and what happens then.',
    'pista': 'Drag to move from one generation to the next. Zoom out with the wheel or with two fingers.',
    'escena': 'The drawing of the room. In the first, a line with the places in your tree, which double with each generation, over a band with the population of the world at each date. In the second, the tree of a king, box by box, or a simulated village with a row for each generation. In the third, a grid with the ancestors of a generation, lit up if they left you DNA, and your chromosomes painted in pieces. Everything can also be worked with the controls and the arrow keys, and whatever is chosen can be read in the footer.',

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
    'fuera.boton': 'Notes: beyond the screen',
    'fuera.corto': 'Notes',
    'fuera.tip': 'Beyond the screen (i)',
    'fuera.titulo': 'Beyond the screen',
    'fuera.texto': 'Where each figure comes from, what is an exact count and what is a model, and what has been left out.',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'salas': 'Rooms',
    'sala.cuenta': 'The count',
    'sala.pueblo': 'The village',
    'sala.herencia': 'The inheritance',

    'generacion': 'Generation',
    'generacion.lejos': 'further back',
    'generacion.cerca': 'your parents',
    'anos': 'Each generation',
    'nace': 'Born in',
    'vista': 'How much is shown',
    'vista.cerca': 'Near',
    'vista.lejos': 'Far',
    'modo': 'What to look at',
    'modo.real': 'A real tree',
    'modo.pueblo': 'A simulated village',
    'modo.real.corto': 'Real tree',
    'modo.pueblo.corto': 'Village',
    'tam': 'Villagers',
    'alcance': 'They pair up within',
    'alc.todo': 'the village',
    'alc.barrio': 'the neighbourhood',
    'alc.calle': 'the street',
    'tirada': 'Another draw',
    'quitar': 'Deselect',
    'cero': 'Start again',
    'ver.tiempo': 'That date, in “How long ago”',
    'ver.tiempo.corto': 'In “How long ago”',
    'ver.primos': 'Carry on in “We are all cousins”',

    'cv.banda': 'world population',
    'cv.puestos': 'places in your tree',
    'cv.cruce': 'it stops fitting here',
    'cv.escala': 'logarithmic scale: ×10 at each line,',
    'cv.recta': 'so doubling looks straight',
    'cv.tu': 'you',
    'cv.hoy': 'now',
    'cv.comun': 'most recent common ancestor of everyone alive',
    'cv.iguales': 'before this, each person is an ancestor of all or of none',
    'cv.comun.corto': 'last common ancestor',
    'cv.iguales.corto': 'of all or of none',
    'cv.T': 'the first ancestor of everyone',
    'cv.U': 'each person, of all or of none',
    'cv.repite': 'someone appears again',
    'cv.veces': 'times they appear:',
    'cv.primero': 'the first shared ancestor',
    'cv.mismos': 'the same ancestors',
    'cv.padre': 'your father’s family',
    'cv.padre.corto': 'father',
    'cv.madre': 'your mother’s family',
    'cv.madre.corto': 'mother',
    'cv.cromosomas': 'your 22 pairs of chromosomes: each shade, an ancestor',
    'cv.cromosomas.corto': 'your chromosomes',
    'lado.p': 'father',
    'lado.m': 'mother',

    'v.justo': 'They fit, but only just.',
    'v.duda': 'It depends on the estimate: with the lowest, they no longer fit.',
    'v.nocaben': 'They no longer fit, even with the highest estimate.',
    'v.caben.corto': 'They fit.',
    'v.duda.corto': 'It depends on the estimate.',
    'v.nocaben.corto': 'They do not fit.',
    'v.nacidos': 'That is more places than people ever born.',
    'lec.mundo': 'The violet bars are the dates from the 2004 model: the solid dot, the most recent common ancestor of everyone alive; the hollow dot, the moment from which each person is an ancestor of all or of none.',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.cuenta': 'Room 1. The line is the places in your tree: 2 parents, 4 grandparents, and twice as many with each generation. The band is the population of the world at each date, between the lowest estimate and the highest. While the line has not reached the band, the places fit; once it crosses it, there are not enough people to fill them, and that leaves a single way out: the same person fills many of them. The dashed line is everyone who has ever been born. The scale of quantities is logarithmic: each line is 10 times the one before, which is why doubling with each generation looks like a straight line. The generation control runs like the drawing, from the oldest to today.',
    'ayuda.pueblo': 'Room 2. A real tree, that of Charles II of Spain, with a box for each place: whoever fills several is coloured, more brightly the more they fill. And a simulated village, with a row for each generation: tap someone from today and their ancestors light up; with nobody chosen, each person glows according to how many of today’s people they are an ancestor of.',
    'ayuda.herencia': 'Room 3. A box for each ancestor of the chosen generation, lit up if they left you a piece of DNA in this draw, and your chromosomes painted in pieces, a shade for each ancestor. Each draw is a possible share-out, not yours.',
    'ayuda.arrastrar': 'Drag',
    'ayuda.arrastrar.que': 'Change generation; in the village, change person',
    'ayuda.tocar': 'Tap',
    'ayuda.tocar.que': 'Choose a generation, a place, a person or an ancestor',
    'ayuda.rueda': 'Wheel or two fingers',
    'ayuda.rueda.que': 'In room 1, show more or fewer years',
    'ayuda.vistas': 'The count; the village; the inheritance',
    'ayuda.lados': 'Another generation; in room 2, the next place or person along',
    'ayuda.vertical': 'In room 1, zoom in and out; in the real tree, go to the parents or to the child; in the village, switch from one chosen person to the other; in room 3, step through the ancestors who left DNA',
    'ayuda.m': 'In room 1, look near or far; in room 2, switch between the real tree and the village',
    'ayuda.t': 'Another draw of the village or of the inheritance',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour; deselect what is chosen',
    'ayuda.rigor': 'What is certain and what is not. The places are an exact count. Ancient population is an estimate with a wide margin, which is why it is a band. The tree of Charles II is on record in documents. The village and the inheritance are models: they show how the mechanism works, they do not predict your case. “Beyond the screen” says where each thing comes from.',
    'ayuda.encuesta': 'The village and the inheritance are draws, and each one comes out different. Polls are no different:',
    'ayuda.encuesta.ver': 'How far off a poll can be',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    anos: n => `${n} years`,
    ano: (n, antes) => antes ? `${n} BC` : `AD ${n}`,
    hacia: (n, antes) => antes ? `around ${n} BC` : `around the year ${n}`,
    entre: (a, b) => `between ${a} and ${b}`,
    unos: a => `about ${a}`,
    /* de: whether the figure ends in a scale word; Spanish needs it («268 millones de personas»), English does not */
    personas: (c, de) => `${c} people`,
    puestos: (c, de) => `${c} places`,
    porPuesto: (c, de) => `${c} people for each place`,
    porPersona: (c, de) => `${c} places for each person`,
    caben: s => `They fit with room to spare: there are ${s}.`,
    noCaben: s => `They do not fit: there are ${s}.`,
    /* The readings: { a: the way in, t: the headline, d: the detail }. Each part goes from longest to shortest: the longest
       one that fits whole is shown. The first three, one after another, are the sentence heard by anyone who cannot see
       the drawing. */
    lecCuenta: (g, quien, cuando, puestos, gente, juicio, corto, nacidos, mundo) => {
      const d = `The world held ${gente}. ${juicio}`, n = nacidos ? ' ' + nacidos : '', m = mundo ? ' ' + mundo : '';
      return {
        a: [`Generation ${g}${quien ? ', ' + quien : ''}, ${cuando}:`, `Generation ${g}, ${cuando}:`, `Generation ${g}:`],
        t: [`${puestos} in your tree.`, `${puestos}.`],
        d: [d + n + m, ...(m ? [d + m] : []), d + n, d, `In the world, ${gente}. ${corto}`, `${gente[0].toUpperCase() + gente.slice(1)} alive. ${corto}`, corto],
      };
    },
    cvGen: (g, cuando) => `generation ${g} · ${cuando}`,
    cvGenCorto: (g, cuando) => `${g} · ${cuando}`,
    cvNacidos: c => `people ever born: ${c}`,
    cvNacidosCorto: c => `ever born: ${c}`,
    fila: (g, p, q) => `generation ${g}: ${p} places, ${q} people`,
    filaCorta: (g, p, q) => `${g}: ${p} places, ${q} people`,
    vida: (n, a, b) => `${n} (${a}–${b})`,
    lecReal: (nombre, corto, puestos, personas, g, pg, qg) => ({
      a: [`The tree of ${nombre}, up to generation ${g}:`, `The tree of ${corto}, up to generation ${g}:`, `${corto}, up to generation ${g}:`],
      t: [`${puestos} places for ${personas} people.`],
      d: [`In generation ${g} alone, ${pg} places for ${qg} people. Tap a box.`, `In generation ${g} alone, ${pg} places for ${qg} people.`, `In generation ${g}, ${pg} for ${qg}.`],
    }),
    lecPersona: (nombre, corto, veces, total, raiz) => ({
      a: [`${nombre} fills`, `${corto} fills`],
      t: [`${veces} of the ${total} places.`],
      d: veces > 1 ? [`This person can be reached from ${raiz} along ${veces} paths.`, `Reached from ${raiz} along ${veces} paths.`] : [''],
    }),
    lecRaiz: (nombre, corto) => ({ a: ['The tree starts here:'], t: [`${nombre}.`, `${corto}.`], d: ['Each row is a generation further back.'] }),
    /* t and u: the generation of the first ancestor of everyone and that of “all or none”; null if it is not reached */
    lecPueblo: (n, t, u, todos, nadie, gens) => ({
      a: [`A village of ${n} people per generation.`, `A village of ${n} people.`],
      t: t ? [`Ancestor of everyone: generation ${t}.`, `Ancestor of all: generation ${t}.`] : ['No ancestor of everyone.'],
      d: !t ? [`In ${gens} generations nobody appears who is an ancestor of everyone alive today.`, `None appears in ${gens} generations.`]
        : !u ? [`The first to be an ancestor of everyone alive today. In ${gens} generations it has not yet come to each person being an ancestor of all or of none.`, `In ${gens} generations it has not yet come to each person being an ancestor of all or of none.`, 'The first to be an ancestor of everyone alive today.']
          : [`The first to be an ancestor of everyone alive today. From generation ${u} on, each person is an ancestor of all (${todos} people) or of none (${nadie}).`, `From generation ${u} on, each person is an ancestor of all (${todos} people) or of none (${nadie}).`, `From ${u} on, each person, of all (${todos}) or of none (${nadie}).`, `From ${u} on, of all (${todos}) or of none (${nadie}).`],
    }),
    lecUno: (i, n, r, cuantos, puestos, u, todos, gens) => ({
      a: r ? [`Villager ${i} of ${n}. Their tree stops doubling in generation ${r}:`, `Villager ${i}. It stops doubling in generation ${r}:`, `Villager ${i}, generation ${r}:`] : [`Villager ${i} of ${n}.`],
      t: [r ? `${cuantos} people for ${puestos} places.` : 'Their tree never stops doubling.'],
      d: u ? [`By generation ${u} their ancestors are everyone’s ancestors: ${todos} people.`, `By ${u} they are everyone’s: ${todos} people.`] : [`In ${gens} generations their ancestors never become everyone’s.`, `In ${gens} they never become everyone’s.`],
    }),
    lecDos: (i, j, primero, iguales, gens) => ({
      a: [`Villagers ${i} and ${j}.`],
      t: [primero ? `Shared ancestor: generation ${primero}.` : 'No shared ancestor.'],
      d: !primero ? [`In ${gens} generations they never come to share one.`]
        : iguales ? [`The first one they share. From generation ${iguales} on, their ancestors are exactly the same.`, `From generation ${iguales} on, their ancestors are exactly the same.`, `From ${iguales} on, they are the same.`] : ['The first one they share.'],
    }),
    lecHerencia: (k, quien, n, con, sin, media, max) => ({
      a: [`${quien ? `Generation ${k}, ${quien}` : `Ancestors of generation ${k}`}, in this draw:`, `Generation ${k}, in this draw:`, 'In this draw:'],
      t: [`${con} of ${n} left you DNA.`],
      d: [`${sin} left you no piece at all; the biggest share, ${max}. On average, in this model, ${media} leave you some.`, `${sin} left you none. On average, in this model, ${media} leave you some.`, `On average, in this model, ${media} do.`],
    }),
    lecHerenciaTodos: (k, quien, n, min, max) => ({
      a: [`${quien ? `Generation ${k}, ${quien}` : `Ancestors of generation ${k}`}, in this draw:`, `Generation ${k}, in this draw:`, 'In this draw:'],
      t: [`All ${n} left you DNA.`],
      d: [`But not in equal shares: between ${min} and ${max}.`, `Between ${min} and ${max}.`],
    }),
    lecHerenciaIgual: (k, quien, n, cada) => ({
      a: [`Generation ${k}${quien ? ', ' + quien : ''}: ${n} ancestors.`, `Generation ${k}: ${n} ancestors.`],
      t: [`Each left you ${cada} of your DNA.`, `Each, ${cada} of your DNA.`],
      d: [''],
    }),
    lecAnt: (lado, trozos, parte) => {
      const t = trozos === 1 ? '1 piece of DNA' : `${trozos} pieces of DNA`;
      return { a: [`This person, an ancestor on your ${lado}’s side, left you`, `This person, on your ${lado}’s side, left you`, `On your ${lado}’s side, they left you`], t: [`${t}: ${parte} of the total.`, `${t}: ${parte}.`], d: [''] };
    },
    lecAntNada: lado => ({ a: [`This person, an ancestor on your ${lado}’s side:`, `This person, on your ${lado}’s side:`, `On your ${lado}’s side:`], t: ['No piece of DNA in this draw.', 'No piece in this draw.'], d: ['They are in your tree, but not in your genome.'] }),
  },

  gen: { 1: 'your parents', 2: 'your grandparents', 3: 'your great-grandparents', 4: 'your great-great-grandparents' },

  mundo: { poca: 'with little migration', mas: 'with more migration' },

  real: {
    carlos2: { n: 'Charles II of Spain', c: 'Charles II' },
    felipe4: { n: 'Philip IV of Spain', c: 'Philip IV' },
    mariana: { n: 'Mariana of Austria', c: 'Mariana' },
    felipe3: { n: 'Philip III of Spain', c: 'Philip III' },
    margarita: { n: 'Margaret of Austria, Queen of Spain', c: 'Margaret' },
    fernando3: { n: 'Emperor Ferdinand III', c: 'Ferdinand III' },
    mariaana: { n: 'Maria Anna of Spain', c: 'Maria Anna' },
    felipe2: { n: 'Philip II of Spain', c: 'Philip II' },
    ana1549: { n: 'Anna of Austria, Queen of Spain', c: 'Anna, queen' },
    carlosestiria: { n: 'Charles II of Styria', c: 'Charles of Styria' },
    mariabav1551: { n: 'Maria Anna of Bavaria, archduchess', c: 'M. Anna of Bavaria' },
    fernando2: { n: 'Emperor Ferdinand II', c: 'Ferdinand II' },
    mariabav1574: { n: 'Maria Anna of Bavaria, her niece', c: 'M. Anna, niece' },
    carlos5: { n: 'Emperor Charles V', c: 'Charles V' },
    isabel: { n: 'Isabella of Portugal', c: 'Isabella' },
    maximiliano2: { n: 'Emperor Maximilian II', c: 'Maximilian II' },
    maria: { n: 'Maria of Austria, empress', c: 'Maria' },
    fernando1: { n: 'Emperor Ferdinand I', c: 'Ferdinand I' },
    anabohemia: { n: 'Anna of Bohemia and Hungary', c: 'Anna of Bohemia' },
    alberto5: { n: 'Albert V of Bavaria', c: 'Albert V' },
    ana1528: { n: 'Anna of Austria, Duchess of Bavaria', c: 'Anna, duchess' },
    guillermo5: { n: 'William V of Bavaria', c: 'William V' },
    renata: { n: 'Renata of Lorraine', c: 'Renata' },
    felipe1: { n: 'Philip the Handsome', c: 'Philip I' },
    juana: { n: 'Joanna of Castile', c: 'Joanna I' },
    manuel1: { n: 'Manuel I of Portugal', c: 'Manuel I' },
    mariaaragon: { n: 'Maria of Aragon', c: 'Maria of Aragon' },
    vladislao2: { n: 'Vladislaus II of Bohemia and Hungary', c: 'Vladislaus II' },
    anafoix: { n: 'Anne of Foix-Candale', c: 'Anne of Foix' },
    guillermo4: { n: 'William IV of Bavaria', c: 'William IV' },
    mariajacoba: { n: 'Maria Jakobaea of Baden', c: 'Maria Jakobaea' },
    francisco1: { n: 'Francis I of Lorraine', c: 'Francis I' },
    cristina: { n: 'Christina of Denmark', c: 'Christina' },
  },

  cert: {
    mat: ['Exact count', 'It comes out of a calculation: it has no margin.'],
    doc: ['Documented', 'It is on record in documents of the time; it is not an estimate.'],
    med: ['Measurement', 'A published result, with its margin.'],
    est: ['Estimate', 'An approximate figure, with a wide margin.'],
    mod: ['Model', 'What a model gives: it is only as good as its assumptions.'],
  },

  notas: {
    'colapso': { n: 'Why the tree has to fold', d: 'The places are an exact count: 2 to the power of the generation number. At generation 29 there are 536 870 912, more than there were people in the world; at generation 40, more than 1 trillion. Since no place can stay empty (everybody has a father and a mother), there is a single way out: the same person fills many of them. Your ancestors married distant relatives without knowing it, and each time that happens a piece of the tree turns up again. Genealogists call it pedigree collapse. No kings are needed: it is enough for a village couple to share a great-great-grandparent.' },
    'poblacion': { n: 'The band is an estimate', d: 'The population in room 1 is the historical table of the United States Census Bureau, which gathers the estimates of several authors and gives, for each date, the lowest and the highest. They are not measurements: for the year 1 they range from 170 to 400 million, and for 1100, from 301 to 320 million. Between one date in the table and the next, the band assumes steady growth. From 1955 the figure is that of the United Nations, in its 2024 revision, and by then there is just the one. The band counts everyone alive, children and those who had no children included: those who could fill a place in your tree were fewer.' },
    'nacidos': { n: 'How many people have been born', d: 'The dashed line in room 1 marks how many people have ever been born: about 117 billion, according to the estimate by Kaneda and Haub for the Population Reference Bureau (2022), which counts from 190 000 BC. Its own authors call it “semi-scientific”, because for nearly all that time there are no censuses. Even so it works as a ceiling: from generation 37 on, your tree has more places than there have ever been people.' },
    'generacion': { n: 'How long a generation lasts', d: 'In room 1 each generation lasts 30 years, and the control lets you set it between 25 and 35. It is the average age of parents when a child is born, and it is not the same along the mothers’ branch as along the fathers’. In the genealogies of Saguenay, in Quebec, it comes out at 31.7 years: 28.9 through mothers and 34.5 through fathers. In Iceland, between 28.12 and 28.72 years from mother to daughter and between 31.13 and 31.93 from father to son. A 2023 study, working from mutations, gives an average of 26.9 years over the last 250 000, with a margin of 3.4; other researchers dispute the method. Changing it moves the dates, not the result: with any value of the control, the first generation that no longer fits is generation 29.' },
    'carlos': { n: 'The tree of Charles II', d: 'The real tree in room 2 is that of Charles II of Spain (1661–1700), the last Habsburg king of Spain. Up to generation 5 it has 62 places, filled by 32 people; in generation 5, where anyone would expect 32 different ancestors, he had 18. His parents were uncle and niece. Parents and dates are those in Wikidata, checked against the English Wikipedia, whose chart of his ancestors cites, for the parents of 20 of the 23 people shown here with theirs, German and Austrian biographical dictionaries and the 1911 Encyclopædia Britannica.' },
    'modelo': { n: 'The village is a model', d: 'The village in room 2 is the model of Joseph Chang (1999), here with men and women: people whose number does not change and who choose a partner at random. Theory says that, in a large village of n people, the first common ancestor of everyone appears around generation log₂ n, and that around generation 1.77 · log₂ n each person is an ancestor of all or of none; 20% are ancestors of none. In a village of 100, and with two sexes, it takes a little longer: on average, 7 and 14 generations over 200 draws of this exhibit. No real village is like that, which is what the “They pair up within” control is for: if everyone looks close to home it takes longer, but it gets there all the same.' },
    'mundo': { n: 'The dates from the model of the world', d: 'When you zoom out, room 1 shows four dates from a model of the whole world: that of Rohde, Olson and Chang (Nature, 2004), which simulates the population of the planet with its continents, its countries and its migrations. With little migration, the most recent common ancestor of everyone alive comes out around 1415 BC, and around 5353 BC each person is an ancestor of everyone alive today or of nobody. With more migration, the dates are AD 55 and 2158 BC. The authors warn that the date of the common ancestor cannot be pinned down, and their simulated world never exceeds 55 million inhabitants. An isolated population pushes the other date further back: if Tasmania was cut off between 9 000 and 12 000 years ago, the moment when each person is an ancestor of everyone or of nobody comes before that. The common ancestor is not “mitochondrial Eve”: she is one only along the line of mothers, and she is far, far older.' },
    'europa': { n: 'It shows in the DNA', d: 'That this is not just arithmetic shows in genomes. Ralph and Coop (2013) compared those of 2 257 Europeans and found shared pieces of DNA, inherited from the same ancestors, between people at opposite ends of the continent. From that they estimate that any two Europeans, however far apart they live, share millions of places in the tree over the last 1 000 years, filled by at least thousands of different people.' },
    'adn': { n: 'The inheritance is another model', d: 'In room 3, each ancestor passes half of their DNA on to a child, but not just any half: in each chromosome they shuffle the two copies they received, with a few cuts. Here the cuts fall at random, with the lengths of the genetic map of Bhérer, Campbell and Auton (2017): about 26 on average in a man’s autosomes and about 41 in a woman’s. With that, of the 1 024 ancestors of generation 10, on average 436 leave you a piece; the approximate count by Graham Coop (2013), with round numbers, gives 475. What is left out: real cuts get in each other’s way and do not fall in the same places in men and in women, and the sex chromosomes and the DNA of the mitochondria are missing. Each draw is a possible share-out, not yours.' },
    'faltan': { n: 'What has been left out', d: 'Ceilings by region: your ancestors of 1 000 years ago were not spread over the whole planet, so your tree stopped fitting well before room 1 says, since it compares it with the whole world. How much earlier depends on where they lived, and there is no reliable table to draw. Also left out are inbreeding and its effects, which is another story; the trees of ordinary people, which are rarely well documented beyond a few generations; and the lineages along a single branch, that of mothers and that of fathers, which have dates of their own.' },
  },

  pasos: {
    'doble': { n: 'Twice as many each generation', d: 'You have 2 parents, 4 grandparents and 8 great-grandparents. Each dot on the line is a generation, and with each of them the places in your tree double. Here you are born in the year 2000 and each generation lies 30 years further back. It seems to climb slowly, but look at the axis of quantities: each figure is a thousand times the previous.' },
    'cruce': { n: 'The crossing', d: 'The band is the population of the world, between the lowest estimate and the highest. At generation 28, around the year 1160, your tree has 268 million places and still fits. At generation 29, around the year 1130, it has 537 million, and the world held between 320 and 350 million people. There the line crosses the band: your tree no longer fits on the planet.' },
    'billon': { n: 'A trillion places', d: 'Keep doubling. At generation 37, around the year 890, there are more places in your tree than people who have ever been born: about 117 billion. At generation 40, around the year 800, the places pass 1 trillion, and the world held about 220 million people. Nobody is missing: they are the same people, filling many places at once.' },
    'rey': { n: 'A tree that folds', d: 'This is not a model. Charles II of Spain had, like everybody, 62 places in his tree up to generation 5. But 32 people fill them: the Habsburgs married cousins, and uncles married nieces. Each box is a place, and the coloured boxes belong to someone who appears more than once. In generation 5 there are 32 places and 18 people.' },
    'repite': { n: 'The same person, 5 times', d: 'Emperor Ferdinand I, brother of Charles V, fills 5 of the 62 places: 1 in generation 4 and 4 in generation 5. He can be reached from Charles II along 5 paths. With kings it shows because their trees are written down; in a small village it happened too, only nobody wrote it down.' },
    'vecina': { n: 'A village of 100', d: 'Now for a model: a closed village of 100 people per generation, who choose a partner at random. Each row is a generation, and today’s is labelled. Follow villager 37: they have 2 parents, 4 grandparents and 8 great-grandparents, but by generation 4 they find only 13 people for their 16 places. Their tree folds straight away: there are not that many people.' },
    'dos': { n: 'Any two villagers', d: 'Choose another person, villager 80. In blue, the ancestors of the first; in pink, those of the other; in white, the ancestors they share. The first appears in generation 5: they are distant cousins. And from generation 14 on there is neither blue nor pink left: their ancestors are exactly the same.' },
    'todos': { n: 'Of everyone or of nobody', d: 'Clear the selection and look at the whole village: each person glows according to how many of today’s people they are an ancestor of. In generation 7 the first person who is an ancestor of everyone appears. And by generation 14 there are no half measures: 80 people are ancestors of everyone alive today and 20 are ancestors of nobody, because their line died out. Another draw changes the detail, not the result.' },
    'calle': { n: 'If nobody goes far', d: 'Until now everyone looked for a partner across the whole village. Here, only close to home: at most 5 doors away from their own. Lineages spread slowly, from door to door, but the ending is the same: the first ancestor of everyone appears in generation 18 instead of generation 7, and from generation 26 on each person is an ancestor of all or of none. Distance delays kinship; it does not prevent it.' },
    'mundo': { n: 'The world, almost a village', d: 'And the whole planet, with its oceans and its borders? A 2004 model simulated it with migrations. With little migration, the most recent common ancestor of everyone alive comes out around 1415 BC, and around 5353 BC each person then living is an ancestor of everyone alive today or of nobody. With more migration, around AD 55 and 2158 BC. They come from a model; what holds is the scale: thousands of years, not millions.' },
    'trozos': { n: 'Not an eighth from each', d: 'Your 8 great-grandparents are in your tree in equal measure, but not in your DNA. Each parent passes on half of theirs, cut up at random, and the pieces are big: in this draw, a great-grandparent left you 17% and another 9.0%, instead of the 12.5% that would fall to each. The painted chromosomes are yours: each shade, an ancestor.' },
    'adn': { n: 'Ancestors without DNA', d: 'At generation 10 you have 1 024 ancestors and about 650 pieces of DNA to share out. There is not enough for everyone: in this draw, 437 left you some and 587 left you nothing. On average, in this model, 436 do. More than half of your ancestors of 300 years ago are not in your genome, and they are no less your ancestors for that.' },
    'polvo': { n: 'Two different stories', d: 'At generation 16 there are 65 536 ancestors, and in this draw only 960 left you DNA: one in 68. The further back, many more ancestors and almost the same pieces. Your tree and your genome tell different stories: by the tree you descend from a great many people; by the genome, from a few of them. And if you go back far enough, the tree joins you to everything alive.' },
  },
};
