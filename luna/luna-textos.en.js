/* English texts of “La misma Luna” (“The same Moon”). An adaptation of luna-textos.es.js, the original: same keys and
   same figures (luna-check.js checks both), not the same words. British spelling.
     locale    the convention the browser uses to write dates and times (Intl)
     ui        fixed texts: those of the template (t:key markers) and those luna-app.js asks for
     f         sentences with data in them; they are functions because word order changes with the language.
               Figures arrive already written in the language’s format (base-fmt.js), with their unit. Those that
               give a list are versions of the same sentence, from longest to shortest: the app uses the longest
               one that fits whole
     lugares   name of each place in luna-data.js
     breves    the same name, shorter, for those that do not fit under a small sky
     luna      names of the lunar features that get a label
     fases     name of each phase
     rumbos    the eight compass points, from north and clockwise
     cielo     the state of the observer’s sky, from the altitude of the Sun
     pasos     stops on the guided tour: n (title), d (text) and, where there is an animation, demo (the button
               that replays it)
   Place ids are those of the deep link and are not translated: #londres opens London in every language.
   Mind numbers written as words: the check counts them as figures (“two”, “three”, “ten”). */
const T = {
  lang: 'en',
  locale: 'en-GB',

  ui: {
    'titulo': 'The same Moon',
    'descripcion': 'The whole planet sees the same phase of the Moon, but each place sees it turned a different way. Move an observer around the Earth and see for yourself.',
    'subtitulo': 'The whole planet sees the same phase. What changes from place to place is which way up it appears.',
    'escena': 'Simulator. Drag the observer across the Earth or move them with the arrow keys; the mouse wheel and the timeline at the bottom change the moment in time.',
    'pista': 'Drag the observer across the Earth. The wheel and the timeline at the bottom move time.',

    'herramientas': 'Tools',
    'cerrar': 'Close',
    'lugares': 'Choose a place',
    'lugares.corto': 'Place',
    'lugares.tip': 'Choose a place (/)',
    'lugares.ahora': 'The same Moon, right now, from…',
    'lugares.titulo': 'The same Moon from…',
    'lugares.bajo': 'below the horizon',
    'lugares.actual': 'current',
    'lugares.cambia': 'Change',
    'lugares.cambia.que': 'Which of the two places to change',
    'campo': 'Moon grid over the Earth',
    'campo.corto': 'Moon grid',
    'campo.tip': 'Show how the Moon looks from all over the disc (l)',
    'comparar': 'Compare two places',
    'comparar.corto': 'Compare',
    'comparar.tip': 'Compare two places (c)',
    'recorrido': 'Guided tour',
    'recorrido.corto': 'Tour',
    'recorrido.tip': 'Guided tour (r)',
    'datos': 'Data for this moment',
    'datos.corto': 'Data',
    'datos.tip': 'Data for this moment (d)',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'irSalida': 'Go to moonrise', 'irSalida.breve': 'Moonrise',

    'instante': 'Time',
    't.diaAntes': 'One day earlier',
    't.horaAntes': 'One hour earlier',
    't.horaAntes.tip': 'One hour earlier (−)',
    't.correr': 'Let time pass',
    't.correr.tip': 'Let time pass (space)',
    't.horaDespues': 'One hour later',
    't.horaDespues.tip': 'One hour later (+)',
    't.diaDespues': 'One day later',
    't.ahora': 'Now',
    't.ahora.tip': 'Back to the present moment (Home)',
    'regla': 'Time. Drag, or use the arrow keys, to move forwards and backwards in time',

    'panel': 'Panel',
    'panel.cerrar': 'Close panel',
    'datos.calculado': 'Calculated. The ± is the most it can change from one place to another.',
    'datos.regla': 'The sublunar point rule',
    'datos.fase': 'Go to a phase',
    'datos.nota': 'Calculated here from truncated series. Against reference ephemerides, the position of the Moon is off by about 10″ at most, the rotation of the disc by less than 0.1° and the illuminated part by less than 0.01 percentage points. Altitudes include standard atmospheric refraction.',
    'anterior': 'Back',
    'siguiente': 'Next',
    'fin': 'Finish',

    'cv.cenit': 'zenith',
    'cv.norte': 'N',
    'cv.sol': 'Sun',
    'cv.luna': 'Moon',
    'cv.lunaA': 'Moon A',
    'cv.lunaB': 'Moon B',
    'cv.detras': 'on the far side',
    'pt.n': 'N',
    'pt.s': 'S',
    'pt.e': 'E',
    'pt.o': 'W',

    'cap.cenit': 'Moon at the zenith',
    'cap.bajo': 'Below the horizon',
    'cap.observador': 'The observer',
    'vivo.bajo': 'The Moon is below the horizon',
    'reloj.ahora': 'now, in your local time',
    'cmp.no': 'Right now they cannot both see it',

    'd.altura': 'Altitude of the Moon',
    'd.bajo': '(below the horizon)',
    'd.rumbo': 'Bearing',
    'd.lado': 'Lit side',
    'd.norte': 'Moon’s north',
    'd.arriba': 'straight up',
    'd.diametro': 'Apparent diameter',
    'd.sol': 'Sun',
    'd.sale': 'Rises',
    'd.paso': 'Crosses the meridian',
    'd.pone': 'Sets',
    'd.horas': 'Times in',
    'd.oficial': 'the place’s official time',
    'd.solar': 'the place’s solar time',
    'd.distancia': 'Distance from the sublunar point',
    'd.subsolar': 'Sun at the zenith of',
    'd.elongacion': 'Moon−Sun elongation',
    'd.ut': 'Universal Time',

    'ayuda.titulo': 'How to use it',
    'ayuda.que': 'The globe is the Earth seen from the Moon: it holds exactly those places that have the Moon above the horizon. The other window is the observer’s sky, with their vertical pointing up. There the Moon is shown greatly enlarged (in the real sky it is half a degree across), but its size really does change between perigee and apogee.',
    'ayuda.arrastrar': 'Drag on the Earth',
    'ayuda.arrastrar.que': 'Move the observer',
    'ayuda.flechas': 'Move them 2° west, east, north or south (with',
    'ayuda.flechas.fin': ', 10°)',
    'ayuda.rueda': 'Wheel or timeline',
    'ayuda.rueda.que': 'Move forwards and backwards in time',
    'ayuda.hora': 'One hour later or earlier',
    'ayuda.dia': 'One day later or earlier',
    'ayuda.correr': 'Let time pass (one hour per second)',
    'ayuda.ahora': 'Back to the present moment',
    'ayuda.letras': 'Moon grid, compare two places, data, guided tour',
    'ayuda.cerrar': 'Close panels and windows',
    'ayuda.enlace': 'The address of this page says what is on screen: the place, or the two being compared, and the moment, which is in Universal Time (UTC), not in yours; without one, it is now. Share it and it opens this same scene.',
    'ayuda.exacto.titulo': 'What is exact and what is not',
    'ayuda.exacto': 'The positions of the Sun and the Moon are calculated in your browser from truncated series: compared with reference ephemerides between 1950 and 2075, the Moon is off by about 10 arcseconds at most and the rotation of the disc by less than a tenth of a degree. The illuminated percentage is the one seen from the centre of the Earth. Each place looks at the Moon from a slightly different spot and sees a little more or a little less of it lit: that is the ± next to it, which never reaches 1 percentage point. Rising and setting times assume a clear horizon at sea level and standard refraction: they may be a couple of minutes out from the real ones.',
    'ayuda.dibujo': 'The Earth is drawn with simplified coastlines (Natural Earth, 1:110 million). The Moon’s surface is a schematic drawing with the maria in the right places, not a photograph. Times are those of your device, except the ones shown next to a city, which use its official time; for a place with no city, mean solar time is given.',
    'ayuda.mareas': 'The phases show in the sea too: on most coasts, the tide rises and falls more around full moon and new moon. The reason is in',
    'ayuda.mareas.ver': 'Two tides a day',
    'tecla.mayus': 'Shift',
    'tecla.avpag': 'PgDn',
    'tecla.repag': 'PgUp',
    'tecla.espacio': 'Space',
    'tecla.inicio': 'Home',
  },

  f: {
    paso: (i, total) => `Step ${i} of ${total}`,
    /* a clock position, from 1 to 12: “3 o’clock” */
    reloj: h => `${h} o’clock`,
    /* an event: “at 09:02”, “on Sat at 12:39”; dia is empty when it is the day being shown */
    aLas: (dia, hm) => (dia ? `on ${dia} ` : '') + `at ${hm}`,
    dias: n => n + (n === '1' ? ' day' : ' days'),
    diasHoras: (dias, horas) => `${dias} ${horas}`,
    dentro: lapso => `in ${lapso}`,
    hace: lapso => `${lapso} ago`,
    horaSolar: hm => `${hm} solar time`,

    /* under each sky */
    capAltura: (altura, rumbo) => [`Moon ${altura} above the horizon, in the ${rumbo}`, `Moon ${altura} high, in the ${rumbo}`, `${altura}, ${rumbo}`, `${altura} high`],
    capSale: cuando => [`Below the horizon · rises ${cuando}`, `Not up · rises ${cuando}`, `Rises ${cuando}`, 'Not up'],
    capLado: reloj => `Lit side towards ${reloj}`,
    /* under the globe: what it is, and when a place falls on the face that cannot be seen from the Moon */
    capTierra: () => ['The Earth as seen from the Moon', 'The Earth from the Moon', 'The Earth'],
    capBorde: () => ['At the centre, the Moon is at the zenith; at the edge, on the horizon.', 'Centre, Moon at the zenith; edge, on the horizon.'],
    capDetras: lugar => [`${lugar} is on the far side of the Earth: the Moon cannot be seen from there.`, `${lugar} is on the far side: no Moon in its sky.`],
    capLosdos: () => ['Both places are on the far side of the Earth: the Moon cannot be seen from there.', 'Both are on the far side: no Moon in their skies.'],
    /* a figure with its margin, never split across lines: “90.4 ± 0.5%” */
    conMargen: (cifra, mas) => `${cifra}\u00a0±\u00a0${mas}`,
    iluminada: pct => `${pct} illuminated`,
    /* in the footer, next to the name of the phase and under the clock */
    iluminadaPie: pct => [`${pct} illuminated, all over the planet`, `${pct} illuminated`],
    relojLocal: lapso => [`your local time · ${lapso}`, lapso],
    cmpGiro: giro => `Rotation between the two skies: ${giro}`,
    cvDetras: lugar => `${lugar}, on the far side`,
    pistaOculta: lugar => `Right now the Moon cannot be seen from ${lugar}. Tap the Earth to move the observer.`,

    /* summary for screen readers: of one sky or, when comparing, of both with the rotation between them. `donde` is one of
       the sentences on how the Moon stands in that sky: vivoLuna, “Moon at the zenith” or “The Moon is below the horizon” */
    vivoLuz: (fase, pct, margen) => `${fase}, ${pct} illuminated, give or take ${margen} points depending on the place`,
    vivoLuna: (altura, rumbo, reloj) => `Moon ${altura} above the horizon, in the ${rumbo}, with its lit side towards ${reloj}`,
    vivoUno: (lugar, hora, luz, donde) => `${lugar}, ${hora}. ${luz}. ${donde}.`,
    vivoCielo: (letra, lugar, hora, donde) => `${letra}, ${lugar}, ${hora}. ${donde}.`,
    vivoDos: (luz, giro, a, b) => `${luz}. ${giro}. ${a} ${b}`,

    datoFase: (fase, km) => `${fase} · ${km} from the centre of the Earth`,
    haciaReloj: (reloj, grados) => `towards ${reloj} (${grados})`,
    norteDer: grados => `${grados} to the right of vertical`,
    norteIzq: grados => `${grados} to the left of vertical`,
    regla: (punto, rumbo, giro) => `The Moon is at the zenith of ${punto}. From there, the bearing to this place is ${rumbo}, and celestial north appears turned ${giro} from this place’s vertical. They agree, apart from parallax.`,
    /* when comparing: the bearings to both places, and the rotation that comes from subtracting them */
    reglaDos: (punto, rumboA, rumboB, giro) => `The Moon is at the zenith of ${punto}. From there, the bearing to A is ${rumboA} and to B, ${rumboB}. The difference between them, ${giro}, is the rotation between the two skies, apart from parallax.`,
    /* in the list of places, the one already set in the other sky */
    lugarYa: letra => `already ${letra}`,
    lugaresSub: (dia, hm, n, total, pct) => `${dia}, ${hm} in your local time. ${n} of ${total} places have it above the horizon, and in all of them it is ${pct} illuminated.`,
  },

  lugares: {
    'madrid': 'Madrid',
    'santiago': 'Santiago de Compostela',
    'laspalmas': 'Las Palmas de Gran Canaria',
    'londres': 'London',
    'reikiavik': 'Reykjavik',
    'tromso': 'Tromsø',
    'moscu': 'Moscow',
    'elcairo': 'Cairo',
    'dakar': 'Dakar',
    'nairobi': 'Nairobi',
    'elcabo': 'Cape Town',
    'nuevayork': 'New York',
    'mexico': 'Mexico City',
    'quito': 'Quito',
    'lima': 'Lima',
    'rio': 'Rio de Janeiro',
    'buenosaires': 'Buenos Aires',
    'ushuaia': 'Ushuaia',
    'losangeles': 'Los Angeles',
    'anchorage': 'Anchorage',
    'honolulu': 'Honolulu',
    'tokio': 'Tokyo',
    'pekin': 'Beijing',
    'bombay': 'Mumbai',
    'singapur': 'Singapore',
    'darwin': 'Darwin',
    'sidney': 'Sydney',
    'auckland': 'Auckland',
    'mcmurdo': 'McMurdo Station',
  },

  breves: {
    'santiago': 'Santiago',
    'laspalmas': 'Las Palmas',
  },

  luna: {
    'crisis': 'Mare Crisium',
    'tycho': 'Tycho',
    'grimaldi': 'Grimaldi',
  },

  fases: {
    'nueva': 'New Moon',
    'creciente': 'Waxing crescent',
    'cuartoC': 'First quarter',
    'gibosaC': 'Waxing gibbous',
    'llena': 'Full Moon',
    'gibosaM': 'Waning gibbous',
    'cuartoM': 'Last quarter',
    'menguante': 'Waning crescent',
  },

  rumbos: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],

  cielo: {
    'dia': 'daytime',
    'alba': 'dawn',
    'ocaso': 'dusk',
    'crepusculo': 'twilight',
    'noche': 'night',
  },

  pasos: {
    'fase': { n: 'The same phase', d: 'The globe is the Earth as it looks from the Moon at this very moment. Every place on that disc has the Moon in its sky, and they all see the same part of it lit: the phase depends on how the Sun, the Earth and the Moon are lined up, not on where you are.' },
    'vertical': { n: 'To each their own vertical', d: 'Everyone calls “up” the direction that points away from the centre of the Earth. Seen from the Moon, those verticals stick out of the globe like the spines of a hedgehog. The other window is the observer’s sky, with their vertical pointing to the top.' },
    'vuelta': { n: 'It turns, but it does not change', d: 'If the observer goes once round the centre of the globe, the Moon turns a full circle in their sky and the phase stays the same. If they move away from the centre, the Moon sinks towards the horizon without turning. Distance from the centre sets the altitude; direction sets the rotation.', demo: 'Go round again' },
    'horas': { n: 'It also turns as the hours go by', d: 'The Earth rotates beneath the Moon. A place comes in on the left of the globe as the Moon rises, crosses it, and leaves on the right as the Moon sets. Along the way its position relative to the centre changes, so the Moon keeps turning as it crosses the sky.', demo: 'Replay from moonrise' },
    'frontera': { n: 'The dividing line is not the equator', d: 'The centre of the globe is the sublunar point: the place with the Moon at its zenith. Someone on one side and someone on the other see it turned half a circle from each other, as Madrid and Cape Town do here. That point never strays more than about 28.7° from the equator: between the tropics, and up to some five degrees beyond, the Moon appears one way up or the other, depending on the day.' },
  },
};
