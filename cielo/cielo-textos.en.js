/* English texts for “Why the sky is blue”. There is one file like this per language (cielo-textos.<language>.js);
   they all have the same keys and state the same figures, and cielo-check.js enforces both. Spanish is the original;
   this is an adaptation, not a word-for-word translation.
     ui            fixed strings: those in the template (t:key markers) and those cielo-app.js asks for
     f             phrases with data in them; they are functions because word order changes with the language.
                   Figures arrive already written in the language’s format (base-fmt.js), with their unit
     tonos         the name of the pure colour a light is equivalent to, by its wavelength (TONOS, in cielo-data.js)
     soles         the name of each marked height of the Sun in room 2
     lugares       the name of each marked amount of air in room 2
     puntos        what the drawing calls each of the three readings of the sky
     cert          certainty levels for the notes: [name, what it means]
     notas         “beyond the screen”: n (title) and d (original text)
     pasos         stops on the guided tour: n (title) and d (text)
   Thousands in hand-typed figures use a plain space; the base converts it on load. Mind the numbers written as
   words: the check counts them as figures (“two”, “three”, “thousand”). And mind any word that says where one
   drawing sits relative to another: in room 1 the chart and the eye go side by side or one above the other depending
   on the screen, so the texts do not say. Inside the chart, “upper” and “lower” are fine: that does not change.
   “Scatter” is the word used throughout for what the Spanish calls «desviar». */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'Why the sky is blue',
    'descripcion': 'Air scatters blue light about six times as strongly as red, and that scattered light is the sky. A ray of sunlight travelling through the air and a whole sky calculated colour by colour show why it is blue and not violet, why it pales towards the horizon and what part ozone plays once the Sun has set.',
    'subtitulo': 'Air scatters blue light more than red, and that scattered light is the sky. It looks blue, not violet, because of how our eyes work.',
    'pista': 'Move the slider for more air, as when the Sun is low.',
    'escena.rayo': 'The drawing in room 1: a ray of sunlight travelling through the air; a chart of its light, colour by colour, split between what passes straight through and what is scattered; and how the eye’s three types of cone respond to the scattered light. Everything it shows is also in the reading below, and the controls do everything the drawing does.',
    'escena.cielo': 'The drawing in room 2: half the dome of the sky, calculated with a model, with the Sun at the height you choose and three readings, at the zenith, at the horizon and on the Sun’s disc. Everything it shows is also in the reading below, and the controls do everything the drawing does.',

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
    'fuera.texto': 'Where each figure comes from, what comes from reference tables and what from a model, and what the model leaves out.',
    'ver.espectro': 'Air does more than colour the sky: it also decides which light reaches the ground, from radio waves to gamma rays. See it in',
    'ver.espectro.ver': 'The spectrum',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'salas': 'Rooms',
    'sala.rayo': 'A ray',
    'sala.cielo': 'The sky',

    'masa': 'Air in the way',
    'alturas': 'Height of the Sun in the sky',
    'alturas.rot': 'Sun’s height',
    'supuestos': 'Try different air or a different Sun',
    'gris': 'air scattering every colour equally',
    'plano': 'Sun shining equally in every colour',
    'sol': 'Sun’s height',
    'soles': 'Times of day',
    'ozono': 'ozone',
    'aire': 'Air above',
    'lugares': 'How much air there is above',

    'cv.sol': 'Sun',
    'cv.encima': 'the air above us',
    'cv.entra': 'incoming',
    'cv.recto': 'passes straight through: the colour of the Sun',
    'cv.desviado': 'is scattered: the colour of the sky',
    'cv.recto.corto': 'straight through',
    'cv.desviado.corto': 'scattered',
    'cv.conos': 'each cone’s response to the scattered light',
    'cv.conos.corto': 'the three cones',
    'cv.igual': 'looks the same as',
    'cv.blanco': 'white',
    'cv.soloblanco': 'looks white, like the incoming light',
    'cv.bajo': 'below the horizon',
    'cv.negro': 'black',
    'cv.cenit': 'the air overhead',
    'cv.modelo': 'sky calculated with a model',
    'cv.modelo.corto': 'calculated sky',
    'cv.ampliado': 'Sun’s disc not to scale',
    'cv.ampliado.corto': 'Sun not to scale',

    'tono.casiblanco': 'almost white',
    'lec.blanco': 'The scattered light looks as white as the incoming light.',
    'lec.casiblanco': 'The scattered light looks almost white.',
    'lec.plano': 'This Sun shines equally in every colour.',
    'lec.cenit': 'With the Sun at the zenith, its light travels through just the air above us.',
    'lec.puesta': 'Sun: on the horizon.',
    'lec.sinaire': 'Seen from above the atmosphere.',
    'lec.negro': 'The sky is black: there is no air left to scatter the light.',
    'lec.modelo': 'The sky comes from a model: it counts only the first scattering of each ray, in clean air, and comes out too dim.',
    'lec.ampliado': 'In the drawing, the Sun’s disc is larger than it should be.',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.rayo': 'Room 1. A ray of sunlight travels through the air. The chart splits its light colour by colour: the lower area is what passes straight through, which is what you see when you look at the Sun; the upper area is what the air has scattered, which is the light of the sky. Each area is painted in the colour it adds up to. The other drawing shows how the eye’s three types of cone respond to the scattered light, and which pure colour, mixed with white, would make them respond in the same way.',
    'ayuda.cielo': 'Room 2. Half the dome of the sky, the half facing the Sun: from side to side it spans 180° of horizon and, from bottom to top, it runs from the horizon to the zenith. Each point is calculated by adding up the light that the air scatters towards you. The dark strip at the bottom is what lies below the horizon, where the Sun sets. The three readings give the colour and brightness of the zenith and of the horizon, and the colour of the Sun’s disc. Each colour is given as the pure colour it matches, with its purity: 0% would be white and 100%, that pure colour.',
    'ayuda.arrastrar': 'Drag the Sun',
    'ayuda.arrastrar.que': 'In room 2, raise or lower it',
    'ayuda.vistas': 'A ray; the sky',
    'ayuda.control': 'More or less air in the path of the ray; in room 2, raise or lower the Sun',
    'ayuda.lados': 'Previous or next marked height of the Sun; in room 2, less or more air above',
    'ayuda.as': 'In room 1, try different air or a different Sun',
    'ayuda.o': 'In room 2, remove the ozone or put it back',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour',
    'ayuda.rigor': 'What is data and what is a model. The Sun’s light, how strongly the air scatters each colour, how much ozone absorbs and how the eye responds all come from reference tables. The sky calculated from them is a model: it counts only the first scattering of each ray, in clean air, with no dust or clouds. No screen can match the brightness of the sky: the drawing adjusts the exposure, as a camera does, and the real brightness is given in figures.',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    cono: letra => `${letra} cone`,
    puro: (tono, nm) => `${nm} ${tono}`,
    parte: p => `${p} of the brightness`,
    pureza: p => `${p} pure`,
    mando: (veces, n) => `${n}×`,
    cvAires: veces => `${veces} the air above us`,
    cvAire: veces => `${veces} the air overhead`,
    cvSigue: (parte, tono) => `${parte} of the ${tono} passes straight through`,
    cvParte: (parte, tono) => `${parte} of ${tono}`,
    como: (tono, nm, pureza) => `like a ${nm} ${tono} mixed with white, ${pureza} pure`,
    casiPuro: (tono, nm, pureza) => `a ${nm} ${tono}, ${pureza} pure`,

    lecRayo: (alt, veces) => `With the Sun ${alt} above the horizon, its light travels through ${veces} the air above us.`,
    lecRayoBajo: veces => `With the Sun on the horizon, its light travels through ${veces} the air above us.`,
    lecRecto: (pa, na, pr, nr) => `In clean air, ${pa} of the ${na} blue and ${pr} of the ${nr} red pass straight through.`,
    lecRectoCorto: (pa, na, pr, nr) => `${pa} of ${na} blue and ${pr} of ${nr} red pass straight through.`,
    lecGris: p => `All colours scattered equally: ${p} of the light passes straight through.`,
    lecTono: (tono, nm, parte) => `The scattered light looks like a pure ${nm} ${tono} mixed with white: the ${tono} makes up ${parte} of the brightness.`,

    lecSol: alt => `Sun: ${alt} above the horizon.`,
    lecSolBajo: alt => `Sun: ${alt} below the horizon.`,
    lecLugar: (alt, parte) => `At an altitude of ${alt}, with ${parte} of the air above.`,
    lecMasAire: veces => `With ${veces} as much air as on Earth.`,
    lecCenit: (cd, color) => `Zenith: ${cd}, ${color}.`,
    lecCenitSin: (cd, color) => `Zenith without ozone: ${cd}, ${color}.`,
    lecHorizonte: (cd, color) => `Horizon: ${cd}, ${color}.`,
    lecHacia: veces => `Towards the horizon: ${veces} the air overhead.`,
    lecDisco: color => `Sun’s disc: ${color}.`,

    masRecto: color => `What passes straight through, which is the colour of the Sun: ${color}.`,
    masConos: (l, m, s) => `How each cone responds to the scattered light, compared with the one that responds most: L, ${l}; M, ${m}; S, ${s}. White light would make all three respond equally.`,
    masDisco: aire => `The Sun’s light travels through ${aire}.`,
  },

  tonos: {
    'violeta': 'violet',
    'azul': 'blue',
    'cian': 'greenish blue',
    'verde': 'green',
    'amarillo': 'yellow',
    'naranja': 'orange',
    'rojo': 'red',
  },

  soles: {
    'alto': 'high Sun',
    'bajo': 'low Sun',
    'puesta': 'sunset',
    'azul': 'blue hour',
  },

  lugares: {
    'nada': 'no air',
    'globo': 'balloon at 35 km',
    'avion': 'airliner',
    'everest': 'Everest',
    'mar': 'sea level',
    'doble': 'double',
  },

  puntos: {
    'cenit': 'zenith',
    'horizonte': 'horizon',
    'disco': 'the Sun',
  },

  cert: {
    ref: ['Reference value', 'A figure published in a primary source, with its uncertainty.'],
    norma: ['Standard', 'Set by an international standard: it is agreed, not measured.'],
    convenio: ['Convention', 'A reasonable choice among several possible ones, stated openly: an average atmosphere, an amount of ozone.'],
    med: ['Measurement', 'The result of a laboratory experiment.'],
    calc: ['Calculation', 'Worked out from reference data with a known formula; the exhibit’s own check repeats it.'],
    modelo: ['Model', 'It comes from a simplified calculation that leaves out part of what happens; the exhibit says which part.'],
  },

  notas: {
    'modelo': { n: 'A calculated sky, with a single scattering', d: 'The sky in room 2 is neither a photograph nor a hand-painted gradient. Each point is the sum, colour by colour, of the sunlight that the air scatters towards you, minus what is lost before and after it is scattered. But only the first scattering of each ray counts. In the real sky, some of the light arrives after being scattered more than once: that is why the model is too dim, above all near the horizon and at twilight, and why the part of the sky that lies in the Earth’s shadow comes out black.' },
    'desvio': { n: 'How strongly the air scatters each colour', d: 'How much of each colour a molecule of air scatters is calculated from the refractive index of air, which is measured in the laboratory; here, with the formulas of Bodhaine and others (1999). Blue at 450 nm is scattered 6.07 times as strongly as red at 700 nm. The simple rule, that scattering goes as the inverse fourth power of the wavelength, would give 5.86: the difference is mainly because the refractive index of air also rises towards the blue.' },
    'aire': { n: 'Which air', d: 'The calculation uses the 1976 U.S. Standard Atmosphere: an average mid-latitude atmosphere, dry and cloudless. It is not the air of any particular day. All the air above us, squeezed to the density it has at sea level, would make a layer 8.5 km thick. The model counts the air up to an altitude of 86 km; less than one part in 250 000 lies above that.' },
    'masa': { n: '38 times as much air, or 35', d: 'When you see the Sun on the horizon, its light has travelled through 38 times as much air as when it is at the zenith. That figure allows for the way air bends the rays; the usual formula, by Kasten and Young (1989), gives 37.92. If light travelled in a straight line it would be 35. Room 1 uses the first figure. Room 2 draws the rays straight, so there the light of the Sun on the horizon travels through 35 times the air overhead: it is one of the limits of the model.' },
    'sol': { n: 'Sunlight', d: 'How the Sun’s light is shared among the colours before it enters the air comes from the TSIS-1 HSRS reference spectrum, version 2 (Coddington and others, 2021 and 2023), published by LASP at the University of Colorado under a Creative Commons licence (CC BY). Here it is averaged over bands of 5 nm, from 380 to 780 nm.' },
    'ojo': { n: 'The reference eye', d: 'Turning a spectrum into a colour takes an eye. The one used here is the CIE 1931 standard observer, with a 2° field of view: three curves that sum up how a person with normal vision matches colours. With it, the zenith in room 2, with the Sun at 60°, matches a 477 nm blue mixed with white. Smith (2005) obtained 474 nm by calculation and 476 nm by measuring a real sky. The three responses drawn in room 1 are those of the cones: the CIE cone fundamentals (2006), which are those of Stockman and Sharpe (2000). Both tables are published by the CIE under a Creative Commons licence (CC BY-SA).' },
    'ozono': { n: 'What ozone absorbs', d: 'Ozone absorbs mostly yellow and orange, in a broad band that peaks near 600 nm; how much of each colour has been measured in the laboratory (Serdyuchenko, Gorshelev and others, 2014). The model uses 300 Dobson units, a typical amount: all that ozone, squeezed to ground-level pressure, would make a layer 3 mm thick. It is spread over a range of heights, with its peak at 22 km. The amount on any given day varies with place and season.' },
    'crepusculo': { n: 'The blue hour, in the model and in the sky', d: 'Hulburt proposed in 1953 that ozone is what keeps the zenith blue once the Sun has set, and the model reproduces this: with the Sun 4° below the horizon, the zenith is blue with ozone and yellowish grey without it. In modern measurements the link is less clear-cut: Lee, Meyer and Hoeppe (2011) found that the colour of twilight depends little on how much ozone there is that day, and that dust and haze in the air matter as much as ozone.' },
    'pantalla': { n: 'What a screen can show', d: 'The zenith on a clear day is thousands of times brighter than at the end of twilight, and the Sun’s disc is more than a million times brighter than that daytime zenith: no screen can cover such a range. The drawing does what a camera does: it adjusts the exposure to the sky in front of it and keeps the colour. The real brightness is given in figures, in candelas per square metre. The Sun’s disc is drawn larger than it really is so that you can see it: it is 0.53° across and, at its true size, would be a dot. The colours are those an ordinary screen can show (sRGB); the purest ones, such as the orange of the setting Sun, look somewhat muted.' },
    'fuera': { n: 'What is left out', d: 'The air in the model is clean. Dust, haze and cloud droplets are far bigger than molecules and scatter light differently; they are left out, and with them the white sky of a hazy day, the red clouds at dusk and the sky of Mars, which owes its colour to dust. Also missing are the bending of the rays in the drawing of the sky, rainbows, haloes and polarisation. And the calculation stops with the Sun 6° below the horizon, where civil twilight ends: beyond that, the light that is left has been scattered several times, and this model cannot see it.' },
  },

  pasos: {
    'rayo': { n: 'A ray of sunlight enters the air', d: 'Sunlight is made up of every colour, and together they look white. In the air, molecules scatter a small part of it in all directions, but not every colour equally: blue at 450 nm is scattered 6.07 times as much as red at 700 nm. With the Sun at the zenith, 80% of that blue and 96% of that red pass straight through.' },
    'desviado': { n: 'The scattered light is the sky', d: 'The upper area of the chart is the light the air has taken out of the ray. It is not lost: it goes off in every direction, and it is what you see when you look anywhere but at the Sun. It contains every colour, but more of the shorter wavelengths: that is why the sky is blue. The lower area, the light that passes straight through, has lost some blue, so the Sun looks a little yellower than it is.' },
    'ojo': { n: 'Why it does not look violet', d: 'There is more violet than blue in the scattered light: 39% of its energy lies between 380 and 450 nm. But the eye does not measure colours one by one. It has three types of cone, which reduce the whole mixture to three signals, and it is not very sensitive to violet: that 39% makes up only 1.3% of the brightness. The three signals from the sky match those from a pure 476 nm blue mixed with white. That is what you see.' },
    'plano': { n: 'It is not the colour of the Sun', d: 'Imagine a Sun that shone equally in every colour. The sky would have the same hue: 476 nm, as before. The sky is not blue because the Sun gives out more of one colour than of another, but because of what the air does to its light.' },
    'gris': { n: 'It is the air', d: 'Now take the real Sun, and air that scatters every colour equally, as strongly as ours scatters green at 550 nm. The scattered light comes out with the same mix as the incoming light: the sky would be white. That is what happens in clouds, whose droplets scatter every colour almost equally.' },
    'rojo': { n: 'The Sun on the horizon', d: 'When you see the Sun on the horizon, its light has travelled through 38 times as much air. Of the blue at 450 nm, only 0.02% gets straight through: 2 photons in every 10 000. Of the red at 700 nm, 25%. The Sun looks orange and much dimmer. And with that much air, almost all the light ends up scattered: that is why it looks almost white, and why the sky pales towards the horizon.' },
    'boveda': { n: 'The whole sky', d: 'Half the dome of the sky, calculated point by point, with the Sun 60° high. Drag the Sun. The zenith is the purest blue, at about 1 170 cd/m²; towards the horizon you look through 35 times as much air, and the sky turns brighter and almost white, as room 1 suggested it would.' },
    'puesta': { n: 'Sunset', d: 'With the Sun on the horizon, its disc looks orange and the sky around it a yellow tinged with orange. The zenith is dimmer and less blue: about 124 cd/m². The fiery reds of many sunsets do not come from here: they come from clouds, which catch sunlight that is already orange and send it on. In clean air, with no clouds, a sunset is as plain as this one.' },
    'azul': { n: 'The blue hour', d: 'The Sun is 4° below the horizon and no longer lights the ground, but it still lights the air high up. The zenith gives 4.3 cd/m² and is blue again. This time the air alone cannot explain it: the light reaching the zenith has come through so much air that it should have run out of blue.' },
    'sinozono': { n: 'The part ozone plays', d: 'The same twilight, without ozone: the zenith turns yellowish grey and twice as bright. Ozone absorbs yellow and orange, and twilight light takes a long, slanting path through the ozone layer: what gets through is blue. By day the effect hardly shows. This is what the model gives, as Hulburt’s did in 1953; in the measurements, the dust and haze in the air matter as much as ozone.' },
    'arriba': { n: 'Going up', d: 'From a balloon at an altitude of 35 km, just 0.6% of the air is still above you. The zenith gives about 8 cd/m², some 150 times less than at sea level, and the sky is almost black in broad daylight. The hue, though, is the same: it is set by each molecule, and the amount of air only decides how much light reaches you. Without air there is no sky: just the Sun, white against black.' },
  },
};
