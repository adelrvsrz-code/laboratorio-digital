/* English texts for «El reloj que adelanta» (The clock that runs fast). An adaptation of reloj-textos.es.js, not a
   word-for-word translation: same keys, same figures (reloj-check.js enforces both), British spelling.
     ui        fixed texts: those of the template (t:key markers) and those reloj-app.js asks for
     f         sentences with data in them; functions, because word order changes with the language.
               Figures arrive already written in this language's format (base-fmt.js), unit included
     orbitas   name of each orbit in room 1
     tiempos   name of each time in room 2
     cert      certainty levels for the notes: [name, what it means]
     notas     «beyond the screen»: n (title) and d (own text)
     pasos     stops of the guided tour: n (title) and d (text)
   Thousands in hand-written figures are typed with a plain space; the base converts it on load.
   Mind numbers written as words: the check counts them as figures («two», «three», «four»). */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'The clock that runs fast',
    'descripcion': 'A clock in orbit does not keep time with one on the ground: speed slows it down and altitude speeds it up. On a GPS satellite the net gain is 38.6 microseconds a day; left uncorrected, it would put every distance 11.6 km out.',
    'subtitulo': 'Speed slows a clock down and altitude speeds it up. On a GPS satellite altitude wins, and satellite navigation has to allow for it.',
    'pista': 'Drag the satellite to change its altitude.',
    'escena': 'The drawing for this room: the Earth and the satellite’s orbit, to scale, with a chart of how much its clock gains or loses at each altitude; or the distance arcs from three satellites, magnified around the receiver. Everything it shows is also in the reading below, and all of it can be operated with the controls.',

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
    'sala.relojes': 'The clocks',
    'sala.posicion': 'The position',
    'pausa': 'Pause',
    'pausa.tip': 'Stop the clocks (space)',
    'seguir': 'Resume',
    'seguir.tip': 'Restart the clocks (space)',

    'altura': 'Altitude',
    'orbitas': 'Orbits',
    'enhora': 'Reset the clocks',
    'tiempo': 'Uncorrected for',
    'tiempos': 'Lengths of time',
    'receptor': 'Which clock the receiver carries',
    'rx.perfecto': 'perfect clock',
    'rx.real': 'real receiver',

    'cv.tierra': 'Clock on the ground',
    'cv.orbita': 'Clock in orbit',
    'cv.pausa': 'paused',
    'cv.acumulado': 'built up so far',
    'cv.acumulados': 'built up so far',
    'cv.escala': 'to scale',
    'cv.aldia': 'µs a day',
    'cv.altura': 'from altitude',
    'cv.velocidad': 'from speed',
    'cv.total': 'total',
    'cv.lejos': 'a clock far from the Earth',
    'cv.km': 'altitude',
    'cv.aqui': 'you are here',
    'cv.bien': 'puts you where you are',
    'cv.movil': 'a phone’s accuracy',
    'cv.hora.bien': 'receiver time: exact',
    'cv.corte': 'the cross-section, to scale',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.relojes': 'Room 1. The Earth seen from above the pole and the satellite’s orbit, to scale. The white dot is a clock on the ground, turning with it; the coloured one, an identical clock on the satellite. Next to them is the time each has counted since they were synchronised: the drawing runs through a day in 40 seconds. The chart shows how much the clock in orbit gains or loses each day depending on its altitude: in blue, what it gains by being higher up; in orange, what it loses by moving fast; in white, the sum.',
    'ayuda.posicion': 'Room 2. A cross-section of the Earth with three GPS satellites and, magnified, the spot where you are. Each arc is the distance measured to one satellite: when the clocks are right, all three cross where you are. The slider sets how long the satellite clocks have been running fast with nobody allowing for it. The dotted circle, 4.9 m in radius, is the usual accuracy of a phone; the orange ring is where the receiver would put you.',
    'ayuda.arrastrar': 'Drag the satellite or the chart',
    'ayuda.arrastrar.que': 'Change the altitude',
    'ayuda.vistas': 'The clocks, the position',
    'ayuda.control': 'Move the room’s main slider',
    'ayuda.lados': 'Previous or next orbit or time on the list',
    'tecla.espacio': 'Space',
    'ayuda.espacio': 'Stop or restart the clocks; in room 2, switch receivers',
    'ayuda.cero': 'Reset the clocks',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour',
    'ayuda.rigor': 'What is exact and what is not. The rates follow from three reference constants and hold for circular orbits; altitudes are measured above the equator. Real orbits are slightly oval and tilted: the drawing flattens them. Room 2 is a model, a flat cross-section with three satellites, where in real space it would take four: trust its direction and its order of magnitude, not its last digit. And “uncorrected” is purely hypothetical: the real system has allowed for the gain since before launch.',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
    transcurrido: (d, h) => d === '0' ? `${h} h` : `${d} d ${h} h`,
    cvPaso: t => `a day every ${t}`,
    cvPasoC: t => `1 d = ${t}`,
    cvAlDia: neto => `${neto} a day`,
    cvFix: err => `puts you ${err} off`,
    cvHora: dt => `receiver time: ${dt} fast`,
    altura: h => `${h} above the equator`,

    lecGana: (neto, nombre) => `${nombre ? nombre + ': the' : 'The'} clock gains ${neto} a day.`,
    lecPierde: (neto, nombre) => `${nombre ? nombre + ': the' : 'The'} clock loses ${neto} a day.`,
    lecIgual: nombre => `${nombre ? nombre + ': the' : 'The'} clock keeps time with one on the ground.`,
    lecPartes: (vel, grav) => `Speed makes it lose ${vel} a day and altitude makes it gain ${grav}.`,
    lecPartesIgual: vel => `Speed makes it lose ${vel} a day and altitude makes it gain just as much.`,
    lecOrbita: (h, T, v) => `One orbit every ${T} at ${v}, ${h} up.`,

    lecCorta: (t, d) => `After ${t} uncorrected, every distance comes out ${d} short.`,
    lecAdelanto: dt => `The satellite clocks are ${dt} fast.`,
    lecPerfecto: err => `A receiver with a perfect clock would put you about ${err} from where you are, almost all of it upwards.`,
    lecReal: err => `A real receiver gets the position right, to within about ${err}.`,
    lecRealBien: () => 'A real receiver gets the position right, to within a centimetre.',
    lecAchaca: dt => `It blames the error on its own clock, so its time is ${dt} fast.`,

    masPaso: t => `In the drawing, a day goes by in ${t}; next to the clock in orbit is what it has built up since the clocks were synchronised.`,
    masQuieto: () => 'The drawing shows what the two clocks read after a day.',
    masCurva: (h, max) => `Below an altitude of ${h}, a clock in orbit loses time; above it, it gains, and every extra kilometre adds less: not even one at rest a long way from the Earth would gain more than ${max} a day.`,
    masMovil: r => `Under open sky, a phone is usually accurate to within a radius of ${r}.`,
    masHora: () => 'The time that receiver gives is exact.',
  },

  orbitas: {
    'iss': 'Space Station',
    'cruce': 'balance point',
    'glonass': 'GLONASS',
    'gps': 'GPS',
    'beidou': 'BeiDou',
    'galileo': 'Galileo',
    'geo': 'geostationary',
  },

  tiempos: {
    'segundo': '1 s',
    'minuto': '1 min',
    'hora': '1 h',
    'dia': '1 day',
    'semana': '1 week',
    'ano': '1 year',
  },

  cert: {
    calc: ['Calculation', 'It follows from reference constants through a known formula; the exhibit’s check repeats it.'],
    ref: ['Reference fact', 'A value published by whoever defines or maintains the system, or a fact documented in primary sources.'],
    med: ['Measurement', 'The result of an experiment, with its margin of error.'],
    est: ['Estimate', 'An approximate value, which changes with time or with conditions.'],
    mod: ['Model', 'It comes from a simplified model: trust the direction and the order of magnitude, not the last digit.'],
  },

  notas: {
    'ritmo': { n: 'Where the 38.6 microseconds come from', d: 'A GPS satellite flies 20 184 km up, completes 2 orbits per sidereal day and moves at 3.87 km/s. Its speed makes its clock lose 7.2 microseconds a day; being higher up in the Earth’s gravity makes it gain 45.8. The difference, 38.6, follows from three constants: the speed of light, the mass of the Earth times the gravitational constant, and the gravity potential at sea level. It is the figure the system works with: 4.4647 parts in 10 billion.' },
    'once': { n: 'The 11 km in the books', d: 'It is true, with a caveat, that without relativity GPS would be out by 11 km a day. The figure comes from Neil Ashby, who wrote in 2002 that in a single day navigational errors would build up to more than 11 km. That is how much the error in the measured distance to each satellite grows in a day: 11.6 km. But an ordinary receiver sets its own clock with an extra satellite, and a gain that is the same in all of them would end up in the time it gives, not on the map: in the model of room 2 a few centimetres remain, because the receiver looks for each satellite where it will be an instant later. What could not cope is the system itself: its ground stations, which do have atomic clocks, would see their own satellites drift out of place, and the time that GPS hands out to the world would be useless.' },
    'prueba': { n: 'The 1977 test', d: 'NTS-2, launched in 1977, was the first satellite to carry a caesium atomic clock, and some people doubted that anything needed correcting. Just in case, it carried a correcting device that could be switched on from the ground. The clock ran for about 20 days without it and gained 442.5 parts in a trillion on the clocks on the ground; relativity predicted 446.5. Then the device was switched on.' },
    'fabrica': { n: 'The correction is built in at the factory', d: 'The reference frequency of GPS is 10.23 MHz, but the satellite clocks are set before launch to 10.22999999543 MHz: 4.57 thousandths of a hertz lower. Once in orbit, seen from the ground, they give exactly 10.23. This is laid down in the document that defines the signal, IS-GPS-200.' },
    'cruce': { n: 'Where nothing happens', d: 'At an altitude of 3 167 km, what speed takes away and what altitude adds are the same: 20.1 microseconds a day. A clock in that orbit would keep time with those on the ground. Below it speed wins; above it, altitude.' },
    'estacion': { n: 'On the Space Station time runs slower', d: 'The International Space Station flies about 400 km up, so close that gravity has hardly changed, and at 7.67 km/s. There speed wins: its clocks lose 24.6 microseconds a day. After 6 months on board, an astronaut has aged about 4.5 thousandths of a second less than someone who stayed on the ground. The station’s altitude changes over time, and the figure with it.' },
    'excentricidad': { n: 'Orbits that are not round', d: 'No orbit is a perfect circle. With an eccentricity of 0.01, a GPS satellite climbs and slows, falls and speeds up, and its clock drifts up to 22.9 nanoseconds either way on every orbit: 6.9 m of distance. That part cannot be built in at the factory, because it depends on each orbit: the receiver itself works it out with a formula given in the system’s specification.' },
    'sagnac': { n: 'The Earth turns while the signal is on its way', d: 'The signal from a GPS satellite takes at least 67 thousandths of a second to come down, and in that time a receiver on the equator has moved 31 m as the Earth turns. That has to be allowed for. This is the Sagnac effect, which also puts clocks out: synchronising them with signals all the way round the equator would leave them 207.4 nanoseconds out.' },
    'nivel': { n: 'At sea level, all clocks agree', d: 'At the poles you are closer to the centre of the Earth, and that slows a clock down; at the equator you are farther out, but the ground moves at 465 m/s as the Earth turns, and that slows it down too. The two effects cancel exactly, because the sea settles into the shape that makes them equal: all clocks at sea level run at the same rate. That is why “a clock on the ground” means the same thing anywhere.' },
    'movil': { n: 'Five metres', d: 'Under open sky, a phone is usually accurate to within a radius of 4.9 m, according to the official GPS website. That is the dotted circle in room 2: with no correction, the error in each distance outgrows it in 37 seconds.' },
    'aviones': { n: 'Clocks on airliners', d: 'In 1971 Joseph Hafele and Richard Keating made 2 trips round the world on commercial flights, one eastwards and one westwards, carrying 4 caesium atomic clocks. Compared with the clocks that stayed in Washington, those on the eastward trip lost 59 nanoseconds and those on the westward trip gained 273. Theory gave 40 and 275, within the margins of error.' },
    'optico': { n: 'A foot, a millimetre', d: 'Today’s best clocks notice the difference without leaving the laboratory. In 2010, at NIST in the United States, one ran faster when it was raised by 33 cm. In 2022, at the JILA institute, the difference in rate was measured between the top and the bottom of a cloud of atoms a millimetre tall.' },
  },

  pasos: {
    'dos': { n: 'Two identical clocks', d: 'One stays on the ground. The other rides on a GPS satellite, 20 184 km up, and goes round once every 11 h 58 min. A day later they no longer agree: the one up there is 38.6 microseconds ahead. It is not faulty. Up there time passes at a different rate.' },
    'velocidad': { n: 'Speed slows it down', d: 'The satellite moves at 3.87 km/s, almost 14 000 km/h. A moving clock runs slower than one at rest: that is special relativity. At that speed the effect is small, 7.2 microseconds a day, but it is never zero. It is the orange line on the chart.' },
    'altura': { n: 'Altitude speeds it up', d: 'The higher up a clock is, the farther from the mass pulling on it, the faster it runs: that is general relativity. At 20 184 km, where the Earth’s pull is 17 times weaker than on the ground, the clock gains 45.8 microseconds a day: the blue line. Add the two effects and altitude wins: 38.6.' },
    'estacion': { n: 'Lower down, speed wins', d: 'The Space Station flies about 400 km up, where gravity has hardly changed, and to stay up it has to go much faster: 7.67 km/s. Altitude makes its clock gain 3.7 microseconds a day and speed makes it lose 28.3. Every day it falls 24.6 microseconds behind.' },
    'cruce': { n: 'The balance point', d: 'Between one orbit and the other there is an altitude at which the two effects cancel out: 3 167 km. A clock there would keep time with one on the ground. Below it, clocks in orbit run slow; above it, fast.' },
    'lejos': { n: 'Less and less', d: 'At 35 786 km, where a satellite takes a day to go round and seems to hang still in the sky, the clock gains 46.6 microseconds a day. Going higher adds little: not even a clock at rest a long way from the Earth would get past 60.2. That is how much ours loses by sitting at the bottom of the Earth’s gravity well and turning with the planet.' },
    'cronometro': { n: 'Measuring with a stopwatch', d: 'A receiver does not measure distances: it times how long the signal from each satellite takes to arrive and multiplies by the speed of light. One nanosecond is 30 cm. Three distances give three arcs that cross at a point, and that is where you are. After one second uncorrected, every distance already comes out 13.4 cm short.' },
    'minuto': { n: 'One minute', d: 'The error grows by 13.4 cm every second. In one minute that is 8 m, more than the 4.9 m to which a phone is usually accurate under open sky. In an hour, 482 m.' },
    'dia': { n: 'One day', d: 'In a day the satellite clocks gain 38.6 microseconds and every distance comes out 11.6 km short. The arcs no longer cross where you are. A receiver that trusted a perfect clock of its own would put you about 16 km away, almost all of it upwards, because every satellite is above it.' },
    'real': { n: 'What a real receiver does', d: 'No phone carries an atomic clock. The receiver uses one more satellite and treats the time as another unknown: it lengthens or shortens all the distances together until the arcs cross. A gain that is the same on every satellite disappears from the map that way, all but about 6 cm, and turns up in the clock instead: the time it gives is 38.6 microseconds fast.' },
    'fabrica': { n: 'How it is corrected', d: 'The system does not wait for the error to show up. The satellite clocks are set before launch to run 4.4647 parts in 10 billion slower; once in orbit, seen from the ground, they keep the right time. In 1977 the first caesium clock in orbit ran for 20 days without that correction and gained what theory said it would, to within 1%.' },
  },
};
