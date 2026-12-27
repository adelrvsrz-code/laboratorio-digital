/* Textos en español de «Por qué el cielo es azul». Hay un archivo como este por idioma (cielo-textos.<idioma>.js) y
   todos tienen las mismas claves y dicen las mismas cifras: lo comprueba cielo-check.js.
     ui            textos fijos: los de la plantilla (marcadores t:clave) y los que pide cielo-app.js
     f             frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                   Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     tonos         nombre del color puro al que equivale una luz, según su longitud de onda (TONOS, en cielo-data.js)
     soles         nombre de cada altura del Sol con marca en la sala 2
     lugares       nombre de cada cantidad de aire con marca en la sala 2
     puntos        cómo se llama en el dibujo cada una de las tres lecturas del cielo
     cert          niveles de certeza de las notas: [nombre, qué significa]
     notas         «fuera de la pantalla»: n (título) y d (texto propio)
     pasos         paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «mil»). Y con las
   palabras que dicen dónde está un dibujo respecto a otro: en la sala 1 la gráfica y el ojo van uno junto al otro o
   uno encima del otro según la pantalla, así que los textos no lo dicen. Dentro de la gráfica sí vale «arriba» y
   «abajo»: no cambia. */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Por qué el cielo es azul',
    'descripcion': 'El aire desvía la luz azul unas seis veces más que la roja, y esa luz desviada es el cielo. Un rayo de sol que cruza el aire y un cielo entero calculado color a color enseñan por qué es azul y no violeta, por qué palidece hacia el horizonte y qué pinta el ozono cuando el Sol ya se ha puesto.',
    'subtitulo': 'El aire desvía más la luz azul que la roja, y la luz desviada es el cielo. Que no se vea violeta lo decide el ojo.',
    'pista': 'Mueve el mando: más aire, como cuando el Sol baja.',
    'escena.rayo': 'El dibujo de la sala 1: un rayo de sol que cruza el aire; la gráfica de su luz, color a color, repartida entre la que sigue recta y la que se desvía; y lo que responden a esta los tres conos del ojo. Lo que muestra está también en la lectura de abajo, y todo se maneja con los controles.',
    'escena.cielo': 'El dibujo de la sala 2: media bóveda del cielo, calculada con un modelo, con el Sol a la altura elegida y tres lecturas, en el cenit, en el horizonte y en el disco del Sol. Lo que muestra está también en la lectura de abajo, y todo se maneja con los controles.',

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
    'fuera.texto': 'De dónde sale cada dato, qué es una tabla de referencia y qué es un modelo, y qué deja fuera.',
    'ver.espectro': 'El aire no solo tiñe el cielo: también decide qué luz llega al suelo, de las ondas de radio a los rayos gamma. Se ve en',
    'ver.espectro.ver': 'El espectro',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.rayo': 'Un rayo',
    'sala.cielo': 'El cielo',

    'masa': 'Aire que cruza',
    'alturas': 'Altura a la que se ve el Sol',
    'alturas.rot': 'Sol a',
    'supuestos': 'Probar con otro aire o con otro Sol',
    'gris': 'aire que desvía todo por igual',
    'plano': 'Sol igual en todos los colores',
    'sol': 'Altura del Sol',
    'soles': 'Momentos del día',
    'ozono': 'ozono',
    'aire': 'Aire encima',
    'lugares': 'Cuánto aire queda encima',

    'cv.sol': 'Sol',
    'cv.encima': 'el aire que tenemos encima',
    'cv.entra': 'entra',
    'cv.recto': 'sigue recto: el color del Sol',
    'cv.desviado': 'se desvía: el color del cielo',
    'cv.recto.corto': 'sigue recto',
    'cv.desviado.corto': 'se desvía',
    'cv.conos': 'lo que responde cada cono a la luz desviada',
    'cv.conos.corto': 'los tres conos',
    'cv.igual': 'para el ojo, lo mismo que',
    'cv.blanco': 'blanco',
    'cv.soloblanco': 'para el ojo, blanco: como la luz que entra',
    'cv.bajo': 'bajo el horizonte',
    'cv.negro': 'negro',
    'cv.cenit': 'el aire del cenit',
    'cv.modelo': 'cielo calculado con un modelo',
    'cv.modelo.corto': 'cielo calculado',
    'cv.ampliado': 'el disco del Sol, ampliado',
    'cv.ampliado.corto': 'Sol ampliado',

    'tono.casiblanco': 'casi blanco',
    'lec.blanco': 'Lo desviado se ve tan blanco como la luz que entra.',
    'lec.casiblanco': 'Lo desviado se ve casi blanco.',
    'lec.plano': 'Este Sol da la misma luz en todos los colores.',
    'lec.cenit': 'Con el Sol en el cenit, su luz cruza solo el aire que tenemos encima.',
    'lec.puesta': 'Sol en el horizonte.',
    'lec.sinaire': 'Por encima de todo el aire.',
    'lec.negro': 'El cielo es negro: no queda aire que desvíe la luz.',
    'lec.modelo': 'El cielo sale de un modelo: cuenta solo la primera desviación de cada rayo, en aire limpio, y le falta brillo.',
    'lec.ampliado': 'En el dibujo, el disco del Sol va ampliado.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.rayo': 'Sala 1. Un rayo de sol cruza el aire. La gráfica reparte su luz color a color: la zona de abajo es la que sigue recta, y es lo que se ve al mirar al Sol; la de arriba es la que el aire ha desviado, y es la luz del cielo. Cada zona va pintada del color que resulta. El otro dibujo es lo que responden a la luz desviada los tres conos del ojo, y el color puro que, mezclado con blanco, les haría responder igual.',
    'ayuda.cielo': 'Sala 2. Media bóveda del cielo, la que mira hacia el Sol: de lado a lado caben 180° de horizonte y, de abajo arriba, se va del horizonte al cenit. Cada punto se calcula sumando la luz que el aire desvía hacia quien mira. La franja oscura de abajo es lo que queda bajo el horizonte: por ella se pone el Sol. Las tres lecturas dan el color y el brillo del cenit y del horizonte, y el color del disco del Sol. Cada color se da como el color puro al que equivale y su pureza: al 0 % sería blanco y al 100 %, ese color puro.',
    'ayuda.arrastrar': 'Arrastrar el Sol',
    'ayuda.arrastrar.que': 'En la sala 2, subirlo o bajarlo',
    'ayuda.vistas': 'Un rayo; el cielo',
    'ayuda.control': 'Más o menos aire en el camino del rayo; en la sala 2, subir o bajar el Sol',
    'ayuda.lados': 'La altura del Sol con marca anterior o siguiente; en la sala 2, menos o más aire encima',
    'ayuda.as': 'En la sala 1, probar con otro aire o con otro Sol',
    'ayuda.o': 'En la sala 2, quitar o poner el ozono',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es dato y qué es modelo. La luz del Sol, lo que el aire desvía de cada color, lo que absorbe el ozono y la respuesta del ojo son tablas de referencia. El cielo que sale de ellas es un modelo: cuenta solo la primera desviación de cada rayo, en aire limpio, sin polvo ni nubes. Una pantalla no puede dar el brillo del cielo: el dibujo ajusta la exposición, como una cámara, y el brillo de verdad va en cifras.',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    cono: letra => `cono ${letra}`,
    puro: (tono, nm) => `${tono} de ${nm}`,
    parte: p => `${p} del brillo`,
    pureza: p => `puro al ${p}`,
    mando: (veces, n) => veces,
    cvAires: veces => `${veces} el aire que tenemos encima`,
    cvAire: veces => `${veces} el aire del cenit`,
    cvSigue: (parte, tono) => `sigue recto el ${parte} del ${tono}`,
    cvParte: (parte, tono) => `${parte} del ${tono}`,
    como: (tono, nm, pureza) => `como un ${tono} de ${nm} con blanco, puro al ${pureza}`,
    casiPuro: (tono, nm, pureza) => `un ${tono} de ${nm}, puro al ${pureza}`,

    lecRayo: (alt, veces) => `Con el Sol a ${alt} sobre el horizonte, su luz cruza ${veces} el aire que tenemos encima.`,
    lecRayoBajo: veces => `Con el Sol en el horizonte, su luz cruza ${veces} el aire que tenemos encima.`,
    lecRecto: (pa, na, pr, nr) => `En aire limpio, sigue recto el ${pa} del azul de ${na} y el ${pr} del rojo de ${nr}.`,
    lecRectoCorto: (pa, na, pr, nr) => `Sigue recto el ${pa} del azul de ${na} y el ${pr} del rojo de ${nr}.`,
    lecGris: p => `Con un aire que desvía todos los colores por igual, sigue recto el ${p}.`,
    lecTono: (tono, nm, parte) => `Lo desviado se ve como un ${tono} puro de ${nm} mezclado con blanco: el ${tono} pone el ${parte} del brillo.`,

    lecSol: alt => `Sol a ${alt} sobre el horizonte.`,
    lecSolBajo: alt => `Sol ${alt} bajo el horizonte.`,
    lecLugar: (alt, parte) => `Desde ${alt} de altitud, con el ${parte} del aire encima.`,
    lecMasAire: veces => `Con ${veces} el aire de la Tierra.`,
    lecCenit: (cd, color) => `Cenit: ${cd}, ${color}.`,
    lecCenitSin: (cd, color) => `Cenit sin ozono: ${cd}, ${color}.`,
    lecHorizonte: (cd, color) => `Horizonte: ${cd}, ${color}.`,
    lecHacia: veces => `Hacia el horizonte hay ${veces} el aire del cenit.`,
    lecDisco: color => `Disco del Sol: ${color}.`,

    masRecto: color => `Lo que sigue recto, que es el color del Sol: ${color}.`,
    masConos: (l, m, s) => `Lo que responde cada cono a la luz desviada, comparado con el que más: L, ${l}; M, ${m}; S, ${s}. A una luz blanca, los tres responderían lo mismo.`,
    masDisco: aire => `La luz del Sol cruza ${aire}.`,
  },

  tonos: {
    'violeta': 'violeta',
    'azul': 'azul',
    'cian': 'azul verdoso',
    'verde': 'verde',
    'amarillo': 'amarillo',
    'naranja': 'naranja',
    'rojo': 'rojo',
  },

  soles: {
    'alto': 'Sol alto',
    'bajo': 'Sol bajo',
    'puesta': 'puesta de sol',
    'azul': 'hora azul',
  },

  lugares: {
    'nada': 'sin aire',
    'globo': 'globo a 35 km',
    'avion': 'avión',
    'everest': 'Everest',
    'mar': 'nivel del mar',
    'doble': 'el doble',
  },

  puntos: {
    'cenit': 'cenit',
    'horizonte': 'horizonte',
    'disco': 'el Sol',
  },

  cert: {
    ref: ['Valor de referencia', 'Dato publicado en una fuente primaria, con su incertidumbre.'],
    norma: ['Norma', 'Lo fija una norma internacional: no se mide, se acuerda.'],
    convenio: ['Convenio', 'Una elección razonable entre varias posibles, que se declara: un aire medio, una cantidad de ozono.'],
    med: ['Medida', 'Resultado de un experimento de laboratorio.'],
    calc: ['Cálculo', 'Sale de datos de referencia con una fórmula conocida; la comprobación de la exposición lo repite.'],
    modelo: ['Modelo', 'Sale de un cálculo simplificado, que deja fuera parte de lo que pasa; se dice qué parte.'],
  },

  notas: {
    'modelo': { n: 'Un cielo calculado, con una sola desviación', d: 'El cielo de la sala 2 no es una foto ni un degradado pintado a mano. Cada punto es la suma, color a color, de la luz del Sol que el aire desvía hacia quien mira, descontando la que se pierde antes y después de desviarse. Pero solo cuenta la primera desviación de cada rayo. En el cielo de verdad, parte de la luz llega tras desviarse más veces: por eso al modelo le falta brillo, sobre todo junto al horizonte y en el crepúsculo, y la parte del cielo que queda a la sombra de la Tierra le sale negra.' },
    'desvio': { n: 'Cuánto desvía el aire cada color', d: 'Lo que una molécula de aire desvía de cada color se calcula a partir del índice de refracción del aire, que se mide en el laboratorio; aquí, con las fórmulas de Bodhaine y otros (1999). El azul de 450 nm se desvía 6,07 veces más que el rojo de 700 nm. La regla sencilla, que la desviación va con la inversa de la cuarta potencia de la longitud de onda, daría 5,86: el resto se debe, sobre todo, a que el índice de refracción del aire también crece hacia el azul.' },
    'aire': { n: 'Qué aire', d: 'El aire del cálculo es el de la atmósfera estándar de Estados Unidos de 1976: una atmósfera media de latitudes medias, seca y sin nubes. No es el aire de un día concreto. Todo el que tenemos encima, apretado a la densidad que tiene al nivel del mar, formaría una capa de 8,5 km. El modelo cuenta el aire hasta 86 km de altitud; por encima queda menos de una parte en 250 000.' },
    'masa': { n: '38 veces más aire, o 35', d: 'Cuando el Sol se ve en el horizonte, su luz cruza 38 veces más aire que cuando está en el cenit. La cifra cuenta con que el aire curva los rayos; la fórmula de Kasten y Young (1989), que es la que suele usarse, da 37,92. Si la luz fuera en línea recta serían 35. La sala 1 usa la primera cuenta. La sala 2 dibuja los rayos rectos, así que allí la luz del Sol del horizonte cruza 35 veces el aire del cenit: es uno de los límites del modelo.' },
    'sol': { n: 'La luz del Sol', d: 'El reparto de la luz del Sol entre los colores, antes de entrar en el aire, es el espectro de referencia TSIS-1 HSRS, en su versión 2 (Coddington y otros, 2021 y 2023), que publica el LASP de la Universidad de Colorado con una licencia Creative Commons (CC BY). Aquí se usa promediado en bandas de 5 nm, de 380 a 780 nm.' },
    'ojo': { n: 'El ojo de referencia', d: 'Para pasar de un espectro a un color hace falta un ojo, y el del cálculo es el observador de referencia de la CIE de 1931, con un campo de visión de 2°: tres curvas que resumen cómo iguala colores una persona de visión normal. Con él, el cenit de la sala 2, con el Sol a 60°, equivale a un azul de 477 nm mezclado con blanco. Smith (2005) obtuvo 474 nm con su cálculo y 476 nm al medir un cielo de verdad. Las tres respuestas que se dibujan en la sala 1 son las de los conos: los fundamentales de conos de la CIE (2006), que son los de Stockman y Sharpe (2000). Ambas tablas las publica la CIE con una licencia Creative Commons (CC BY-SA).' },
    'ozono': { n: 'Lo que absorbe el ozono', d: 'El ozono absorbe sobre todo el amarillo y el naranja, en una banda ancha con el máximo cerca de 600 nm; cuánto, color a color, está medido en el laboratorio (Serdyuchenko, Gorshelev y otros, 2014). El modelo pone 300 unidades Dobson, una cantidad corriente: todo ese ozono, apretado a la presión del suelo, sería una capa de 3 mm. Lo reparte en altura con el máximo a 22 km. La cantidad de un día concreto cambia con el lugar y la estación.' },
    'crepusculo': { n: 'La hora azul, en el modelo y en el cielo', d: 'Que el ozono es lo que mantiene azul el cenit cuando el Sol se ha puesto lo propuso Hulburt en 1953, y el modelo lo reproduce: con el Sol 4° bajo el horizonte, el cenit sale azul con ozono y gris amarillento sin él. En las medidas modernas la relación es menos limpia: Lee, Meyer y Hoeppe (2011) encontraron que el color del crepúsculo depende poco de cuánto ozono hay ese día, y que el polvo y la bruma del aire pesan tanto como él.' },
    'pantalla': { n: 'Lo que una pantalla puede enseñar', d: 'El cenit de un día despejado da miles de veces más luz que el del final del crepúsculo, y el disco del Sol, más de un millón de veces más que ese cenit: ninguna pantalla llega. El dibujo hace lo que una cámara: ajusta la exposición al cielo que hay y conserva el color. El brillo de verdad va en cifras, en candelas por metro cuadrado. El disco del Sol se dibuja más grande de lo que es para que se vea: mide 0,53° de diámetro y, a su tamaño, sería un punto. Los colores son los que puede dar una pantalla corriente (sRGB); los más puros, como el naranja del Sol poniente, salen algo rebajados.' },
    'fuera': { n: 'Lo que queda fuera', d: 'El aire del modelo está limpio. El polvo, la bruma y las gotas de las nubes son mucho mayores que las moléculas y desvían la luz de otra manera; quedan fuera, y con ellos el blanco de un día de calima, los rojos de las nubes al atardecer y el cielo de Marte, que es cosa de su polvo. Tampoco están la curvatura de los rayos en el dibujo del cielo, el arcoíris, los halos ni la polarización. Y el cálculo se detiene con el Sol 6° bajo el horizonte, donde acaba el crepúsculo civil: más allá, la luz que queda llega tras varias desviaciones y este modelo no la ve.' },
  },

  pasos: {
    'rayo': { n: 'Un rayo de sol entra en el aire', d: 'La luz del Sol lleva todos los colores, y juntos se ven blancos. Al cruzar el aire, las moléculas desvían una pequeña parte en todas direcciones, y no de todos los colores por igual: del azul de 450 nm, 6,07 veces más que del rojo de 700 nm. Con el Sol en el cenit sigue recto el 80 % de ese azul y el 96 % de ese rojo.' },
    'desviado': { n: 'Lo que se desvía es el cielo', d: 'La zona de arriba de la gráfica es la luz que el aire ha sacado del rayo. No se pierde: sale hacia todas partes, y es la que llega al ojo cuando se mira a cualquier sitio que no sea el Sol. Tiene de todos los colores, pero más cuanto más corta es la onda: por eso el cielo es azul. La zona de abajo, la luz que sigue recta, ha perdido algo de azul, y el Sol se ve un poco más amarillo de lo que es.' },
    'ojo': { n: 'Por qué no se ve violeta', d: 'En la luz desviada hay más violeta que azul: de 380 a 450 nm va el 39 % de su energía. Pero el ojo no mide los colores uno a uno. Tiene tres tipos de conos y de toda la mezcla se queda con tres señales; al violeta, además, es poco sensible: ese 39 % pone solo el 1,3 % del brillo. Las tres señales del cielo son las mismas que daría un azul puro de 476 nm mezclado con blanco. Eso es lo que se ve.' },
    'plano': { n: 'No es por el color del Sol', d: 'Supongamos un Sol que diera la misma luz en todos los colores. El cielo saldría del mismo tono: 476 nm, como antes. El azul del cielo no viene de que el Sol tenga más de un color que de otro, sino de lo que el aire hace con su luz.' },
    'gris': { n: 'Es por el aire', d: 'Ahora, el Sol de verdad y un aire que desviara todos los colores por igual, tanto como desvía el verde de 550 nm. La luz desviada sale con la misma mezcla que la que entra: el cielo sería blanco. Es lo que pasa en las nubes, cuyas gotas desvían todos los colores casi por igual.' },
    'rojo': { n: 'El Sol en el horizonte', d: 'Cuando el Sol se ve en el horizonte, su luz cruza 38 veces más aire. Del azul de 450 nm llega directo el 0,02 %: 2 de cada 10 000 fotones. Del rojo de 700 nm, el 25 %. El Sol se ve naranja y mucho más débil. Y con tanto aire, la luz desviada ya es casi toda la que entró: por eso sale casi blanca, y por eso el cielo palidece hacia el horizonte.' },
    'boveda': { n: 'El cielo entero', d: 'Media bóveda, calculada punto a punto, con el Sol a 60° de altura. Arrastra el Sol. El cenit da unos 1 170 cd/m² y es el azul más puro; hacia el horizonte la mirada cruza 35 veces más aire, y el cielo se vuelve más brillante y casi blanco, como anunciaba la sala 1.' },
    'puesta': { n: 'La puesta de sol', d: 'Con el Sol en el horizonte, su disco se ve naranja y el cielo que lo rodea, de un amarillo anaranjado. El cenit ha perdido brillo y azul: da unos 124 cd/m². Los rojos encendidos de muchas puestas de sol no salen de aquí: los ponen las nubes, que recogen esa luz ya naranja del Sol y la devuelven. Con aire limpio y sin nubes, la puesta es así de sobria.' },
    'azul': { n: 'La hora azul', d: 'El Sol está 4° bajo el horizonte y ya no ilumina el suelo, pero sí el aire de arriba. El cenit da 4,3 cd/m² y vuelve a ser azul. Esta vez el aire solo no lo explica: la luz que llega al cenit ha cruzado tanto aire que debería haberse quedado sin azul.' },
    'sinozono': { n: 'Lo que pinta el ozono', d: 'El mismo crepúsculo, sin ozono: el cenit sale gris amarillento y el doble de brillante. El ozono absorbe el amarillo y el naranja, y la luz del crepúsculo cruza su capa muy de lado, por un camino largo: lo que deja pasar es azul. De día apenas se nota. Es lo que sale del modelo, como ya le salía a Hulburt en 1953; en las medidas, el polvo y la bruma del aire pesan tanto como el ozono.' },
    'arriba': { n: 'Subir', d: 'Desde un globo a 35 km de altitud queda encima el 0,6 % del aire. El cenit da unos 8 cd/m², unas 150 veces menos que al nivel del mar, y el cielo es casi negro en pleno día. El tono, en cambio, es el mismo: lo pone cada molécula, y la cantidad de aire solo decide cuánta luz llega. Sin aire no hay cielo: solo el Sol, blanco, sobre fondo negro.' },
  },
};
