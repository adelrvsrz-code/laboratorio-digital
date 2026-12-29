/* English texts for “The twin who comes back younger”. There is one file like this per language
   (gemelos-textos.<language>.js); they all have the same keys and state the same figures, and gemelos-check.js
   enforces both. Spanish is the original; this is an adaptation, not a word-for-word translation.
     ui            fixed strings: those in the template (t:key markers) and those gemelos-app.js asks for
     f             phrases with data in them; they are functions because word order changes with the language.
                   Figures arrive already written in the language’s format (base-fmt.js), with their unit
     velocidades   the name of each speed in room 1
     medido        what has been measured at the speeds that have it in the data: the experiment, with its margin
     desde         what the drawing calls each point of view in room 2
     cert          certainty levels for the notes: [name, what it means]
     notas         “beyond the screen”: n (title) and d (original text)
     pasos         stops on the guided tour: n (title) and d (text)
   Thousands in hand-typed figures use a plain space; the base converts it on load. Mind the numbers written as
   words: the check counts them as figures (“two”, “three”, “four”). And mind any word that says which way something
   runs in the room 2 drawing: time runs upwards on tall screens and to the right on wide ones, so the texts say
   neither “up” nor “horizontal”. */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'The twin who comes back younger',
    'descripcion': 'A moving clock runs slower than one at rest. At 0.8 times the speed of light to a star 4 light-years away and back, 10 years go by at home and 6 on board. A diagram that switches point of view shows why that is not a contradiction.',
    'subtitulo': 'A moving clock runs slow. If it leaves and comes back, the difference stays: the traveller returns younger than whoever waited.',
    'pista': 'Drag the chart to change the speed.',
    'escena': 'The drawing for this room: two light clocks, one at rest and one passing by, and the chart of the speed it takes to stretch each second; or the diagram of a trip out and back, with a dot for every birthday of the twin who stays and of the twin who travels. Everything it shows is also in the reading below, and all of it can be operated with the controls.',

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
    'fuera.texto': 'Where each figure comes from, what has actually been measured, and how certain it all is.',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'salas': 'Rooms',
    'sala.luz': 'The light clock',
    'sala.viaje': 'Out and back',
    'pausa': 'Pause',
    'seguir': 'Play',
    'pausa.tip': 'Stop the clocks (space)',
    'seguir.tip': 'Let the clocks run again (space)',

    'velocidad': 'Speed',
    'velocidades': 'Named speeds',
    'acero': 'Reset clocks',
    'v': 'Speed',
    'd': 'Distance',
    'desde': 'Point of view',
    'desde.casa': 'home',
    'desde.ida': 'outbound ship',
    'desde.vuelta': 'returning ship',
    'capa': 'What the diagram shows',
    'capa.marcas': 'birthdays only',
    'capa.ahora': 'with “now” lines',
    'capa.luz': 'with flashes',

    'cv.quieto': 'Clock at rest',
    'cv.marcha': 'Clock passing by',
    'cv.nonota': 'at this speed the drawing cannot show it',
    'cv.velocidad': 'speed',
    'cv.alarga': 'extra time per second',
    'cv.c': 'speed of light',
    'cv.exacta': 'exact formula',
    'cv.aprox': 'satellite formula',
    'cv.estrella': 'the star',
    'cv.luz': 'light',
    'cv.tiempo': 'time',
    'cv.espacio': 'distance',
    'cv.marca1': 'one dot per year',

    'lec.calculado': 'Calculated.',
    'lec.medido': 'Calculated and measured.',
    'lec.gemelo': 'In room 2, it carries a twin.',
    'lec.particulas': 'Particles are all we have ever sent this fast.',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.luz': 'Room 1. Two identical clocks, each made of a flash of light bouncing between two mirrors: every round trip is a tick. One is at rest and the other passes by at the speed set on the slider. Seen passing, its flash follows a longer, zigzag path, and since light travels equally fast for everyone, each tick takes longer. The chart shows what speed it takes to stretch each second by a given amount: the white line is the exact formula, which never crosses the speed of light; the orange one is the simple formula that is good enough for satellites.',
    'ayuda.viaje': 'Room 2. A spacetime diagram: one direction is time and the other is distance, and light always runs along a diagonal. The white line is whoever stays at home; the coloured one is the ship that goes to the star and comes back. Each dot is a birthday. Switching point of view changes who is at rest and distorts the drawing, but not the number of birthdays on each line.',
    'ayuda.arrastrar': 'Drag the chart',
    'ayuda.arrastrar.que': 'Change the speed',
    'ayuda.vistas': 'The light clock; out and back',
    'ayuda.control': 'Change the speed',
    'ayuda.lados': 'Previous or next named speed; in room 2, move the star nearer or farther',
    'tecla.espacio': 'Space',
    'ayuda.espacio': 'Stop or restart the clocks; in room 2, switch point of view',
    'ayuda.c': 'In room 2, change what the diagram shows',
    'ayuda.cero': 'Reset the clocks',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour',
    'ayuda.rigor': 'What is exact and what is not. Everything drawn follows from a single constant, the speed of light, through exact formulas. In the drawing of the clocks, light takes more than a second per round trip: that would be a huge clock. The proportions are the real ones, including how much the passing clock narrows. The trip in room 2 is ideal: the ship reaches its speed instantly and turns round on the spot. Nobody knows how to build such a ship. The experiment has been done, though, with particles. Next to each figure, the reading says “Calculated” if it comes from the formula, and “Calculated and measured” if one of the experiments in the notes has also confirmed it at that speed.',
    'ayuda.mirada': 'What each twin sees of the other is light that left earlier. Which Earth reaches each distance today, and what it would take to see it, is in another exhibit:',
    'ayuda.mirada.ver': 'What they would see of us today',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
    tics: n => n === '1' ? '1 tick' : `${n} ticks`,
    casiC: falta => `${falta} below light speed`,
    cvCasa: a => `at home: ${a}`,
    cvNave: a => `on board: ${a}`,
    cvMarca: a => `one dot every ${a}`,

    lecLento: (dia, nombre) => nombre ? `${nombre}: its clock loses ${dia} a day.` : `The passing clock loses ${dia} a day.`,
    lecLento0: (dia, nombre) => nombre ? `${nombre}: loses ${dia} a day.` : `The passing one loses ${dia} a day.`,
    lecTic: (vel, mas) => `At ${vel}, each second of its clock lasts ${mas} longer.`,
    lecPierde: cada => `It loses a tick in every ${cada}.`,
    lecRapido: (dura, nombre) => nombre ? `${nombre}: each second of its clock lasts ${dura}.` : `Each second of the passing clock lasts ${dura}.`,
    lecRapido0: (dura, nombre) => nombre ? `${nombre}: each of its seconds lasts ${dura}.` : `Each second of the passing one lasts ${dura}.`,
    lecDia: (vel, dia) => `At ${vel}, while the clock at rest counts a day, it counts ${dia}.`,

    lecViaje: (casa, nave) => `${casa} go by at home and ${nave} on board.`,
    lecTrayecto: (vel, dist) => `At ${vel} to a star ${dist} away, and back.`,
    lecCasa: dNave => `For the ship, the star is ${dNave} away.`,
    lecIda: (vel, reg) => `For someone riding along with the outbound ship, it is the Earth that recedes at ${vel}, and the returning ship chases it at ${reg}.`,
    lecVuelta: (vel, reg) => `For someone riding along with the returning ship, the Earth comes to meet it at ${vel}, and the outbound ship was receding at ${reg}.`,
    lecAhora: (antes, despues, salto) => `At the turnaround, the ship’s “now” jumps from year ${antes} at home to year ${despues}: ${salto} that nobody on board counts.`,
    lecLuz: k => `While they move apart, each twin sees the other’s birthdays spaced ${k} further apart; while they close in, ${k} closer together.`,
    lecCorta: vel => `By the satellite formula, it would take a speed of ${vel}.`,
    lecPuntos: (marca, casa, nave) => `There is ${marca}: ${casa} on the home line and ${nave} on the ship’s.`,
  },

  velocidades: {
    'optico': 'optical clock',
    'avion': 'airliner',
    'gps': 'GPS satellite',
    'iss': 'Space Station',
    'parker': 'Parker probe',
    'litio': 'lithium ion',
    'nave': 'the ship',
    'muon': 'atmospheric muon',
    'anillo': 'CERN muon',
    'lhc': 'LHC proton',
  },

  medido: {
    'optico': 'The measurement dates from 2010.',
    'litio': 'The measurement, from 2014, is good to 2.3 parts in 1 billion.',
    'muon': 'A 1963 measurement gave 8.8 seconds on average, give or take 0.8: it loses speed on the way down.',
    'anillo': 'The measurement, from 1977, is good to 2 parts in 1 000.',
  },

  desde: {
    'casa': 'seen from home',
    'ida': 'seen from the outbound ship',
    'vuelta': 'seen from the returning ship',
  },

  cert: {
    exacto: ['Exact result', 'It follows from the formulas with no input but the speed of light; the exhibit’s check measures it.'],
    calc: ['Calculation', 'It follows from reference data through a known formula; the exhibit’s check repeats it.'],
    ref: ['Reference fact', 'A value fixed by definition, or a fact documented in primary sources.'],
    med: ['Measurement', 'The result of an experiment, with its margin of error.'],
  },

  notas: {
    'factor': { n: 'Where the factor comes from', d: 'The flash in the passing clock travels along the hypotenuse of a triangle: one leg is the distance between the mirrors and the other is how far the clock moves in the meantime. If light goes equally fast along that longer path, Pythagoras’ theorem gives how much longer it takes. At 0.6 times the speed of light, 1.25 times as long; at 0.8, 1.667 times: the passing clock ticks 3 times for every 5 of the clock at rest.' },
    'luz': { n: 'Light travels equally fast for everyone', d: 'This is the starting point, and it is not a convenient assumption: it is what measurements show. Since the Michelson–Morley experiment of 1887, nobody has found the speed of light to change with the motion of whoever measures it. It is so well established that since 1983 the metre has been defined by it: light covers 299 792 458 m every second, exactly.' },
    'satelite': { n: 'The figure from “The clock that runs fast”', d: 'A GPS satellite moves at 3.87 km/s. Its clock loses a tick in every 12 billion: 7.2 microseconds a day, which is the speed part in that exhibit. It is worked out there with a short formula, which only holds far from the speed of light. For the satellite, the short formula and the exact one agree to the tenth digit; by 0.115 times the speed of light they are 1% apart.' },
    'optico': { n: 'At the speed of a bicycle', d: 'In 2010, at NIST in the United States, 2 optical clocks were compared, each built around an aluminium ion. When one of the ions was made to oscillate at less than 10 m/s, which is 36 km/h, its clock fell behind the other by just what the formula says. That is time dilation at a cyclist’s speed.' },
    'parker': { n: 'The fastest thing we have built', d: 'The Parker Solar Probe swept past the Sun on 24 December 2024 at 192 km/s, faster than anything else made by humans. At that speed a clock loses 17.8 milliseconds a day. That is the speed part alone, and only on that stretch of its orbit.' },
    'litio': { n: 'Ions that serve as clocks', d: 'In 2014 came the results of an experiment that sent lithium ions round a ring in Darmstadt, Germany, at 0.338 times the speed of light. Each ion is a clock: it absorbs and emits light of a fixed frequency. Measured from the laboratory, that frequency shifts with the motion by just what the formula says, to within 2.3 parts in 1 billion.' },
    'muones': { n: 'The muons that should not reach the ground', d: 'Cosmic rays create muons high in the atmosphere. They live 2.2 microseconds on average: even at nearly the speed of light, almost all of them should decay on the way down. In 1963 David Frisch and James Smith counted those passing at 0.995 times the speed of light at the top of Mount Washington, at 1 917 m, and at sea level: 563 an hour at the top and 412 at the bottom. Had their clocks not run slow, about 30 would have arrived. They lose some speed on the way down: the average factor measured was 8.8, with a margin of 0.8.' },
    'anillo': { n: 'Muons that go out and come back', d: 'In 1977, at CERN, muons were stored in a ring 14 m across, circling at a speed for which the factor is 29.33. At rest they live 2.2 microseconds on average; in the ring they lived 64.4. Formula and measurement agree to within 2 parts in 1 000. It is the twins’ trip done for real: clocks that leave, turn round and return having counted less.' },
    'aceleracion': { n: 'It is not the acceleration', d: 'It is often said that the travelling twin is younger because that twin is the one who accelerates. Acceleration tells that twin apart from the other, but it is not what slows the clock. The muons in the CERN ring endure an acceleration 10¹⁸ times that of gravity and live as long as their speed says, no more and no less. And the trip can be told with nobody accelerating at all, using 3 clocks: one at home, another passing by on its way to the star, and a third coming back that copies the time from the previous one as they cross. The total comes out the same.' },
    'esquina': { n: 'An impossible corner', d: 'In the drawing the ship turns round on the spot. A real one would have to brake and accelerate again. At 1 g, the acceleration we are used to, going from 0.8 times the speed of light outbound to that same speed homebound takes 2.1 years of ship time and 2.6 of home time. The corner becomes rounded and the numbers change, but not who comes back younger.' },
    'contraccion': { n: 'The star is closer', d: 'On board everything seems normal: the clock runs as it always does. So how does the ship reach, in 3 years, a star 4 light-years away while travelling at 0.8 times the speed of light? Because from the ship the star is 2.4 light-years away. Distances shrink along the direction of motion in the same proportion as times stretch. That is why the passing clock in room 1 is drawn narrower than the clock at rest.' },
    'ver': { n: 'Seeing is not the same as working out', d: 'Neither twin sees the other’s clock live: each sees the light that arrives, which left some time ago. At 0.8 times the speed of light, while they move apart each sees the other’s clock run 3 times slower, and while they close in, 3 times faster. Once the light’s travel time is taken off, both work out the same thing: that the other clock runs slow. What is seen and what is worked out are different things, but they square with each other.' },
    'lhc': { n: 'Protons in the LHC', d: 'Between 2022 and 2026, each proton in the LHC carried 6.8 TeV of energy, some 7 250 times that of its rest mass. That was its factor: a second of its own lasted 2 hours. It was 2.85 m/s short of the speed of light, and giving it more energy hardly brought it any closer: it stretched its time instead. By the satellite formula, that factor would call for 120 times the speed of light.' },
  },

  pasos: {
    'reloj': { n: 'A clock made of light', d: 'A flash bouncing between 2 mirrors that face each other. Every round trip is a tick. It is the simplest clock there is, and it is good to think with, because we know something about light that is true of no cogwheel: it travels at the same speed for everyone, whoever is moving.' },
    'zigzag': { n: 'The same clock, seen passing', d: 'The other clock is identical, but it passes by at 0.8 times the speed of light. For whoever watches it pass, the flash does not go back and forth over the same spot: it traces a zigzag, which is a longer path. And since light cannot go faster to make up for it, it takes longer. This clock ticks 3 times while the clock at rest ticks 5. This is not a quirk of light: on board, everything that happens, happens at that pace.' },
    'lento': { n: 'At everyday speeds', d: 'A GPS satellite moves at 3.87 km/s, and at that speed the zigzag cannot be told from a straight line. The effect is still there: its clock loses a tick in every 12 billion, which comes to 7.2 microseconds a day. It is the same figure that appears in “The clock that runs fast”, worked out there with a shorter formula that gives the same answer at these speeds.' },
    'medido': { n: 'It has been measured', d: 'In an accelerator in Darmstadt, lithium ions were sent round at 0.338 times the speed of light and used as clocks. They ran slow by just what the formula says, to within 2.3 parts in 1 billion: published in 2014, it is among the finest tests ever made. In 2010, 10 m/s, a cyclist’s speed, was enough for an optical clock to show it.' },
    'techo': { n: 'The ceiling', d: 'With the LHC at full power, a proton carries so much energy that its clock runs 7 250 times slower: each of its seconds lasts 2 of our hours. Its speed has not grown in that proportion: it is 2.85 m/s short of light, and there it stays. By the satellite formula, the orange line, it would take 120 times the speed of light to run that slow. The exact one, the white line, hugs the ceiling and never crosses it.' },
    'viaje': { n: 'Out and back', d: 'Now the moving clock is a ship. It leaves home at 0.8 times the speed of light for a star 4 light-years away, turns round and returns. In this drawing one direction is time and the other is distance: the white line is whoever stays and the coloured one is the ship. Each dot is a birthday. Count them: 10 at home and 6 on board. When they meet again, the traveller is 4 years younger.' },
    'paradoja': { n: 'What about from the ship?', d: 'From the ship, it is the Earth that recedes at 0.8 times the speed of light, and the clock that runs slow is the one at home. So why is the twin who stayed not the younger one? This is the same trip as told by someone riding along with the outbound ship. The whole drawing is distorted, but count again: there are still 10 birthdays on one line and 6 on the other. And it shows what sets the twins apart: the home line is straight from every point of view; the ship’s always has a corner.' },
    'ahora': { n: 'Each twin’s “now”', d: 'Each thin line joins a birthday on board to the moment at home that the ship calls “now”. On the way out, when 3 years have gone by on board, that “now” is at year 1.8 at home: for the ship, the clock that runs slow is the one at home. But on turning round the ship changes point of view, and its “now” jumps to year 8.2. The 6.4 years in between do not go by all at once for anyone: “now, far away over there” simply does not mean the same to someone leaving as to someone returning.' },
    'destellos': { n: 'What each twin sees', d: 'Nobody sees anything jump. What is seen is the light that arrives, and each twin sends a flash on every birthday. While they move apart, a flash from the other reaches each of them every 3 years; while they close in, 3 a year. The difference lies in when the rhythm changes: the ship notices as soon as it turns round, halfway through its trip; home does not notice until year 9, when the light from the turnaround arrives. That is why, counting the one at the reunion, home receives 6 and the ship 10.' },
    'hecho': { n: 'The experiment has been done', d: 'Not with twins but with muons, particles that decay after 2.2 microseconds on average. In 1977, at CERN, they were sent round a ring 14 m across at a speed for which the factor is 29.33. They went out and came back, like the ship. They lived 64.4 microseconds, 29 times longer: what the formula says, to within 2 parts in 1 000. The muons that went round came back younger.' },
  },
};
