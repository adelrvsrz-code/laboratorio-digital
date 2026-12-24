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
    'descripcion': 'Air scatters blue light about six times more than red, and that scattered light is the sky. A ray of sunlight crossing the air and a whole sky computed colour by colour show why it is blue and not violet, why it pales towards the horizon and what part ozone plays once the Sun has set.',
    'subtitulo': 'Air scatters blue light more than red, and the scattered light is the sky. If it does not look violet, that is down to the eye.',
    'pista': 'Move the slider: more air, as when the Sun gets low.',
    'escena': 'The drawing for this room: a ray of sunlight crossing the air, the chart of its light split between what goes straight on and what is scattered, and how the three cones of the eye respond to the latter; or half the dome of the sky, computed, with the Sun at the chosen height and three readings, at the zenith, at the horizon and on the Sun’s disc. Everything it shows is also in the reading below, and all of it can be operated with the controls.',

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
    'fuera.texto': 'Where each figure comes from, what is a reference table and what is a model, and what the model leaves out.',
    'ver.espectro': 'Air does more than colour the sky: it also decides which light reaches the ground, from radio waves to gamma rays. See it in',
    'ver.espectro.ver': 'The spectrum',
    'ayuda': 'Help',
    'ayuda.corto': 'Help',
    'ayuda.tip': 'Help (?)',

    'salas': 'Rooms',
    'sala.rayo': 'A ray',
    'sala.cielo': 'The sky',

    'masa': 'Air crossed',
    'alturas': 'Height at which the Sun is seen',
    'alturas.rot': 'Sun at',
    'supuestos': 'Try a different air or a different Sun',
    'gris': 'air that scatters all colours alike',
    'plano': 'Sun equally bright in every colour',
    'sol': 'Height of the Sun',
    'soles': 'Times of day',
    'ozono': 'ozone',
    'aire': 'Air above',
    'lugares': 'How much air is left above',

    'cv.sol': 'Sun',
    'cv.entra': 'incoming',
    'cv.recto': 'goes straight on: the colour of the Sun',
    'cv.desviado': 'is scattered: the colour of the sky',
    'cv.recto.corto': 'straight on',
    'cv.desviado.corto': 'scattered',
    'cv.conos': 'how each cone responds to the scattered light',
    'cv.conos.corto': 'the three cones',
    'cv.igual': 'to the eye, the same as',
    'cv.blanco': 'white',
    'cv.soloblanco': 'to the eye, white: like the incoming light',
    'cv.bajo': 'below the horizon',
    'cv.negro': 'black',
    'cv.ampliado': 'the Sun’s disc, enlarged',

    'tono.casiblanco': 'almost white',
    'lec.blanco': 'The scattered light looks as white as the incoming light.',
    'lec.casiblanco': 'The scattered light looks almost white.',
    'lec.plano': 'With a Sun that gave the same light in every colour.',
    'lec.puesta': 'Sun on the horizon.',
    'lec.sinaire': 'Above all the air.',
    'lec.negro': 'The sky is black: there is no air left to scatter the light.',
    'lec.tapado': 'The Sun is below the horizon.',

    'ayuda.titulo': 'What you are looking at',
    'ayuda.rayo': 'Room 1. A ray of sunlight crosses the air. The chart splits its light colour by colour: the lower area is what goes straight on, which is what you see when you look at the Sun; the upper area is what the air has scattered, which is the light of the sky. Each area is painted in the colour it adds up to. The other drawing shows how the three cones of the eye respond to the scattered light, and the pure colour that, mixed with white, would make them respond the same way.',
    'ayuda.cielo': 'Room 2. Half the dome of the sky, the half facing the Sun: from side to side it spans 180° of horizon and, from bottom to top, it runs from the horizon to the zenith. Each point is computed by adding up the light that the air scatters towards the viewer. The dark strip at the bottom is what lies below the horizon: the Sun sets through it. The three readings give the colour and the brightness of the zenith, of the horizon and of the Sun’s disc. Each colour is given as the pure colour it matches and its purity: at 0% it would be white and at 100%, that pure colour.',
    'ayuda.arrastrar': 'Drag the Sun',
    'ayuda.arrastrar.que': 'In room 2, raise or lower it',
    'ayuda.vistas': 'A ray; the sky',
    'ayuda.control': 'More or less air in the ray’s path; in room 2, raise or lower the Sun',
    'ayuda.lados': 'The previous or next marked height of the Sun; in room 2, less or more air above',
    'ayuda.as': 'In room 1, try a different air or a different Sun',
    'ayuda.o': 'In room 2, remove or restore the ozone',
    'ayuda.ri': 'Guided tour; beyond the screen',
    'ayuda.cerrar': 'Close windows and the tour',
    'ayuda.rigor': 'What is data and what is a model. The Sun’s light, how much of each colour the air scatters, what ozone absorbs and the response of the eye are reference tables. The sky that comes out of them is a model: it counts only the first scattering of each ray, in clean air, with no dust or clouds. A screen cannot give the brightness of the sky: the drawing adjusts the exposure, as a camera does, and the real brightness is given in figures.',
  },

  f: {
    paso: (i, total) => `${i} of ${total}`,
    cono: letra => `${letra} cone`,
    puro: (tono, nm) => `${nm} ${tono}`,
    parte: p => `${p} of the brightness`,
    pureza: p => `${p} pure`,
    cvAires: veces => `${veces} the air above us`,
    cvAire: veces => `air crossed: ${veces}`,
    como: (tono, nm) => `like a ${nm} ${tono} with white`,
    casiPuro: (tono, nm) => `an almost pure ${nm} ${tono}`,

    lecRayo: (alt, veces) => `With the Sun ${alt} above the horizon, its light crosses ${veces} the air above us.`,
    lecRecto: (pa, na, pr, nr) => `${pa} of the ${na} blue and ${pr} of the ${nr} red go straight on.`,
    lecGris: p => `With air that scatters all colours alike, ${p} goes straight on.`,
    lecTono: (tono, nm, parte) => `The scattered light looks like a pure ${nm} ${tono} mixed with white: the ${tono} gives ${parte} of the brightness.`,

    lecSol: alt => `Sun ${alt} above the horizon.`,
    lecSolBajo: alt => `Sun ${alt} below the horizon.`,
    lecLugar: (alt, parte) => `From an altitude of ${alt}, where ${parte} of the air is left above.`,
    lecMasAire: veces => `With ${veces} the Earth’s air.`,
    lecCenit: (cd, color) => `Zenith: ${cd}, ${color}.`,
    lecCenitSin: (cd, color) => `Zenith without ozone: ${cd}, ${color}.`,
    lecHorizonte: (cd, color, veces) => `Horizon: ${cd}, ${color}; towards it the line of sight crosses ${veces} more air than towards the zenith.`,
    lecDisco: color => `Sun’s disc: ${color}.`,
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
    norma: ['Standard', 'Fixed by an international standard: it is agreed, not measured.'],
    convenio: ['Convention', 'A reasonable choice among several possible ones, stated openly: an average air, an amount of ozone.'],
    med: ['Measurement', 'The result of a laboratory experiment.'],
    calc: ['Calculation', 'It follows from reference data through a known formula; the exhibit’s check repeats it.'],
    modelo: ['Model', 'It comes from a simplified calculation, which leaves out part of what happens; the exhibit says which part.'],
  },

  notas: {
    'modelo': { n: 'A computed sky, with a single scattering', d: 'The sky in room 2 is neither a photograph nor a gradient painted by hand. Each point is the sum, colour by colour, of the sunlight that the air scatters towards the viewer, minus what is lost before and after being scattered. But it counts only the first scattering of each ray. In the real sky, part of the light arrives after being scattered more than once: that is why the model comes out too dim, above all near the horizon and at twilight, and why the part of the sky that lies in the Earth’s shadow comes out black.' },
    'desvio': { n: 'How much the air scatters each colour', d: 'How much of each colour a molecule of air scatters is worked out from the refractive index of air, which is measured in the laboratory; here, with the formulas of Bodhaine and others (1999). Blue at 450 nm is scattered 6.07 times more than red at 700 nm. The simple rule, that scattering goes with the inverse fourth power of the wavelength, would give 5.86: the rest is mainly because the refractive index of air also rises towards the blue.' },
    'aire': { n: 'Which air', d: 'The air in the calculation is that of the 1976 U.S. Standard Atmosphere: an average mid-latitude atmosphere, dry and cloudless. It is not the air of any particular day. All the air above us, squeezed to the density it has at sea level, would make a layer 8.5 km thick. The model counts the air up to an altitude of 86 km; less than one part in 250 000 lies above that.' },
    'masa': { n: '38 times more air, or 35', d: 'When the Sun is seen on the horizon, its light crosses 38 times more air than when it is at the zenith. That figure allows for the air bending the rays; the Kasten and Young formula (1989), the one normally used, gives 37.92. If light travelled in a straight line it would be 35. Room 1 uses the first count. Room 2 draws the rays straight, so there the light of the Sun on the horizon crosses 35 times the air of the zenith: it is one of the limits of the model.' },
    'sol': { n: 'The light of the Sun', d: 'The share of the Sun’s light in each colour, before it enters the air, comes from the TSIS-1 HSRS reference spectrum, version 2 (Coddington and others, 2021 and 2023), published by LASP at the University of Colorado under a Creative Commons licence (CC BY). Here it is used averaged in bands of 5 nm, from 380 to 780 nm.' },
    'ojo': { n: 'The reference eye', d: 'Turning a spectrum into a colour takes an eye, and the one in the calculation is the CIE 1931 standard observer, with a 2° field of view: three curves that sum up how a person with normal vision matches colours. With it, the zenith in room 2, with the Sun at 60°, is equivalent to a 477 nm blue mixed with white. Smith (2005) obtained 474 nm from his calculation and 476 nm from measuring a real sky. The three responses drawn in room 1 are those of the cones: the CIE cone fundamentals (2006), which are those of Stockman and Sharpe (2000). Both tables are published by the CIE under a Creative Commons licence (CC BY-SA).' },
    'ozono': { n: 'What ozone absorbs', d: 'Ozone absorbs mostly yellow and orange, in a broad band that peaks near 600 nm; how much, colour by colour, has been measured in the laboratory (Serdyuchenko, Gorshelev and others, 2014). The model uses 300 Dobson units, an ordinary amount: all that ozone, squeezed to the pressure at the ground, would be a layer 3 mm thick. The model spreads it over a range of heights, with the peak at 22 km. The amount on any given day changes with the place and the season.' },
    'crepusculo': { n: 'The blue hour, in the model and in the sky', d: 'That ozone is what keeps the zenith blue once the Sun has set was proposed by Hulburt in 1953, and the model reproduces it: with the Sun 4° below the horizon, the zenith comes out blue with ozone and yellowish grey without it. In modern measurements the link is less tidy: Lee, Meyer and Hoeppe (2011) found that the colour of twilight depends little on how much ozone there is that day, and that the dust and haze in the air matter as much as ozone does.' },
    'pantalla': { n: 'What a screen can show', d: 'On a clear day the zenith gives thousands of times more light than it does at the end of twilight, and the Sun’s disc more than a million times more than that daytime zenith: no screen can cover such a range. The drawing does what a camera does: it adjusts the exposure to the sky in front of it and keeps the colour. The real brightness is given in figures, in candelas per square metre. The Sun’s disc is drawn larger than it is so that it can be seen: it is 0.53° across and, at its true size, would be a dot. The colours are those an ordinary screen can give (sRGB); the purest ones, such as the orange of the setting Sun, come out somewhat toned down.' },
    'fuera': { n: 'What is left out', d: 'The air in the model is clean. Dust, haze and cloud droplets are far bigger than molecules and scatter light in a different way; they are left out, and with them the white of a hazy day, the reds of clouds at dusk and the sky of Mars, which is the work of its dust. Also missing are the bending of the rays in the drawing of the sky, the rainbow, haloes and polarisation. And the calculation stops with the Sun 6° below the horizon, where civil twilight ends: beyond that, the light that is left arrives after several scatterings and this model does not see it.' },
  },

  pasos: {
    'rayo': { n: 'A ray of sunlight enters the air', d: 'Sunlight carries every colour, and together they look white. As it crosses the air, the molecules scatter a small part of it in all directions, but not every colour equally: 6.07 times more of the blue at 450 nm than of the red at 700 nm. With the Sun at the zenith, 80% of that blue and 96% of that red go straight on.' },
    'desviado': { n: 'The scattered light is the sky', d: 'The upper area of the chart is the light that the air has taken out of the ray. It is not lost: it goes off in every direction, and that is what you see when you look anywhere but at the Sun. It has some of every colour, but more of the shorter waves: that is why the sky is blue. The lower area, the light that goes straight on, has lost some blue, and the Sun looks a little yellower than it is.' },
    'ojo': { n: 'Why it does not look violet', d: 'There is more violet than blue in the scattered light: 39% of its energy lies between 380 and 450 nm. But the eye does not measure colours one by one. It has three kinds of cone and keeps only three signals from the whole mixture; and it is not very sensitive to violet: that 39% gives only 1.3% of the brightness. The three signals from the sky are the same as a pure 476 nm blue mixed with white would give. That is what you see.' },
    'plano': { n: 'It is not the colour of the Sun', d: 'Imagine a Sun that shone equally in every colour. The sky would come out the same hue: 476 nm, as before. The blue of the sky does not come from the Sun having more of one colour than of another, but from what the air does with its light.' },
    'gris': { n: 'It is the air', d: 'Now take the real Sun and an air that scatters every colour alike, as much as ours scatters green at 550 nm. The scattered light comes out with the same mix as the incoming light: the sky would be white. That is what happens in clouds, whose droplets scatter every colour at once.' },
    'rojo': { n: 'The Sun on the horizon', d: 'When the Sun is seen on the horizon, its light crosses 38 times more air. Of the blue at 450 nm, 0.02% arrives directly: 2 in every 10 000 photons. Of the red at 700 nm, 25%. The Sun looks orange and much dimmer. And with so much air, the scattered light is by now almost all that went in: that is why it comes out almost white, and why the sky pales towards the horizon.' },
    'boveda': { n: 'The whole sky', d: 'Half the dome, computed point by point, with the Sun 60° high. Drag the Sun. The zenith gives about 1 170 cd/m² and is the purest blue; towards the horizon the line of sight crosses 35 times more air, and the sky turns brighter and almost white, as room 1 foretold.' },
    'puesta': { n: 'Sunset', d: 'With the Sun on the horizon, its disc looks orange and the sky around it an orange-tinged yellow. The zenith has lost brightness and blue: it gives about 124 cd/m². The fiery reds of many sunsets come from elsewhere: from clouds that catch the Sun’s light when it is already orange and send it back. In clean air, with no clouds, a sunset is as plain as this one.' },
    'azul': { n: 'The blue hour', d: 'The Sun is 4° below the horizon and no longer lights the ground, but it does light the air high up. The zenith gives 4.3 cd/m² and is blue again. This time the air alone does not explain it: the light that reaches the zenith has crossed so much air that it should have run out of blue.' },
    'sinozono': { n: 'The part ozone plays', d: 'The same twilight, without ozone: the zenith comes out yellowish grey and twice as bright. Ozone absorbs yellow and orange, and twilight light crosses its layer at a very shallow slant, along a long path: what it lets through is blue. By day it hardly shows. This is what the model gives, as it already did for Hulburt in 1953; in the measurements, the dust and haze in the air matter as much as ozone.' },
    'arriba': { n: 'Going up', d: 'From a balloon at an altitude of 35 km, 0.6% of the air is left above. The zenith gives about 8 cd/m², some 150 times less than at sea level, and the sky is almost black in broad daylight. The hue, though, is the same: each molecule sets it, and the amount of air only decides how much light arrives. Without air there is no sky: only the Sun, white, on a black background.' },
  },
};
